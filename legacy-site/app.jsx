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
  { num:"01", zh:"需求洽談", en:"Brief",      desc:"電話或來訪皆可。我們會深入了解專案規格、數量、預算與期程。", key:"規格、數量、預算與期程" },
  { num:"02", zh:"打樣校色", en:"Proofing",   desc:"提供實體樣書與校色印樣，色彩、紙張、裝幀逐一確認。", key:"逐一確認" },
  { num:"03", zh:"正式印製", en:"Production", desc:"資深印務監控每一道工序，確保色彩一致與裝幀精準度。", key:"每一道工序" },
  { num:"04", zh:"品檢包裝", en:"QC & Pack",  desc:"出貨前逐冊檢驗，客製包裝可選。", key:"逐冊檢驗" },
  { num:"05", zh:"出貨配送", en:"Delivery",   desc:"全台配送、海外物流皆可協助。出貨前確認交期，全力如期完成。", key:"如期完成" }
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
// 動畫風格（window.HP_STYLE）：classic 原本的；camera 鏡頭推近拉遠；mark 紅色重點標示；focus 柔焦轉場；mix 鏡頭＋重點
const HP_STYLES = {
  classic: {},
  camera:  { cam: true },
  mark:    { mark: true, drift: true },
  focus:   { focus: true },
  mix:     { cam: true, mark: true },
};
// 鏡頭路徑：每一步一串關鍵影格 [進度, 看向 x, 看向 y, 倍率, 緩動]；座標是插圖 viewBox（640×400）
const HP_CAM = [
  [[0, 350, 225, 1.22], [0.46, 320, 200, 1, "out"], [0.5, 320, 200, 1], [0.6, 350, 262, 1.95], [0.66, 354, 260, 2.02, "lin"], [0.75, 545, 96, 1.7], [0.87, 548, 94, 1.76, "lin"], [0.97, 320, 200, 1], [1, 320, 200, 1]],
  [[0, 300, 225, 1.22], [0.46, 320, 200, 1, "out"], [0.5, 320, 200, 1], [0.59, 228, 284, 2.05], [0.82, 282, 308, 2.05, "lin"], [0.9, 330, 196, 1], [1, 330, 196, 1]],
  [[0, 280, 215, 1.22], [0.42, 320, 200, 1, "out"], [0.46, 320, 200, 1], [0.57, 432, 262, 1.9], [0.75, 436, 264, 1.96, "lin"], [0.9, 476, 274, 1.9], [0.99, 320, 200, 1], [1, 320, 200, 1]],
  [[0, 300, 215, 1.22], [0.38, 320, 200, 1, "out"], [0.4, 320, 200, 1], [0.47, 215, 128, 1.7], [0.52, 222, 112, 1.7], [0.615, 440, 170, 1.6], [0.7, 455, 215, 1.7], [0.9, 455, 204, 1.8, "lin"], [0.99, 320, 200, 1], [1, 320, 200, 1]],
  [[0, 300, 205, 1.22], [0.46, 320, 200, 1, "out"], [0.5, 320, 200, 1], [0.58, 208, 166, 1.75], [0.86, 276, 190, 1.6, "lin"], [0.97, 320, 200, 1], [1, 320, 200, 1]],
];
// 重點：紅色圈起來的位置（橢圓中心、半徑、傾斜角）和出現的時間點
const HP_MARK = [
  { x: 349, y: 265, rx: 66, ry: 30, rot: 27, t: 0.6 },
  { t: 0.91 },
  { t: 0.8 },
  { x: 94, y: 208, rx: 46, ry: 19, rot: 26, t: 0.42 },
  { t: 0.9 },
];

// 流程動畫共用的小工具
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (v, a, b) => clamp((v - a) / (b - a));
const ease = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // 慢進慢出
const eout = (t) => 1 - Math.pow(1 - t, 3);                                      // 快進慢停
const camAt = (track, t) => {
  for (let j = 1; j < track.length; j++) {
    const a = track[j - 1], b = track[j];
    if (t <= b[0]) {
      let u = clamp((t - a[0]) / (b[0] - a[0]));
      u = b[4] === "lin" ? u : b[4] === "out" ? eout(u) : eio(u);
      return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), a[3] * Math.pow(b[3] / a[3], u)];
    }
  }
  const z = track[track.length - 1];
  return [z[1], z[2], z[3]];
};


// 插圖是 media/art/proc-N.svg（由 build.py 產生），載入後直接放進頁面才能逐筆畫線
function hpMount(box, svgText, i) {
  box.innerHTML = svgText.replace(/<style>[\s\S]*?<\/style>/, "");
  const svg = box.querySelector("svg");
  // 整張圖包進一個群組當「鏡頭」，推近拉遠只動這一層
  const NS = "http://www.w3.org/2000/svg";
  const cam = document.createElementNS(NS, "g");
  cam.setAttribute("class", "hp-cam");
  while (svg.firstChild) cam.appendChild(svg.firstChild);
  svg.appendChild(cam);
  // 重點用的紅圈：像麥克筆手畫的一圈，頭尾稍微交疊
  let ring = null;
  const M = HP_MARK[i];
  if (M && M.rx) {
    const c = Math.cos(M.rot * Math.PI / 180), sn = Math.sin(M.rot * Math.PI / 180);
    let d = "";
    for (let k = 0; k <= 56; k++) {
      const u = k / 56, th = (-205 + u * 392) * Math.PI / 180, g = 1 + 0.07 * u;
      const ex = Math.cos(th) * M.rx * g, ey = Math.sin(th) * M.ry * g;
      d += `${k ? "L" : "M"}${(M.x + ex * c - ey * sn).toFixed(1)} ${(M.y + ex * sn + ey * c).toFixed(1)}`;
    }
    ring = document.createElementNS(NS, "path");
    ring.setAttribute("class", "hp-ring");
    ring.setAttribute("d", d);
    ring.setAttribute("pathLength", "1");
    ring.style.strokeDasharray = "1 1";
    ring.style.visibility = "hidden";
    cam.appendChild(ring);
  }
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
  return {
    cam, camKey: "", ring, ringP: -1,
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
}

function hpAnimate(P, i, dp, FX, nu, pin) {
  if (!P) return;
  const raw = dp;               // 整步的進度
  if (nu) dp = Math.min(1, dp / 0.9); // 新風格：原本的動作在前 90% 演完，最後留一段給鏡頭拉遠收尾
  const n = P.lines.length;
  const local = dp / 0.72;
  const last = P.last;
  for (let k = 0; k < n; k++) {
    let a = clamp((local - (k / n) * 0.7) / 0.3);
    if (nu) a = eio(a); // 每一筆起筆、收筆都放慢
    a = Math.round(a * 1000) / 1000;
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
    const stamp = P.q("stamp");
    if (nu) {
      // 印章：鏡頭拉遠之後才「蓋」下來，由大縮到定位
      const sp = seg(raw, 0.91, 0.98), sc = lerp(1.55, 1, eout(sp));
      stamp.setAttribute("opacity", seg(sp, 0, 0.3));
      stamp.setAttribute("transform", `translate(${552 * (1 - sc)} ${60 * (1 - sc)}) scale(${sc})`);
    } else {
      stamp.setAttribute("opacity", seg(dp, 0.92, 0.99));
      stamp.removeAttribute("transform");
    }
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
  // 鏡頭
  let ck = "";
  if (FX.cam) {
    const [x, y, s] = camAt(HP_CAM[i], raw);
    ck = `translate(${(320 - x * s).toFixed(2)} ${(200 - y * s).toFixed(2)}) scale(${s.toFixed(4)})`;
  } else if (FX.drift || FX.focus) {
    // 不跟拍：畫的時候微微拉遠定位，之後極慢地往前推
    const s = FX.focus ? 1 + 0.04 * eio(raw) : 1.05 - 0.05 * eout(seg(raw, 0, 0.5)) + 0.035 * eio(seg(raw, 0.5, 1));
    ck = `translate(${(320 * (1 - s)).toFixed(2)} ${(200 * (1 - s)).toFixed(2)}) scale(${s.toFixed(4)})`;
  }
  if (ck !== P.camKey) { P.camKey = ck; if (ck) P.cam.setAttribute("transform", ck); else P.cam.removeAttribute("transform"); }
  // 重點：紅圈一筆畫出來；文字裡的關鍵詞同時畫上底線
  const M = HP_MARK[i], on = !!FX.mark && raw >= M.t;
  if (P.ring) {
    const rp = FX.mark ? Math.round(eio(seg(raw, M.t, M.t + 0.08)) * 500) / 500 : 0;
    if (rp !== P.ringP) { P.ringP = rp; P.ring.style.visibility = rp > 0 ? "" : "hidden"; P.ring.style.strokeDashoffset = 1 - rp; }
  }
  if (on !== P.mkOn) { P.mkOn = on; pin.classList.toggle("mk", on); }
}


function ProcessScroller() {
  const wrap = React.useRef(null);

  React.useEffect(() => {
    const W = wrap.current;
    if (!W) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let style = "classic", FX = HP_STYLES.classic;
    const panels = [...W.querySelectorAll(".hp-step")];
    const N = panels.length;
    const parts = panels.map(() => null);
    const shown = panels.map(() => 0);
    const drawn = panels.map(() => -1);
    const arts = panels.map((pn) => pn.querySelector(".hp-art"));
    const dots = panels.map((pn) => pn.querySelector(".hp-dot"));
    const rail = W.querySelector(".hp-rail"), fill = rail.querySelector("i");
    const cue = W.querySelector(".hp-cue");

    function mount(i, svgText) {
      parts[i] = hpMount(arts[i], svgText, i);
      drawn[i] = -1;
      render(i);
    }
    panels.forEach((pn, i) => {
      fetch(arts[i].dataset.src).then((r) => r.text()).then((t) => mount(i, t)).catch(() => {});
    });

    const animate = (i, dp) => hpAnimate(parts[i], i, dp, FX, style !== "classic", pins[i]);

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
      if (style !== "classic" && !reduce) {
        // 固定速度播放時：這一步還在播就先不提示，播完才出現
        let a = -1;
        for (let i = 0; i < N; i++) if (targetOf(i, sy) > 0.02) a = i;
        if (a >= 0 && shown[a] < 1) return false;
        return a < N - 1;
      }
      return shown[N - 1] < 0.97;
    };
    const setCue = (v) => { if (v !== cueOn) { cueOn = v; cue.classList.toggle("show", v); } };
    const armCue = (ms) => { clearTimeout(idle); idle = setTimeout(() => setCue(moreBelow()), ms); };
    // 點箭頭：捲到下一個還沒畫完的步驟
    const nextStep = () => {
      const f = shown.findIndex((s) => s < 0.97);
      const g = G.steps[f < 0 ? N - 1 : f];
      const timed = style !== "classic" && !reduce;
      // 固定速度播放時捲到下一步剛停住的位置，讓它自己播；原本的風格捲到畫完的位置
      scrollTo({ top: g.top - (timed ? lerp(g.Ts, g.Te, 0.45) : g.Te), behavior: reduce ? "auto" : "smooth" });
    };
    cue.addEventListener("click", nextStep);

    // 只在需要的時候跑動畫迴圈：捲動時啟動，追上目標就停，不會一直耗電
    let raf = 0, running = false;
    let K = reduce ? 1 : 0.24;
    // 新風格不跟著捲動快慢走：這一步捲到定位就用固定速度從頭播到完（DUR 秒）；捲回上面才倒回去，下次重播
    const DUR = 6.2;
    let lastT = 0;
    function frame() {
      const sy = scrollY;
      const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      const timed = style !== "classic" && !reduce;
      let moving = false;
      for (let i = 0; i < N; i++) {
        const t = targetOf(i, sy);
        if (timed) {
          const was = shown[i];
          if (t > 0.02) shown[i] = Math.min(1, was + dt / DUR);
          else shown[i] = Math.max(0, was - dt / 0.4);
          if (shown[i] !== was) { moving = true; if (shown[i] === 1) armCue(500); }
        } else {
        shown[i] += (t - shown[i]) * K;
        if (Math.abs(t - shown[i]) < 0.0006) shown[i] = t; else moving = true;
        }
        render(i);
        if (style !== "classic") { if (fx(i, sy)) moving = true; }
      }
      updateRail(sy);
      return moving;
    }
    // 新風格共用：文字在這一步捲進畫面時依序浮上來；focus 風格另外讓插圖對焦進場、離場時縮小淡出
    const seen = panels.map(() => false), outS = panels.map(() => 0), artKey = panels.map(() => "");
    function fx(i, sy) {
      const g = G.steps[i], T = tOf(i, sy);
      const dy = dotYOf(i, sy) + (G.wTop - sy);
      const vis = reduce || (seen[i] ? dy < G.vh * 0.96 : dy < G.vh * 0.84);
      if (vis !== seen[i]) { seen[i] = vis; pins[i].classList.toggle("in", vis); }
      let key = "", moving = false;
      if (FX.focus && !reduce) {
        const lo = T + g.h - g.foot - g.pinH; // 停住結束後，這一步被往上帶走的位置
        const out = clamp((g.pinTop - lo) / (G.vh * 0.42));
        outS[i] += (out - outS[i]) * K;
        if (Math.abs(out - outS[i]) < 0.002) outS[i] = out; else moving = true;
        const p = eout(seg(shown[i], 0, 0.2)), o = eio(outS[i]);
        const sc = lerp(1.12, 1, p) * lerp(1, 0.93, o), op = p * (1 - o);
        const blur = wide ? (1 - p) * 10 + o * 6 : 0;
        key = `${sc.toFixed(4)}|${op.toFixed(3)}|${blur.toFixed(1)}`;
        if (key !== artKey[i]) {
          arts[i].style.transform = `scale(${sc.toFixed(4)})`;
          arts[i].style.opacity = op.toFixed(3);
          arts[i].style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : "";
        }
      } else if (artKey[i]) {
        arts[i].style.transform = ""; arts[i].style.opacity = ""; arts[i].style.filter = "";
      }
      artKey[i] = key;
      return moving;
    }
    let wide = innerWidth > 980;
    // 換風格（預覽頁用；正式頁面由 window.HP_STYLE 決定）
    function setStyle(name) {
      style = HP_STYLES[name] && !reduce ? name : "classic";
      FX = HP_STYLES[style];
      W.dataset.style = style;
      K = reduce ? 1 : style === "classic" ? 0.24 : 0.15; // 新風格跟捲動跟得再柔一點
      drawn.fill(-1);
      if (G) {
        measure(); railKey = "";
        if (style !== "classic") for (let i = 0; i < N; i++) if (targetOf(i, scrollY) >= 1) shown[i] = 1; for (let i = 0; i < N; i++) { render(i); fx(i, scrollY); } kick(); }
    }
    const tick = () => { if (frame()) raf = requestAnimationFrame(tick); else running = false; };
    const kick = () => { if (!running) { running = true; raf = requestAnimationFrame(tick); } };
    // 動畫還沒播完就不讓畫面滑過這一步（滑再快也不會漏看）；播放速度固定不變
    let touchY = 0;
    const holdAt = () => {
      if (style === "classic" || reduce || !G) return -1;
      const i = shown.findIndex((v) => v < 1);
      return i < 0 ? -1 : G.steps[i].top - G.steps[i].Te;
    };
    const push = (e) => { if (e.cancelable) e.preventDefault(); kick(); };
    const onWheel = (e) => { const lim = holdAt(); if (lim >= 0 && e.deltaY > 0 && scrollY >= lim - 1) push(e); };
    const onTouchStart = (e) => { touchY = e.touches[0].clientY; };
    const onTouchMove = (e) => {
      const y = e.touches[0].clientY, down = touchY - y > 0;
      touchY = y;
      const lim = holdAt();
      if (lim >= 0 && down && scrollY >= lim - 1) push(e);
    };
    const onScroll = () => {
      const lim = holdAt();
      if (lim >= 0 && scrollY > lim + 1) scrollTo({ top: lim, behavior: "instant" }); // 慣性、鍵盤、捲軸拖過頭時拉回來
      kick(); setCue(false); armCue(1300);
    };
    const relayout = () => { wide = innerWidth > 980; measure(); railKey = ""; kick(); };
    measure();
    setStyle(window.HP_STYLE);
    for (let i = 0; i < N; i++) shown[i] = targetOf(i, scrollY);
    frame();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("touchstart", onTouchStart, { passive: true });
    addEventListener("touchmove", onTouchMove, { passive: false });
    addEventListener("resize", relayout);
    // 插圖載入、字型換好後高度會變，重新量一次
    const ro = new ResizeObserver(relayout);
    ro.observe(W);
    armCue(900);
    // 測試用：__hpDraw([0..1, ...]) 鎖定每一步的進度
    window.__hpDraw = (arr) => { window.__hpLock = arr; drawn.fill(-1); for (let i = 0; i < N; i++) render(i); };
    window.__hpFrame = frame;
    window.__hpStyle = setStyle;
    return () => {
      delete window.__hpStyle;
      cancelAnimationFrame(raf); clearTimeout(idle); ro.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("resize", relayout);
      removeEventListener("wheel", onWheel); removeEventListener("touchstart", onTouchStart); removeEventListener("touchmove", onTouchMove);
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
                <p>{s.desc.split(s.key)[0]}<em className="hp-key">{s.key}</em>{s.desc.split(s.key)[1]}</p>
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

// 一鏡到底（HP_STYLE = "journey"）：五個場景排在同一個大畫面上，畫面固定不動，往下捲動帶著鏡頭一路走過去
// 沒有時間軸線和步驟數字；鏡頭有最高速度，滑再快也是順順地播過去，不會跳過
const HJ_STEP = [0, 640];  // 場景之間在大畫面上的距離：直向往下排，鏡頭移動的方向和手指滑的方向一致
const HJ_FX = { mark: true };
const hjGlide = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); }; // 起步和停下都更柔的緩動
function ProcessJourney() {
  const wrap = React.useRef(null);

  React.useEffect(() => {
    const W = wrap.current;
    if (!W) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = W.querySelector(".hj-stage"), world = W.querySelector(".hj-world"), camG = W.querySelector(".hj-cam");
    const scenes = [...W.querySelectorAll(".hj-scene")], texts = [...W.querySelectorAll(".hj-text")], cue = W.querySelector(".hp-cue");
    const N = scenes.length;
    const parts = scenes.map(() => null), drawn = scenes.map(() => -1), textOn = scenes.map(() => null);
    const pinOf = scenes.map((sc, i) => ({ classList: { toggle: (c, on) => { texts[i].classList.toggle(c, on); sc.classList.toggle(c, on); } } }));
    scenes.forEach((sc, i) => {
      sc.setAttribute("transform", `translate(${i * HJ_STEP[0]} ${i * HJ_STEP[1]})`);
      fetch(sc.dataset.src).then((r) => r.text()).then((t) => {
        parts[i] = hpMount(sc, t, i);
        const svg = sc.querySelector("svg");
        svg.setAttribute("width", "640"); svg.setAttribute("height", "400");
        drawn[i] = -1; kick();
      }).catch(() => {});
    });

    // 版面：鏡頭看的那一點放在畫面右半（手機放在下半），k 是插圖單位換成螢幕像素的倍率
    let L = null;
    function layout() {
      const vw = stage.clientWidth, vh = stage.clientHeight, wide = vw > 980;
      const k = wide ? Math.min(vw * 0.54 / 640, vh * 0.6 / 400) : Math.min(vw * 0.94 / 640, vh * 0.42 / 400);
      world.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
      const top = W.getBoundingClientRect().top + scrollY;
      L = { vw, vh, k, ax: wide ? vw * 0.65 : vw * 0.5, ay: wide ? vh * 0.55 : vh * 0.68, top, span: Math.max(1, W.offsetHeight - vh) };
    }
    const targetP = () => clamp((scrollY - L.top) / L.span) * N;
    const rawOf = (i, p) => clamp((p - i + 0.22) / 0.94); // 第 i 個場景自己的進度：鏡頭還在往這一景移動時就開始畫，銜接才不會空一段
    function camOf(p) {
      const i = Math.min(N - 1, Math.floor(p)), f = p - i;
      const at = (j, r) => { const c = camAt(HP_CAM[j], r); return [c[0] + j * HJ_STEP[0], c[1] + j * HJ_STEP[1], c[2]]; };
      if (i === N - 1 || f <= 0.72) return at(i, rawOf(i, p));
      // 換場：從這一景的全景平順地移到下一景的起點。移動放慢、不做額外的拉遠，避免畫面彈一下
      const a = at(i, 1), b = at(i + 1, rawOf(i + 1, i + 1)), u = hjGlide((f - 0.72) / 0.28);
      return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), a[2] * Math.pow(b[2] / a[2], u)];
    }

    let C = null, p = 0, v = 0, camKey = "", lastT = 0, raf = 0, running = false, idle = 0, cueOn = false;
    // 播放方式：捲動只決定「要播到哪一景」，播放本身用固定速度，每一景完整播 HJ_SEC 秒（像影片一樣），
    // 不會因為滑得快慢不同而忽快忽慢或抖動。每一景播到全景（下一次換場前）才停；起步、停下都有緩衝。
    const REST = (i) => i - 0.22 + 0.94;                     // 第 i 景播完、停在全景的位置
    const goalOf = (t) => {
      if (t >= N - 0.001) return N;
      for (let i = 0; i < N; i++) if (t <= REST(i) + 0.001) return i === N - 1 ? N : REST(i);
      return N;
    };
    function frame() {
      const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      const t = targetP();
      let goal = t;
      if (reduce) p = goal = t;
      else {
        goal = t > p ? goalOf(t) : t;                        // 往前：播完整景；往回：跟著捲動退回
        const sec = window.HJ_SEC || 4, vmax = goal >= p ? 1 / sec : 1 / 1.1, acc = vmax / 0.45;
        const d = goal - p, dir = Math.sign(d);
        const want = dir * Math.min(vmax, Math.sqrt(2 * acc * Math.abs(d)));   // 快到終點時自然減速
        v += clamp(want - v, -acc * dt, acc * dt);
        p += v * dt;
        if ((dir > 0 && p >= goal) || (dir < 0 && p <= goal) || Math.abs(d) < 0.0005) { p = goal; v = 0; }
      }
      for (let i = 0; i < N; i++) {
        const r = Math.round(rawOf(i, p) * 5000) / 5000;
        if (parts[i] && r !== drawn[i]) { drawn[i] = r; hpAnimate(parts[i], i, r, HJ_FX, true, pinOf[i]); }
        const on = p >= i - 0.1 && (i === N - 1 || p < i + 0.76);
        if (on !== textOn[i]) { textOn[i] = on; texts[i].classList.toggle("on", on); }
      }
      // 鏡頭再加一層「阻尼」：位置和倍率都柔柔地追上目標，景內較急的推拉也不會一下子彈過去
      const [tx, ty, ts] = camOf(p);
      if (!C || reduce) C = [tx, ty, Math.log(ts)];
      else { const f = 1 - Math.exp(-dt / 0.22); C[0] += (tx - C[0]) * f; C[1] += (ty - C[1]) * f; C[2] += (Math.log(ts) - C[2]) * f; }
      const settling = Math.abs(tx - C[0]) + Math.abs(ty - C[1]) > 0.05 || Math.abs(Math.log(ts) - C[2]) > 0.0005;
      if (!settling) C = [tx, ty, Math.log(ts)];
      const x = C[0], y = C[1], z = L.k * Math.exp(C[2]);
      const key = `translate(${(L.ax - x * z).toFixed(2)} ${(L.ay - y * z).toFixed(2)}) scale(${z.toFixed(4)})`;
      if (key !== camKey) { camKey = key; camG.setAttribute("transform", key); }
      return p !== goal || v !== 0 || settling;
    }
    const tick = () => { if (frame()) raf = requestAnimationFrame(tick); else { running = false; armCue(700); } };
    const kick = () => { if (!running && L) { running = true; lastT = performance.now(); raf = requestAnimationFrame(tick); } };

    // 往下的箭頭：停下來、而且後面還有場景時出現；點一下播到下一景
    const inView = () => scrollY >= L.top - L.vh * 0.5 && scrollY <= L.top + L.span + 2;
    const setCue = (v) => { if (v !== cueOn) { cueOn = v; cue.classList.toggle("show", v); } };
    const armCue = (ms) => { clearTimeout(idle); idle = setTimeout(() => setCue(!running && inView() && p < N - 0.05), ms); };
    const next = () => {
      const to = Math.min(N, Math.floor(p + 0.3) + (p < N - 1 ? 0.72 : 1));
      scrollTo({ top: L.top + L.span * (to / N), behavior: reduce ? "auto" : "smooth" });
    };
    cue.addEventListener("click", next);

    // 還沒播完就不能滑出這一區，避免滑太快把後面的場景跳掉
    let touchY = 0;
    const blocked = () => !reduce && p < N - 0.02 && scrollY >= L.top + L.span - 1;
    const onWheel = (e) => { if (e.deltaY > 0 && blocked() && e.cancelable) e.preventDefault(); };
    const onTouchStart = (e) => { touchY = e.touches[0].clientY; };
    const onTouchMove = (e) => { const y = e.touches[0].clientY, down = touchY - y > 0; touchY = y; if (down && blocked() && e.cancelable) e.preventDefault(); };
    const onScroll = () => {
      if (!reduce && p < N - 0.02 && scrollY > L.top + L.span + 1) scrollTo({ top: L.top + L.span, behavior: "instant" });
      setCue(false); kick();
    };
    const relayout = () => { layout(); camKey = ""; kick(); };
    layout();
    p = targetP();
    C = null;
    frame();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("touchstart", onTouchStart, { passive: true });
    addEventListener("touchmove", onTouchMove, { passive: false });
    addEventListener("resize", relayout);
    const ro = new ResizeObserver(relayout);
    ro.observe(W);
    armCue(900);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(idle); ro.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("wheel", onWheel);
      removeEventListener("touchstart", onTouchStart); removeEventListener("touchmove", onTouchMove);
      removeEventListener("resize", relayout);
      cue.removeEventListener("click", next);
    };
  }, []);

  return (
    <div className="hj" ref={wrap}>
      <div className="hj-stage">
        <svg className="hj-world" aria-hidden="true">
          <g className="hj-cam">
            {PROCESS.map((s, i) => <g className="hj-scene hp-art" key={s.num} data-src={`media/art/proc-${i + 1}.svg`}></g>)}
          </g>
        </svg>
        <div className="hj-texts">
          {PROCESS.map((s) => (
            <article className="hj-text" key={s.num}>
              <h3>{s.zh}</h3>
              <div className="en">{s.en}</div>
              <p>{s.desc.split(s.key)[0]}<em className="hp-key">{s.key}</em>{s.desc.split(s.key)[1]}</p>
            </article>
          ))}
        </div>
      </div>
      <button type="button" className="hp-cue" aria-label="往下看下一步">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" /></svg>
      </button>
    </div>
  );
}

// 依 window.HP_STYLE 決定用哪一種流程版面；__hpSet 給預覽頁切換用
function ProcessFlow() {
  const [st, setSt] = useState(window.HP_STYLE || "classic");
  useEffect(() => { window.__hpSet = (s) => { window.HP_STYLE = s; setSt(s); }; }, []);
  return st === "journey" ? <ProcessJourney /> : <ProcessScroller key="steps" />;
}

function App() {
  const [scrolled,    setScrolled]   = useState(false);
  const [quoteList,   setQuoteList]  = useState([]);
  const [modal,       setModal]      = useState(null);
  const [trayHidden,  setTrayHidden] = useState(true);
  const [svc,         setSvc]        = useState("textbook");
  const [colorMode,   setColorMode]  = useState("color");
  const [pages,       setPages]      = useState(128);
  const [qty,         setQty]        = useState(10);
  const [formStatus,  setFormStatus] = useState("idle");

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

  const pageRateRange = colorMode === "bw" ? [0.25, 0.35] : [1, 1.8];
  const [lo, hi] = pageRateRange.map((rate) => Math.round((pages * rate + 25) * qty));
  const fmt = (n) => n.toLocaleString("en-US");

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const body = [
      "您好，我想詢問印刷服務：",
      "",
      `姓名：${data.get("name") || ""}`,
      `公司：${data.get("company") || ""}`,
      `電話：${data.get("phone") || ""}`,
      `Email：${data.get("email") || ""}`,
      `需求服務：${data.get("service") || ""}`,
      "",
      "需求描述：",
      data.get("message") || ""
    ].join("\n");

    const subject = "【倚樂企業】網站詢問 from yihappy.com.tw";
    window.location.href = `mailto:yihappy.dp@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setFormStatus("sent");
    setTimeout(() => setFormStatus("idle"), 6000);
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
        <a href={`${HOME}#contact`} className="btn btn-primary btn-sm">立即報價 <span className="arr">→</span></a>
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
            <h2>Our <span className="serif">services</span></h2>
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

      {/* QUOTE TOOL */}
      <section className="quote-tool">
        <div className="container reveal">
          <span className="eyebrow" style={{ color: "rgba(244,239,230,0.6)" }}>Instant estimate · 即時估價</span>
          <h2 style={{ marginTop: 28 }}>
            Quick price <span className="serif">preview</span>
            <span className="han">線上預估，三十秒</span>
          </h2>
          <div className="qt-grid">
            <div className="qt-controls">
              <div className="field">
                <label>選擇服務 · Service Type</label>
                <div className="opts">
                  {PRODUCTS.map(p => (
                    <button key={p.id} className={"opt " + (svc === p.id ? "active" : "")} onClick={() => setSvc(p.id)}>
                      {p.zh}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>顏色 · Color</label>
                <div className="opts">
                  <button className={"opt " + (colorMode === "color" ? "active" : "")} onClick={() => setColorMode("color")}>
                    <span className="color-dot color"></span>
                    彩色
                  </button>
                  <button className={"opt " + (colorMode === "bw" ? "active" : "")} onClick={() => setColorMode("bw")}>
                    <span className="color-dot bw"></span>
                    黑白
                  </button>
                </div>
              </div>
              <div className="field">
                <label>頁數 · Pages</label>
                <div className="qty">
                  <input type="range" min="16" max="1312" step="2" value={pages} onChange={e => setPages(+e.target.value)} />
                  <span className="v">{fmt(pages)}頁</span>
                </div>
              </div>
              <div className="field">
                <label>數量 · Quantity (本 / Copies)</label>
                <div className="qty">
                  <input type="range" min="10" max="2000" step="2" value={qty} onChange={e => setQty(+e.target.value)} />
                  <span className="v">{fmt(qty)}</span>
                </div>
              </div>
            </div>
            <div className="qt-result">
              <div className="lbl">預估價格區間 · Estimated Range</div>
              <div className="price">
                <span className="currency">NT$</span>{fmt(lo)}<span className="dash">—</span>{fmt(hi)}
              </div>
              <p className="price-note">
                此為線上速算僅供參考。彩色每面 NT$1–1.8，黑白每面 NT$0.25–0.35，每本加計 25 元成書費。
                完成詳細需求後，我們將於 1 個工作日內提供正式報價單。
              </p>
              <a href="#contact" className="btn btn-primary">取得正式報價 <span className="arr">→</span></a>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact">
        <div className="container">
          <div className="section-head reveal">
            <h2>Let's <span className="serif">talk</span><span className="han">聯絡我們</span></h2>
            <p className="lede">
              無論是緊急加印、長期合作或單純的工藝諮詢，
              都歡迎來電或填寫表單，我們將於 1 個工作日內回覆。
            </p>
          </div>
          <div className="contact-grid reveal">
            <div>
              <div className="contact-info">
                <div className="row"><span className="k">Address</span><span className="v">新北市中和區中山路二段 530 號 4 樓之一</span></div>
                <div className="row"><span className="k">Phone</span><span className="v"><a href="tel:0222265720">02 · 2226 · 5720</a></span></div>
                <div className="row"><span className="k">Hours</span><span className="v">週一至週五 · 09:00 – 22:00</span></div>
                <div className="row"><span className="k">Email</span><span className="v"><a href="mailto:yihappy.dp@gmail.com">yihappy.dp@gmail.com</a></span></div>
              </div>
              <div className="map-frame">
                <iframe
                  loading="lazy"
                  title="倚樂企業位置地圖"
                  src="https://www.google.com/maps?q=新北市中和區中山路二段530號&output=embed"
                ></iframe>
              </div>
            </div>

            <form className="form" onSubmit={handleContactSubmit}>
              <div className="field">
                <label>姓名 · Name</label>
                <input type="text" name="name" required />
              </div>
              <div className="field">
                <label>公司 · Company</label>
                <input type="text" name="company" placeholder="" />
              </div>
              <div className="field">
                <label>電話 · Phone</label>
                <input type="tel" name="phone" required placeholder="" />
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" name="email" required placeholder="" />
              </div>
              <div className="field full">
                <label>需求服務 · Service</label>
                <select name="service">
                  <option>教科書印刷</option>
                  <option>數位短版印刷</option>
                  <option>精裝平裝書籍</option>
                  <option>企業形象印刷品</option>
                  <option>客製化服務</option>
                </select>
              </div>
              <div className="field full">
                <label>需求描述 · Project Details</label>
                <textarea name="message" required placeholder="尺寸、數量、紙張、裝幀方式、期望交期⋯⋯" rows="4"></textarea>
              </div>
              <div className="form-submit">
                <span className="note">
                  {formStatus === "sent"   ? "已開啟 Email 草稿，請確認後寄出。" :
                   formStatus === "error"  ? "⚠️ 送出失敗，請稍後再試。" :
                   "送出後將開啟 Email 草稿 · 報價單免費"}
                </span>
                <button type="submit" className="btn btn-primary" disabled={formStatus === "sending"}>
                  {formStatus === "sending" ? "送出中..." : formStatus === "sent" ? "已開啟 ✓" : <span>送出詢問 <span className="arr">→</span></span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      </>)}

      {PAGE === "process" && (<>
      {/* PROCESS */}
      <section id="process" className="process process-page">
        <div className="container">
          <div className="section-head reveal">
            <h2>Our <span className="serif">process</span><span className="han">服務流程</span></h2>
            <p className="lede">五個階段，全程透明。從頭到尾負責到底，有問題一定找得到人。往下捲動，一步一步看。</p>
          </div>
        </div>
        <ProcessFlow />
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
          <h2>About <span className="serif">us</span><span className="han">關於倚樂</span></h2>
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
