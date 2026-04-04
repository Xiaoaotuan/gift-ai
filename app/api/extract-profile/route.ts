import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

// Extract structured gift profile from voice/text input
export async function POST(req: NextRequest) {
  const { transcript } = await req.json();

  if (!transcript?.trim()) {
    return NextResponse.json({ profile: {} });
  }

  const res = await client.chat.completions.create({
    model: "deepseek-chat",
    messages: [{
      role: "user",
      content: `从用户的语音/文字输入中提取礼物推荐所需信息。

用户输入："${transcript}"

提取规则：
- target：送礼对象，只能是 朋友/父母/恋人/同事/兄弟姐妹 之一，没提到则null
- gender：性别，只能是 男/女，没提到则null
- budget：预算，提取数字范围（如"三百块"→"300元以内"，"五百到一千"→"500-1000元"），没提到则null
- interests：兴趣爱好，直接使用用户原话，没提到则null
- occasion：送礼场景（生日/情人节/节日/毕业纪念/感谢答谢/日常惊喜），没提到则null
- style：风格偏好（文艺清新/小众高级/实用主义/浪漫温馨/科技感/搞怪沙雕/萌系可爱/仪式感），没提到则null
- mbti：MBTI类型（如INFP），没提到则null
- zodiac：星座（如白羊座），没提到则null
- constraints：用户提到的任何排除条件或特殊要求，字符串数组

只返回JSON，禁止其他文字：
{
  "target": null,
  "gender": null,
  "budget": null,
  "interests": null,
  "occasion": null,
  "style": null,
  "mbti": null,
  "zodiac": null,
  "constraints": []
}`,
    }],
    max_tokens: 512,
  });

  try {
    const raw = res.choices[0].message.content || "{}";
    const clean = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const profile = JSON.parse(clean);
    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json({ profile: {} });
  }
}
