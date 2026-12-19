// 支黑主题展 · 交互脚本
(function () {
  "use strict";

  /* 阅读进度条 */
  var bar = document.getElementById("progressBar");
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 明暗主题（墨 / 纸）：默认暗黑主题，仅当用户曾手动切换为浅色时才用浅色 */
  var themeBtn = document.getElementById("themeBtn");
  try {
    if (localStorage.getItem("zhihei-theme") === "light") {
      document.body.classList.remove("dark");
    } else {
      document.body.classList.add("dark");
    }
  } catch (e) { /* 忽略隐私模式下的存储异常 */ }
  themeBtn.addEventListener("click", function () {
    var dark = document.body.classList.toggle("dark");
    try { localStorage.setItem("zhihei-theme", dark ? "dark" : "light"); } catch (e) {}
  });

  /* 批评光谱 */
  var spectrumData = [
    {
      title: "批评制度与政策",
      body: "对象是具体的规则与决策，例如某项政策、某种权力运行方式。这类批评可以被事实检验、被反驳、被改进，是公共讨论的常态。把它称为“支黑”，通常被视为扣帽子。"
    },
    {
      title: "批评文化与习惯",
      body: "对象是风俗、观念与行为模式，例如面子文化、关系学、看客心态。鲁迅的大部分批判位于这一层。它需要证据与分寸，但预设了习惯可以改变。"
    },
    {
      title: "国民性断言",
      body: "对象滑向“中国人就是……”。这类断言把历史与制度的产物说成恒定性格，难以证伪。支持者认为这是直面现实，批评者认为这是把复杂问题本质化。"
    },
    {
      title: "族群本质论",
      body: "对象成为血统与基因，结论先行：这个族群无可救药。到这一步，讨论已离开论证，进入仇恨与贬低的领域——这也是“支黑”一词最常被用来指称的极端形态。"
    }
  ];
  var range = document.getElementById("spectrumRange");
  var panel = document.getElementById("spectrumPanel");
  if (range && panel) {
    var renderSpectrum = function () {
      var item = spectrumData[Number(range.value)];
      panel.innerHTML = "<strong>" + item.title + "：</strong>" + item.body;
    };
    range.addEventListener("input", renderSpectrum);
    renderSpectrum();
  }

  /* 现代理解：手风琴卡片 */
  document.querySelectorAll(".persp").forEach(function (card) {
    var btn = card.querySelector("button");
    var body = card.querySelector(".persp-body");
    btn.addEventListener("click", function () {
      var open = card.classList.toggle("open");
      body.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* 辨析实验室：小测验 */
  var quizData = [
    {
      quote: "“这项政策的执行方式缺乏监督，应该公开数据、允许质疑。”",
      options: ["制度批评", "文化批评", "族群本质论"],
      answer: 0,
      feedback: "对象是具体的政策与监督机制，可核查、可改进——这是典型的制度批评，与“支黑”无关。"
    },
    {
      quote: "“看客心态从鲁迅写到今天还没消失，遇到公共事件先拍照发朋友圈。”",
      options: ["制度批评", "文化批评", "族群本质论"],
      answer: 1,
      feedback: "对象是一种行为习惯，并引用了鲁迅的观察。它是否成立可以争论，但它预设习惯能改变，属于文化批评（国民性讨论的温和端）。"
    },
    {
      quote: "“这个民族骨子里就是奴性，换什么制度都没用，最好被外人管三百年。”",
      options: ["制度批评", "文化批评", "族群本质论"],
      answer: 2,
      feedback: "对象是抽象的“民族骨子”，结论先行且不可改变——这正是批评者所说的逆向民族主义，也是“支黑”标签最常指称的言论形态。"
    }
  ];
  var quizEl = document.getElementById("quiz");
  var scoreEl = document.getElementById("quizScore");
  var answered = 0, correct = 0;

  if (quizEl) quizData.forEach(function (item, idx) {
    var wrap = document.createElement("div");
    wrap.className = "quiz-item";
    var quote = document.createElement("blockquote");
    quote.textContent = "第 " + (idx + 1) + " 句：" + item.quote;
    wrap.appendChild(quote);

    var opts = document.createElement("div");
    opts.className = "quiz-options";
    var feedback = document.createElement("p");
    feedback.className = "quiz-feedback";

    item.options.forEach(function (label, optIdx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.addEventListener("click", function () {
        if (wrap.dataset.done) return;
        wrap.dataset.done = "1";
        answered += 1;
        var isRight = optIdx === item.answer;
        if (isRight) correct += 1;
        btn.classList.add(isRight ? "right" : "wrong");
        opts.querySelectorAll("button").forEach(function (b, i) {
          b.disabled = true;
          if (i === item.answer) b.classList.add("right");
        });
        feedback.textContent = (isRight ? "判断准确。" : "再想想——") + item.feedback;
        feedback.classList.add("show");
        if (answered === quizData.length) {
          scoreEl.textContent = "你答对了 " + correct + " / " + quizData.length +
            "。记住那四个自检问题：对象、证据、可改变性、自己是否在内。";
        }
      });
      opts.appendChild(btn);
    });

    wrap.appendChild(opts);
    wrap.appendChild(feedback);
    quizEl.appendChild(wrap);
  });

  /* 滚动显现动画 */
  var revealTargets = document.querySelectorAll(
    ".card, .voice, .term, .timeline li, .callout, .persp, .quiz-item"
  );
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el) {
      el.classList.add("reveal");
      io.observe(el);
    });
  }
})();
