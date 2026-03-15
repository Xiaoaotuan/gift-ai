import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

async function fetchPexelsImages(keyword: string, page: number): Promise<string[]> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  try {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(keyword)}&per_page=4&orientation=square&page=${page}`,
      { headers: { Authorization: key } }
    );
    const data = await res.json();
    return (data.photos || []).slice(0, 4).map((p: any) => p.src.medium as string);
  } catch {
    return [];
  }
}

async function fetchUnsplashImages(keyword: string): Promise<string[]> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return [];
  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(keyword)}&per_page=4&orientation=squarish`,
      { headers: { Authorization: `Client-ID ${key}` } }
    );
    const data = await res.json();
    return (data.results || []).slice(0, 4).map((p: any) => p.urls.small as string);
  } catch {
    return [];
  }
}

async function fetchPixabayImages(keyword: string): Promise<string[]> {
  const key = process.env.PIXABAY_API_KEY;
  if (!key) return [];
  try {
    const res = await fetch(
      `https://pixabay.com/api/?key=${key}&q=${encodeURIComponent(keyword)}&per_page=4&image_type=photo&orientation=horizontal&safesearch=true`
    );
    const data = await res.json();
    return (data.hits || []).slice(0, 4).map((p: any) => p.webformatURL as string);
  } catch {
    return [];
  }
}

async function fetchImages(keyword: string, page: number): Promise<string[]> {
  // 三源并行抓取，合并后去重取前4张
  const [pexels, unsplash, pixabay] = await Promise.all([
    fetchPexelsImages(keyword, page),
    fetchUnsplashImages(keyword),
    fetchPixabayImages(keyword),
  ]);

  // 交错合并，让结果多样化
  const merged: string[] = [];
  const maxLen = Math.max(pexels.length, unsplash.length, pixabay.length);
  for (let i = 0; i < maxLen && merged.length < 4; i++) {
    if (pexels[i])   merged.push(pexels[i]);
    if (merged.length < 4 && unsplash[i]) merged.push(unsplash[i]);
    if (merged.length < 4 && pixabay[i])  merged.push(pixabay[i]);
  }
  return merged.slice(0, 4);
}

export async function POST(req: NextRequest) {
  const { target, gender, budget, interests, occasion, mbti, zodiac, style, exclude = [] } = await req.json();

  const excludeNote = exclude.length > 0
    ? `\n\n请不要推荐以下已推荐过的礼物：${exclude.join("、")}`
    : "";

  const prompt = `你是一个专业的礼物推荐师。请根据以下信息推荐3个礼物：

- 送礼对象：${target}
- 性别：${gender || "未知"}
- 预算范围：${budget}
- 兴趣爱好：${interests || "未提供"}
- 送礼场景：${occasion}
- 礼物风格偏好：${style || "无特别要求"}
- MBTI：${mbti || "未知"}
- 星座：${zodiac || "未知"}${excludeNote}

请用以下JSON格式返回，不要有任何其他文字：
[
  {
    "name": "礼物全称",
    "shortName": "提取最重要的形容词+名词，共2到6字（如"创意定制蓝牙音箱"→"创意蓝牙音箱"，"手工编织保温杯套"→"手工编织杯套"）",
    "reason": "推荐理由（2-3句话，结合对方特点说明为什么适合）",
    "price": "价格区间",
    "keyword": "淘宝搜索关键词",
    "imageKeyword": "用于图片搜索的英文关键词，2-4个单词，必须精确描述该礼物实物本身的外观（禁止使用人物、场景、情绪词汇），例如：wireless earbuds white、leather wallet brown、succulent plant pot、scented candle jar"
  }
]`;

  const message = await client.chat.completions.create({
    model: "deepseek-chat",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = message.choices[0].message.content!;
  const jsonStr = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const gifts = JSON.parse(jsonStr);

  // 并行多源抓图
  const giftsWithImages = await Promise.all(
    gifts.map(async (gift: any, i: number) => {
      const images = await fetchImages(gift.imageKeyword || gift.keyword, i + 1);
      return { ...gift, images };
    })
  );

  return NextResponse.json({ gifts: giftsWithImages });
}
