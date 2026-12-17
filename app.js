// ---------- Меню за телефон ----------
const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", e => { if (e.target.tagName === "A") nav.classList.remove("open"); });

// ---------- Кръг от 12 звезди ----------
const stars = document.querySelector(".stars");
for (let i = 0; i < 12; i++) {
  const s = document.createElement("span");
  s.textContent = "★";
  const ang = (i / 12) * Math.PI * 2;
  s.style.left = `calc(50% + ${Math.cos(ang) * 44}% - .5em)`;
  s.style.top = `calc(50% + ${Math.sin(ang) * 44}% - .6em)`;
  stars.appendChild(s);
}

// ---------- Броячи, които "текат" ----------
const counters = document.querySelectorAll("[data-count]");
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    io.unobserve(el);
  });
}, { threshold: .5 });
counters.forEach(c => io.observe(c));

// ---------- „Знаете ли, че…“ картички ----------
const factsGrid = document.getElementById("factsGrid");
FACTS.forEach(f => {
  const b = document.createElement("button");
  b.className = "fact";
  b.innerHTML = `<div class="fact-inner">
      <div class="fact-face fact-front"><span>${f.icon}</span>${f.front}<small>кликни ↻</small></div>
      <div class="fact-face fact-back">${f.back}</div></div>`;
  b.addEventListener("click", () => b.classList.toggle("flipped"));
  factsGrid.appendChild(b);
});

// ---------- Флагове ----------
const flagGrid = document.getElementById("flagGrid");
const seen = new Set();
const modal = document.getElementById("modal");
function openCountry(c, btn) {
  document.getElementById("mFlag").src = `flags/${c.code}.svg`;
  document.getElementById("mFlag").alt = `Флаг на ${c.name}`;
  document.getElementById("mName").textContent = c.name;
  document.getElementById("mMeta").textContent = `Столица: ${c.capital} · В ЕС от ${c.joined} г.`;
  document.getElementById("mBite").textContent = c.bite;
  modal.classList.remove("hidden");
  document.getElementById("modalClose").focus();
  seen.add(c.code);
  btn.classList.add("seen");
  document.getElementById("flagCount").textContent =
    seen.size === COUNTRIES.length ? "🎉 Откри всички 27! Браво!" : `Открити: ${seen.size} / ${COUNTRIES.length}`;
  document.getElementById("flagBar").style.width = (seen.size / COUNTRIES.length * 100) + "%";
  if (seen.size === COUNTRIES.length) confetti();
}
COUNTRIES.sort((x, y) => x.name.localeCompare(y.name, "bg"));
COUNTRIES.forEach(c => {
  const b = document.createElement("button");
  b.className = "flag" + (c.code === "bg" ? " bg" : "");
  b.innerHTML = `<img src="flags/${c.code}.svg" alt="">${c.name}`;
  b.addEventListener("click", () => openCountry(c, b));
  flagGrid.appendChild(b);
});
const closeModal = () => modal.classList.add("hidden");
document.getElementById("modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

// ---------- Конфети ----------
function confetti() {
  const colors = ["#ffcc00", "#003399", "#1a4fd6", "#ffffff", "#ff6b6b"];
  for (let i = 0; i < 120; i++) {
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 2 + Math.random() * 2 + "s";
    c.style.animationDelay = Math.random() * .6 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }
}

// ---------- Играта ----------
const $ = id => document.getElementById(id);
const LETTERS = ["А", "Б", "В", "Г"];
let order = [], idx = 0, score = 0, jokerUsed = false, current = null;

function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startGame() {
  order = shuffle(QUESTIONS);
  idx = 0; score = 0; jokerUsed = false;
  $("jokerBtn").disabled = false;
  $("quizStart").classList.add("hidden");
  $("quizEnd").classList.add("hidden");
  $("quizPlay").classList.remove("hidden");
  showQuestion();
}

function showQuestion() {
  const q = order[idx];
  // разбъркваме отговорите, но помним кой е верният
  const opts = shuffle(q.o.map((text, i) => ({ text, ok: i === q.a })));
  current = { q, opts };
  $("qNum").textContent = `Въпрос ${idx + 1} / ${order.length}`;
  $("qScore").textContent = `⭐ ${score}`;
  $("qBar").style.width = (idx / order.length * 100) + "%";
  $("qText").textContent = q.q;
  $("explain").classList.add("hidden");
  $("nextBtn").classList.add("hidden");
  $("jokerBtn").classList.remove("hidden");
  const box = $("answers");
  box.innerHTML = "";
  opts.forEach((o, i) => {
    const b = document.createElement("button");
    b.className = "answer";
    b.innerHTML = `<span class="letter">${LETTERS[i]}</span><span></span>`;
    b.lastChild.textContent = o.text;
    b.addEventListener("click", () => answer(b, o.ok));
    box.appendChild(b);
  });
}

function answer(btn, ok) {
  const buttons = [...$("answers").children];
  buttons.forEach((b, i) => {
    b.disabled = true;
    if (current.opts[i].ok) b.classList.add("correct");
  });
  if (ok) { score++; } else { btn.classList.add("wrong"); }
  $("qScore").textContent = `⭐ ${score}`;
  $("explain").innerHTML = (ok ? "✅ <b>Браво, вярно!</b> " : "❌ <b>Не точно.</b> ") + current.q.e;
  $("explain").classList.remove("hidden");
  $("jokerBtn").classList.add("hidden");
  $("nextBtn").textContent = idx === order.length - 1 ? "Виж резултата 🏁" : "Следващ →";
  $("nextBtn").classList.remove("hidden");
  $("nextBtn").focus();
}

function useJoker() {
  if (jokerUsed) return;
  jokerUsed = true;
  $("jokerBtn").disabled = true;
  const buttons = [...$("answers").children];
  const wrong = shuffle(buttons.filter((b, i) => !current.opts[i].ok)).slice(0, 2);
  wrong.forEach(b => { b.classList.add("gone"); b.disabled = true; });
}

function next() {
  idx++;
  if (idx < order.length) showQuestion(); else endGame();
}

function endGame() {
  $("quizPlay").classList.add("hidden");
  $("quizEnd").classList.remove("hidden");
  const name = $("playerName").value.trim();
  const total = order.length;
  let title, emoji, msg;
  if (score === total) { emoji = "👑"; title = "Главен одитор на ЕС!"; msg = "Перфектен резултат! Сметната палата има нужда от теб."; }
  else if (score >= 17) { emoji = "🏆"; title = "Старши одитор!"; msg = "Отлично познаваш Европейската сметна палата."; }
  else if (score >= 11) { emoji = "🥈"; title = "Млад одитор!"; msg = "Много добре! Разгледай пак сайта и опитай за 21 звезди."; }
  else { emoji = "🌱"; title = "Стажант в палатата"; msg = "Добро начало! Прочети секциите отгоре и опитай отново."; }
  $("endEmoji").textContent = emoji;
  $("endTitle").textContent = name ? `${name}, ти си ${title.charAt(0).toLowerCase() + title.slice(1)}` : title;
  $("endScore").textContent = `${score} / ${total}`;
  $("endMsg").textContent = msg;
  $("endStars").textContent = "⭐".repeat(score) + "☆".repeat(total - score);
  if (score >= 17) confetti();
}

$("startBtn").addEventListener("click", startGame);
$("againBtn").addEventListener("click", startGame);
$("nextBtn").addEventListener("click", next);
$("jokerBtn").addEventListener("click", useJoker);
