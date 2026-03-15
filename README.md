# 择礼 · Present Lab

AI 礼物推荐助手——告诉它送礼对象的信息，AI 为你挑选最合适的礼物并配上参考图片。

## 在线使用

> 部署完成后将链接填在这里，发给朋友直接打开即可使用，无需注册登录。

---

## 自行部署（仅开发者需要看）

### 环境变量

部署时需要在平台后台填入以下密钥：

| 变量名 | 说明 | 获取地址 |
|--------|------|----------|
| `DEEPSEEK_API_KEY` | AI 推荐引擎 | [platform.deepseek.com](https://platform.deepseek.com) |
| `PEXELS_API_KEY` | 图片来源 1 | [pexels.com/api](https://www.pexels.com/api) |
| `PIXABAY_API_KEY` | 图片来源 2 | [pixabay.com/api](https://pixabay.com/api) |

### Vercel 一键部署

1. Fork 本仓库
2. 进入 [vercel.com](https://vercel.com) → New Project → 选择该仓库
3. 在 Environment Variables 里填入上方三个密钥
4. 点击 Deploy，等待完成，获得访问链接

### 本地开发

```bash
git clone <repo-url>
cd gift-ai
npm install
cp .env.example .env.local   # 填入密钥
npm run dev                  # 访问 http://localhost:3000
```

## 技术栈

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · DeepSeek API · Pexels · Pixabay · Matter.js
