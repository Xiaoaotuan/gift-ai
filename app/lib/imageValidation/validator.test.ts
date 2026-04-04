/**
 * 手动测试样例（非 Jest，直接 console 输出，方便快速验证）
 * 运行：npx ts-node app/lib/imageValidation/validator.test.ts
 */
import { parseGiftIntent, isSevereMismatch, mapObjectToPrimaryCategory } from "./validator";
import type { PrimaryCategory, ModifierTag } from "./taxonomy";

interface IntentCase {
  label: string;
  input: string;
  expect: { primaryCategory: PrimaryCategory; modifiers: ModifierTag[] };
}
interface MismatchCase {
  label: string;
  targetText: string;
  imageText: string;
  expectMismatch: boolean;
}
type TestCase = IntentCase | MismatchCase;

const cases: TestCase[] = [
  // ── parseGiftIntent 测试 ──────────────────────────────────
  {
    label: "定制积木",
    input: "定制积木",
    expect: { primaryCategory: "toy", modifiers: ["customized"] },
  },
  {
    label: "手写信",
    input: "手写信",
    expect: { primaryCategory: "letter_keepsake", modifiers: ["handwritten"] },
  },
  {
    label: "定制照片书",
    input: "定制照片书",
    expect: { primaryCategory: "photo_memory", modifiers: ["customized", "photo_based"] },
  },
  {
    label: "手工蜡烛",
    input: "手工蜡烛",
    expect: { primaryCategory: "home_fragrance", modifiers: ["handmade"] },
  },
  {
    label: "毕业礼物相册",
    input: "毕业礼物相册",
    expect: { primaryCategory: "photo_memory", modifiers: ["graduation"] },
  },
  {
    label: "情侣定制钥匙扣",
    input: "情侣定制钥匙扣",
    expect: { primaryCategory: "bag", modifiers: ["customized", "romantic"] },
  },

  // ── isSevereMismatch 测试 ─────────────────────────────────
  {
    label: "水杯 vs 保温杯（同类，不算错配）",
    targetText: "水杯",
    imageText: "保温杯",
    expectMismatch: false,
  },
  {
    label: "水杯 vs 耳机（严重错配）",
    targetText: "水杯",
    imageText: "耳机",
    expectMismatch: true,
  },
  {
    label: "时光尺定制 vs 香水（严重错配）",
    targetText: "时光尺定制",
    imageText: "香水",
    // 时光尺 → unknown，保守策略不误杀，期望 false
    expectMismatch: false,
  },
  {
    label: "手工蜡烛 vs 香薰（同类）",
    targetText: "手工蜡烛",
    imageText: "香薰",
    expectMismatch: false,
  },
];

let passed = 0;
let failed = 0;

for (const c of cases) {
  if ("input" in c) {
    // parseGiftIntent 用例
    const ic = c as IntentCase;
    const result = parseGiftIntent(ic.input);
    const primaryOk   = result.primaryCategory === ic.expect.primaryCategory;
    const modifiersOk = ic.expect.modifiers.every((m) => result.modifiers.includes(m));
    const ok = primaryOk && modifiersOk;
    console.log(`${ok ? "✓" : "✗"} [${ic.label}]`);
    if (!ok) {
      console.log(`   期望: primary=${ic.expect.primaryCategory}, modifiers=[${ic.expect.modifiers}]`);
      console.log(`   实际: primary=${result.primaryCategory}, modifiers=[${result.modifiers}]`);
      failed++;
    } else {
      passed++;
    }
  } else {
    // isSevereMismatch 用例
    const mc = c as MismatchCase;
    const targetCat = mapObjectToPrimaryCategory(mc.targetText);
    const imageCat  = mapObjectToPrimaryCategory(mc.imageText);
    const result    = isSevereMismatch(targetCat, imageCat);
    const ok        = result === mc.expectMismatch;
    console.log(`${ok ? "✓" : "✗"} [${mc.label}]`);
    if (!ok) {
      console.log(`   期望 isSevereMismatch=${mc.expectMismatch}，实际=${result}`);
      console.log(`   targetCat=${targetCat}, imageCat=${imageCat}`);
      failed++;
    } else {
      passed++;
    }
  }
}

console.log(`\n结果：${passed} 通过 / ${failed} 失败`);
