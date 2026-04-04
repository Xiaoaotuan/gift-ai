"use client";
import { useState, useRef, useEffect, useCallback } from "react";

const STYLE_PRESETS = ["搞怪沙雕", "小众高级", "实用主义", "浪漫温馨", "科技感", "文艺清新", "萌系可爱", "仪式感满满"];

const FALLING_SHAPES = [
  { text: "送礼对象", color: "#FF6B6B", textColor: "#fff",    type: "circle",   rot: -8 },
  { text: "性别",     color: "#FF9F43", textColor: "#fff",    type: "triangle", rot:  5 },
  { text: "预算范围", color: "#F9CA24", textColor: "#5c4400", type: "pentagon", rot: -3 },
  { text: "兴趣爱好", color: "#48DBFB", textColor: "#004d6e", type: "square",   rot:  7 },
  { text: "送礼场景", color: "#FF9FF3", textColor: "#6b006b", type: "triangle", rot: -6 },
  { text: "礼物风格", color: "#54A0FF", textColor: "#fff",    type: "pentagon", rot:  4 },
  { text: "MBTI",     color: "#5F27CD", textColor: "#fff",    type: "rounded",  rot: -2 },
  { text: "星座",     color: "#1DD1A1", textColor: "#004d37", type: "circle",   rot:  9 },
];

// ─────────────────────────────────────────────────────────────
// 子选项数据 & 字段映射
// ─────────────────────────────────────────────────────────────
type BodyPos = { x: number; y: number; angle: number };

const SHAPE_SUB_OPTIONS: Array<Array<{ label: string; value: string }>> = [
  // 0 送礼对象
  [{ label:"朋友",value:"朋友"},{ label:"父母",value:"父母"},{ label:"恋人",value:"恋人"},{ label:"同事",value:"同事"},{ label:"兄弟姐妹",value:"兄弟姐妹"},{ label:"自定义",value:"__custom__"},{ label:"跳过",value:""}],
  // 1 性别
  [{ label:"男",value:"男"},{ label:"女",value:"女"},{ label:"不透露",value:""},{ label:"自定义",value:"__custom__"}],
  // 2 预算范围
  [{ label:"¥100以内",value:"100元以内"},{ label:"¥100-300",value:"100-300元"},{ label:"¥300-500",value:"300-500元"},{ label:"¥500-1000",value:"500-1000元"},{ label:"¥1000-2000",value:"1000-2000元"},{ label:"¥2000+",value:"2000元以上"},{ label:"自定义",value:"__custom__"}],
  // 3 兴趣爱好
  [{ label:"运动健身",value:"运动健身"},{ label:"读书学习",value:"读书学习"},{ label:"旅行摄影",value:"旅行摄影"},{ label:"游戏电竞",value:"游戏电竞"},{ label:"音乐艺术",value:"音乐艺术"},{ label:"美食烹饪",value:"美食烹饪"},{ label:"电影追剧",value:"电影追剧"},{ label:"手工DIY",value:"手工DIY"},{ label:"自定义",value:"__custom__"},{ label:"跳过",value:""}],
  // 4 送礼场景
  [{ label:"生日",value:"生日"},{ label:"节日",value:"节日（春节/中秋等）"},{ label:"情人节",value:"情人节"},{ label:"毕业纪念",value:"毕业纪念"},{ label:"感谢答谢",value:"感谢答谢"},{ label:"日常惊喜",value:"日常惊喜"},{ label:"自定义",value:"__custom__"},{ label:"跳过",value:""}],
  // 5 礼物风格
  [{ label:"搞怪沙雕",value:"搞怪沙雕"},{ label:"小众高级",value:"小众高级"},{ label:"实用主义",value:"实用主义"},{ label:"浪漫温馨",value:"浪漫温馨"},{ label:"科技感",value:"科技感"},{ label:"文艺清新",value:"文艺清新"},{ label:"萌系可爱",value:"萌系可爱"},{ label:"仪式感",value:"仪式感满满"},{ label:"自定义",value:"__custom__"},{ label:"跳过",value:""}],
  // 6 MBTI
  [{ label:"INTJ",value:"INTJ"},{ label:"INTP",value:"INTP"},{ label:"ENTJ",value:"ENTJ"},{ label:"ENTP",value:"ENTP"},{ label:"INFJ",value:"INFJ"},{ label:"INFP",value:"INFP"},{ label:"ENFJ",value:"ENFJ"},{ label:"ENFP",value:"ENFP"},{ label:"ISTJ",value:"ISTJ"},{ label:"ISFJ",value:"ISFJ"},{ label:"ESTJ",value:"ESTJ"},{ label:"ESFJ",value:"ESFJ"},{ label:"ISTP",value:"ISTP"},{ label:"ISFP",value:"ISFP"},{ label:"ESTP",value:"ESTP"},{ label:"ESFP",value:"ESFP"},{ label:"自定义",value:"__custom__"},{ label:"跳过",value:""}],
  // 7 星座
  [{ label:"白羊",value:"白羊座"},{ label:"金牛",value:"金牛座"},{ label:"双子",value:"双子座"},{ label:"巨蟹",value:"巨蟹座"},{ label:"狮子",value:"狮子座"},{ label:"处女",value:"处女座"},{ label:"天秤",value:"天秤座"},{ label:"天蝎",value:"天蝎座"},{ label:"射手",value:"射手座"},{ label:"摩羯",value:"摩羯座"},{ label:"水瓶",value:"水瓶座"},{ label:"双鱼",value:"双鱼座"},{ label:"自定义",value:"__custom__"},{ label:"跳过",value:""}],
];

const SHAPE_FIELD_KEYS = ["target","gender","budget","interests","occasion","style","mbti","zodiac"] as const;

// ─────────────────────────────────────────────────────────────
// 物理坠落组件：Matter.js 驱动，390×844 竖屏基准
// ─────────────────────────────────────────────────────────────
function PhysicsShapes({ onSettle }: { onSettle?: (pos: BodyPos[]) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // ── 画布尺寸（基准 390×844，HiDPI 适配）
    const W = 390, H = 844;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width  = `${W}px`;
    canvas.style.height = `${H}px`;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    let animId = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];

    import("matter-js").then((M: any) => {
      const { Engine, Bodies, Body, Composite } = M;

      // ── 1. Physics world ──────────────────────────────────
      const engine = Engine.create({
        gravity: { x: 0, y: 1.5 },
        enableSleeping: true,
      });

      // ── 2. 边界刚体（地面 + 左右墙）─────────────────────
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, H + 30, W + 200, 60,
          { isStatic: true, friction: 0.8, restitution: 0.1 }),
        Bodies.rectangle(-30, H / 2, 60, H * 3, { isStatic: true }),
        Bodies.rectangle(W + 30, H / 2, 60, H * 3, { isStatic: true }),
      ]);

      // ── 3. 形状刚体生成 ───────────────────────────────────
      //   关键参数（方便微调）：
      const GRAVITY       = 1.5;   // engine.gravity.y（已设置）
      const RESTITUTION   = 0.25;  // 回弹系数
      const FRICTION      = 0.5;   // 表面摩擦
      const FRICTION_AIR  = 0.018; // 空气阻力
      const DENSITY       = 0.002; // 密度
      const ANG_VEL_RANGE = 0.08;  // 初始角速度 ±
      const X_JITTER      = 50;    // x 轴随机偏移 ±px
      const DROP_INTERVAL = 280;   // 掉落时间间隔 ms
      const SZ            = 96;    // 半尺寸（192px 形状的半径/半边长）
      void GRAVITY; // suppress unused warning

      const physOpts = {
        restitution: RESTITUTION,
        friction:    FRICTION,
        frictionAir: FRICTION_AIR,
        density:     DENSITY,
      };

      const bodies = FALLING_SHAPES.map((item, i) => {
        // 左列中心 99px，右列中心 291px
        const colX   = i % 2 === 0 ? 99 : 291;
        const startX = colX + (Math.random() - 0.5) * X_JITTER;
        const startY = -SZ * 2 - Math.random() * 100;
        let b: any;
        if      (item.type === "circle")   b = Bodies.circle(startX, startY, SZ, physOpts);
        else if (item.type === "triangle") b = Bodies.polygon(startX, startY, 3, SZ * 1.12, physOpts);
        else if (item.type === "pentagon") b = Bodies.polygon(startX, startY, 5, SZ,        physOpts);
        else                               b = Bodies.rectangle(startX, startY, SZ * 2, SZ * 2, physOpts);
        Body.setAngle(b, (Math.random() - 0.5) * Math.PI * 0.5);
        Body.setAngularVelocity(b, (Math.random() - 0.5) * ANG_VEL_RANGE);
        return b;
      });

      // ── 4. 错峰掉落 ───────────────────────────────────────
      const addedSet = new Set<number>();
      bodies.forEach((b, i) => {
        timers.push(setTimeout(() => {
          Composite.add(engine.world, b);
          addedSet.add(b.id);
        }, 200 + i * DROP_INTERVAL));
      });
      // 最长保底停止 + 触发 onSettle
      timers.push(setTimeout(() => {
        cancelAnimationFrame(animId);
        if (!settled) {
          settled = true;
          onSettle?.(bodies.map((b: any) => ({ x: b.position.x, y: b.position.y, angle: b.angle })));
        }
      }, 9000));

      // ── 5. 绘制辅助 ───────────────────────────────────────
      const drawRegularPolygon = (sides: number, r: number) => {
        ctx.beginPath();
        for (let j = 0; j < sides; j++) {
          const a = (j * 2 * Math.PI / sides) - Math.PI / 2;
          j === 0
            ? ctx.moveTo(r * Math.cos(a), r * Math.sin(a))
            : ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
        }
        ctx.closePath();
      };
      const drawRoundedRect = (size: number, r: number) => {
        const [x, y, s] = [-size / 2, -size / 2, size];
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + s, y,     x + s, y + s, r);
        ctx.arcTo(x + s, y + s, x,     y + s, r);
        ctx.arcTo(x,     y + s, x,     y,     r);
        ctx.arcTo(x,     y,     x + s, y,     r);
        ctx.closePath();
      };

      // ── 6. 渲染循环 ───────────────────────────────────────
      let lastTs = performance.now();
      const loop = (now: number) => {
        Engine.update(engine, Math.min(now - lastTs, 50));
        lastTs = now;
        ctx.clearRect(0, 0, W, H);

        FALLING_SHAPES.forEach((item, i) => {
          const b = bodies[i];
          if (!addedSet.has(b.id)) return;

          ctx.save();
          ctx.translate(b.position.x, b.position.y);
          ctx.rotate(b.angle);

          // 阴影
          ctx.shadowColor    = "rgba(0,0,0,0.18)";
          ctx.shadowBlur     = 14;
          ctx.shadowOffsetY  = 5;
          ctx.fillStyle      = item.color;

          switch (item.type) {
            case "circle":
              ctx.beginPath();
              ctx.arc(0, 0, SZ, 0, Math.PI * 2);
              ctx.fill();
              break;
            case "rounded":
              drawRoundedRect(SZ * 2, 18);
              ctx.fill();
              break;
            case "square":
              ctx.fillRect(-SZ, -SZ, SZ * 2, SZ * 2);
              break;
            case "triangle":
              drawRegularPolygon(3, SZ * 1.12);
              ctx.fill();
              break;
            case "pentagon":
              drawRegularPolygon(5, SZ);
              ctx.fill();
              break;
          }

          // 文字（重置阴影，避免文字虚化）
          ctx.shadowColor   = "transparent";
          ctx.shadowBlur    = 0;
          ctx.shadowOffsetY = 0;
          ctx.fillStyle     = item.textColor;
          ctx.font          = `800 ${item.text.length > 3 ? 24 : 30}px Arial, sans-serif`;
          ctx.textAlign     = "center";
          ctx.textBaseline  = "middle";
          ctx.fillText(item.text, 0, item.type === "triangle" ? 22 : 0);

          ctx.restore();
        });

        // 全部入睡后停止循环，触发 onSettle
        const living = (Composite.allBodies(engine.world) as any[]).filter(b => !b.isStatic);
        const allSleep = living.length > 0 && living.every(b => b.isSleeping);
        if (!allSleep) {
          animId = requestAnimationFrame(loop);
        } else if (!settled) {
          settled = true;
          onSettle?.(bodies.map((b: any) => ({ x: b.position.x, y: b.position.y, angle: b.angle })));
        }
      };
      let settled = false;
      animId = requestAnimationFrame(loop);

      // 存供 cleanup
      (canvas as any)._matterCleanup = () => {
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      };
    });

    return () => {
      cancelAnimationFrame(animId);
      timers.forEach(clearTimeout);
      (canvas as any)._matterCleanup?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        top: 0,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 25,
        pointerEvents: "none",
        display: "block",
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────
// 交互形状层：物理稳定后替换 canvas 成为可点击 DOM 层
// ─────────────────────────────────────────────────────────────
function InteractiveShapes({
  positions,
  selections,
  onShapeClick,
}: {
  positions: BodyPos[];
  selections: string[];
  onShapeClick: (idx: number, originX: number, originY: number) => void;
}) {
  // canvas 负责所有视觉渲染，DOM 层只放透明点击热区 + 选中徽章
  // 热区以物理重心为旋转锚点，与 canvas 坐标系完全一致，不引入任何二次排布
  if (positions.length === 0) return null;
  const SZ = 96;
  return (
    <div style={{
      position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
      width: "390px", height: "844px", overflow: "visible", zIndex: 30,
      pointerEvents: "none", // 容器本身不拦截事件，只让子元素响应
    }}>
      {FALLING_SHAPES.map((item, i) => {
        const pos = positions[i];
        if (!pos) return null;
        const selected = selections[i];
        return (
          <div
            key={i}
            onClick={() => {
              const containerLeft = Math.max(0, (window.innerWidth - 390) / 2);
              onShapeClick(i, containerLeft + pos.x, pos.y);
            }}
            style={{
              position: "absolute",
              // 热区中心 = 物理重心 = canvas 绘制原点
              // canvas 以 b.position 为 ctx.translate 原点，SZ=96 是形状半径
              left: pos.x - SZ,
              top: pos.y - SZ,
              width: SZ * 2,
              height: SZ * 2,
              cursor: "pointer",
              transform: `rotate(${pos.angle}rad)`,
              transformOrigin: "50% 50%", // 50%/50% = (96px,96px) = 物理重心
              pointerEvents: "auto",
              // 透明，不遮挡 canvas 的视觉渲染
              backgroundColor: "transparent",
            }}
          >
            {/* 已选中：仅 ✓ 徽章，无灰色蒙层 */}
            {selected && (
              <div style={{
                position: "absolute", bottom: 8, right: 8,
                width: 28, height: 28,
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.95)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.8rem", fontWeight: "700",
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
              }}>✓</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 展开覆层：全屏颜色 + 泡泡选项
// ─────────────────────────────────────────────────────────────
function ExpandedOverlay({
  idx,
  originX,
  originY,
  selections,
  onSelect,
  onDismiss,
}: {
  idx: number;
  originX: number;
  originY: number;
  selections: string[];
  onSelect: (value: string) => void;
  onDismiss: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [contentVisible, setContentVisible] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [customVal, setCustomVal] = useState("");
  const customInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // 第一帧触发圆形扩展
    const id = requestAnimationFrame(() => {
      setExpanded(true);
      // 扩展完成后再显示内容
      setTimeout(() => setContentVisible(true), 380);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const item = FALLING_SHAPES[idx];
  const options = SHAPE_SUB_OPTIONS[idx];
  const currentValue = selections[idx];

  const collapse = (cb: () => void) => {
    setContentVisible(false);
    setExpanded(false);
    setTimeout(cb, 420);
  };
  const handleDismiss = () => collapse(onDismiss);
  const handleSelect  = (value: string) => {
    if (value === "__custom__") {
      setCustomMode(true);
      setTimeout(() => customInputRef.current?.focus(), 80);
      return;
    }
    collapse(() => onSelect(value));
  };
  const handleCustomConfirm = () => {
    const v = customVal.trim();
    if (!v) return;
    collapse(() => onSelect(v));
  };

  // clip-path 从形状中心的小圆扩展到覆盖全屏
  const clipStart = `circle(96px at ${originX}px ${originY}px)`;
  const clipEnd   = `circle(200% at ${originX}px ${originY}px)`;

  return (
    <div
      onClick={handleDismiss}
      style={{
        position: "fixed", inset: 0, zIndex: 50,
        backgroundColor: item.color,
        clipPath: expanded ? clipEnd : clipStart,
        transition: "clip-path 0.42s cubic-bezier(0.4, 0, 0.2, 1)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "40px 20px",
        overflowY: "auto",
      }}
    >
      {/* 内容区（clip 扩展完成后淡入）*/}
      <div style={{
        opacity: contentVisible ? 1 : 0,
        transition: "opacity 0.22s ease",
        display: "flex", flexDirection: "column", alignItems: "center",
        width: "100%",
      }} onClick={e => e.stopPropagation()}>

        {/* 标题 */}
        <div style={{
          color: item.textColor, fontSize: "2.2rem", fontWeight: "800",
          marginBottom: "36px", userSelect: "none",
          fontFamily: "Arial, sans-serif",
          textShadow: "0 2px 8px rgba(0,0,0,0.12)",
        }}>
          {item.text}
        </div>

        {/* 自定义输入模式 */}
        {customMode ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", width: "100%", maxWidth: "300px" }}>
            <input
              ref={customInputRef}
              value={customVal}
              onChange={e => setCustomVal(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleCustomConfirm()}
              placeholder="输入你的兴趣爱好…"
              maxLength={30}
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.28)",
                border: `2px solid rgba(255,255,255,0.7)`,
                color: item.textColor,
                padding: "12px 20px",
                borderRadius: "999px",
                fontSize: "1rem",
                fontWeight: "600",
                fontFamily: "Arial, sans-serif",
                textAlign: "center",
                outline: "none",
              }}
            />
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={handleCustomConfirm}
                disabled={!customVal.trim()}
                style={{
                  background: customVal.trim() ? "rgba(0,0,0,0.28)" : "rgba(0,0,0,0.1)",
                  border: `2px solid ${item.textColor}`,
                  color: item.textColor,
                  padding: "10px 28px",
                  borderRadius: "999px",
                  fontSize: "1rem",
                  fontWeight: "700",
                  cursor: customVal.trim() ? "pointer" : "default",
                  fontFamily: "Arial, sans-serif",
                  opacity: customVal.trim() ? 1 : 0.5,
                  transition: "opacity 0.15s",
                }}
              >确认</button>
              <button
                onClick={() => setCustomMode(false)}
                style={{
                  background: "rgba(0,0,0,0.14)", border: "none",
                  color: item.textColor, padding: "10px 20px", borderRadius: "999px",
                  fontSize: "0.9rem", cursor: "pointer", fontFamily: "Arial, sans-serif",
                }}
              >← 返回</button>
            </div>
          </div>
        ) : (
          <>
            {/* 泡泡网格 */}
            <div style={{
              display: "flex", flexWrap: "wrap", gap: "12px",
              justifyContent: "center", maxWidth: "340px",
            }}>
              {options.map((opt, j) => {
                const isActive = currentValue === opt.value;
                return (
                  <button
                    key={j}
                    onClick={() => handleSelect(opt.value)}
                    style={{
                      background: isActive ? "rgba(0,0,0,0.28)" : "rgba(255,255,255,0.28)",
                      border: `2px solid ${isActive ? item.textColor : "rgba(255,255,255,0.7)"}`,
                      color: item.textColor,
                      padding: "10px 22px",
                      borderRadius: "999px",
                      fontSize: "1rem",
                      fontWeight: "700",
                      cursor: "pointer",
                      fontFamily: "Arial, sans-serif",
                      opacity: contentVisible ? 0 : 0,
                      animation: contentVisible ? `bubbleIn 0.3s cubic-bezier(0.34,1.56,0.64,1) ${j * 0.05}s forwards` : "none",
                      transition: "background 0.15s, border 0.15s",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* 返回 */}
            <button
              onClick={handleDismiss}
              style={{
                marginTop: "40px", background: "rgba(0,0,0,0.14)", border: "none",
                color: item.textColor, padding: "10px 28px", borderRadius: "999px",
                fontSize: "0.9rem", cursor: "pointer", fontFamily: "Arial, sans-serif",
                opacity: contentVisible ? 0 : 0,
                animation: contentVisible ? `bubbleIn 0.3s ease ${options.length * 0.05 + 0.06}s forwards` : "none",
              }}
            >
              ← 返回
            </button>
          </>
        )}
      </div>{/* /内容区 */}
    </div>
  );
}

const RAW_ART = `================::================================
==============:-----:=============================
=============--====:-:============================
============-:=======-:===========================
============-=========-===========================
===========::===:===:=-:==:--=====================
===========-:=========-:==-=::====================
===========-=====::::=-::--=::===============:-:==
===========-======::==-=---=:-============..-.-.==
===========-==========-:--:=::=:------:==:.-..-.:=
===========-=====---::::-:==-============:.----.:=
===========-=====:::-----::-:===::::::====.----.==
===========-======:::===:--.:=============:.--.:==
===========-======::.----:=:-==::::::::====:..:===
===========-========-===::-=-===============::====
===========-========-===:--=-=====================
==========:-========-====-:=-=====================
==========::=======::====:-:-=====================
==========-========-:=====:-======================
=========:-========-==============================
=========::=======:-:::===========================
=========-:========:----:=========================
=========-:============:-=========================
===:--===-:==::-----:==:-=========================
===-::---.==--:::=::-==-:=========================
==-:=:::::==-=======-:=-:=========================
==-----:::::-=======-:=:--:=======================
===::==:----========:-::::-=======================
=====================:----:=======================`;

export default function Home() {
  const [phase, setPhase] = useState<"cover" | "form" | "loading" | "results">("cover");
  const [progress, setProgress] = useState(0);
  const [fieldsVisible, setFieldsVisible] = useState(false);
  const [form, setForm] = useState({
    target: "", gender: "", budget: "", interests: "", occasion: "", mbti: "", zodiac: "",
  });
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [customStyle, setCustomStyle] = useState("");
  const [gifts, setGifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const marqueeContainerRef = useRef<HTMLDivElement>(null);
  const [titleOffset, setTitleOffset] = useState(0);
  const [marqueePeriod, setMarqueePeriod] = useState(512);
  const [circlePos, setCirclePos] = useState({ x: 0, y: 0 });
  const [circleVisible, setCircleVisible] = useState(false);
  const titleRef = useRef<HTMLDivElement>(null);
  const [physicsSettled, setPhysicsSettled] = useState(false);
  const [bodyPositions, setBodyPositions] = useState<BodyPos[]>([]);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [expandedOrigin, setExpandedOrigin] = useState({ x: 195, y: 422 });
  const [shapeSelections, setShapeSelections] = useState<string[]>(Array(8).fill(""));

  // ── 多模态 & 多轮对话状态 ─────────────────────────────────
  const [uploadedImage, setUploadedImage] = useState<string>("");      // base64
  const [imagePreview, setImagePreview]   = useState<string>("");      // object URL
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [voiceActive, setVoiceActive]           = useState(false);     // 表单语音录制中
  const [voiceTranscript, setVoiceTranscript]   = useState("");        // 实时转录
  const voiceTranscriptRef = useRef("");                               // ref 供 onend 读取
  const [refineInput, setRefineInput]           = useState("");        // 结果页精炼输入
  const [refineVoiceActive, setRefineVoiceActive] = useState(false);   // 结果页语音录制中

  // 多轮对话记忆：记录推荐历史、用户否定和积累约束
  const [conversationHistory, setConversationHistory] = useState<{
    recommendations: string[];
    rejections: Array<{ name: string; reason: string }>;
    constraints: string[];
  }>({ recommendations: [], rejections: [], constraints: [] });

  useEffect(() => {
    const el = resultsRef.current;
    if (!el) return;
    const onScroll = () => setTitleOffset(el.scrollTop);
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, [phase]);

  useEffect(() => {
    if (phase === "results" && marqueeContainerRef.current) {
      setMarqueePeriod(marqueeContainerRef.current.offsetWidth);
    }
  }, [phase]);

  const handleTitleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!titleRef.current) return;
    const rect = titleRef.current.getBoundingClientRect();
    setCirclePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleEnter = useCallback(() => {
    setPhase("form");
    setTimeout(() => setFieldsVisible(true), 700);
  }, []);

  // ── 封面上拖进入：整页跟随拖拽向上移动，露出下方选项页 ─────
  const coverDragRef = useRef({ startY: 0, dragging: false, triggered: false });
  const [coverDragY, setCoverDragY]   = useState(0);     // 封面已上移 px
  const [coverFlying, setCoverFlying] = useState(false); // 正在飞离动画中

  const onCoverDown = useCallback((e: React.PointerEvent) => {
    if (coverDragRef.current.triggered) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    coverDragRef.current.startY   = e.clientY;
    coverDragRef.current.dragging = true;
  }, []);

  const onCoverMove = useCallback((e: React.PointerEvent) => {
    const d = coverDragRef.current;
    if (!d.dragging || d.triggered) return;
    const dy = d.startY - e.clientY; // 正值 = 向上
    if (dy <= 0) { setCoverDragY(0); return; }
    // 超过 200px 后加阻尼，避免拉太快
    const visual = dy < 200 ? dy : 200 + (dy - 200) * 0.25;
    setCoverDragY(visual);
    const threshold = Math.min(window.innerHeight * 0.28, 160);
    if (dy >= threshold) {
      d.triggered = true;
      d.dragging  = false;
      setCoverFlying(true);
      setTimeout(handleEnter, 460); // 等飞离动画播完再切 phase
    }
  }, [handleEnter]);

  const onCoverUp = useCallback(() => {
    const d = coverDragRef.current;
    if (d.triggered) return;
    d.dragging = false;
    setCoverDragY(0); // CSS transition 驱动回弹
  }, []);

  const handlePhysicsSettle = useCallback((pos: BodyPos[]) => {
    setBodyPositions(pos);
    setPhysicsSettled(true);
  }, []);

  const handleShapeClick = useCallback((idx: number, originX: number, originY: number) => {
    setExpandedOrigin({ x: originX, y: originY });
    setExpandedIdx(idx);
  }, []);

  const handleSubSelect = useCallback((value: string) => {
    if (expandedIdx === null) return;
    const key = SHAPE_FIELD_KEYS[expandedIdx];
    if (key === "style") {
      setSelectedStyles(value ? [value] : []);
    } else {
      setForm(prev => ({ ...prev, [key]: value }));
    }
    setShapeSelections(prev => { const n = [...prev]; n[expandedIdx] = value; return n; });
    setExpandedIdx(null);
  }, [expandedIdx]);

  const fetchGifts = useCallback(async (exclude: string[], feedback?: string) => {
    const styleValue = [...selectedStyles, customStyle].filter(Boolean).join("、");
    const body: Record<string, any> = { ...form, style: styleValue, exclude };
    if (uploadedImage) body.imageBase64 = uploadedImage;
    if (feedback)      body.feedback    = feedback;
    if (conversationHistory.recommendations.length > 0) body.history = conversationHistory;

    const res = await fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    // 更新多轮记忆：追加本次推荐名 + 新提取的约束
    if (data.gifts?.length) {
      setConversationHistory(prev => ({
        ...prev,
        recommendations: [...prev.recommendations, ...data.gifts.map((g: any) => g.name)],
        constraints: [...prev.constraints, ...(data.newConstraints || [])],
      }));
    }

    return data.gifts as any[];
  }, [form, selectedStyles, customStyle, uploadedImage, conversationHistory]);

  // ── 图片上传：压缩到 512px 后转 base64 ─────────────────────
  const handleImageUpload = useCallback((file: File) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      const MAX = 512;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const w = Math.round(img.width  * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
      const b64 = canvas.toDataURL("image/jpeg", 0.82).replace(/^data:image\/jpeg;base64,/, "");
      setUploadedImage(b64);
      setImagePreview(objectUrl);
    };
    img.src = objectUrl;
  }, []);

  // ── 表单页语音输入：录音 → 提取画像 → 自动填充表单 ─────────
  const startVoiceInput = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("请使用 Chrome 或 Edge 浏览器以支持语音输入"); return; }
    const recognition = new SR();
    recognition.lang = "zh-CN";
    recognition.continuous = false;
    recognition.interimResults = true;

    setVoiceActive(true);
    setVoiceTranscript("");

    recognition.onresult = (e: any) => {
      const text = Array.from(e.results as any[])
        .map((r: any) => r[0].transcript).join("");
      setVoiceTranscript(text);
      voiceTranscriptRef.current = text;
    };

    recognition.onend = async () => {
      setVoiceActive(false);
      const finalText = voiceTranscriptRef.current;
      if (!finalText.trim()) return;

      // 调用 extract-profile 接口提取结构化字段
      try {
        const res = await fetch("/api/extract-profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: finalText }),
        });
        const { profile } = await res.json();

        // 自动填充表单（只覆盖非空字段）
        setForm(prev => ({
          target:    profile.target    || prev.target,
          gender:    profile.gender    || prev.gender,
          budget:    profile.budget    || prev.budget,
          interests: profile.interests || prev.interests,
          occasion:  profile.occasion  || prev.occasion,
          mbti:      profile.mbti      || prev.mbti,
          zodiac:    profile.zodiac    || prev.zodiac,
        }));
        if (profile.style) setSelectedStyles([profile.style]);

        // 同步更新形状选中状态
        const keys = ["target","gender","budget","interests","occasion","style","mbti","zodiac"];
        setShapeSelections(prev => {
          const next = [...prev];
          keys.forEach((k, i) => {
            const val = k === "style" ? profile.style : (profile as any)[k];
            if (val) next[i] = val;
          });
          return next;
        });
      } catch { /* 静默失败，保留已有表单值 */ }
    };

    recognition.onerror = () => setVoiceActive(false);
    recognition.start();
  }, []);

  // ── 结果页语音精炼 ────────────────────────────────────────────
  const startRefineVoice = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("请使用 Chrome 或 Edge 浏览器"); return; }
    const recognition = new SR();
    recognition.lang = "zh-CN";
    recognition.continuous = false;
    recognition.interimResults = true;
    setRefineVoiceActive(true);
    recognition.onresult = (e: any) => {
      const text = Array.from(e.results as any[]).map((r: any) => r[0].transcript).join("");
      setRefineInput(text);
    };
    recognition.onend = () => setRefineVoiceActive(false);
    recognition.onerror = () => setRefineVoiceActive(false);
    recognition.start();
  }, []);

  // ── 结果精炼：带 feedback 重新生成 ────────────────────────────
  const handleRefine = useCallback(async (feedback: string) => {
    if (!feedback.trim()) return;
    setRefineInput("");
    setLoading(true);
    setHasMore(false);
    setGifts([]);
    setProgress(0);
    setPhase("loading");

    const timer = setInterval(() => {
      setProgress(prev => prev >= 88 ? prev : Math.min(prev + Math.random() * 10 + 3, 88));
    }, 280);

    try {
      const newGifts = await fetchGifts(gifts.map(g => g.name), feedback);
      clearInterval(timer);
      setProgress(100);
      setTimeout(() => {
        setGifts(newGifts);
        setPhase("results");
        setHasMore(true);
        setLoading(false);
      }, 800);
    } catch {
      clearInterval(timer);
      setPhase("results");
      setLoading(false);
    }
  }, [fetchGifts, gifts]);

  const handleSubmit = async () => {
    if (!form.target || !form.budget || !form.occasion) {
      alert("请至少填写送礼对象、预算和场景！");
      return;
    }
    setLoading(true);
    setHasMore(false);
    setGifts([]);
    setProgress(0);
    setPhase("loading");

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        return Math.min(prev + Math.random() * 10 + 3, 88);
      });
    }, 280);

    try {
      const newGifts = await fetchGifts([]);
      clearInterval(timer);
      setProgress(100);
      setTimeout(() => {
        setGifts(newGifts);
        setPhase("results");
        setHasMore(true);
        setLoading(false);
      }, 800);
    } catch (err) {
      console.error("推荐失败:", err);
      clearInterval(timer);
      setPhase("form");
      setLoading(false);
    }
  };

  const loadMore = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    const newGifts = await fetchGifts(gifts.map((g) => g.name));
    setGifts((prev) => [...prev, ...newGifts]);
    setLoading(false);
  }, [loading, gifts, fetchGifts]);

  useEffect(() => {
    if (!hasMore || gifts.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) loadMore();
      },
      { threshold: 0.1 }
    );
    if (bottomRef.current) observer.observe(bottomRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, gifts.length, loadMore]);

  const toggleStyle = (style: string) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const field = (index: number): React.CSSProperties => ({
    animationDelay: `${index * 0.08}s`,
  });

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ backgroundColor: "#F5EDD6" }}>
      <style>{`
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(28px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .field-animate {
          opacity: 0;
          animation: slideUpFade 0.5s ease forwards;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes armPulse {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(3px); }
        }
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes bubbleIn {
          from { opacity: 0; transform: scale(0.4) translateY(12px); }
          to   { opacity: 1; transform: scale(1)   translateY(0);    }
        }
        /* 加载页入场：半圆从底部中心扩展至全屏 */
        @keyframes circleExpand {
          from { clip-path: circle(0% at 50% 100%); }
          to   { clip-path: circle(150% at 50% 100%); }
        }
        @keyframes fadeInContent {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Caveat:wght@600&display=swap');
      `}</style>
      <style>{`
        .title-char {
          position: relative;
          display: inline-block;
          cursor: default;
          transition: color 0.25s ease;
          z-index: 0;
        }
        .title-char::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0);
          width: 1.3em;
          height: 1.3em;
          border-radius: 50%;
          background-color: #E0C98A;
          transition: transform 0.25s ease;
          z-index: -1;
        }
        .title-char:hover {
          color: #8FCC98;
        }
        .title-char:hover::before {
          transform: translate(-50%, -50%) scale(1);
        }
      `}</style>

      {/* 封面页 — 整页跟随拖拽向上位移 */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{
          backgroundColor: "#F5EDD6",
          zIndex: phase === "cover" ? 10 : 1,
          transform: coverFlying
            ? "translateY(-100vh)"
            : `translateY(-${coverDragY}px)`,
          transition: coverFlying
            ? "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)"
            : coverDragRef.current.dragging
              ? "none"
              : "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
          willChange: "transform",
        }}
      >
        <div
          ref={titleRef}
          className="relative inline-block select-none mb-3"
          style={{ cursor: "default" }}
          onMouseMove={handleTitleMouseMove}
          onMouseEnter={() => setCircleVisible(true)}
          onMouseLeave={() => setCircleVisible(false)}
        >
          <div style={{
            position: "absolute",
            left: circlePos.x,
            top: circlePos.y,
            width: "100px",
            height: "100px",
            borderRadius: "50%",
            backgroundColor: "#DBBE7A",
            pointerEvents: "none",
            zIndex: 1,
            transform: `translate(-50%, -50%) scale(${circleVisible ? 1 : 0})`,
            transition: "transform 0.25s ease",
          }} />
          <h1
            className="font-bold text-stone-800"
            style={{ position: "relative", zIndex: 2, fontSize: "6rem", letterSpacing: "0.3em", paddingLeft: "0.3em", lineHeight: 1, fontFamily: "Georgia, serif" }}
          >
            择礼
          </h1>
          <h1
            className="font-bold"
            style={{
              position: "absolute", top: 0, left: 0,
              zIndex: 3,
              fontSize: "6rem", letterSpacing: "0.3em", paddingLeft: "0.3em", lineHeight: 1, fontFamily: "Georgia, serif",
              color: "#8B2020",
              clipPath: `circle(${circleVisible ? "50px" : "0px"} at ${circlePos.x}px ${circlePos.y}px)`,
              transition: "clip-path 0.25s ease",
              pointerEvents: "none",
            }}
          >
            择礼
          </h1>
        </div>
        <p className="text-stone-400 mb-20" style={{ letterSpacing: "0.55em", paddingLeft: "0.55em", fontSize: "0.7rem" }}>
          PRESENT LAB
        </p>
        {/* 拖拽把手：按住此处向上拖，整个封面随之上移 */}
        <div
          onPointerDown={onCoverDown}
          onPointerMove={onCoverMove}
          onPointerUp={onCoverUp}
          onPointerCancel={onCoverUp}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
            cursor: coverDragRef.current.dragging ? "grabbing" : "grab",
            userSelect: "none",
            touchAction: "none",
            WebkitUserSelect: "none",
            padding: "24px 40px",  // 扩大热区
          }}
        >
          {/* 上箭头 — 随拖拽距离增强 */}
          <span style={{
            fontSize: "1rem",
            color: coverDragY > 80 ? "#8B2020" : "#A89878",
            opacity: 0.5 + Math.min(coverDragY / 100, 0.5),
            transform: `translateY(${-Math.min(coverDragY * 0.08, 6)}px)`,
            transition: coverDragRef.current.dragging ? "color 0.15s" : "all 0.4s",
            display: "block",
          }}>↑</span>

          {/* 主文字 */}
          <span style={{
            letterSpacing: "0.2em",
            fontSize: "0.75rem",
            color: coverDragY > 80 ? "#6B3020" : "#A89878",
            transition: "color 0.2s",
          }}>
            {coverDragY > 80 ? "松手进入" : "开始探索"}
          </span>
        </div>
      </div>

      {/* 选项页 — 始终在封面 (z:10) 下方就位，封面被拖走后自然显现 */}
      <div
        className="absolute inset-0 overflow-y-auto"
        style={{
          backgroundColor: "#FAF7EE",
          zIndex: 5,
        }}
      >
        <div />
      </div>

      {/* 加载页 */}
      {phase === "loading" && (() => {
        const artLines = RAW_ART
          .replace(/=/g, ' ')
          .replace(/[^ \n]/g, '@')
          .split('\n')
          .map(line => line.slice(0, line.length - 10).trimEnd());
        const first = artLines.findIndex(l => l.trim());
        const last = artLines.length - 1 - [...artLines].reverse().findIndex(l => l.trim());
        const processedArt = '\n\n\n\n\n' + artLines.slice(first, last + 1).map(l => '                    ' + l).join('\n');
        return (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{
            backgroundColor: "#fdb706",
            zIndex: 50,
            animation: "circleExpand 0.52s cubic-bezier(0.25, 0.46, 0.45, 0.94) both",
            willChange: "clip-path",
          }}
        >
          {/* 内容在圆形展开完成后淡入 */}
          <div style={{
            display: "flex", alignItems: "center", gap: "28px",
            animation: "fadeInContent 0.3s ease 0.46s both",
          }}>

            {/* 字符小人 */}
            <pre
              style={{
                fontFamily: "monospace",
                fontSize: "5.6px",
                lineHeight: "0.7",
                color: "#ffffff",
                margin: 0,
                userSelect: "none",
                letterSpacing: "0",
              }}
            >{processedArt}</pre>

            {/* LOADING + 进度条，整体居中 */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>

              {/* LOADING 无衬线文字 */}
              <div
                style={{
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontSize: "1rem",
                  fontWeight: "bold",
                  letterSpacing: "0.45em",
                  color: "#ffffff",
                  userSelect: "none",
                }}
              >
                LOADING<span style={{ animation: "blink 1s step-end infinite" }}>_</span>
              </div>

              {/* 进度条（🎁 在轨道上水平滑动） */}
              <div
                style={{
                  position: "relative",
                  width: "240px",
                  height: "32px",
                  backgroundColor: "rgba(255,255,255,0.3)",
                  borderRadius: "16px",
                  border: "2px solid rgba(255,255,255,0.8)",
                  boxShadow: "inset 0 2px 4px rgba(0,0,0,0.08)",
                  overflow: "hidden",
                }}
              >
                {/* 填充条 */}
                <div
                  style={{
                    height: "100%",
                    width: `${progress}%`,
                    background: "linear-gradient(90deg, #ffffff, #ffffff)",
                    transition: "width 0.3s ease",
                    borderRadius: "16px",
                  }}
                />
                {/* 🎁 滑块，水平对齐在轨道上 */}
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: `${Math.min(progress, 96)}%`,
                    transform: "translate(-50%, -50%)",
                    fontSize: "1.3rem",
                    lineHeight: 1,
                    transition: "left 0.3s ease",
                    pointerEvents: "none",
                  }}
                >
                  🎁
                </div>
              </div>

              {/* 百分比 */}
              <div
                style={{
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontSize: "0.78rem",
                  fontWeight: "bold",
                  color: "#ffffff",
                  letterSpacing: "0.1em",
                }}
              >
                {Math.round(progress)}%
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* 物理坠落层 — settle 后仍保留在 DOM，canvas 冻结在最终帧 */}
      {phase === "form" && <PhysicsShapes onSettle={handlePhysicsSettle} />}

      {/* 交互形状层（物理稳定后出现，与 canvas 淡出交叉） */}
      {phase === "form" && physicsSettled && (
        <InteractiveShapes
          positions={bodyPositions}
          selections={shapeSelections}
          onShapeClick={handleShapeClick}
        />
      )}

      {/* 展开覆层 */}
      {phase === "form" && expandedIdx !== null && (
        <ExpandedOverlay
          idx={expandedIdx}
          originX={expandedOrigin.x}
          originY={expandedOrigin.y}
          selections={shapeSelections}
          onSelect={handleSubSelect}
          onDismiss={() => setExpandedIdx(null)}
        />
      )}

      {/* 表单页底部操作区：语音 + 图片 + 提交 */}
      {phase === "form" && physicsSettled && (
        <div style={{
          position: "fixed", bottom: "24px", left: "50%",
          transform: "translateX(-50%)", zIndex: 35,
          display: "flex", flexDirection: "column", alignItems: "center", gap: "12px",
        }}>
          {/* 语音转录提示条 */}
          {(voiceActive || voiceTranscript) && (
            <div style={{
              background: "rgba(255,255,255,0.95)",
              borderRadius: "16px",
              padding: "10px 18px",
              maxWidth: "320px",
              fontSize: "0.85rem",
              color: "#333",
              boxShadow: "0 2px 12px rgba(0,0,0,0.12)",
              textAlign: "center",
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              {voiceActive && (
                <span style={{
                  width: "8px", height: "8px", borderRadius: "50%",
                  background: "#e53e3e", display: "inline-block",
                  animation: "blink 0.8s step-end infinite", flexShrink: 0,
                }} />
              )}
              <span style={{ color: voiceActive ? "#e53e3e" : "#555" }}>
                {voiceActive ? "正在听…" : voiceTranscript}
              </span>
            </div>
          )}

          {/* 图片预览 */}
          {imagePreview && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <img
                src={imagePreview}
                alt="参考图"
                style={{
                  width: "40px", height: "40px", borderRadius: "10px",
                  objectFit: "cover", border: "2px solid rgba(0,0,0,0.15)",
                }}
              />
              <span style={{ fontSize: "0.78rem", color: "#666" }}>参考图已上传</span>
              <button
                onClick={() => { setUploadedImage(""); setImagePreview(""); }}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.85rem", color: "#999" }}
              >×</button>
            </div>
          )}

          {/* 主操作行 */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {/* 语音输入按钮 */}
            <button
              onClick={startVoiceInput}
              disabled={voiceActive}
              style={{
                width: "48px", height: "48px", borderRadius: "50%",
                backgroundColor: voiceActive ? "#e53e3e" : "rgba(255,255,255,0.9)",
                border: voiceActive ? "2px solid #e53e3e" : "2px solid rgba(0,0,0,0.12)",
                cursor: voiceActive ? "default" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.2rem",
                boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
                transition: "all 0.2s",
                flexShrink: 0,
              }}
              title="语音输入"
            >
              {voiceActive ? "⏺" : "🎤"}
            </button>

            {/* 主提交按钮 */}
            <button
              onClick={handleSubmit}
              disabled={loading || !(form.target && form.budget && form.occasion)}
              style={{
                backgroundColor: "#1a1a1a",
                color: "white",
                border: "none",
                borderRadius: "999px",
                padding: "15px 44px",
                fontSize: "1.05rem",
                fontWeight: "800",
                cursor: (form.target && form.budget && form.occasion) ? "pointer" : "default",
                boxShadow: "0 4px 24px rgba(0,0,0,0.35)",
                fontFamily: "Arial, sans-serif",
                letterSpacing: "0.05em",
                opacity: (form.target && form.budget && form.occasion) ? 1 : 0.35,
                transition: "opacity 0.4s ease",
              }}
            >
              {loading ? "AI 思考中…" : "🎁 帮我选礼物"}
            </button>

            {/* 图片上传按钮 */}
            <button
              onClick={() => imageInputRef.current?.click()}
              style={{
                width: "48px", height: "48px", borderRadius: "50%",
                backgroundColor: imagePreview ? "rgba(155,175,136,0.9)" : "rgba(255,255,255,0.9)",
                border: imagePreview ? "2px solid #9CAF88" : "2px solid rgba(0,0,0,0.12)",
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.2rem",
                boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
                transition: "all 0.2s",
                flexShrink: 0,
              }}
              title="上传参考图"
            >
              🖼️
            </button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }}
            />
          </div>
        </div>
      )}

      {/* 结果页 */}
      {phase === "results" && <div
        className="absolute inset-0"
        style={{
          backgroundColor: "#FAF7EE",
          zIndex: 40,
          overflow: "hidden",
          animation: "circleExpand 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94) both",
          willChange: "clip-path",
        }}
      >
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <defs>
            <filter id="hand-drawn-filter">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" result="noise" seed="2"/>
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
          </defs>
        </svg>

        {/* 滚动内容容器 */}
        <div
          ref={resultsRef}
          style={{
            position: "absolute", inset: 0,
            overflowY: "auto", overflowX: "hidden",
          }}
        >
          <div style={{ maxWidth: "32rem", margin: "0 auto", padding: "0 24px", paddingTop: "48px", paddingBottom: "80px" }}>

            {/* 标题区域 — 在滚动流中，随页面向上滚动 */}
            <div style={{ position: "relative", marginBottom: "52px" }}>
              <div
                ref={marqueeContainerRef}
                style={{ overflow: "hidden", width: "100%" }}
              >
                <div style={{
                  display: "flex",
                  transform: `translateX(-${titleOffset % marqueePeriod}px)`,
                }}>
                  {[0, 1].map(k => (
                    <div key={k} style={{ minWidth: `${marqueePeriod}px`, flexShrink: 0 }}>
                      <span style={{
                        fontFamily: "'Barlow Condensed', Arial Narrow, sans-serif",
                        fontWeight: "800",
                        fontSize: "6rem",
                        color: "#FFBC80",
                        WebkitTextStroke: "1px #1a1a1a",
                        letterSpacing: "0.12em",
                        lineHeight: 1,
                        userSelect: "none",
                        display: "block",
                        width: "100%",
                      }}>
                        PICKED FOR YOU
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Try Again 按钮 — 标题左下角，向右旋转20度 */}
              <button
                onClick={() => {
                  setPhase("form");
                  setTitleOffset(0);
                  // 重置选择状态，保留物理位置（physicsSettled/bodyPositions 不变）
                  setShapeSelections(Array(8).fill(""));
                  setForm({ target: "", gender: "", budget: "", interests: "", occasion: "", mbti: "", zodiac: "" });
                  setSelectedStyles([]);
                  setCustomStyle("");
                  setUploadedImage("");
                  setImagePreview("");
                  setVoiceTranscript("");
                  setConversationHistory({ recommendations: [], rejections: [], constraints: [] });
                }}
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  background: "transparent",
                  border: "none",
                  padding: "8px 22px",
                  fontSize: "1.2rem",
                  fontFamily: "'Caveat', cursive",
                  color: "#2a2a2a",
                  cursor: "pointer",
                  transform: "rotate(20deg)",
                  transformOrigin: "left bottom",
                }}
              >
                <svg
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", filter: "url(#hand-drawn-filter)" }}
                  viewBox="0 0 100 36"
                  preserveAspectRatio="none"
                >
                  <ellipse cx="50" cy="18" rx="48" ry="16" fill="none" stroke="#1a1a1a" strokeWidth="1.2"/>
                </svg>
                Try Again
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {gifts.map((gift, i) => {
                const hue = (i * 137 + 40) % 360;
                const flowerColor = `hsl(${hue}, 65%, 58%)`;
                return (
                <div key={i}>
                  <div style={{ display: "flex", flexDirection: "column" }}>

                    {/* 单张图片 + 中心标题 */}
                    <div style={{ position: "relative", borderRadius: "20px", overflow: "hidden", aspectRatio: "1" }}>
                      <div style={{ width: "100%", height: "100%" }}>
                        {gift.images?.[0] ? (
                          <img
                            src={gift.images[0]}
                            alt=""
                            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                          />
                        ) : (
                          <div style={{ width: "100%", height: "100%", background: `hsl(${(i * 60) % 360}, 30%, 82%)` }} />
                        )}
                      </div>
                      {/* 中心暗遮罩 */}
                      <div style={{
                        position: "absolute", inset: 0,
                        background: "radial-gradient(ellipse 55% 35% at 50% 50%, rgba(0,0,0,0.45) 0%, transparent 100%)",
                        pointerEvents: "none",
                      }} />
                      {/* 礼物简称 */}
                      <div style={{
                        position: "absolute", inset: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        pointerEvents: "none",
                      }}>
                        <span style={{
                          fontFamily: "Georgia, 'Times New Roman', serif",
                          fontWeight: "bold",
                          color: "white",
                          fontSize: "2.2rem",
                          letterSpacing: "0.15em",
                          textShadow: "0 2px 12px rgba(0,0,0,0.6)",
                          textAlign: "center",
                          wordBreak: "break-all",
                          maxWidth: "80%",
                        }}>
                          {gift.shortName || gift.name.slice(0, 4)}
                        </span>
                      </div>
                    </div>

                    {/* 卡片内容 */}
                    <div style={{ padding: "28px 8px 40px", minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "12px" }}>
                          <span style={{ fontWeight: "bold", fontSize: "1.1rem", color: "#2a2a2a" }}>{gift.name}</span>
                          <span style={{ fontSize: "0.95rem", color: "#888", marginLeft: "12px", flexShrink: 0 }}>{gift.price}</span>
                        </div>
                        <p style={{ fontSize: "0.95rem", color: "#666", lineHeight: "1.7" }}>{gift.reason}</p>
                      </div>
                      <a
                        href={`https://s.taobao.com/search?q=${encodeURIComponent(gift.keyword)}`}
                        target="_blank"
                        className="inline-block bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-5 py-3 rounded-xl transition-colors self-start"
                        style={{ marginTop: "20px" }}
                      >
                        去淘宝搜索 →
                      </a>
                    </div>
                  </div>
                  {i < gifts.length - 1 && (
                    <div style={{ height: "180px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "0" }}>
                      {[
                        { color: "#9CAF88", bg: "#F3EFE3", text: "PICKED FOR YOU ✦ PRESENT LAB ✦ GIFT FOR YOU ✦ ", flip: false },
                        { color: "#F3EFE3", bg: "#9CAF88", text: "GIFT FOR YOU ✦ PRESENT LAB ✦ PICKED FOR YOU ✦ ", flip: true },
                      ].map((row, ri) => (
                        <div key={ri} style={{
                          overflow: "hidden",
                          width: "100%",
                          backgroundColor: row.bg,
                        }}>
                          <div style={{
                            display: "flex",
                            whiteSpace: "nowrap",
                            animation: `marquee 23s linear infinite`,
                            animationDirection: row.flip ? "reverse" : "normal",
                          }}>
                            {[0, 1].map(k => (
                              <span key={k} style={{
                                display: "inline-block",
                                flexShrink: 0,
                                fontFamily: "'Barlow Condensed', Arial Narrow, sans-serif",
                                fontWeight: "800",
                                fontSize: "1.2rem",
                                letterSpacing: "0.06em",
                                color: row.color,
                                userSelect: "none",
                              }}>
                                {row.text.repeat(12)}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                );
              })}
              {loading && (
                <div className="text-center py-4 text-stone-400 text-sm">全网都在找···</div>
              )}
              <div ref={bottomRef} className="h-4" />
            </div>
          </div>
        </div>

        {/* 精炼输入栏 — 悬浮在结果页底部 */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          padding: "12px 16px 20px",
          background: "linear-gradient(to top, rgba(250,247,238,1) 60%, rgba(250,247,238,0))",
          zIndex: 45,
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: "8px",
            background: "white",
            borderRadius: "999px",
            padding: "8px 8px 8px 18px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.10)",
            border: "1.5px solid rgba(0,0,0,0.07)",
          }}>
            {/* 语音按钮 */}
            <button
              onClick={startRefineVoice}
              disabled={refineVoiceActive}
              style={{
                width: "36px", height: "36px", borderRadius: "50%", flexShrink: 0,
                backgroundColor: refineVoiceActive ? "#e53e3e" : "transparent",
                border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.1rem", transition: "background 0.2s",
              }}
            >
              {refineVoiceActive ? "⏺" : "🎤"}
            </button>

            {/* 文字输入 */}
            <input
              value={refineInput}
              onChange={e => setRefineInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleRefine(refineInput)}
              placeholder="告诉我哪里不满意，重新推荐…"
              style={{
                flex: 1,
                border: "none", outline: "none",
                fontSize: "0.9rem", color: "#333",
                background: "transparent",
                fontFamily: "Arial, sans-serif",
              }}
            />

            {/* 发送按钮 */}
            <button
              onClick={() => handleRefine(refineInput)}
              disabled={!refineInput.trim()}
              style={{
                width: "36px", height: "36px", borderRadius: "50%", flexShrink: 0,
                backgroundColor: refineInput.trim() ? "#1a1a1a" : "#e0e0e0",
                border: "none", cursor: refineInput.trim() ? "pointer" : "default",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.9rem", color: "white",
                transition: "background 0.2s",
              }}
            >
              →
            </button>
          </div>
        </div>
      </div>}
    </div>
  );
}
