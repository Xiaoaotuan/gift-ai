import { decideImageStrategy, type StrategyTarget } from "./imageStrategy";

const cases: Array<{ label: string; target: StrategyTarget; expectStrategy: string }> = [
  {
    label: "游戏礼物 → ai_concept_image",
    target: { name: "游戏礼物", primaryCategory: "electronics", imageKeyword: "gaming gift", imageStyleHint: "lifestyle" },
    expectStrategy: "ai_concept_image",
  },
  {
    label: "电竞桌搭 → ai_concept_image",
    target: { name: "电竞桌搭套件", primaryCategory: "electronics", imageKeyword: "gaming desk setup", imageStyleHint: "lifestyle" },
    expectStrategy: "ai_concept_image",
  },
  {
    label: "手机云台 → exact_product_image",
    target: { name: "手机云台稳定器", primaryCategory: "electronics", imageKeyword: "phone gimbal stabilizer", imageStyleHint: "hero_product" },
    expectStrategy: "exact_product_image",
  },
  {
    label: "罗技鼠标 → exact_product_image",
    target: { name: "罗技G502鼠标", primaryCategory: "electronics", imageKeyword: "logitech gaming mouse", imageStyleHint: "hero_product" },
    expectStrategy: "exact_product_image",
  },
  {
    label: "体验券（抽象类目）→ ai_concept_image",
    target: { name: "下午茶体验券", primaryCategory: "experience_gift", imageKeyword: "afternoon tea voucher", imageStyleHint: "lifestyle" },
    expectStrategy: "ai_concept_image",
  },
  {
    label: "数字礼品卡（抽象类目）→ ai_concept_image",
    target: { name: "电子礼品卡", primaryCategory: "digital_gift", imageKeyword: "digital gift card", imageStyleHint: "lifestyle" },
    expectStrategy: "ai_concept_image",
  },
  {
    label: "保温杯 → exact_product_image",
    target: { name: "北欧风保温杯", primaryCategory: "drinkware", imageKeyword: "nordic thermos bottle", imageStyleHint: "hero_product" },
    expectStrategy: "exact_product_image",
  },
  {
    label: "科技感礼物 → ai_concept_image",
    target: { name: "科技感桌面摆件", primaryCategory: "home_decor", imageKeyword: "tech desk ornament", imageStyleHint: "flatlay" },
    expectStrategy: "ai_concept_image",
  },
];

let passed = 0;
let failed = 0;

for (const c of cases) {
  const result = decideImageStrategy(c.target);
  const ok = result.strategy === c.expectStrategy;
  console.log(`${ok ? "✓" : "✗"} [${c.label}]`);
  if (!ok) {
    console.log(`   期望: ${c.expectStrategy}`);
    console.log(`   实际: ${result.strategy} — ${result.reason}`);
    failed++;
  } else {
    if (result.aiPrompt) console.log(`   prompt: ${result.aiPrompt}`);
    passed++;
  }
}

console.log(`\n结果：${passed} 通过 / ${failed} 失败`);
