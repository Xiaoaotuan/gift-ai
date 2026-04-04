import type { PrimaryCategory, ImageStyleHint } from "./taxonomy";

// ─── 类型定义 ─────────────────────────────────────────────────

/** 图片获取策略 */
export type ImageStrategy =
  | "exact_product_image"  // 从图库搜索真实商品图
  | "ai_concept_image"     // AI 生成类目概念图
  | "no_image";            // 放弃图片（品牌/型号指定商品且图库无结果时）

/** decideImageStrategy 的输入 */
export interface StrategyTarget {
  name:            string;          // 礼物全称
  primaryCategory: PrimaryCategory;
  imageKeyword:    string;          // 英文图搜关键词
  imageStyleHint:  ImageStyleHint;
}

/** decideImageStrategy 的返回 */
export interface ImageStrategyResult {
  strategy:   ImageStrategy;
  reason:     string;
  /** 仅 ai_concept_image 时填充，可直接传给图像 API */
  aiPrompt?:  string;
  /** 标记此图为 AI 生成概念图，供前端展示 badge */
  isAIConcept: boolean;
}

// ─── 常量：已知品牌词 ─────────────────────────────────────────
// 出现品牌词 → 说明用户期望真实商品图，不应用 AI 图替代

const KNOWN_BRANDS = [
  "罗技", "雷蛇", "苹果", "apple", "sony", "samsung", "华为", "小米",
  "大疆", "dji", "logitech", "razer", "nike", "adidas", "lego", "乐高",
  "kindle", "dyson", "戴森", "nikon", "canon", "fujifilm", "富士",
];

/** 型号正则：字母+数字组合，如 G502、iPhone15、AirPods Pro */
const MODEL_NUMBER_RE = /\b([A-Za-z]{1,6}\d{1,6}|\d{1,6}[A-Za-z]{1,6})\b/;

// ─── 常量：抽象/概念类目 ──────────────────────────────────────
// 这些类目没有"标准商品外形"，适合 AI 概念图

const ABSTRACT_CATEGORIES: PrimaryCategory[] = [
  "experience_gift",
  "digital_gift",
  "diy_kit",
  "gift_set",
];

/** 抽象/概念性文案关键词 — 出现即倾向 ai_concept_image */
const ABSTRACT_KEYWORDS = [
  "游戏", "电竞", "科技感", "桌搭", "氛围", "沉浸", "未来感",
  "概念", "极客", "二次元", "元宇宙",
];

// ─── AI 图 Prompt 模板 ────────────────────────────────────────

/**
 * 为指定类目生成 AI image prompt。
 * 规则：主体明确、居中、无品牌、无文字、无水印。
 */
export function buildAIImagePrompt(
  imageKeyword: string,
  primaryCategory: PrimaryCategory
): string {
  const categoryHints: Partial<Record<PrimaryCategory, string>> = {
    experience_gift:     "conceptual illustration of a joyful experience",
    digital_gift:        "glowing digital gift card floating in soft light",
    electronics:         "sleek modern tech product on gradient background",
    sports_fitness:      "clean sports equipment on minimal background",
    collectible_fandom:  "collectible figure with dramatic studio lighting",
    diy_kit:             "neatly arranged craft materials flat lay",
    gift_set:            "elegant gift box with ribbon on white surface",
  };

  const base = categoryHints[primaryCategory]
    ?? `${imageKeyword}, studio product photography`;

  return [
    base,
    "centered composition",
    "soft studio lighting",
    "clean neutral background",
    "photorealistic",
    "no text",
    "no logo",
    "no watermark",
    "no people",
    "high quality",
  ].join(", ");
}

// ─── 核心决策函数 ─────────────────────────────────────────────

/**
 * decideImageStrategy
 *
 * 决策树：
 * 1. 有品牌词 / 型号 → exact_product_image（不允许 AI 替代）
 * 2. 抽象类目 或 抽象文案关键词 → ai_concept_image
 * 3. 其余实物礼物 → exact_product_image（正常图库搜索）
 */
export function decideImageStrategy(target: StrategyTarget): ImageStrategyResult {
  const text = `${target.name} ${target.imageKeyword}`.toLowerCase();

  // ── 规则 1：检测品牌词或型号 ──────────────────────────────
  const hasBrand = KNOWN_BRANDS.some((b) => text.includes(b.toLowerCase()));
  const hasModel = MODEL_NUMBER_RE.test(target.name); // 只检查礼物名，不检查 keyword

  if (hasBrand || hasModel) {
    return {
      strategy:    "exact_product_image",
      reason:      hasBrand ? "检测到品牌词，需真实商品图" : "检测到型号，需真实商品图",
      isAIConcept: false,
    };
  }

  // ── 规则 2：抽象类目 ──────────────────────────────────────
  if (ABSTRACT_CATEGORIES.includes(target.primaryCategory)) {
    return {
      strategy:    "ai_concept_image",
      reason:      `类目 ${target.primaryCategory} 无标准商品外形，使用概念图`,
      aiPrompt:    buildAIImagePrompt(target.imageKeyword, target.primaryCategory),
      isAIConcept: true,
    };
  }

  // ── 规则 3：抽象文案关键词 ────────────────────────────────
  const hasAbstractKeyword = ABSTRACT_KEYWORDS.some((k) => text.includes(k));
  if (hasAbstractKeyword) {
    return {
      strategy:    "ai_concept_image",
      reason:      "礼物描述偏抽象/概念，使用 AI 概念图更准确",
      aiPrompt:    buildAIImagePrompt(target.imageKeyword, target.primaryCategory),
      isAIConcept: true,
    };
  }

  // ── 默认：正常实物礼物走图库 ──────────────────────────────
  return {
    strategy:    "exact_product_image",
    reason:      "实物礼物，优先从图库获取真实商品图",
    isAIConcept: false,
  };
}
