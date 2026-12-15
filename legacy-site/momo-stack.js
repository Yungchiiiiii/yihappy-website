// 估價單上的墨墨：本數越多，書從上面一本一本掉下來，最後把墨墨壓扁
// 墨墨本身是 media/momo/momo-stack-*.webp 的靜態圖（由同名 SVG 預先畫成高清圖；手機 Safari 直接畫 SVG 抖動濾鏡會糊）（換級距時直接換姿勢），會動的只有掉下來的書。
// 用法：var s = MomoStack(容器元素, 圖檔路徑前綴); s.set({ mode: "idle" | "books" | "special", qty: 本數 });
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var LINE = "#14110f";
  var VB = [-12, -110, 424, 470];
  // 本數對到估價表的快捷鍵（10、50、100、300、500 本），每按一個就多掉幾本：
  // 10 本 1 本書、50 本 2 本、100 本 4 本、300 本 6 本（搖晃），500 本以上 8 本把墨墨壓扁
  var STEP = [[500, 8], [300, 6], [100, 4], [50, 2], [0, 1]];
  var H = 24;
  // 每本書固定的寬度、左右偏移和封面顏色（黑色用炭灰，CMYK 四色都有）
  var BOOK = [
    [200, 0, "#F6BC00"], [184, -10, "#12A5D8"], [192, 8, "#F4EFE6"], [176, -6, "#4d4843"],
    [188, 12, "#F6BC00"], [170, -4, "#F4EFE6"], [196, -12, "#12A5D8"], [180, 6, "#F6BC00"]
  ];
  var CSS =
    ".ms-book{transition:transform .32s cubic-bezier(.5,0,.6,1)}" +
    ".ms-drop{animation:ms-drop .55s cubic-bezier(.55,0,.9,.45) both}" +
    "@keyframes ms-drop{0%{transform:translateY(-460px)}78%{transform:translateY(0)}88%{transform:translateY(-10px)}100%{transform:translateY(0)}}" +
    ".ms-wob .ms-books{animation:ms-wob 1.6s ease-in-out infinite;transform-origin:200px 72px}" +
    "@keyframes ms-wob{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}" +
    "@media (prefers-reduced-motion: reduce){.ms-book{transition:none}.ms-drop,.ms-wob .ms-books{animation:none}}";

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  window.MomoStack = function (box, base) {
    if (!document.getElementById("ms-style")) {
      var st = document.createElement("style"); st.id = "ms-style"; st.textContent = CSS; document.head.appendChild(st);
    }
    var svg = el("svg", { viewBox: VB.join(" "), width: "100%", "aria-hidden": "true", style: "display:block;overflow:visible" });
    var pose = el("image", { x: VB[0], y: VB[1], width: VB[2], height: VB[3] }, svg);
    var books = el("g", { "class": "ms-books" }, svg);
    var hands = el("g", {}, svg);
    [108, 292].forEach(function (x) { el("circle", { cx: x, cy: 62, r: 15, fill: "#D4002A", stroke: LINE, "stroke-width": 8 }, hands); });
    var shake = el("path", { d: "M58 -40 l-16 4 M62 -6 l-18 10 M342 -40 l16 4 M338 -6 l18 10", fill: "none", stroke: LINE, "stroke-width": 7, "stroke-linecap": "round" }, svg);
    box.appendChild(svg);

    var shown = 0, cur = "";
    function book(i) {
      var b = BOOK[i], w = b[0], x = 200 - w / 2 + b[1];
      var g = el("g", { "class": "ms-book" });
      var inner = el("g", {}, g);
      // 四個角各歪一點點，看起來像手畫的（不用濾鏡，手機上才不會糊）
      var j = [[1, 1], [-2, -1], [1, 2], [-1, -2]][i % 4];
      el("path", { d: "M" + (x + j[0]) + " " + j[1] + " L" + (x + w + j[1]) + " " + (-j[0]) + " L" + (x + w - j[0]) + " " + (H + j[1]) + " L" + (x - j[1]) + " " + (H - j[0]) + " Z",
        fill: b[2], stroke: LINE, "stroke-width": 8, "stroke-linejoin": "round" }, inner);
      el("path", { d: "M" + (x + w - 16) + " 6 v" + (H - 12), stroke: LINE, "stroke-width": 8, "stroke-linecap": "round" }, inner);
      return g;
    }
    function place(g, i, flat) {
      // 舉著時書底在墨墨手上（y=72）；壓扁時整疊落到扁掉的身體上（y=256）
      var y = (flat ? 256 : 72) - (i + 1) * H;
      g.style.transform = "translateY(" + y + "px)";
    }

    return {
      set: function (o) {
        var n = 0;
        if (o.mode === "books") for (var t = 0; t < STEP.length; t++) if (o.qty >= STEP[t][0]) { n = STEP[t][1]; break; }
        var flat = n >= 8;
        var p = o.mode === "special" ? "quote-special" : o.mode === "idle" ? "stack-sit" : flat ? "stack-flat" : "stack-hold";
        if (p !== cur) { pose.setAttribute("href", base + "momo-" + p + ".webp?v=20261215clean"); cur = p; }
        // 本數變少：多的書直接拿掉
        while (books.childNodes.length > n) books.removeChild(books.lastChild);
        for (var i = 0; i < books.childNodes.length; i++) place(books.childNodes[i], i, flat);
        // 本數變多：新的書一本接一本從上面掉下來
        for (var j = books.childNodes.length, k = 0; j < n; j++, k++) {
          var g = book(j); place(g, j, flat);
          var inner = g.firstChild; inner.setAttribute("class", "ms-drop"); inner.style.animationDelay = (k * 0.12) + "s";
          books.appendChild(g);
        }
        hands.style.display = n && !flat ? "" : "none";
        shake.style.display = n >= 6 && !flat ? "" : "none";
        svg.setAttribute("class", n >= 6 && !flat ? "ms-wob" : "");
        shown = n;
      }
    };
  };
})();
