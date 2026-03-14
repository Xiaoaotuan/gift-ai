import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

export async function POST(req: NextRequest) {
  const { target, budget, interests, occasion, mbti, zodiac } = await req.json();

  const prompt = `你是一个专业的礼物推荐师。请根据以下信息推荐3个礼物：

- 送礼对象：${target}
- 预算范围：${budget}
- 兴趣爱好：${interests}
- 送礼场景：${occasion}
- MBTI：${mbti || "未知"}
- 星座：${zodiac || "未知"}

请用以下JSON格式返回，不要有任何其他文字：
[
  {
    "name": "礼物名称",
    "reason": "推荐理由（2-3句话，结合对方特点说明为什么适合）",
    "price": "价格区间",
    "keyword": "淘宝搜索关键词"
  }
]`;

  const message = await client.chat.completions.create({
    model: "deepseek-chat",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.choices[0].message.content!;
  const gifts = JSON.parse(text);

  return NextResponse.json({ gifts });
}