/* 線上估價的價目表（只放資料，不放程式）
 *
 * 改價格只要改這個檔案，估價畫面會自動跟著算。
 * 目前的數字是官網原本的試算（2026-07-10 設定）：
 *   彩色每面 NT$1–1.8、黑白每面 NT$0.25–0.35、每本成書費 NT$25
 * 之後要換成 ERP 的價格時，照下面的格式填進去即可。
 *
 * 級距（tiers）：依「本數」分段。from 是這一段的起始本數，
 *   lo / hi 是每面單價的低標與高標（單一價格就兩個填一樣）。
 *   例：三段式  [{ from: 10, lo: 0.3, hi: 0.3 }, { from: 51, lo: 0.25, hi: 0.25 }, { from: 201, lo: 0.2, hi: 0.2 }]
 *
 * 加價（add）：null 代表「線上不計價，正式報價時確認」；
 *   填數字就會算進估價（紙張是每面加價，裝訂與加工是每本加價）。
 */
window.YH_PRICING = {
  updated: "2026-07-10",
  limits: {
    pages: { min: 16, max: 1312, step: 2 },
    qty:   { min: 10, max: 2000, step: 2 },
  },
  // 內頁印刷：每面單價（混搭＝彩色頁與黑白頁各自照下面的單價分開算）
  inside: {
    bw:    { label: "黑白", tiers: [{ from: 10, lo: 0.25, hi: 0.35 }] },
    color: { label: "彩色", tiers: [{ from: 10, lo: 1,    hi: 1.8  }] },
  },
  // 成書費：每本
  perBook: { label: "成書費", tiers: [{ from: 10, lo: 25, hi: 25 }] },
  sizes: [
    { id: "8k",    label: "8開",  note: "21 × 29.7 cm" },
    { id: "16k",   label: "16開", note: "19 × 26 cm" },
    { id: "18k",   label: "18開", note: "17 × 23 cm" },
    { id: "32k",   label: "32開", note: "14.8 × 21 cm" },
    { id: "other", label: "其他尺寸", note: "詢價時說明" },
  ],
  papers: [
    { id: "any",     label: "請倚樂建議", add: 0 },
    { id: "dowling", label: "道林紙",     add: null },
    { id: "snow",    label: "雪銅紙",     add: null },
    { id: "art",     label: "特銅紙",     add: null },
    { id: "jp",      label: "日本上質紙", add: null },
  ],
  bindings: [
    { id: "perfect", label: "膠裝",   add: null },
    { id: "sewn",    label: "線膠裝", add: null },
    { id: "saddle",  label: "騎馬釘", add: null },
    { id: "staple",  label: "平釘",   add: null },
  ],
  finishes: [
    { id: "gloss", label: "亮膜",   add: null },
    { id: "matte", label: "霧膜",   add: null },
    { id: "spot",  label: "局部光", add: null },
    { id: "foil",  label: "燙金",   add: null },
  ],
};
