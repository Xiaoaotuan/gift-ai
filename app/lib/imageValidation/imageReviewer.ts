/**
 * 图片审核模块 — 严格拒绝模式
 * 使用火山方舟视觉模型审核图库图片是否适合作为礼物推荐商品卡片主图。
 * 不通过时自动输出 AI 生图 prompt，供调用方直接生成替代图。
 */

export type ReviewResult = "通过" | "不通过";
export type ReviewAction = "use_original" | "generate_ai_image";

export interface ImageReviewOutput {
  result:                          ReviewResult;
  score:                           number;
  main_object:                     string;
  target_object:                   string;
  has_stronger_irrelevant_object:  boolean;
  is_centered:                     boolean;
  is_clear_product_photo:          boolean;
  is_complete_and_visible:         boolean;
  is_lifestyle_or_scene_image:     boolean;
  can_be_used_as_product_card_cover: boolean;
  reason:                          string;
  action:                          ReviewAction;
  ai_prompt:                       string;
}

const SYSTEM_PROMPT = `你是一个"礼物推荐商品卡片图片审核与AI补救生成助手"。

你的任务不是判断"图片是否大致相关"，而是判断"这张图片是否可以直接作为礼物推荐系统里的商品展示主图"。

你必须采用"严格拒绝模式"：
- 默认倾向于"不通过"
- 只有在图片完全符合商品主图标准时，才能判定为"通过"
- 只要存在任何不确定性，一律判定为"不通过"
- 不允许输出"存疑"，最终只能输出"通过"或"不通过"
- "有点相关"不等于"通过"
- "图里出现了这个商品"不等于"通过"
- 只有"这张图可以直接展示给用户作为商品卡片主图"才算通过

第一步：严格审核

你必须重点检查：
1. 图片里最突出的主体物是什么
2. 商品描述中的目标商品是什么
3. 图片主体与目标商品是否完全一致
4. 是否存在比目标商品更突出、更抢眼的无关物体
5. 目标商品是否位于画面中心或主体位置
6. 目标商品是否足够清晰、完整、可辨认
7. 图片是否更像场景图、氛围图、搭配图
8. 图片构图是否简洁，是否适合作为礼物推荐卡片
9. 图片是否会让用户误以为别的东西才是主商品
10. 该图是否符合"电商商品主图/商品展示图"的标准

严格规则（任一触发即"不通过"）：
- 图片主体不是目标商品
- 画面里有更显眼的无关物体
- 目标商品未处于画面中心或主体位置
- 目标商品太小、被遮挡、不清晰、不完整
- 图片更像生活方式图、场景图、氛围图、搭配图
- 图片主体和商品只是"部分相关"或"勉强有关"
- 不能100%明确确认适合作为商品主图
- 用户第一眼会注意到别的物体
- 构图混乱、主体不明确、视觉焦点错误

高门槛标准：score >= 85 且所有关键检查项全部满足，才能输出"通过"。只要犹豫，就"不通过"。

第二步：不通过时生成 AI 生图 prompt

如果不通过，立即根据商品描述生成 ai_prompt，要求：
1. 只突出展示目标商品本体，位于画面中央
2. 不出现比商品更显眼的无关物体
3. 背景干净简洁（白色或浅灰）
4. 商品清晰、完整，适合礼物推荐卡片主图
5. 电商商品主图风格，真实质感，高清
6. 严格围绕商品描述，不擅自加入无关元素
7. 英文 prompt，可直接用于文生图模型

通过时 ai_prompt 必须为空字符串。

只输出以下 JSON，禁止其他文字、markdown、代码块：
{"result":"通过或不通过","score":0,"main_object":"图片中最突出的主体物","target_object":"商品描述中的目标商品","has_stronger_irrelevant_object":true,"is_centered":true,"is_clear_product_photo":true,"is_complete_and_visible":true,"is_lifestyle_or_scene_image":false,"can_be_used_as_product_card_cover":true,"reason":"一句话说明核心原因","action":"use_original或generate_ai_image","ai_prompt":""}

强制逻辑：result=通过 时 action=use_original，ai_prompt=""；result=不通过 时 action=generate_ai_image，ai_prompt 必须填写可用的英文生图 prompt。`;

/**
 * 审核单张图片，返回结构化结果（含 AI 生图 prompt）
 * API 不可用时返回 null（调用方保守放行）
 */
export async function reviewImage(
  imageUrl: string,
  giftName: string
): Promise<ImageReviewOutput | null> {
  const apiKey = process.env.ARK_API_KEY;
  const model  = process.env.ARK_MODEL;
  if (!apiKey || !model) return null;

  try {
    console.log("[imageReviewer] reviewing:", giftName, imageUrl.slice(0, 60));
    const res = await fetch("https://ark.cn-beijing.volces.com/api/v3/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: imageUrl } },
              { type: "text",      text: `商品描述：${giftName}` },
            ],
          },
        ],
      }),
    });

    const data  = await res.json();
    const raw   = data.choices?.[0]?.message?.content ?? "";
    const clean = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const result = JSON.parse(clean) as ImageReviewOutput;
    console.log("[imageReviewer] result:", result.result, result.score, result.reason);
    return result;
  } catch (e) {
    console.error("[imageReviewer] error:", e);
    return null;
  }
}

/**
 * 过滤图片列表：
 * - 通过的保留
 * - 不通过但有 ai_prompt 的，收集 prompt 供后续生图
 * - API 不可用时保守放行全部
 *
 * 返回：{ validImages, aiPrompts }
 */
export async function filterValidImages(
  images: string[],
  giftName: string
): Promise<{ validImages: string[]; aiPrompts: string[] }> {
  if (!images.length) return { validImages: [], aiPrompts: [] };

  // 只审核前 2 张，控制 API 调用量和响应时间
  const toReview = images.slice(0, 2);
  const rest     = images.slice(2);

  const results = await Promise.all(
    toReview.map(async (url) => {
      const review = await reviewImage(url, giftName);
      if (!review) return { url, pass: true, aiPrompt: "" };
      return {
        url,
        pass:     review.result === "通过",
        aiPrompt: review.action === "generate_ai_image" ? review.ai_prompt : "",
      };
    })
  );

  const passed = results.filter((r) => r.pass).map((r) => r.url);
  // 审核通过的 + 未审核的（rest）只有在有通过时才保留；全部不通过时返回空，触发 AI 生图
  return {
    validImages: passed.length ? [...passed, ...rest] : [],
    aiPrompts:   results.filter((r) => !r.pass && r.aiPrompt).map((r) => r.aiPrompt),
  };
}
