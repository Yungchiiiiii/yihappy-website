const { useState, useEffect, useRef } = React;

// 多頁：index.html 首頁（網址一律寫 /）、about.html 關於倚樂、process.html 服務流程，共用這份程式和 styles.css
const PAGE = window.PAGE || "home";
const HOME = PAGE === "home" ? "" : "/";
// 客戶專區（Portal）：建立帳號、上傳印刷檔案都在那邊；網址最後的 #signup 要保留
const PORTAL_URL = "https://yihappy-customer-portal.yihappy-dp.workers.dev/#signup";
const PORTAL_LOGIN_URL = PORTAL_URL.replace("#signup", ""); // 不帶 #signup 就是登入頁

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


// 服務流程（一鏡到底）：五個場景排在同一個大畫面上，畫面固定不動，往下捲動帶著鏡頭一路走過去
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
    const stage = W.querySelector(".hj-stage"), camG = W.querySelector(".hj-cam");
    const scenes = [...W.querySelectorAll(".hj-scene")], texts = [...W.querySelectorAll(".hj-text")], cue = W.querySelector(".hp-cue");
    const N = scenes.length;
    const parts = scenes.map(() => null), drawn = scenes.map(() => -1), textOn = scenes.map(() => null), shown = scenes.map(() => null);
    const pinOf = scenes.map((sc, i) => ({ classList: { toggle: (c, on) => { texts[i].classList.toggle(c, on); sc.classList.toggle(c, on); } } }));
    scenes.forEach((sc, i) => {
      sc.style.left = i * HJ_STEP[0] + "px"; sc.style.top = i * HJ_STEP[1] + "px";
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
    // 播放方式：捲動只決定「要播到哪一景」，播放本身用固定速度，每一景完整播 4 秒（像影片一樣），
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
        // 平常每景固定 4 秒；滑得比動畫快超過一景時（例如一路滑過這一區）才加速追上，最多 2 秒就追到，畫面不會卡住等
        const ahead = goal - p, sec = 4, vmax = ahead >= 0 ? Math.max(1 / sec, (ahead - 1) / 2) : 1 / 1.1, acc = Math.max(1 / sec, vmax) / 0.45;
        const d = goal - p, dir = Math.sign(d);
        const want = dir * Math.min(vmax, Math.sqrt(2 * acc * Math.abs(d)));   // 快到終點時自然減速
        v += clamp(want - v, -acc * dt, acc * dt);
        p += v * dt;
        if ((dir > 0 && p >= goal) || (dir < 0 && p <= goal) || Math.abs(d) < 0.0005) { p = goal; v = 0; }
      }
      for (let i = 0; i < N; i++) {
        // 離鏡頭遠的場景不畫，省下手機每一格重畫的成本
        const vis = p > i - 1.3 && p < i + 1.3;
        if (vis !== shown[i]) { shown[i] = vis; scenes[i].style.display = vis ? "" : "none"; }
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
      // 鏡頭用 CSS transform 移動整層，不動 SVG 本身的屬性，瀏覽器就不用每一格重新排版整張插圖
      const key = `translate(${(L.ax - x * z).toFixed(2)}px, ${(L.ay - y * z).toFixed(2)}px) scale(${z.toFixed(4)})`;
      if (key !== camKey) { camKey = key; camG.style.transform = key; }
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

    // 不鎖住捲動：以前播完前滑不出這一區，滑快了整頁會卡住十幾秒像當機。現在滑超前時動畫加速追上（見 frame）
    const onScroll = () => { setCue(false); kick(); };
    const relayout = () => { layout(); camKey = ""; kick(); };
    layout();
    p = targetP();
    C = null;
    frame();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", relayout);
    const ro = new ResizeObserver(relayout);
    ro.observe(W);
    armCue(900);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(idle); ro.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", relayout);
      cue.removeEventListener("click", next);
    };
  }, []);

  return (
    <div className="hj" ref={wrap}>
      <div className="hj-stage">
        <div className="hj-world" aria-hidden="true">
          <div className="hj-cam">
            {PROCESS.map((s, i) => <div className="hj-scene hp-art" key={s.num} data-src={`media/art/proc-${i + 1}.svg`}></div>)}
          </div>
        </div>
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
// 牌價乘上公開加成（pricing.js 的 markup），四捨五入到小數兩位
const marked = (price, rate) => Math.round(price * (rate || 1) * 100 + 1e-6) / 100;
const insidePrice = (kind, size, cls, tier) => marked(kind === "bw" ? PRICING.inside.bw[size][cls][tier] : PRICING.inside[kind][size][tier], PRICING.markup && PRICING.markup.inside);

// 封面、裝訂、加工：price 是數字或四段級距陣列；net 的不乘加成
const itemRate = (o, tier) => {
  const p = Array.isArray(o.price) ? o.price[tier] : o.price;
  return o.net ? p : marked(p, PRICING.markup && PRICING.markup.cover);
};

// 按鈕分開選，計價時遇到 ERP 組合（封面＋膠裝、封面＋膠裝＋上膜）就用組合價
function bookItems(binding, finishes) {
  const lam = finishes.includes("lam");
  const pkg = PRICING.packages.find((x) => x.binding === binding && x.lam === lam);
  const parts = pkg ? [pkg] : [PRICING.cover, PRICING.bindings.find((x) => x.id === binding)];
  const rest = PRICING.finishes.filter((x) => finishes.includes(x.id) && !(pkg && x.id === "lam"));
  return [...parts, ...rest];
}

function estimate({ color, method, size, pages, colorPages, qty, paper, items }) {
  if (!PRICING.inside.bw[size]) return null;
  const tier = PRICING.from.reduce((k, f, i) => (qty >= f ? i : k), 0);
  const cls = PRICING.papers.find((x) => x.id === paper).cls;
  // 混搭：彩色頁與黑白頁分開計價
  const cp = color === "color" ? pages : color === "bw" ? 0 : Math.min(colorPages, pages);
  const bw = insidePrice("bw", size, cls, tier), col = insidePrice(method, size, cls, tier);
  const inside = Math.round((cp * col + (pages - cp) * bw) * qty);
  const lines = items.map((o) => {
    if (o.flat != null) return { label: o.label, flat: o.flat, amount: o.flat };
    const rate = itemRate(o, tier);
    return { label: o.label, rate, amount: Math.round(rate * qty) };
  });
  return { tier, inside, lines, total: inside + lines.reduce((t, l) => t + l.amount, 0) };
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

// 估價單上的墨墨（畫法在 momo-stack.js）
function MomoSlip({ mode, qty }) {
  const box = useRef(null), stack = useRef(null);
  useEffect(() => { if (window.MomoStack && box.current) stack.current = window.MomoStack(box.current, "media/momo/"); }, []);
  useEffect(() => { if (stack.current) stack.current.set({ mode, qty }); }, [mode, qty]);
  return <div className="slip-momo" ref={box}></div>;
}

function QuoteTool({ onInquire }) {
  const [color, setColor] = useState("bw");
  const [methodRaw, setMethod] = useState("inkjet");
  const [size, setSize] = useState("8k");
  const [paper, setPaper] = useState("woodfree");
  const [binding, setBinding] = useState(PRICING.bindings[0].id);
  const [finishes, setFinishes] = useState([]);
  const [pages, setPages] = useState(128);
  const [colorPagesRaw, setColorPages] = useState(16);
  const [qty, setQtyRaw] = useState(PRICING.limits.qty.min);
  const [touched, setTouched] = useState(false); // 訪客動過本數後，墨墨才開始接書
  const setQty = (n) => { setTouched(true); setQtyRaw(n); };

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
  const bindingOpt = find(PRICING.bindings, binding);
  const finishOpts = PRICING.finishes.filter((x) => finishes.includes(x.id));
  const items = bookItems(binding, finishes);
  const est = estimate({ color, method, size, pages, colorPages, qty, paper, items });
  const colorLabel = mixed ? `${methodLabel} ${money(colorPages)} 頁＋黑白 ${money(pages - colorPages)} 頁` : hasColor ? methodLabel : "黑白";
  const pending = [];
  const from = PRICING.from;
  const tierPrice = (i) => {
    if (!est) return "";
    const bw = insidePrice("bw", size, paperOpt.cls, i), col = insidePrice(method, size, paperOpt.cls, i);
    return mixed ? `彩 ${col}／黑 ${bw}` : `每面 ${hasColor ? col : bw} 元`;
  };

  // 再多印幾本就到下一個級距（每面單價更低）
  const nextFrom = est && from[est.tier + 1];
  const nextTier = !est ? "" : nextFrom
    ? `再加 ${money(nextFrom - qty)} 本到 ${money(nextFrom)} 本，每面單價會再低一級`
    : "已經是最優惠的數量級距";

  const spec = [
    "【線上估價規格】",
    `尺寸：${full(find(PRICING.sizes, size))}`,
    `內頁：${colorLabel}，共 ${money(pages)} 頁，紙張 ${full(paperOpt)}`,
    `裝訂：${bindingOpt.label}`,
    `其他加工：${finishOpts.length ? finishOpts.map((x) => x.label).join("、") : "無"}`,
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

            <div className="qt-group" role="group" aria-label="裝訂與加工">
              <h3><span className="n">2</span>裝訂</h3>
              <div className="qt-fields">
              <Chips label="裝訂" value={binding} onChange={setBinding} options={PRICING.bindings} />
              <Chips label="其他加工（可複選）" multi value={finishes} onChange={setFinishes} options={PRICING.finishes} />
            </div></div>

            <div className="qt-group" role="group" aria-label="數量">
              <h3><span className="n">3</span>數量</h3>
              <div className="qt-fields">
              <NumberField id="qt-qty" label="本數" unit="本" value={qty} onChange={setQty} limits={PRICING.limits.qty} presets={[10, 50, 100, 300, 500]} />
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
              {est ? est.lines.map((l) => (
                <div key={l.label}>
                  <dt>{l.label}<small>{l.flat != null ? "整筆固定，不分本數" : `每本 ${l.rate} 元 × ${money(qty)} 本`}</small></dt>
                  <dd>{money(l.amount)}</dd>
                </div>
              )) : (
                <div>
                  <dt>封面、裝訂與加工<small>依尺寸另計</small></dt>
                  <dd>—</dd>
                </div>
              )}
              {pending.length > 0 && (
                <div className="pending">
                  <dt>{pending.join("、")}<small>依規格另計，正式報價時確認</small></dt>
                  <dd>—</dd>
                </div>
              )}
            </dl>
            <div className="slip-total">
              <div className="slip-sum">
              <div className="lbl">預估金額（未稅）</div>
              {est ? (<>
                <div className="price"><span className="currency">NT$</span>{money(est.total)}{pending.length > 0 && <span className="plus"> 起</span>}</div>
                <div className="each">每本約 <b>{money(est.total / qty)}</b> 元</div>
              </>) : (<>
                <div className="price">另行報價</div>
                <div className="each">特殊尺寸請直接詢價，我們會依規格報價</div>
              </>)}
              {est && <div className="next">{nextTier}</div>}
              </div>
              {/* 吉祥物：還沒動本數和 50 本以內抱著一本書；本數越多書掉越多（對到 10／50／100／300／500 快捷鍵），500 本被壓扁；特殊尺寸發呆 */}
              <MomoSlip mode={!est ? "special" : touched ? "books" : "idle"} qty={qty} />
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
            <h3 className="has-momo">聯絡資訊<img className="h3-momo" src="media/momo/momo-peek-only-yellow.webp?v=20261215star" alt="" width="76" height="73" /></h3>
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
            <div className="row">
              <span className="k">營業時間</span>
              <span className="v hours">
                <span>週一至週五 09:00–22:00</span>
                {open !== null && <small><i className={"status " + (open ? "on" : "")}></i>{open ? "現在營業中" : "目前休息中"}</small>}
              </span>
            </div>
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
                <img className="done-momo" src="media/momo/momo-thanks.webp?v=20261215eq" alt="" width="168" height="168" />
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
        <a className="brand" href={PAGE === "home" ? "#top" : "/"} aria-label="倚樂首頁">
          <div className="brand-mark brand-mark--nav">
            <img src="logo-new.png?v=pdf-logo-20260709" alt="倚樂" width="834" height="579" />
          </div>
        </a>
        <div className="nav-links">
          <a href="about.html" className={PAGE === "about" ? "active" : ""}><span className="num">01</span>關於</a>
          <a href={`${HOME}#products`}><span className="num">02</span>服務</a>
          <a href="process.html" className={PAGE === "process" ? "active" : ""}><span className="num">03</span>流程</a>
          <a href={`${HOME}#contact`}><span className="num">04</span>聯絡</a>
          <a href={PORTAL_URL}><span className="num">05</span>上傳檔案</a>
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
              <a href={PORTAL_URL} className="btn btn-ghost"><span>上傳<span className="wide-only">印刷</span>檔案</span></a>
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
        <ProcessJourney />
      </section>

      <section className="page-cta">
        <div className="container reveal">
          <p className="lead">從需求洽談到出貨，我們負責到底，一定找得到人。</p>
          <div className="about-actions">
            <a href="/#contact" className="btn btn-primary">索取報價 <span className="arr">→</span></a>
            <a href="/#products" className="btn btn-ghost">查看服務</a>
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
                  <div className="pile"><i></i><i></i><i></i><i></i><i></i><i></i></div>
                </div>
              </div>
            </div>
            <figcaption><span></span><span>Paper pile</span></figcaption>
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
              <a href="/#products" className="btn btn-primary">查看服務 <span className="arr">→</span></a>
              <a href="/#contact" className="btn btn-ghost">聯絡我們</a>
            </div>
          </div>
        </div>
      </section>

      </>)}

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-main">
            <a className="footer-brand" href="/">
              <img className="footer-logo" src="logo-new.png?v=pdf-logo-20260709" alt="倚樂 CTP、依需印刷、數位直噴、平面設計" width="834" height="579" />
            </a>
            <address className="footer-info">
              <span>新北市中和區中山路二段 530 號 4 樓之一</span>
              <span><a href="tel:+886222265720">02-2226 5720</a><i>·</i><a href="mailto:yihappy.dp@gmail.com">yihappy.dp@gmail.com</a></span>
              <span>客戶專區：<a href={PORTAL_URL}>建立帳號</a><i>·</i><a href={PORTAL_LOGIN_URL}>登入</a><i>·</i><a href={PORTAL_URL}>上傳<span className="wide-only">印刷</span>檔案</a></span>
            </address>
          </div>
          <div className="footer-bottom">© 2009–2026 倚樂 Yi Happy Co., Ltd.</div>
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
