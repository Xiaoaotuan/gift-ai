"use client";
  import { useState } from "react";

  export default function Home() {
    const [form, setForm] = useState({
      target: "", budget: "", interests: "", occasion: "", mbti: "", zodiac: ""
    });
    const [gifts, setGifts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
      if (!form.target || !form.budget || !form.occasion) {
        alert("请至少填写送礼对象、预算和场景！");
        return;
      }
      setLoading(true);
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setGifts(data.gifts);
      setLoading(false);
    };

    return (
      <main className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center
  justify-center p-6">
        <div className="bg-white rounded-3xl shadow-lg p-8 w-full max-w-lg">
          <h1 className="text-3xl font-bold text-center text-purple-600 mb-2">🎁 AI送礼助手</h1>
          <p className="text-center text-gray-400 mb-8
  text-sm">告诉我对方的信息，AI帮你选出最合适的礼物</p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">送礼对象</label>
              <select className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700
  focus:outline-none focus:ring-2 focus:ring-purple-300"
                onChange={e => setForm({...form, target: e.target.value})}>
                <option value="">请选择关系</option>
                <option>朋友</option><option>父母</option><option>恋人</option>
                <option>同事</option><option>兄弟姐妹</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">预算范围</label>
              <select className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700
  focus:outline-none focus:ring-2 focus:ring-purple-300"
                onChange={e => setForm({...form, budget: e.target.value})}>
                <option value="">请选择预算</option>
                <option>50元以内</option><option>50-100元</option><option>100-300元</option>
                <option>300-500元</option><option>500元以上</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">兴趣爱好</label>
              <input type="text" placeholder="例如：喜欢运动、爱看书、喜欢做饭..."
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700
  focus:outline-none focus:ring-2 focus:ring-purple-300"
                onChange={e => setForm({...form, interests: e.target.value})} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">送礼场景</label>
              <select className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700
  focus:outline-none focus:ring-2 focus:ring-purple-300"
                onChange={e => setForm({...form, occasion: e.target.value})}>
                <option value="">请选择场景</option>
                <option>生日</option><option>节日（春节/中秋等）</option><option>情人节</option>
                <option>毕业纪念</option><option>感谢答谢</option><option>日常惊喜</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">MBTI <span
  className="text-gray-400 font-normal">（选填）</span></label>
              <select className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700
  focus:outline-none focus:ring-2 focus:ring-purple-300"
                onChange={e => setForm({...form, mbti: e.target.value})}>
                <option value="">不知道/跳过</option>
                <option>INTJ</option><option>INTP</option><option>ENTJ</option><option>ENTP</option>
                <option>INFJ</option><option>INFP</option><option>ENFJ</option><option>ENFP</option>
                <option>ISTJ</option><option>ISFJ</option><option>ESTJ</option><option>ESFJ</option>
                <option>ISTP</option><option>ISFP</option><option>ESTP</option><option>ESFP</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">星座 <span
  className="text-gray-400 font-normal">（选填）</span></label>
              <select className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-700
  focus:outline-none focus:ring-2 focus:ring-purple-300"
                onChange={e => setForm({...form, zodiac: e.target.value})}>
                <option value="">不知道/跳过</option>

  <option>白羊座</option><option>金牛座</option><option>双子座</option><option>巨蟹座</option>

  <option>狮子座</option><option>处女座</option><option>天秤座</option><option>天蝎座</option>

  <option>射手座</option><option>摩羯座</option><option>水瓶座</option><option>双鱼座</option>
              </select>
            </div>

            <button onClick={handleSubmit} disabled={loading}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-purple-300 text-white
  font-bold py-4 rounded-xl text-lg transition-colors mt-2">
              {loading ? "AI思考中..." : "🎁 帮我选礼物"}
            </button>
          </div>

          {/* 推荐结果 */}
          {gifts.length > 0 && (
            <div className="mt-8 space-y-4">
              <h2 className="text-xl font-bold text-gray-700">为你推荐 ✨</h2>
              {gifts.map((gift, i) => (
                <div key={i} className="border border-purple-100 rounded-2xl p-5 bg-purple-50">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-800 text-lg">{gift.name}</h3>
                    <span className="text-purple-600 font-medium text-sm">{gift.price}</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{gift.reason}</p>
                  <a href={`https://s.taobao.com/search?q=${encodeURIComponent(gift.keyword)}`}
                    target="_blank"
                    className="inline-block bg-orange-400 hover:bg-orange-500 text-white text-sm
  font-medium px-4 py-2 rounded-lg transition-colors">
                    去淘宝搜索 →
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    );
  }