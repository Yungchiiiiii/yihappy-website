const { useState, useEffect } = React;

// 多頁：index.html 首頁、about.html 關於倚樂、process.html 服務流程，共用這份程式和 styles.css
const PAGE = window.PAGE || "home";
const HOME = PAGE === "home" ? "" : "index.html";

const PRODUCTS = [
  { id:"textbook",  en:"Textbook Printing",     zh:"教科書印刷",     num:"01",
    desc:"從中小學教材到大學教科書，精準色彩、穩定品質與大量交期。專為出版社與教育機構量身打造。",
    specs:[["紙張 Paper","依客戶需求"],["裝訂 Binding","膠裝 / 騎馬釘 / 穿線"],["色彩 Color","CMYK 四色 / 黑白"],["最小量 MOQ","10 冊起"]] },
  { id:"digital",   en:"Digital Short-Run",     zh:"數位短版印刷",   num:"02",
    desc:"少量多樣、隨需印製。從 2 本起印，適合樣書、提案、新品試銷與限定版書籍。",
    specs:[["起印量 MOQ","2 本起印"],["交期 Lead Time","視專案需求而定"],["色彩 Color","高精度數位 CMYK / 黑白"],["後加工 Finish","上膜 / 局部光 / 燙金 / 打凹 / UV"]] },
  { id:"hardcover", en:"Hardcover & Softcover", zh:"精裝平裝書籍",   num:"03",
    desc:"工藝級裝幀。布面、紙面、燙金、刷邊、書套、軋型⸺收藏級的細節，由倚樂職人逐冊把關。",
    specs:[["裝幀 Binding","穿線 / 圓背 / 方背"],["封面 Cover","布面 / 進口紙 / 燙金"],["內頁 Pages","32~1312 頁"],["特殊 Special","刷邊、書匣、書腰"]] },
  { id:"corporate", en:"Corporate Identity",    zh:"企業形象印刷品",  num:"04",
    desc:"年報、品牌書、提案冊、邀請函。以印刷工藝深化品牌語言，呈現企業氣質與專業度。",
    specs:[["項目 Items","年報 / 品牌書 / 簡介"],["紙張 Paper","特殊進口紙、再生紙"],["工藝 Craft","燙金、打凹、UV、過油"],["設計協助 Design","可協同設計團隊"]] },
  { id:"custom",    en:"Custom Solutions",       zh:"客製化印刷服務",  num:"05",
    desc:"走出規格表的需求⸺特殊尺寸、限量收藏品、藝術書、實驗性裝幀。歡迎帶著你的想法來找我們。",
    specs:[["尺寸 Size","任意客製"],["材質 Material","任意客製"],["數量 Run","2 本至無上限"],["合作 Work","從打樣到量產"]] }
];

const PROCESS = [
  { num:"01", zh:"需求洽談", en:"Brief",      desc:"電話或來訪皆可。我們會深入了解專案規格、數量、預算與期程。" },
  { num:"02", zh:"打樣校色", en:"Proofing",   desc:"提供實體樣書與校色印樣，色彩、紙張、裝幀逐一確認。" },
  { num:"03", zh:"正式印製", en:"Production", desc:"資深印務監控每一道工序，確保色彩一致與裝幀精準度。" },
  { num:"04", zh:"品檢包裝", en:"QC & Pack",  desc:"出貨前逐冊檢驗，客製包裝可選。" },
  { num:"05", zh:"出貨配送", en:"Delivery",   desc:"全台配送、海外物流皆可協助。出貨前確認交期，全力如期完成。" }
];



// 重複播放的實拍影片（靜音、循環）；使用者偏好減少動態時只顯示封面圖
function LoopVideo({ name }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); return; }
    const p = v.play();
    if (p) p.catch(() => {});
  }, [name]);
  return (
    <video
      ref={ref}
      className="loop-video"
      src={`media/${name}.mp4`}
      poster={`media/${name}.jpg`}
      autoPlay muted loop playsInline preload="metadata"
      aria-hidden="true"
    />
  );
}

// 流程：直向排列，每一步捲進畫面時就把線稿畫出來（米白底、黑線）
// .d 會依序被「畫」出來；data-role 的部件在畫完後跟著捲動動起來
// 左邊的時間軸線會跟著往下長，底部的箭頭在停下來時提示「下面還有」
function ProcessScroller() {
  const wrap = React.useRef(null);

  React.useEffect(() => {
    const W = wrap.current;
    if (!W) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const seg = (v, a, b) => clamp((v - a) / (b - a));
    const ease = (t) => t * t * (3 - 2 * t);
    const lerp = (a, b, t) => a + (b - a) * t;

    const panels = [...W.querySelectorAll(".hp-step")];
    const N = panels.length;
    const parts = panels.map(() => null);
    const shown = panels.map(() => 0);
    const drawn = panels.map(() => -1);
    const arts = panels.map((pn) => pn.querySelector(".hp-art"));
    const dots = panels.map((pn) => pn.querySelector(".hp-dot"));
    const rail = W.querySelector(".hp-rail"), fill = rail.querySelector("i");
    const cue = W.querySelector(".hp-cue");

    // 插圖是 media/art/proc-N.svg（由 build.py 產生），載入後直接放進頁面才能逐筆畫線
    function mount(i, svgText) {
      const box = panels[i].querySelector(".hp-art");
      box.innerHTML = svgText.replace(/<style>[\s\S]*?<\/style>/, "");
      const svg = box.querySelector("svg");
      const q = (r) => svg.querySelector(`[data-role="${r}"]`);
      // 要放進箱子的書：排在箱子後壁之後、前壁之前
      if (q("book") && q("boxfront")) q("boxfront").parentNode.insertBefore(q("book"), q("boxfront"));
      const lines = [...svg.querySelectorAll(".d, .f, .h")];
      lines.forEach((el) => { el.setAttribute("pathLength", "1"); el.style.strokeDasharray = "1 1"; });
      // 有底色的形狀（擋住後方線條用）跟著線條一起出現，還沒畫之前不要先看到一塊塊底色
      const filled = lines.filter((el) => { const f = el.getAttribute("fill"); return f && f !== "none"; });
      const vec = (el, a = "x", b = "y") => el ? [+el.dataset[a], +el.dataset[b]] : [0, 0];
      const pair = (v) => (v || "0,0").split(",").map(Number);
      const axes = q("axes");
      parts[i] = {
        lines, q, filled: new Set(filled), last: new Float32Array(lines.length).fill(-1), lastText: -1,
        texts: [...svg.querySelectorAll(".tx")].filter((t) => !t.closest('[data-role="stamp"]')),
        swatches: [...svg.querySelectorAll(".sw")],
        dots: [...svg.querySelectorAll(".dot")],
        sheets: [...svg.querySelectorAll(".sheet")],
        piles: [...svg.querySelectorAll(".pile")],
        dir: vec(q("dir")), truckDir: vec(q("truck")),
        ax: axes ? pair(axes.dataset.ax) : null, ay: axes && axes.dataset.ay ? pair(axes.dataset.ay) : [0, 0], az: axes ? pair(axes.dataset.az) : null,
        wheels: [...svg.querySelectorAll('[data-role="wheelspin"]')],
        stack: axes && axes.dataset.stack ? axes.dataset.stack.split(",").map(Number) : null,
        o: axes && axes.dataset.o ? pair(axes.dataset.o) : null,
        flaps: [...svg.querySelectorAll('[data-role^="flap"]')].map((el) => ({ el, frames: JSON.parse(el.dataset.frames), t0: +el.dataset.t0, t1: +el.dataset.t1 })),
      };
      drawn[i] = -1;
      render(i);
    }
    panels.forEach((pn, i) => {
      fetch(arts[i].dataset.src).then((r) => r.text()).then((t) => mount(i, t)).catch(() => {});
    });

    function animate(i, dp) {
      const P = parts[i];
      if (!P) return;
      const n = P.lines.length;
      const local = dp / 0.72;
      const last = P.last;
      for (let k = 0; k < n; k++) {
        const a = Math.round(clamp((local - (k / n) * 0.7) / 0.3) * 1000) / 1000;
        if (a === last[k]) continue; // 沒變的線不碰，省下手機重畫的成本
        const el = P.lines[k];
        if (last[k] < 0 || (a > 0) !== (last[k] > 0)) el.style.visibility = a > 0 ? "" : "hidden"; // 還沒開始畫的線藏起來，不然圓角線頭會先露出一個黑點
        el.style.strokeDashoffset = 1 - a;
        if (P.filled.has(el)) el.style.fillOpacity = a;
        last[k] = a;
      }
      const to = Math.round(seg(local, 0.55, 0.85) * 100) / 100;
      if (to !== P.lastText) { P.lastText = to; P.texts.forEach((t) => (t.style.opacity = to)); }
      const m = seg(dp, 0.62, 1); // 畫完之後的動作
      if (i === 0) {
        P.dots.forEach((d, k) => (d.style.opacity = seg(dp, 0.74 + k * 0.07, 0.82 + k * 0.07)));
      } else if (i === 1) {
        P.swatches.forEach((s) => (s.style.fillOpacity = seg(local, 0.7, 0.95) * (+s.dataset.k * 0.14 + 0.04)));
        // 放大鏡像滑鼠一樣一格一格滑過色階，每格停一下
        const steps = 6, st = m * steps, k = Math.min(steps - 1, Math.floor(st));
        const d = ((m >= 1 ? steps : k + ease(seg(st - k, 0, 0.6)))) / steps * 84;
        P.q("loupe").setAttribute("transform", `translate(${P.dir[0] * d} ${P.dir[1] * d})`);
        P.q("stamp").setAttribute("opacity", seg(dp, 0.92, 0.99));
      } else if (i === 2) {
        const sp = P.q("spin");
        sp.setAttribute("transform", `rotate(${-dp * 720} ${sp.dataset.cx} ${sp.dataset.cy})`);
        // 紙在機器裡一張張疊起來，最後整疊從出紙口推到後方較低的平台
        const [sx0, sw, y0, sd, z0, h, n, px1, push] = P.stack;
        const count = Math.round(seg(dp, 0.36, 0.8) * n);
        const d = push * ease(seg(dp, 0.84, 1));
        const pr = (x, y, z) => `${(P.o[0] + x * P.ax[0] + y * P.ay[0] + z * P.az[0]).toFixed(1)},${(P.o[1] + x * P.ax[1] + y * P.ay[1] + z * P.az[1]).toFixed(1)}`;
        const y1 = y0 + sd;
        const piece = (xa, xb, z, right) => {
          const zt = z + h, poly = (pts) => `<polygon class="pl" fill="#F4EFE6" points="${pts.map((q) => pr(...q)).join(" ")}"/>`;
          return (right ? poly([[xb, y0, z], [xb, y1, z], [xb, y1, zt], [xb, y0, zt]]) : "")
            + poly([[xa, y1, z], [xb, y1, z], [xb, y1, zt], [xa, y1, zt]])
            + poly([[xa, y0, zt], [xb, y0, zt], [xb, y1, zt], [xa, y1, zt]]);
        };
        let inner = "", outer = "";
        const xa = sx0 + d, xb = xa + sw;
        for (let k = 0; k < count; k++) {
          const z = z0 + k * h;
          if (xa < px1) inner += piece(xa, Math.min(px1, xb), z, xb <= px1);
          if (xb > px1) outer += piece(Math.max(px1, xa), xb, z, true);
        }
        const key = count + ":" + d.toFixed(2);
        if (P.stackKey !== key) { P.stackKey = key; P.q("stackIn").innerHTML = inner; P.q("stackOut").innerHTML = outer; }
      } else if (i === 3) {
        // 一本書：先抬高、移到箱子正上方，再垂直放進箱子（在箱口上方時畫在最上層，進到箱子裡才被前壁擋住）
        const up = ease(seg(dp, 0.5, 0.58)), mv = ease(seg(dp, 0.58, 0.68)), down = ease(seg(dp, 0.68, 0.78));
        const dx = 162 * mv, dy = 2 * mv, dz = 51 * up - 91 * down;
        const book = P.q("book");
        book.style.opacity = seg(dp, 0.46, 0.5);
        book.setAttribute("transform", `translate(${P.ax[0] * dx + P.ay[0] * dy + P.az[0] * dz} ${P.ax[1] * dx + P.ay[1] * dy + P.az[1] * dz})`);
        const inside = 44 + dz < 58 && mv >= 1, front = P.q("boxfront");
        if (inside && book.nextSibling !== front) front.parentNode.insertBefore(book, front);
        else if (!inside && book.parentNode.lastElementChild !== book) book.parentNode.appendChild(book);
        P.flaps.forEach((fl, k) => {
          const c = ease(seg(dp, fl.t0, fl.t1));
          fl.el.setAttribute("points", fl.frames[Math.round(c * (fl.frames.length - 1))]);
        });
        const tp = P.q("tape"), [x1, y1] = tp.dataset.to.split(",").map(Number);
        const m0 = tp.getAttribute("d").match(/M([\d.]+) ([\d.]+)/);
        const t = seg(dp, 0.95, 1), x0 = +m0[1], y0 = +m0[2];
        tp.setAttribute("d", `M${x0} ${y0}L${lerp(x0, x1, t)} ${lerp(y0, y1, t)}`);
        tp.style.opacity = t > 0 ? 1 : 0;
      } else if (i === 4) {
        const go = ease(m) * 52;
        P.q("truck").setAttribute("transform", `translate(${P.truckDir[0] * go} ${P.truckDir[1] * go})`);
        P.q("speed").style.opacity = m > 0.02 && m < 0.98 ? 1 : 0;
        const deg = (go / 9) * 180 / Math.PI; // 輪子半徑 9：走多遠就轉多少
        P.wheels.forEach((w) => w.setAttribute("transform", `rotate(${deg} ${w.dataset.cx} ${w.dataset.cy})`));
      }
    }

    // 每一步捲到畫面中間偏下會停住（sticky），停住的這段捲動距離拿來慢慢畫，畫完才往上離開
    // 為了手機順暢：各元素的位置只在載入、改變大小時量一次（measure），捲動時只用 scrollY 計算，不再讀版面
    const pins = panels.map((pn) => pn.querySelector(".hp-pin"));
    let G = null; // 量好的幾何資料
    function measure() {
      const vh = innerHeight, sy = scrollY, minTop = innerWidth <= 980 ? 96 : 120;
      const wTop = W.getBoundingClientRect().top + sy;
      const steps = panels.map((pn, i) => {
        const st = pn.getBoundingClientRect(), pr = pins[i].getBoundingClientRect(), d = dots[i].getBoundingClientRect();
        const cs = getComputedStyle(pn);
        const head = parseFloat(cs.paddingTop) || 0, foot = parseFloat(cs.paddingBottom) || 0;
        const pinH = pr.height, dotIn = d.top + d.height / 2 - pr.top;
        // 停住的位置：上下置中再偏下一點，不被選單蓋到、下面留一點邊
        const pinTop = Math.round(Math.max(minTop, Math.min((vh - pinH) / 2 + vh * 0.04, vh - pinH - 48)));
        const top = st.top + sy, h = st.height;
        const Ts = Math.min(vh * 0.55 - (head + dotIn), top);             // 圓點捲到 55% 高度時開始；一進頁面就過了的話從目前位置開始
        const Te = Math.min(pinTop + pinH + foot - h + vh * 0.08, Ts - vh * 0.5); // 快解除停住時畫完
        return { top, h, head, foot, pinH, pinTop, dotIn, Ts, Te };
      });
      steps.forEach((g, i) => { pins[i].style.top = g.pinTop + "px"; });
      G = { vh, wTop, steps };
    }
    const tOf = (i, sy) => G.steps[i].top - sy; // 這一步頂端在畫面上的位置
    const targetOf = (i, sy) => { const g = G.steps[i]; return clamp((g.Ts - tOf(i, sy)) / (g.Ts - g.Te)); };
    // 圓點目前在流程區塊裡的高度（考慮停住的狀態）
    const dotYOf = (i, sy) => {
      const g = G.steps[i], T = tOf(i, sy);
      const pv = Math.min(Math.max(T + g.head, g.pinTop), T + g.h - g.foot - g.pinH);
      return pv + g.dotIn - (G.wTop - sy);
    };
    function render(i) {
      const dp = reduce ? 1 : (window.__hpLock ? window.__hpLock[i] ?? shown[i] : shown[i]);
      if (Math.abs(dp - drawn[i]) < 0.0005) return;
      drawn[i] = dp;
      animate(i, dp);
    }

    // 時間軸：某一步開始畫，它的圓點就變黑；線跟著那一步畫的進度，往下一個圓點長過去
    let railKey = "", dotOn = dots.map(() => null);
    function updateRail(sy) {
      const dotY = dots.map((_, i) => dotYOf(i, sy));
      const top = dotY[0], len = Math.max(1, dotY[N - 1] - dotY[0]);
      let k = -1;
      shown.forEach((v, i) => { if (v > 0.001) k = i; });
      const end = reduce ? dotY[N - 1] : k < 0 ? top : dotY[k] + (k < N - 1 ? (dotY[k + 1] - dotY[k]) * shown[k] : 0);
      const key = `${Math.round(top)}:${Math.round(len)}:${(clamp((end - top) / len)).toFixed(3)}`;
      if (key !== railKey) {
        railKey = key;
        rail.style.transform = `translate3d(0,${top.toFixed(1)}px,0)`;
        rail.style.height = Math.round(len) + "px";
        fill.style.transform = `scaleY(${clamp((end - top) / len).toFixed(3)})`;
      }
      dots.forEach((d, i) => { const on = reduce || shown[i] > 0.001; if (on !== dotOn[i]) { dotOn[i] = on; d.classList.toggle("on", on); } });
    }

    // 往下的箭頭：停下來一下、而且下面還有步驟沒看完時才出現；一捲動就收起來
    let idle = 0, cueOn = false;
    const moreBelow = () => {
      const sy = scrollY, wb = G.wTop + W.offsetHeight;
      if (G.wTop - sy > innerHeight || wb - sy < innerHeight * 0.5) return false;
      return shown[N - 1] < 0.97;
    };
    const setCue = (v) => { if (v !== cueOn) { cueOn = v; cue.classList.toggle("show", v); } };
    const armCue = (ms) => { clearTimeout(idle); idle = setTimeout(() => setCue(moreBelow()), ms); };
    // 點箭頭：捲到下一個還沒畫完的步驟
    const nextStep = () => {
      const f = shown.findIndex((s) => s < 0.97);
      const g = G.steps[f < 0 ? N - 1 : f];
      scrollTo({ top: g.top - g.Te, behavior: reduce ? "auto" : "smooth" });
    };
    cue.addEventListener("click", nextStep);

    // 只在需要的時候跑動畫迴圈：捲動時啟動，追上目標就停，不會一直耗電
    let raf = 0, running = false;
    const K = reduce ? 1 : 0.24;
    function frame() {
      const sy = scrollY;
      let moving = false;
      for (let i = 0; i < N; i++) {
        const t = targetOf(i, sy);
        shown[i] += (t - shown[i]) * K;
        if (Math.abs(t - shown[i]) < 0.0006) shown[i] = t; else moving = true;
        render(i);
      }
      updateRail(sy);
      return moving;
    }
    const tick = () => { if (frame()) raf = requestAnimationFrame(tick); else running = false; };
    const kick = () => { if (!running) { running = true; raf = requestAnimationFrame(tick); } };
    const onScroll = () => { kick(); setCue(false); armCue(1300); };
    const relayout = () => { measure(); railKey = ""; kick(); };
    measure();
    for (let i = 0; i < N; i++) shown[i] = targetOf(i, scrollY);
    frame();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", relayout);
    // 插圖載入、字型換好後高度會變，重新量一次
    const ro = new ResizeObserver(relayout);
    ro.observe(W);
    armCue(900);
    // 測試用：__hpDraw([0..1, ...]) 鎖定每一步的進度
    window.__hpDraw = (arr) => { window.__hpLock = arr; drawn.fill(-1); for (let i = 0; i < N; i++) render(i); };
    window.__hpFrame = frame;
    return () => {
      cancelAnimationFrame(raf); clearTimeout(idle); ro.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("resize", relayout);
      cue.removeEventListener("click", nextStep);
    };
  }, []);

  return (
    <div className="container">
      <div className="hp" ref={wrap}>
        <div className="hp-rail" aria-hidden="true"><i></i></div>
        {PROCESS.map((s, i) => (
          <article className="hp-step" key={s.num}>
            <div className="hp-pin">
              <div className="hp-text">
                <span className="hp-dot" aria-hidden="true"></span>
                <div className="num">{s.num}</div>
                <h3>{s.zh}</h3>
                <div className="en">{s.en}</div>
                <p>{s.desc}</p>
              </div>
              <div className="hp-art" data-src={`media/art/proc-${i + 1}.svg`}></div>
            </div>
            <div className="hp-hold" aria-hidden="true"></div>
          </article>
        ))}
        <button type="button" className="hp-cue" aria-label="往下看下一步">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" /></svg>
        </button>
      </div>
    </div>
  );
}

// 全站共用的區塊標題：紅色英文小字加一條線，下面是宋體中文大標
function SecTitle({ en, zh }) {
  return (
    <div className="sec-title">
      <span className="en">{en}</span>
      <h2>{zh}</h2>
    </div>
  );
}

// ───────── 線上估價 ─────────
// 價目表在 pricing.js（window.YH_PRICING）；這裡只負責計算和畫面
const PRICING = window.YH_PRICING;
const money = (n) => Math.round(n).toLocaleString("en-US");
const snap = (v, { min, max, step }) => {
  const n = Math.round((Number(v) - min) / step) * step + min;
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
};

// 依規格算出估價；特殊尺寸沒有牌價，回傳 null（另行報價）
function estimate({ color, method, size, pages, colorPages, qty, paper, cover }) {
  if (!PRICING.inside.bw[size]) return null;
  const tier = PRICING.from.reduce((k, f, i) => (qty >= f ? i : k), 0);
  const cls = PRICING.papers.find((x) => x.id === paper).cls;
  // 混搭：彩色頁與黑白頁分開計價
  const cp = color === "color" ? pages : color === "bw" ? 0 : Math.min(colorPages, pages);
  const bw = PRICING.inside.bw[size][cls][tier], col = PRICING.inside[method][size][tier];
  const inside = Math.round((cp * col + (pages - cp) * bw) * qty);
  const coverRate = PRICING.covers.find((x) => x.id === cover).price[tier];
  return { tier, inside, coverRate, cover: coverRate * qty, total: inside + coverRate * qty };
}

// 數字欄位：可以直接打字、按 − ＋、或拉滑桿
function NumberField({ id, label, hint, unit, value, onChange, limits, presets }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = (v) => { const n = snap(v, limits); onChange(n); setText(String(n)); };
  return (
    <div className="qt-num">
      <div className="qt-num-head">
        <label htmlFor={id}>{label}</label>
        <span className="hint">{hint || `${money(limits.min)}–${money(limits.max)} ${unit}`}</span>
      </div>
      <div className="qt-num-row">
        <button type="button" className="step" aria-label={`減少${label}`} onClick={() => commit(value - limits.step)}>−</button>
        <div className="box">
          <input
            id={id} type="text" inputMode="numeric" value={text}
            onChange={(e) => setText(e.target.value.replace(/[^\d]/g, ""))}
            onBlur={() => commit(text)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(text); } }}
          />
          <span className="unit">{unit}</span>
        </div>
        <button type="button" className="step" aria-label={`增加${label}`} onClick={() => commit(value + limits.step)}>＋</button>
      </div>
      <input
        className="qt-range" type="range" aria-label={`${label}滑桿`}
        min={limits.min} max={limits.max} step={limits.step} value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
      {presets && (
        <div className="qt-presets">
          {presets.map((n) => (
            <button type="button" key={n} className={value === n ? "on" : ""} onClick={() => onChange(n)}>{money(n)}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function Chips({ label, options, value, onChange, multi }) {
  const on = (id) => (multi ? value.includes(id) : value === id);
  const pick = (id) => onChange(multi ? (on(id) ? value.filter((x) => x !== id) : [...value, id]) : id);
  return (
    <div className="qt-field" role="group" aria-label={label}>
      <div className="qt-label">{label}</div>
      <div className="qt-chips">
        {options.map((o) => (
          <button type="button" key={o.id} className={"chip " + (on(o.id) ? "on" : "")} aria-pressed={on(o.id)} disabled={o.disabled} onClick={() => pick(o.id)}>
            {o.dot && <span className={"color-dot " + o.dot}></span>}
            <span>{o.label}</span>
            {o.note && <small>{o.note}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}

function QuoteTool({ onInquire }) {
  const [color, setColor] = useState("bw");
  const [methodRaw, setMethod] = useState("inkjet");
  const [size, setSize] = useState("8k");
  const [paper, setPaper] = useState("woodfree");
  const [cover, setCover] = useState("cover");
  const [extras, setExtras] = useState([]);
  const [pages, setPages] = useState(128);
  const [colorPagesRaw, setColorPages] = useState(16);
  const [qty, setQty] = useState(PRICING.limits.qty.min);

  // 混搭：另外填「其中彩色幾頁」，其餘算黑白
  const mixed = color === "mix";
  const hasColor = color !== "bw";
  const pg = PRICING.limits.pages;
  const colorLimits = { min: pg.step, max: pages - pg.step, step: pg.step };
  const colorPages = Math.min(colorPagesRaw, colorLimits.max);
  const find = (list, id) => list.find((x) => x.id === id);
  const full = (o) => (o.note ? `${o.label} ${o.note}` : o.label);
  const paperOpt = find(PRICING.papers, paper);
  // 雪面銅西不能用彩色噴墨，選了就固定用雷射
  const method = paperOpt.laserOnly ? "laser" : methodRaw;
  const methodLabel = find(PRICING.colorMethods, method).label;
  const est = estimate({ color, method, size, pages, colorPages, qty, paper, cover });
  const colorLabel = mixed ? `${methodLabel} ${money(colorPages)} 頁＋黑白 ${money(pages - colorPages)} 頁` : hasColor ? methodLabel : "黑白";
  const coverOpt = find(PRICING.covers, cover);
  const pending = PRICING.extras.filter((x) => extras.includes(x.id)).map((x) => x.label);
  const from = PRICING.from;
  const tierPrice = (i) => {
    if (!est) return "";
    const p = PRICING.inside, bw = p.bw[size][paperOpt.cls][i], col = p[method][size][i];
    return mixed ? `彩 ${col}／黑 ${bw}` : `每面 ${hasColor ? col : bw} 元`;
  };

  const spec = [
    "【線上估價規格】",
    `尺寸：${full(find(PRICING.sizes, size))}`,
    `內頁：${colorLabel}，共 ${money(pages)} 頁，紙張 ${full(paperOpt)}`,
    `封面與裝訂：${coverOpt.label}`,
    `其他加工：${pending.length ? pending.join("、") : "無"}`,
    `數量：${money(qty)} 本`,
    est ? `線上估價：NT$ ${money(est.total)}（每本約 ${money(est.total / qty)} 元）` : "線上估價：此尺寸需另行報價",
  ].join("\n");

  return (
    <section className="quote-tool" id="quote">
      <div className="container reveal">
        <div className="qt-head">
          <span className="eyebrow">Instant estimate</span>
          <h2>Quick price <span className="serif">preview</span><span className="han">線上估價</span></h2>
        </div>

        <div className="qt-grid">
          <div className="qt-form">
            <div className="qt-group" role="group" aria-label="內頁">
              <h3><span className="n">1</span>內頁</h3>
              <div className="qt-fields">
              <Chips label="印刷顏色" value={color} onChange={setColor}
                options={[{ id: "bw", label: "黑白", dot: "bw" }, { id: "color", label: "彩色", dot: "color" }, { id: "mix", label: "混搭", dot: "mix", note: "部分彩色" }]} />
              <Chips label="成品尺寸" value={size} onChange={setSize} options={PRICING.sizes} />
              <Chips label="內頁紙張" value={paper} onChange={setPaper} options={PRICING.papers} />
              {hasColor && (
                <Chips label={paperOpt.laserOnly ? "彩色印刷方式（雪面銅西只能用彩色雷射）" : "彩色印刷方式"} value={method} onChange={setMethod}
                  options={PRICING.colorMethods.map((m) => ({ ...m, disabled: paperOpt.laserOnly && m.id !== "laser" }))} />
              )}
              <NumberField id="qt-pages" label={mixed ? "總頁數（彩色加黑白）" : "頁數"} unit="頁" value={pages} onChange={setPages} limits={pg} />
              {mixed && (
                <NumberField id="qt-color-pages" label="其中彩色頁數" hint={`其餘 ${money(pages - colorPages)} 頁印黑白`} unit="頁" value={colorPages} onChange={setColorPages} limits={colorLimits} />
              )}
            </div></div>

            <div className="qt-group" role="group" aria-label="封面與裝訂">
              <h3><span className="n">2</span>封面與裝訂</h3>
              <div className="qt-fields">
              <Chips label="封面與裝訂" value={cover} onChange={setCover} options={PRICING.covers} />
              <Chips label="其他加工（可複選，另行報價）" multi value={extras} onChange={setExtras} options={PRICING.extras} />
            </div></div>

            <div className="qt-group" role="group" aria-label="數量">
              <h3><span className="n">3</span>數量</h3>
              <div className="qt-fields">
              <NumberField id="qt-qty" label="本數" unit="本" value={qty} onChange={setQty} limits={PRICING.limits.qty} presets={[10, 50, 100, 300, 500, 1000]} />
              {est && (
                <div className="qt-tiers" aria-label="數量級距">
                  {from.map((f, i) => (
                    <button type="button" key={f} className={i === est.tier ? "on" : ""} onClick={() => setQty(snap(f, PRICING.limits.qty))}>
                      <span>{money(f)}{from[i + 1] ? `–${money(from[i + 1] - 2)}` : " 以上"} 本</span>
                      <b>{tierPrice(i)}</b>
                    </button>
                  ))}
                </div>
              )}
            </div></div>
          </div>

          <aside className="qt-slip" aria-live="polite">
            <span className="crop tl"></span><span className="crop tr"></span>
            <span className="crop bl"></span><span className="crop br"></span>
            <div className="slip-head">
              <span>估價單</span>
              <span>線上速算</span>
            </div>
            <dl className="slip-lines">
              <div>
                <dt>內頁印刷<small>{mixed ? colorLabel : `${colorLabel} · ${money(pages)} 頁`} × {money(qty)} 本</small></dt>
                <dd>{est ? money(est.inside) : "—"}</dd>
              </div>
              <div>
                <dt>{coverOpt.label}<small>{est ? `每本 ${est.coverRate} 元 × ${money(qty)} 本` : "依尺寸另計"}</small></dt>
                <dd>{est ? money(est.cover) : "—"}</dd>
              </div>
              {pending.length > 0 && (
                <div className="pending">
                  <dt>{pending.join("、")}<small>依規格另計，正式報價時確認</small></dt>
                  <dd>—</dd>
                </div>
              )}
            </dl>
            <div className="slip-total">
              <div className="lbl">預估金額（未稅）</div>
              {est ? (<>
                <div className="price"><span className="currency">NT$</span>{money(est.total)}{pending.length > 0 && <span className="plus"> 起</span>}</div>
                <div className="each">每本約 <b>{money(est.total / qty)}</b> 元</div>
              </>) : (<>
                <div className="price">另行報價</div>
                <div className="each">特殊尺寸請直接詢價，我們會依規格報價</div>
              </>)}
            </div>
            <button type="button" className="btn btn-primary slip-cta" onClick={() => onInquire(spec)}>
              用這份規格詢價 <span className="arr">→</span>
            </button>
            <p className="slip-note">
              線上估價僅供參考，實際金額依檔案、紙張與加工而定。收到需求後，我們會在 1 個工作日內提供正式報價單。
              也可以直接來電 <a href="tel:0222265720">02-2226-5720</a>。
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

// ───────── 聯絡我們 ─────────
const MAIL = "yihappy.dp@gmail.com";
// Google 地圖上的商家「倚樂數位印刷」（有評價、營業時間、導航），用 place id 指到同一家
const PLACE_ID = "ChIJa6e3KiqoQjQRn_KmI7Mdiac";
const PLACE_NAME = "倚樂數位印刷";
const MAP_URL = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(PLACE_NAME) + "&query_place_id=" + PLACE_ID;
const ROUTE_URL = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(PLACE_NAME) + "&destination_place_id=" + PLACE_ID;
// Google 地圖「分享 → 嵌入地圖」產生的網址：紅色圖釘直接標出店名
const MAP_EMBED = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1807.9!2d121.4856651!3d25.0050462!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3442a82a2ab7a76b%3A0xa7891db323a6f29f!2z5YCa5qiC5pW45L2N5Y2w5Yi3!5e0!3m2!1szh-TW!2stw!4v1797048890866!5m2!1szh-TW!2stw";

// 現在是不是營業時間（台北時間，週一至週五 09:00–22:00）
function openNow() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Taipei", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const h = +get("hour") % 24;
  return !["Sat", "Sun"].includes(get("weekday")) && h >= 9 && h < 22;
}

// 詢問表單直接寄到公司信箱（FormSubmit）；信箱第一次收到表單時要先點啟用信
const FORM_ENDPOINT = "https://formsubmit.co/ajax/" + MAIL;
// 點 Email 直接開 Gmail 的寫信畫面
const GMAIL_URL = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(MAIL);
const WANTS = ["教科書印刷", "數位短版印刷", "精裝平裝書籍", "企業形象印刷品", "客製化印刷服務", "還不確定"];

function Contact({ spec, onClearSpec, services }) {
  const [status, setStatus] = useState("idle"); // idle → sending → ok／fail
  const [sent, setSent] = useState(null);       // 寄送失敗時保留內容，讓客戶可以改用 Email 寄
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(null);
  const [want, setWant] = useState(null);
  useEffect(() => { try { setOpen(openNow()); } catch (e) {} }, []);
  const picked = want || services[0] || WANTS[0];

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.target);
    const v = (k) => (data.get(k) || "").trim();
    if (v("_honey")) return; // 給機器人填的隱藏欄位
    const fields = {
      姓名: v("name"), "公司／單位": v("company"), 電話: v("phone"), Email: v("email"),
      想印什麼: picked, ...(spec ? { 估價規格: spec.split("\n").slice(1).join("\n") } : {}), 需求說明: v("message"),
    };
    const subject = `【網站詢價】${picked}／${v("company") || v("name")}`;
    setSent({ subject, body: Object.entries(fields).map(([k, x]) => `${k}：${x}`).join("\n") });
    setCopied(false);
    setStatus("sending");
    try {
      const r = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: subject, _template: "table", _captcha: "false", ...(v("email") ? { _replyto: v("email") } : {}), ...fields }),
      });
      const j = await r.json();
      if (!r.ok || String(j.success) !== "true") throw new Error("send failed");
      setStatus("ok");
    } catch (err) {
      setStatus("fail");
    }
  };

  const copy = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(sent.body).then(() => setCopied(true)).catch(() => {});
  };

  return (
    <section id="contact" className="contact">
      <div className="container">
        <div className="section-head section-head--solo reveal">
          <SecTitle en="Let's talk" zh="聯絡我們" />
        </div>

        <div className="talk reveal">
          <div className="rows">
            <h3>聯絡資訊</h3>
            <a className="row" href="tel:0222265720">
              <span className="k">電話</span>
              <span className="v num">02-2226-5720</span>
            </a>
            <a className="row" href={GMAIL_URL} target="_blank" rel="noopener">
              <span className="k">Email</span>
              <span className="v">{MAIL}</span>
            </a>
            <a className="row" href={MAP_URL} target="_blank" rel="noopener">
              <span className="k">地址</span>
              <span className="v">新北市中和區中山路二段 530 號 4 樓之一 <i className="ext">↗</i></span>
            </a>
            <figure className="map-frame">
              <iframe
                loading="lazy"
                title="倚樂企業位置地圖"
                referrerPolicy="strict-origin-when-cross-origin"
                src={MAP_EMBED}
              ></iframe>
              <figcaption>
                <span>Google 地圖上搜尋「倚樂數位印刷」</span>
                <a href={ROUTE_URL} target="_blank" rel="noopener">規劃路線 <i className="ext">↗</i></a>
              </figcaption>
            </figure>
            <div className="row">
              <span className="k">營業時間</span>
              <span className="v hours">
                <span>週一至週五 09:00–22:00</span>
                {open !== null && <small><i className={"status " + (open ? "on" : "")}></i>{open ? "現在營業中" : "目前休息中"}</small>}
              </span>
            </div>
            <p className="motto">急件加印、長期合作，或只是想問問怎麼印比較好，<br />都歡迎來電或留下需求。</p>
          </div>

          {status === "idle" || status === "sending" ? (
            <form className="rows" onSubmit={submit}>
              <h3>線上詢問</h3>
              <label className="row">
                <span className="k">姓名<em>必填</em></span>
                <input type="text" name="name" autoComplete="name" required />
              </label>
              <label className="row">
                <span className="k">公司／單位</span>
                <input type="text" name="company" autoComplete="organization" />
              </label>
              <label className="row">
                <span className="k">電話<em>必填</em></span>
                <input type="tel" name="phone" autoComplete="tel" inputMode="tel" required />
              </label>
              <label className="row">
                <span className="k">Email</span>
                <input type="email" name="email" autoComplete="email" />
              </label>
              <div className="row" role="radiogroup" aria-label="想印什麼">
                <span className="k">想印什麼</span>
                <span className="wants">
                  {WANTS.map((w) => (
                    <button type="button" key={w} role="radio" aria-checked={picked === w} className={picked === w ? "on" : ""} onClick={() => setWant(w)}>{w}</button>
                  ))}
                </span>
              </div>
              {spec && (
                <div className="row">
                  <span className="k">估價規格<button type="button" className="drop" onClick={onClearSpec}>移除</button></span>
                  <pre>{spec.split("\n").slice(1).join("\n")}</pre>
                </div>
              )}
              <label className="row top">
                <span className="k">需求說明{!spec && <em>必填</em>}</span>
                <textarea
                  name="message" required={!spec} rows="3"
                  placeholder={spec ? "還有要補充的嗎？例如希望的交期、送貨地點" : "例如：A4 黑白 200 頁、膠裝、300 本，月底前交貨"}
                ></textarea>
              </label>
              <input className="honey" type="text" name="_honey" tabIndex="-1" autoComplete="off" aria-hidden="true" />
              <div className="send">
                <span className="note">1 個工作日內回覆，報價不收費。</span>
                <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
                  {status === "sending" ? "送出中…" : <span>送出詢問 <span className="arr">→</span></span>}
                </button>
              </div>
            </form>
          ) : status === "ok" ? (
            <div className="rows done" role="status">
              <h3>線上詢問</h3>
              <div className="done-box">
                <span className="seal" aria-hidden="true"><i>倚樂</i><b>已收件</b><i>RECEIVED</i></span>
                <div className="done-text">
                  <p className="big">已成功送出，謝謝您。</p>
                  <p>
                    我們收到您的詢問了，會在 1 個工作日內以電話或 Email 回覆。<br />
                    急件歡迎直接來電 <a href="tel:0222265720">02-2226-5720</a>。
                  </p>
                </div>
                <button type="button" className="btn btn-ghost" onClick={() => { setStatus("idle"); setSent(null); if (spec) onClearSpec(); }}>再填一份</button>
              </div>
            </div>
          ) : (
            <div className="rows" role="alert">
              <h3>沒有送出成功</h3>
              <div className="row top">
                <span className="k">怎麼辦</span>
                <span className="v small">
                  可能是網路不穩，請再試一次。也可以把下面的內容直接寄到{" "}
                  <a href={`mailto:${MAIL}?subject=${encodeURIComponent(sent.subject)}&body=${encodeURIComponent(sent.body)}`}>{MAIL}</a>，
                  或來電 <a href="tel:0222265720">02-2226-5720</a>。
                </span>
              </div>
              <div className="row top">
                <span className="k">您填的內容</span>
                <pre>{sent.body}</pre>
              </div>
              <div className="send">
                <button type="button" className="btn btn-ghost" onClick={copy}>{copied ? "已複製 ✓" : "複製內容"}</button>
                <button type="button" className="btn btn-primary" onClick={() => setStatus("idle")}>返回再試一次</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function App() {
  const [scrolled,    setScrolled]   = useState(false);
  const [quoteList,   setQuoteList]  = useState([]);
  const [modal,       setModal]      = useState(null);
  const [trayHidden,  setTrayHidden] = useState(true);
  const [quoteSpec,   setQuoteSpec]  = useState(null); // 估價完帶去聯絡表單的規格

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 從其他分頁點「服務／流程／聯絡」過來時，內容是 React 畫完才有，要自己捲到錨點
  useEffect(() => {
    if (!location.hash) return;
    const t = setTimeout(() => {
      const el = document.querySelector(location.hash);
      if (el) el.scrollIntoView({ behavior: "instant" });
    }, 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const toggleQuote = (p) => {
    setQuoteList((prev) => {
      const has  = prev.includes(p.id);
      const next = has ? prev.filter(x => x !== p.id) : [...prev, p.id];
      if (!has) setTrayHidden(false);
      return next;
    });
  };

  return (
    <div>
      {/* NAV */}
      <nav className={"nav " + (scrolled ? "scrolled" : "")}>
        <a className="brand" href={PAGE === "home" ? "#top" : "index.html"} aria-label="倚樂首頁">
          <div className="brand-mark brand-mark--nav">
            <img src="logo-new.png?v=pdf-logo-20260709" alt="倚樂" width="834" height="579" />
          </div>
        </a>
        <div className="nav-links">
          <a href="about.html" className={PAGE === "about" ? "active" : ""}><span className="num">01</span>關於</a>
          <a href={`${HOME}#products`}><span className="num">02</span>服務</a>
          <a href="process.html" className={PAGE === "process" ? "active" : ""}><span className="num">03</span>流程</a>
          <a href={`${HOME}#contact`}><span className="num">04</span>聯絡</a>
        </div>
        <a href={`${HOME}#quote`} className="btn btn-primary btn-sm">線上估價 <span className="arr">→</span></a>
      </nav>

      {PAGE === "home" && (<>
      {/* HERO */}
      <section className="hero container" id="top">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Since 2009 · 新北中和</span>
            <h1 style={{ marginTop: 24 }}>
              Pages that <span className="it">last</span>,<br />
              ink that <span className="it">speaks.</span>
              <span className="han">為知識而印 · 為品牌而印</span>
            </h1>
            <p className="hero-sub">
              倚樂企業有限公司，自 2009 年起深耕教科書與精緻書籍印刷。
              以實在的合作模式、穩定的品質與一站式服務，
              成為出版社、教育機構與品牌客戶長期信賴的印刷夥伴。
            </p>
            <div className="hero-actions">
              <a href="#contact" className="btn btn-primary">索取報價 <span className="arr">→</span></a>
              <a href="#products" className="btn btn-ghost">查看服務</a>
            </div>
          </div>
          <figure className="hero-print">
            <div className="frame">
              <span className="crop tl"></span><span className="crop tr"></span>
              <span className="crop bl"></span><span className="crop br"></span>
              <div className="sheet">
                <div className="shot"><LoopVideo name="rotary-loop" /></div>
              </div>
            </div>
            <figcaption><span>Fig. 01 — <b>黑白輪轉機</b></span><span>中和廠 · 實拍</span></figcaption>
          </figure>
        </div>

        <div className="hero-meta">
          <div className="stat"><div className="n">24<sup>YRS</sup></div><div className="l">深耕印刷產業</div></div>
          <div className="stat"><div className="n">高效<sup>交貨</sup></div><div className="l">輪轉機支援快速量產</div></div>
          <div className="stat"><div className="n">5<sup>項</sup></div><div className="l">主要印刷服務範疇</div></div>
        </div>
      </section>

      <div className="section-divider"></div>

      {/* PRODUCTS */}
      <section id="products" className="products">
        <div className="container">
          <div className="svc-head reveal">
            <SecTitle en="Our services" zh="印刷服務" />
            <p>五大服務皆由廠內職人全程把關。點卡片看細節，或直接加入報價清單。</p>
          </div>
        </div>

        <div className="marquee">
          <div className="marquee-track">
            {[...PRODUCTS, ...PRODUCTS, ...PRODUCTS].map((p, i) => (
              <div className="marquee-item" key={i}>
                <span className="sep"></span>
                <span>{p.en}</span>
                <span className="han">{p.zh}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="container">
          <div className="product-grid">
            {PRODUCTS.map((p) => (
              <article className="product-card reveal" key={p.id} onClick={() => setModal(p)}>
                <div className="thumb icon-tile">
                  <div className="num">{p.num}</div>
                  <img className="svc-art" src={`media/art/svc-${p.id}.svg`} alt={`${p.zh} 線稿插圖`} loading="lazy" />
                </div>
                <div className="body">
                  <h3><span>{p.en}</span><span className="han">{p.zh}</span></h3>
                  <p className="desc">{p.desc}</p>
                  <div className="foot">
                    <span className="meta">View details →</span>
                    <button
                      className={"add " + (quoteList.includes(p.id) ? "added" : "")}
                      onClick={(e) => { e.stopPropagation(); toggleQuote(p); }}
                    >
                      <span className="plus">{quoteList.includes(p.id) ? "✓" : "+"}</span>
                      {quoteList.includes(p.id) ? "已加入" : "加入報價"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <QuoteTool onInquire={(spec) => { setQuoteSpec(spec); document.querySelector("#contact").scrollIntoView({ behavior: "smooth" }); }} />

      <Contact spec={quoteSpec} onClearSpec={() => setQuoteSpec(null)} services={PRODUCTS.filter((p) => quoteList.includes(p.id)).map((p) => p.zh)} />

      </>)}

      {PAGE === "process" && (<>
      {/* PROCESS */}
      <section id="process" className="process process-page">
        <div className="container">
          <div className="section-head reveal">
            <SecTitle en="Our process" zh="服務流程" />
            <p className="lede">五個階段，全程透明。從頭到尾負責到底，有問題一定找得到人。往下捲動，一步一步看。</p>
          </div>
        </div>
        <ProcessScroller />
      </section>

      <section className="page-cta">
        <div className="container reveal">
          <p className="lead">從需求洽談到出貨，我們負責到底，一定找得到人。</p>
          <div className="about-actions">
            <a href="index.html#contact" className="btn btn-primary">索取報價 <span className="arr">→</span></a>
            <a href="index.html#products" className="btn btn-ghost">查看服務</a>
          </div>
        </div>
      </section>

      </>)}

      {PAGE === "about" && (<>
      {/* ABOUT */}
      <section id="about" className="container about-page">
        <div className="section-head section-head--solo reveal">
          <SecTitle en="About us" zh="關於倚樂" />
        </div>
        <div className="about-grid">
          <figure className="hero-print about-print reveal">
            <div className="frame">
              <span className="crop tl"></span><span className="crop tr"></span>
              <span className="crop bl"></span><span className="crop br"></span>
              <div className="sheet">
                <div className="about-figure">
                  <div className="stripes"></div>
                  <div className="stack"><div></div><div></div><div></div><div></div><div></div></div>
                </div>
              </div>
            </div>
            <figcaption><span>Fig. 02 — <b>用紙堆疊</b></span><span>Paper stack</span></figcaption>
          </figure>
          <div className="about-body reveal">
            <p className="lead">
              「以實在對待每一本書，<br />
              以誠心對待每一位客戶。」
            </p>
            <p>
              自 2009 年於新北中和創立以來，我們從出版印刷起步，累積多年出版專業後，
              逐步專注於教科書與書籍印刷。從教科書到藝術書、從萬本量產到單冊收藏，
              我們以一致的標準把關每一道工序，讓知識、品牌與情感被妥善保存並傳遞。
            </p>
            <p>
              我們的廠區位於新北中和，自有印刷、輪轉機、裝訂與後加工全產線。從打樣到出貨，
              一條龍服務讓您能直接與印務、裝幀師傅溝通，交期掌握更快，也避免層層轉手帶來的延誤與誤差。
            </p>
            <div className="about-actions">
              <a href="index.html#products" className="btn btn-primary">查看服務 <span className="arr">→</span></a>
              <a href="index.html#contact" className="btn btn-ghost">聯絡我們</a>
            </div>
          </div>
        </div>
      </section>

      </>)}

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="logo-block">
              <div className="footer-brand">
                <img className="footer-logo" src="logo-new.png?v=pdf-logo-20260709" alt="倚樂 CTP、依需印刷、數位直噴、平面設計" width="834" height="579" />
              </div>
              <p>自 2009 年起深耕教科書與精緻書籍印刷。以實在的品質與一站式服務，成為您長期信賴的印刷夥伴。</p>
            </div>
            <div className="col">
              <h4>Services</h4>
              <a href={`${HOME}#products`}>教科書印刷</a>
              <a href={`${HOME}#products`}>數位短版印刷</a>
              <a href={`${HOME}#products`}>精裝平裝書籍</a>
              <a href={`${HOME}#products`}>企業形象</a>
              <a href={`${HOME}#products`}>客製化服務</a>
            </div>
            <div className="col">
              <h4>Company</h4>
              <a href="about.html">關於我們</a>
              <a href="process.html">服務流程</a>
              <a href={`${HOME}#contact`}>聯絡我們</a>
            </div>
            <div className="col">
              <h4>Contact</h4>
              <p>新北市中和區中山路二段 530 號 4 樓之一</p>
              <p>02-22265720</p>
              <p>yihappy.dp@gmail.com</p>
            </div>
          </div>
          <div className="footer-bottom">
            <div>© 2009–2026 Yi Happy Co., Ltd. All rights reserved.</div>
            <div>Made with care in Zhonghe, Taiwan</div>
          </div>
        </div>
      </footer>

      {/* QUOTE TRAY */}
      <div className={"quote-tray " + (trayHidden || quoteList.length === 0 ? "hidden" : "")}>
        <span className="ct">{quoteList.length}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 500 }}>{quoteList.length} 項服務已加入報價清單</div>
          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>滑至下方表單完成詢問</div>
        </div>
        <a href="#contact" className="btn btn-primary btn-sm" style={{ background: "var(--accent)" }}>查看 →</a>
        <button className="x" onClick={() => setTrayHidden(true)}>×</button>
      </div>

      {/* MODAL */}
      <div className={"modal-bg " + (modal ? "open" : "")} onClick={() => setModal(null)}>
        {modal && (
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}>×</button>
            <div className="img icon-tile"><img className="svc-art" src={`media/art/svc-${modal.id}.svg`} alt={`${modal.zh} 線稿插圖`} /></div>
            <div className="content">
              <div className="eyebrow">{modal.num} · Service</div>
              <h3><span>{modal.en}</span><span className="han">{modal.zh}</span></h3>
              <p className="modal-desc">{modal.desc}</p>
              <div className="specs">
                {modal.specs.map(([k, v], i) => (
                  <React.Fragment key={i}>
                    <div className="k">{k}</div>
                    <div className="v">{v}</div>
                  </React.Fragment>
                ))}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                <a href="#contact" className="btn btn-primary" onClick={() => setModal(null)}>立即詢價 <span className="arr">→</span></a>
                <button className="btn btn-ghost" onClick={() => { toggleQuote(modal); setModal(null); }}>
                  {quoteList.includes(modal.id) ? "✓ 已加入" : "+ 加入報價"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
