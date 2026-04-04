import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60; // Vercel 最大函数超时（Pro: 300s，Hobby: 60s）

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

// ─── TOOL 1: Rule Validator ──────────────────────────────────
// Rule-based checks — no AI needed, instant, deterministic
interface RuleResult {
  warnings: string[];
  adjustedConstraints: string[];
}

function runRuleCheck(target: string, occasion: string, budget: string, style?: string): RuleResult {
  const warnings: string[] = [];
  const adjustedConstraints: string[] = [];

  if (occasion?.includes("情人节") && target === "同事") {
    warnings.push("情人节送同事礼物可能引起误会");
    adjustedConstraints.push("避免浪漫风格，选择轻松通用类礼物");
  }
  if (target === "父母" && style?.includes("搞怪")) {
    adjustedConstraints.push("风格调整为稳重实用，避免过于奇特");
  }
  if (target === "同事" && (style?.includes("浪漫") || style?.includes("情人"))) {
    adjustedConstraints.push("避免过于私人或情感化的礼物");
  }
  if (budget?.includes("100以内") && occasion?.includes("毕业")) {
    warnings.push("毕业纪念预算偏低，推荐在预算内选有仪式感的小物");
  }

  return { warnings, adjustedConstraints };
}

// ─── TOOL 2: Image Analyzer ──────────────────────────────────
// Analyze user's reference photo for style hints
async function analyzeImage(imageBase64: string): Promise<string[]> {
  try {
    const res = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{
        role: "user",
        content: [
          { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
          { type: "text", text: `分析这张参考图片，提取可作为礼物选品参考的风格线索。只返回JSON字符串数组，每项是一个风格关键词（中文2-4字），如：["文艺清新","复古调性","极简主义","手工质感"]。最多6项，禁止其他文字。` }
        ] as any
      }],
      max_tokens: 128,
    });
    const raw = res.choices[0].message.content || "[]";
    const clean = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    return JSON.parse(clean);
  } catch {
    return [];
  }
}

// ─── TOOL 3: Constraint Extractor ────────────────────────────
// Extract new constraints from user's refinement feedback
interface ConstraintResult {
  budgetOverride?: string;
  excludeCategories: string[];
  additionalConstraints: string[];
}

async function extractConstraints(feedback: string): Promise<ConstraintResult> {
  try {
    const res = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{
        role: "user",
        content: `从用户对礼物推荐的反馈中提取约束条件，只返回JSON：

用户反馈："${feedback}"

{
  "budgetOverride": "如用户提到新预算则填写（如'200元以内'），否则null",
  "excludeCategories": ["用户明确不要的礼物类型，如'电子产品','香水'"],
  "additionalConstraints": ["其他约束，如'要能邮寄''不要太奢华''要环保材质'"]
}
只返回JSON，禁止其他文字。`,
      }],
      max_tokens: 256,
    });
    const raw = res.choices[0].message.content || "{}";
    const clean = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    return { excludeCategories: [], additionalConstraints: [], ...JSON.parse(clean) };
  } catch {
    return { excludeCategories: [], additionalConstraints: [] };
  }
}

// ─── TOOL 4: Gift Generator ──────────────────────────────────
// Core generation step — aware of full history and context
interface GenerateParams {
  target: string;
  gender?: string;
  budget: string;
  interests?: string;
  occasion: string;
  style?: string;
  mbti?: string;
  zodiac?: string;
  exclude?: string[];
  history?: {
    recommendations: string[];
    rejections: Array<{ name: string; reason: string }>;
    constraints: string[];
  };
  imageHints?: string[];
  ruleConstraints?: string[];
  feedback?: string;
}

async function generateGifts(p: GenerateParams): Promise<any[]> {
  const exclude = p.exclude || [];
  const imageHints = p.imageHints || [];
  const ruleConstraints = p.ruleConstraints || [];
  const allConstraints = [...(p.history?.constraints || []), ...ruleConstraints];

  const blocks = {
    exclude: exclude.length > 0
      ? `\n已推荐过（不要重复）：${exclude.join("、")}` : "",
    rejections: (p.history?.rejections || []).length > 0
      ? `\n用户已否定：${p.history!.rejections.map(r => `${r.name}（原因：${r.reason}）`).join("、")}` : "",
    constraints: allConstraints.length > 0
      ? `\n必须遵守的约束：${allConstraints.join("、")}` : "",
    image: imageHints.length > 0
      ? `\n参考图片传达的风格：${imageHints.join("、")}，请选品时参考这些风格线索` : "",
    feedback: p.feedback
      ? `\n用户对上轮推荐的反馈："${p.feedback}"，请据此调整推荐方向` : "",
  };

  const prompt = `你是专业礼物推荐师。请根据用户画像推荐3个差异化礼物（禁止推荐同类型产品）：

送礼对象：${p.target}
性别：${p.gender || "未知"}
预算：${p.budget}
兴趣爱好：${p.interests || "未提供"}
送礼场景：${p.occasion}
风格偏好：${p.style || "无特别要求"}
MBTI：${p.mbti || "未知"}
星座：${p.zodiac || "未知"}${blocks.exclude}${blocks.rejections}${blocks.constraints}${blocks.image}${blocks.feedback}

每个礼物需有明确差异（如：一个实用、一个体验、一个情感价值），并给出适配分（1-10）。

只返回JSON数组，禁止其他文字：
[
  {
    "name": "礼物全称",
    "shortName": "最重要的形容词+名词，2-6字",
    "reason": "推荐理由（2-3句，结合对方特点和场景说明为什么适合）",
    "price": "价格区间",
    "keyword": "淘宝搜索关键词",
    "imageKeyword": "英文图搜关键词，2-4词，精确描述礼物品类和外观特征（如：wireless earbuds white、leather notebook brown、succulent plant pot），禁止人物/场景/情绪词",
    "imageStyleHint": "期望的图片风格，从以下选一个：hero_product（单主体产品图，背景干净）| flatlay（俯拍平铺，单主体明显）| lifestyle（有场景或使用情境）| collage（多图拼贴）。体验类/数字类礼物选 lifestyle，实物礼物优先选 hero_product 或 flatlay",
    "primaryCategory": "礼物所属大类，从以下选一个：drinkware|stationery|tools|jewelry|home_fragrance|audio|lighting|bag|apparel|skincare|food|book|plant|electronics|toy|letter_keepsake|diy_kit|home_decor|office_desk|kitchen_dining|experience_gift|digital_gift|pet_gift|sports_fitness|travel_outdoor|photo_memory|collectible_fandom|gift_set",
    "score": 8,
    "tags": ["标签1", "标签2"]
  }
]`;

  const res = await client.chat.completions.create({
    model: "deepseek-chat",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = res.choices[0].message.content!;
  const clean = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  return JSON.parse(clean);
}

// ── AI IMAGE FALLBACK START (即梦AI 图片生成4.0) ─────────────
// 删改说明见 memory/project_ai_image_replicate.md
async function generateAIConceptImage(prompt: string): Promise<string | null> {
  const accessKeyId = process.env.VOLC_ACCESS_KEY_ID;
  const secretKey   = process.env.VOLC_SECRET_KEY;
  if (!accessKeyId || !secretKey) { console.warn("[jimeng] missing credentials"); return null; }
  try {
    console.log("[jimeng] generating image, prompt:", prompt.slice(0, 80));
    const { Service } = await import("@volcengine/openapi");
    const service = new Service({
      host:        "visual.volcengineapi.com",
      region:      "cn-north-1",
      serviceName: "cv",
      accessKeyId,
      secretKey,
    });

    const callAPI = service.createAPI(
      "CVSync2AsyncSubmitTask",
      { Version: "2022-08-31", method: "POST", contentType: "json" }
    );
    const submitRes: any = await callAPI({
      req_key:      "jimeng_t2i_v40",
      prompt,
      width:        1024,
      height:       1024,
      force_single: true,
      req_json:     JSON.stringify({ return_url: true }),
    });

    console.log("[jimeng] submitRes:", JSON.stringify(submitRes).slice(0, 200));
    // 并发限制或参数错误 → 立刻放弃，不轮询
    if (submitRes?.code === 50430 || submitRes?.code === 50200) {
      console.warn("[jimeng] skip:", submitRes?.message);
      return null;
    }
    const taskId = submitRes?.data?.task_id;
    if (!taskId) { console.error("[jimeng] no task_id"); return null; }

    // STEP 2: 轮询结果（最多 30 秒）
    const queryAPI = service.createAPI(
      "CVSync2AsyncGetResult",
      { Version: "2022-08-31", method: "POST", contentType: "json" }
    );
    for (let i = 0; i < 15; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const queryRes: any = await queryAPI({ req_key: "jimeng_t2i_v40", task_id: taskId });
      const statusRaw = queryRes?.data?.status ?? queryRes?.status;
      const isDone = statusRaw === 2 || statusRaw === "done" || statusRaw === "success";
      const isFailed = statusRaw === 3 || statusRaw === "failed";
      const url = queryRes?.data?.resp_data?.image_urls?.[0]
        ?? queryRes?.data?.image_urls?.[0]
        ?? queryRes?.resp_data?.image_urls?.[0];
      const b64arr = queryRes?.data?.binary_data_base64;
      const b64 = Array.isArray(b64arr) && b64arr.length > 0 ? b64arr[0] : null;
      if (isFailed) { console.error("[jimeng] task failed, status:", statusRaw); return null; }
      if (url || b64) {
        const finalUrl = url ?? `data:image/png;base64,${b64}`;
        console.log("[jimeng] success, url type:", url ? "url" : "base64");
        return finalUrl;
      }
      if (!isDone) console.log("[jimeng] poll status:", statusRaw, "attempt", i + 1);
    }
    return null;
  } catch { return null; }
}
// ── AI IMAGE FALLBACK END ─────────────────────────────────────

// ─── Main Handler ─────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const {
    target, gender, budget, interests, occasion, style, mbti, zodiac,
    exclude = [],
    imageBase64,
    history,
    feedback,
  } = await req.json();

  // STEP 1: Rule check (instant, no AI)
  const ruleResult = runRuleCheck(target, occasion, budget, style);

  // STEP 2: Image analysis + constraint extraction (parallel if both present)
  const [imageHints, constraintResult] = await Promise.all([
    imageBase64 ? analyzeImage(imageBase64) : Promise.resolve([]),
    feedback    ? extractConstraints(feedback) : Promise.resolve({ excludeCategories: [], additionalConstraints: [] } as ConstraintResult),
  ]);

  // Apply budget override from feedback
  const effectiveBudget = (constraintResult as ConstraintResult).budgetOverride || budget;

  // Merge all extracted constraints into history for next round
  const enrichedHistory = history ? {
    ...history,
    constraints: [
      ...(history.constraints || []),
      ...(constraintResult as ConstraintResult).additionalConstraints,
      ...(constraintResult as ConstraintResult).excludeCategories.map((c: string) => `不要${c}`),
    ],
  } : undefined;

  // STEP 3: Generate gifts
  const gifts = await generateGifts({
    target, gender,
    budget: effectiveBudget,
    interests, occasion, style, mbti, zodiac,
    exclude,
    history: enrichedHistory,
    imageHints,
    ruleConstraints: ruleResult.adjustedConstraints,
    feedback,
  });

  // STEP 4: AI 生图（串行，避免并发限制）
  const giftsWithImages: any[] = [];
  for (const gift of gifts) {
    const prompt = `Professional product photo of ${gift.imageKeyword || gift.name}, clean white background, centered, high detail, commercial photography, no people`;
    const aiUrl = await generateAIConceptImage(prompt);
    giftsWithImages.push({ ...gift, images: aiUrl ? [aiUrl] : [], isAIConcept: true });
  }

  return NextResponse.json({
    gifts: giftsWithImages,
    warnings: ruleResult.warnings,
    imageHints,
    // Return new constraints so frontend can persist them in history
    newConstraints: [
      ...(constraintResult as ConstraintResult).additionalConstraints,
      ...(constraintResult as ConstraintResult).excludeCategories.map((c: string) => `不要${c}`),
    ],
  });
}
