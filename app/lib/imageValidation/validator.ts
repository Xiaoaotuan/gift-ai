import {
  PRIMARY_TAXONOMY,
  MODIFIER_TAXONOMY,
  type PrimaryCategory,
  type ModifierTag,
  type GiftIntent,
} from "./taxonomy";

// ─── mapObjectToPrimaryCategory ───────────────────────────────
/**
 * 从物品名称映射到一级类目。
 * 按关键词长度降序匹配，优先命中最长词，避免短词截断。
 * 找不到返回 "unknown"。
 */
export function mapObjectToPrimaryCategory(name: string): PrimaryCategory {
  if (!name || name === "unknown") return "unknown";

  // 收集所有 (keyword, category) 对，按词长降序排列
  const candidates = PRIMARY_TAXONOMY.flatMap((entry) =>
    entry.keywords.map((kw) => ({ kw, category: entry.category }))
  ).sort((a, b) => b.kw.length - a.kw.length);

  for (const { kw, category } of candidates) {
    if (name.includes(kw) || kw.includes(name)) return category;
  }
  return "unknown";
}

// ─── extractModifiers ─────────────────────────────────────────
/**
 * 从文本中提取所有匹配的 modifier 标签。
 * 可命中多个，返回去重数组。
 */
export function extractModifiers(text: string): ModifierTag[] {
  const matched = new Set<ModifierTag>();
  for (const { tag, keywords } of MODIFIER_TAXONOMY) {
    if (keywords.some((kw) => text.includes(kw))) {
      matched.add(tag);
    }
  }
  return Array.from(matched);
}

// ─── parseGiftIntent ─────────────────────────────────────────
/**
 * 综合解析礼物意图：
 * - primaryCategory：物品本身是什么
 * - modifiers：有哪些特殊属性
 *
 * 规则："定制积木" → primary=toy, modifiers=[customized]
 *       "手写信"   → primary=letter_keepsake, modifiers=[handwritten]
 */
export function parseGiftIntent(text: string): GiftIntent {
  return {
    primaryCategory: mapObjectToPrimaryCategory(text),
    modifiers: extractModifiers(text),
  };
}

// ─── isSevereMismatch ─────────────────────────────────────────
/**
 * 严重错配检查，只比较一级类目，忽略 modifiers。
 *
 * 保守策略：任意一方为 unknown → 返回 false（不误杀）
 */
export function isSevereMismatch(
  targetPrimary: PrimaryCategory,
  imagePrimary: PrimaryCategory
): boolean {
  if (targetPrimary === "unknown" || imagePrimary === "unknown") return false;
  return targetPrimary !== imagePrimary;
}

// ─── validateImageMatch ───────────────────────────────────────
/**
 * 综合入口：传入礼物文案 + 图片识别到的物品名，返回完整校验结果。
 */
export interface ValidationResult {
  targetObject:     string;
  targetCategory:   PrimaryCategory;
  targetModifiers:  ModifierTag[];
  imageObject:      string;
  imageCategory:    PrimaryCategory;
  isSevereMismatch: boolean;
}

export function validateImageMatch(
  targetText: string,
  predictedImageObject: string
): ValidationResult {
  const intent        = parseGiftIntent(targetText);
  const imageObject   = predictedImageObject.trim() || "unknown";
  const imageCategory = mapObjectToPrimaryCategory(imageObject);

  return {
    targetObject:     targetText,
    targetCategory:   intent.primaryCategory,
    targetModifiers:  intent.modifiers,
    imageObject,
    imageCategory,
    isSevereMismatch: isSevereMismatch(intent.primaryCategory, imageCategory),
  };
}
