// AppQuest Academy - core engine
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const STORE = "appquest-academy-v1";
const XP_PER_LEVEL = 250;
const LEVELS = ["Rookie Dreamer", "Idea Spark", "Code Cadet", "Bug Hunter", "Pixel Pro", "App Ace", "Store Star", "App Legend"];

const fresh = () => ({
  xp: 0, coins: 0, completed: [], steps: {}, quiz: {}, watched: [], badges: [], ideas: [], demos: [],
  best: 0, trees: 0, streak: 0, lastDay: null, dailyDone: null, sound: true, voice: true, voiceOnce: true, voiceMap: {}, moneyUsed: false,
  name: "", nick: "", nameAsked: false,
});
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "{}");
    const s = { ...fresh(), ...saved };
    // Aussie voices were added after launch: switch them on once for players whose saved progress had them off.
    // Check the saved data itself (not the merged defaults), or this would never run.
    if (!saved.voiceOnce) { s.voice = true; s.voiceOnce = true; }
    return s;
  } catch { return fresh(); }
}
let state = load();
function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage unavailable */ } }

// Personalisation: the player's name is typed in once and stored only on this device (never in the public files).
const nickOf = () => (state.nick || state.name || "").trim() || "mate";
const nameOf = () => (state.name || state.nick || "").trim() || "mate";
const P = (t) => String(t).replace(/\{nick\}/g, nickOf()).replace(/\{name\}/g, nameOf());

const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const level = () => Math.min(LEVELS.length, Math.floor(state.xp / XP_PER_LEVEL) + 1);

/* ---------- Sound ---------- */
let actx;
function sfx(kind) {
  if (!state.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { pop: [660], ok: [523, 784], bad: [220, 160], win: [523, 659, 784, 1046], level: [392, 523, 659, 784, 1046, 1318], click: [880] }[kind] || [600];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
      o.type = kind === "bad" ? "sawtooth" : "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch { /* audio unsupported */ }
}

/* ---------- Aussie voices (device text-to-speech) ---------- */
const AU_FEMALE = /\b(natasha|karen|catherine|hayley|annette|carly|elsie|freya|joanne|kim|tina|matilda|isla|olivia)\b/i;
const AU_MALE = /\b(william|lee|james|gordon|darren|duncan|ken|neil|tim|jack|russell)\b/i;
const hasTTS = "speechSynthesis" in window;
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && "ontouchend" in document);
// Special choice meaning "don't pick a voice; use the one set in the device's speech settings".
const DEVICE_VOICE = "__device__";
// iPhone defaults to the phone's own voice (Settings → Accessibility → Spoken Content):
// it's always installed, whereas a voice listed by the browser may not be downloaded and can play silently.
const usesDeviceVoice = (who) => {
  const chosen = state.voiceMap && state.voiceMap[who];
  return chosen === DEVICE_VOICE || (IS_IOS && !chosen);
};
let allVoices = [];
function loadVoices() { if (hasTTS) allVoices = speechSynthesis.getVoices(); }
if (hasTTS) { loadVoices(); speechSynthesis.addEventListener("voiceschanged", loadVoices); }
const isAussie = (v) => /^en[-_]au/i.test(v.lang) || /australia/i.test(v.name);
// Higher score = smoother voice (neural/premium voices sound far more natural than compact ones).
const voiceScore = (v) => (/natural|neural/i.test(v.name) ? 40 : 0) + (/premium/i.test(v.name) ? 35 : 0) + (/enhanced/i.test(v.name) ? 30 : 0) + (/online/i.test(v.name) ? 10 : 0) + (/compact|eloquence/i.test(v.name) ? -20 : 0);
const aussieVoices = () => allVoices.filter(isAussie).sort((a, b) => voiceScore(b) - voiceScore(a));
function voiceFor(who) {
  if (usesDeviceVoice(who)) return null;
  const chosen = state.voiceMap && state.voiceMap[who];
  if (chosen) { const v = allVoices.find((x) => x.name === chosen); if (v) return v; }
  const au = aussieVoices();
  if (!au.length) return allVoices.find((v) => /^en[-_]gb/i.test(v.lang)) || allVoices.find((v) => /^en/i.test(v.lang)) || null;
  const male = au.filter((v) => AU_MALE.test(v.name)), female = au.filter((v) => AU_FEMALE.test(v.name) && !AU_MALE.test(v.name));
  const kind = CHARS[who].voice;
  if (kind === "male") return male[0] || au[0];
  if (kind === "female") return female[0] || au[0];
  // Byte gets a different Aussie voice from Kip and Ruby when the device has one.
  const used = [male[0], female[0]];
  return au.find((v) => !used.includes(v)) || male[0] || au[0];
}
const cleanForSpeech = (text) => text.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
// Resolves when the line has finished (or immediately if voices are off/unavailable).
function makeUtterance(text, who) {
  const c = CHARS[who], u = new SpeechSynthesisUtterance(cleanForSpeech(P(text)));
  const v = voiceFor(who);
  if (v) { u.voice = v; u.lang = v.lang; } else if (!usesDeviceVoice(who)) u.lang = "en-AU";
  u.pitch = c.pitch; u.rate = c.rate;
  return u;
}
// Only cancel when something is queued: on iPhone, cancel() right before speak() can make the new line silent.
function stopSpeech() { if (hasTTS && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); }
// Must run inside a tap. iPhone treats web audio as "ambient" (muted by the Silent switch) unless told it's playback.
function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* not supported */ }
  if (hasTTS && speechSynthesis.paused) speechSynthesis.resume();
}
// Speaks one line now (call from a tap). Resolves true when finished, false if it couldn't speak.
function speakLine(text, who) {
  return new Promise((resolve) => {
    if (!state.voice || !hasTTS) return resolve(false);
    unlockAudio();
    const u = makeUtterance(text, who);
    let done = false;
    const finish = (ok) => { if (!done) { done = true; resolve(ok); } };
    u.onend = () => finish(true);
    u.onerror = () => finish(false);
    stopSpeech();
    speechSynthesis.speak(u);
  });
}
/* ---------- Recorded studio voices (audio files) ---------- */
// iPhone reliably plays normal audio files (even in Home Screen apps and with the Silent switch on),
// unlike its built-in speech. installer/make-voices.js records every line; audio/manifest.js lists them.
const voiceFiles = new Set(window.VOICE_FILES || []);
const useStudio = () => state.voiceMode !== "device" && voiceFiles.size > 0;
// Personal recording (says his names) if one exists, otherwise the standard one (says "mate").
function clipFor(who, text) {
  if (hasNames(text) && (state.nick || state.name)) {
    const personal = `audio/names/${clipName(who, speechText(text, state.nick, state.name))}.mp3`;
    if (voiceFiles.has(personal)) return personal;
  }
  const standard = `audio/${clipName(who, speechText(text))}.mp3`;
  return voiceFiles.has(standard) ? standard : null;
}
const voicePlayer = typeof Audio !== "undefined" ? new Audio() : null;
if (voicePlayer) { voicePlayer.preload = "auto"; voicePlayer.setAttribute("playsinline", ""); }
let clipToken = null;
// Plays one clip; resolves true when finished, false if it couldn't play. The first call must come from a tap.
function playClip(url) {
  const tok = (clipToken = {});
  return new Promise((resolve) => {
    if (!voicePlayer || !url) return resolve(false);
    voicePlayer.onended = () => { if (clipToken === tok) resolve(true); };
    voicePlayer.onerror = () => { if (clipToken === tok) resolve(false); };
    voicePlayer.src = url;
    const p = voicePlayer.play();
    if (p && p.catch) p.catch(() => { if (clipToken === tok) resolve(false); });
  });
}
function stopClip() { clipToken = null; if (voicePlayer && !voicePlayer.paused) voicePlayer.pause(); }
// Speak a line with the best available voice (used by test buttons and paused prev/next).
function sayLine(text, who) {
  const url = useStudio() && clipFor(who, text);
  return url ? playClip(url) : speakLine(text, who);
}

function voiceHelp() {
  const ua = navigator.userAgent;
  if (IS_IOS) return "To change the iPhone voice: Settings → Accessibility → Spoken Content → Voices → English → choose <b>Karen</b> or <b>Lee</b> (Australia) and download the <b>Enhanced</b> or <b>Premium</b> version. AppQuest uses it automatically.";
  if (/Android/.test(ua)) return "On Android: Settings → Text-to-speech → Google → Install voice data → <b>English (Australia)</b>.";
  if (/Edg\//.test(ua)) return "You're using Microsoft Edge, which has smooth natural Aussie voices (Natasha, William) while online.";
  if (/Windows/.test(ua)) return "Smoothest option: open AppQuest in <b>Microsoft Edge</b> for natural Aussie voices (Natasha, William). Or: Windows Settings → Time &amp; language → Speech → Add voices → <b>English (Australia)</b>.";
  if (/Macintosh/.test(ua)) return "On Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices → <b>English (Australia)</b> → Karen or Lee (Premium).";
  return "Install an English (Australia) voice in your device's speech settings.";
}
function openVoiceSettings() {
  if (!hasTTS && !voiceFiles.size) return toast("Voices aren't supported in this browser 😢");
  if (hasTTS) loadVoices();
  const au = aussieVoices(), others = allVoices.filter((v) => /^en/i.test(v.lang) && !isAussie(v));
  const opt = (v, sel) => `<option value="${escapeHTML(v.name)}" ${sel ? "selected" : ""}>${isAussie(v) ? "🇦🇺 " : ""}${escapeHTML(v.name)}</option>`;
  const sys = allVoices.find((v) => v.default);
  const deviceLabel = `📱 ${IS_IOS ? "iPhone" : "Device"} default voice${sys ? ` (${sys.name})` : ""}`;
  const rows = Object.entries(CHARS).map(([who, c]) => {
    const cur = voiceFor(who), useDevice = usesDeviceVoice(who);
    const options = `<option value="${DEVICE_VOICE}" ${useDevice ? "selected" : ""}>${escapeHTML(deviceLabel)}</option>` +
      [...au, ...others].map((v) => opt(v, !useDevice && cur && v.name === cur.name)).join("");
    return `<div class="voice-row"><span class="vr-ic">${c.emoji}</span><div style="flex:1;text-align:left"><b>${escapeHTML(c.name.split(" · ")[0])}</b>
      <select data-who="${who}" aria-label="Voice for ${escapeHTML(c.name)}">${options}</select></div>
      <button class="btn small alt" data-test="${who}" aria-label="Test ${escapeHTML(c.name)}">▶</button></div>`;
  }).join("");
  const status = IS_IOS
    ? `<p class="muted">Using your iPhone's own voice by default (Settings → Accessibility → Spoken Content). ${au.length ? `You can also pick one of ${au.length} Aussie voice${au.length > 1 ? "s" : ""} 🇦🇺 below.` : ""}</p>`
    : au.length ? `<p class="muted">Found ${au.length} Aussie voice${au.length > 1 ? "s" : ""} on this device 🇦🇺</p>` : `<p class="voice-warn">No Australian voice found on this device yet, so a different English voice is used.</p>`;
  const studio = voiceFiles.size > 0;
  const modeBox = studio ? `<div class="voice-mode">
      <label><input type="radio" name="vmode" value="studio" ${useStudio() ? "checked" : ""}> 🎧 <b>Studio Aussie voices</b> <small>(recommended: Kip = William, Ruby = Natasha, works on every iPhone)</small></label>
      <label><input type="radio" name="vmode" value="device" ${useStudio() ? "" : "checked"}> 📱 Device voices <small>(uses this ${IS_IOS ? "iPhone" : "device"}'s speech settings)</small></label>
    </div>` : "";
  modal(`<span class="big">🎙️</span><h2>Aussie voices</h2>
    <label class="voice-on"><input type="checkbox" data-on ${state.voice ? "checked" : ""}> Characters talk out loud</label>
    ${modeBox}
    <div data-devbox class="${useStudio() ? "hidden" : ""}">${hasTTS ? status : ""}</div>
    ${rows}
    <p class="muted ${useStudio() ? "hidden" : ""}" data-devhelp style="font-size:.85rem">💡 ${voiceHelp()}</p>
    <div class="row" style="justify-content:center"><button class="btn ghost small ${useStudio() ? "hidden" : ""}" data-reset>${IS_IOS ? "Use iPhone voice" : "Auto-pick best"}</button><button class="btn" data-close>Done</button></div>`,
  (m) => {
    const syncMode = () => {
      const dev = !useStudio();
      $$("select[data-who]", m).forEach((s) => s.classList.toggle("hidden", !dev || !hasTTS));
      ["[data-devbox]", "[data-devhelp]", "[data-reset]"].forEach((q) => $(q, m).classList.toggle("hidden", !dev));
    };
    syncMode();
    $$("input[name=vmode]", m).forEach((r) => (r.onchange = () => { state.voiceMode = r.value; save(); syncMode(); }));
    $("[data-on]", m).onchange = (e) => { state.voice = e.target.checked; save(); renderHUD(); };
    $$("select[data-who]", m).forEach((s) => (s.onchange = () => { state.voiceMap = { ...(state.voiceMap || {}), [s.dataset.who]: s.value }; save(); speakLine(CHARS[s.dataset.who].sample, s.dataset.who); }));
    $$("[data-test]", m).forEach((b) => (b.onclick = () => { const was = state.voice; state.voice = true; sayLine(CHARS[b.dataset.test].sample, b.dataset.test); state.voice = was; }));
    $("[data-reset]", m).onclick = () => {
      state.voiceMap = {}; save();
      $$("select[data-who]", m).forEach((s) => { const v = voiceFor(s.dataset.who); s.value = v ? v.name : DEVICE_VOICE; });
      toast(IS_IOS ? "📱 Using your iPhone's voice!" : "🇦🇺 Best Aussie voices picked!");
    };
  });
}

/* ---------- Toasts, modal, confetti ---------- */
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), 2800);
}
function modal(html, onReady) {
  const m = document.createElement("div");
  m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
  m.innerHTML = `<div class="box">${html}</div>`;
  document.body.appendChild(m);
  const close = () => m.remove();
  m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-close]")) close(); });
  onReady && onReady(m, close);
  ($("button", m) || m).focus();
  return close;
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $("#confetti"), ctx = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const colors = ["#ff4fa3", "#ffd23f", "#2ee59d", "#3ab7ff", "#8b5cf6", "#ff9f1c"];
  const ps = Array.from({ length: 160 }, () => ({
    x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - 0.5) * 16, vy: Math.random() * -14 - 4,
    s: 6 + Math.random() * 6, c: colors[(Math.random() * colors.length) | 0], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
  }));
  let frames = 0;
  (function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    ps.forEach((p) => {
      p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
    });
    if (++frames < 150) requestAnimationFrame(draw); else ctx.clearRect(0, 0, c.width, c.height);
  })();
}

/* ---------- Progress ---------- */
function addXP(n, why) {
  const before = level();
  state.xp += n;
  state.coins += Math.ceil(n / 10);
  save(); renderHUD();
  toast(`+${n} XP ${why ? "· " + why : ""}`);
  sfx("ok");
  if (level() > before) {
    setTimeout(() => {
      confetti(); sfx("level");
      modal(`<span class="big">🆙</span><h2>LEVEL ${level()}, ${escapeHTML(nickOf())}!</h2><p>You're now a <b>${LEVELS[level() - 1]}</b>.</p><p class="muted">Keep going, ${escapeHTML(nameOf())}. Your App Store debut is getting closer!</p><button class="btn" data-close>Let's gooo! 🚀</button>`);
    }, 500);
  }
}
function award(id) {
  if (state.badges.includes(id)) return;
  const b = BADGES.find((x) => x.id === id);
  if (!b) return;
  state.badges.push(id); save();
  toast(`🏅 Badge unlocked: ${b.ic} ${b.name}`);
  sfx("win");
  renderTrophies();
}
function demoUsed(id) {
  if (state.demos.includes(id)) return;
  state.demos.push(id); save();
  addXP(40, "tried a demo app");
  if (state.demos.length >= DEMOS.length) award("explorer");
  renderDemoList();
}
function updateStreak() {
  const t = dayKey();
  if (state.lastDay === t) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  state.streak = state.lastDay === dayKey(y) ? state.streak + 1 : 1;
  state.lastDay = t; save();
  if (state.streak >= 3) award("streak3");
}
function renderHUD() {
  const lv = level(), into = state.xp - (lv - 1) * XP_PER_LEVEL;
  const pct = lv >= LEVELS.length ? 100 : (into / XP_PER_LEVEL) * 100;
  $("#lvlName").textContent = `Lv ${lv} · ${LEVELS[lv - 1]}`;
  $("#xpText").textContent = `${state.xp} XP`;
  $("#xpBar").style.width = pct + "%";
  $("#coins").textContent = state.coins;
  $("#streak").textContent = state.streak;
  $("#soundBtn").setAttribute("aria-pressed", state.sound);
  $("#voiceBtn").setAttribute("aria-pressed", state.voice);
}

/* ---------- Navigation ---------- */
function show(view) {
  $$("nav button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  $$("main > section").forEach((s) => s.classList.toggle("hidden", s.id !== view));
  if (view === "lab" && !currentDemo) openDemo(DEMOS[0].id);
  if (view === "trophies") renderTrophies();
  if (view === "money") calcMoney(true);
  scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- Quest map ---------- */
const isUnlocked = (i) => i === 0 || state.completed.includes(MISSIONS[i - 1].id);
function currentMissionIndex() {
  const i = MISSIONS.findIndex((m) => !state.completed.includes(m.id));
  return i === -1 ? MISSIONS.length - 1 : i;
}
function renderMap() {
  const wrap = $("#nodes");
  wrap.innerHTML = "";
  const cur = currentMissionIndex();
  MISSIONS.forEach((m, i) => {
    const done = state.completed.includes(m.id);
    const b = document.createElement("button");
    b.className = "node " + (done ? "done" : isUnlocked(i) ? (i === cur ? "current" : "") : "locked");
    b.innerHTML = `<span class="num">${i + 1}</span><span class="ic">${m.icon}</span><b>${m.title}</b><small>${m.sub}</small>`;
    b.setAttribute("aria-label", `Mission ${i + 1}: ${m.title}${done ? " (complete)" : isUnlocked(i) ? "" : " (locked)"}`);
    b.onclick = () => {
      if (!isUnlocked(i)) {
        b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 400);
        sfx("bad"); toast(`🔒 Finish "${MISSIONS[i - 1].title}" first!`);
        return;
      }
      openLesson(i);
    };
    wrap.appendChild(b);
  });
  const done = state.completed.length;
  $("#mapProgress").textContent = `${done}/${MISSIONS.length} missions complete`;
  $("#continueBtn").textContent = done === MISSIONS.length ? "🏆 Replay a mission" : done ? `▶ Continue: Mission ${cur + 1}` : "▶ Start Mission 1";
  const tips = [
    "Kip: Small app + finished = WIN, {nick}! 🐨",
    `Kip: ${MISSIONS.length - done} missions to App Store glory, {nick}!`,
    "Byte: Ask me 'why?' as many times as you like, {nick} 🤖",
    "Ruby: You've got this, {name}! 🦘",
  ];
  $("#heroTip").textContent = P(tips[done % tips.length]);
  $("#hello").textContent = P(done ? "Welcome back, {nick}! 👋" : "G'day, {nick}! 👋");
}

function renderDaily() {
  const idx = Math.floor(Date.now() / 86400000) % DAILY.length;
  $("#dailyText").textContent = DAILY[idx];
  const btn = $("#dailyBtn"), done = state.dailyDone === dayKey();
  btn.disabled = done;
  btn.textContent = done ? "✅ Done today, come back tomorrow!" : "I did it! +30 XP";
}

/* ---------- Story player (animated cartoon "video") ---------- */
class Story {
  constructor(root, scenes, bg, onEnd) {
    this.root = root; this.scenes = scenes; this.bg = bg; this.onEnd = onEnd; this.i = 0; this.playing = false; this.timers = [];
    root.innerHTML = `
      <div class="story">
        <div class="stage ${bg}">
          <div class="props"></div>
          <div class="actor" aria-hidden="true"></div>
          <div class="name"></div>
          <div class="bubble" aria-live="polite"></div>
        </div>
        <div class="controls">
          <button data-prev aria-label="Previous scene">⏮</button>
          <button data-play aria-label="Play">▶ Play</button>
          <button data-next aria-label="Next scene">⏭</button>
          <div class="segs">${scenes.map(() => "<i></i>").join("")}</div>
          <span class="muted" data-count></span>
          <button data-voices aria-label="Voice settings" title="Aussie voices">🎙️</button>
        </div>
      </div>`;
    this.q = (s) => $(s, root);
    this.q("[data-voices]").onclick = () => { this.pause(); openVoiceSettings(); };
    this.q("[data-play]").onclick = () => (this.playing ? this.pause() : this.play());
    this.q("[data-next]").onclick = () => { sfx("click"); this.jump(this.i + 1); };
    this.q("[data-prev]").onclick = () => { sfx("click"); this.jump(this.i - 1); };
    this.render(0, false);
  }
  clearTimers() { this.timers.forEach(clearTimeout); this.timers.forEach(clearInterval); this.timers = []; }
  clear() { this.session = null; clearTimeout(this.watch); this.clearTimers(); stopSpeech(); stopClip(); }
  estimate(s) {
    return this.voicedNow ? Math.max(3000, (cleanForSpeech(P(s.say)).length * 66) / CHARS[s.who].rate) : Math.max(3800, P(s.say).length * 62);
  }
  // Draws scene i. animate=true types the text out; returns the scene's expected duration.
  render(i, animate) {
    this.clearTimers(); this.i = i;
    const s = this.scenes[i], c = CHARS[s.who];
    const actor = this.q(".actor"), bubble = this.q(".bubble");
    actor.textContent = c.emoji; this.q(".name").textContent = c.name;
    this.q("[data-count]").textContent = `${i + 1}/${this.scenes.length}`;
    const props = this.q(".props"); props.innerHTML = "";
    (s.props || []).forEach((p, k) => {
      const d = document.createElement("div");
      d.className = "prop"; d.textContent = p;
      d.style.left = 40 + ((k * 23 + i * 11) % 52) + "%"; d.style.bottom = 8 + ((k * 17) % 30) + "%"; d.style.animationDelay = k * 0.4 + "s";
      props.appendChild(d);
    });
    const dur = this.estimate(s);
    $$(".segs i", this.root).forEach((seg, k) => {
      seg.className = k < i ? "on" : k === i && this.playing && animate ? "now" : "";
      if (k === i) seg.style.animationDuration = dur + "ms";
    });
    const say = P(s.say);
    if (!animate) { bubble.textContent = say; actor.classList.remove("talk"); return dur; }
    bubble.textContent = ""; actor.classList.add("talk");
    let n = 0;
    const step = Math.max(1, Math.round(say.length / (dur / 40)));
    const tw = setInterval(() => {
      n += step; bubble.innerHTML = escapeHTML(say.slice(0, n)) + '<span class="cursor"></span>';
      if (n >= say.length) { clearInterval(tw); bubble.textContent = say; if (!this.voicedNow) actor.classList.remove("talk"); }
    }, 40);
    this.timers.push(tw);
    return dur;
  }
  // Plays from scene `from`. Called from a tap: iPhone only allows speech that starts inside a tap,
  // so every remaining line is queued right now and each scene appears when its line starts.
  start(from) {
    this.clear();
    this.playing = true; this.ended = false; this.q("[data-play]").textContent = "⏸ Pause";
    const session = (this.session = {});
    this.voicedNow = state.voice && (useStudio() || hasTTS);
    if (!this.voicedNow) {
      if (!this.noticeShown) {
        this.noticeShown = true;
        toast(hasTTS || voiceFiles.size ? "🔇 Voices are off. Tap 🎙️ to switch them on." : "🔇 This browser can't speak. Try Safari or Microsoft Edge.");
      }
      return this.autoplaySilent(from, session);
    }
    if (useStudio()) return this.playRecorded(from, session);
    unlockAudio();
    let started = false;
    const last = this.scenes.length - 1;
    this.scenes.slice(from).forEach((s, k) => {
      const idx = from + k, u = makeUtterance(s.say, s.who);
      let t0 = 0;
      u.onstart = () => { if (this.session !== session) return; started = true; t0 = Date.now(); clearTimeout(this.watch); this.render(idx, true); };
      u.onend = () => {
        if (this.session !== session) return;
        // A line that "finishes" far faster than it could be spoken means the device isn't really talking.
        if (Date.now() - t0 < this.estimate(s) * 0.25) return this.goSilent(idx);
        this.q(".actor").classList.remove("talk");
        if (idx === last) this.timers.push(setTimeout(() => this.session === session && this.finish(), 700));
      };
      u.onerror = (e) => {
        if (this.session !== session || e.error === "interrupted" || e.error === "canceled") return;
        this.goSilent(idx);
      };
      speechSynthesis.speak(u);
    });
    this.render(from, false);
    // Some devices accept the speech but never play it (muted, no voice). Don't leave the cartoon stuck.
    this.watch = setTimeout(() => { if (this.session === session && !started) this.goSilent(from); }, 5000);
  }
  // Plays the studio recording for scene i, then moves on. The first clip starts inside the Play tap,
  // which unlocks the audio player on iPhone so the following clips can play automatically.
  playRecorded(i, session) {
    const s = this.scenes[i], url = clipFor(s.who, s.say);
    const dur = this.render(i, true);
    const next = (wait) => this.timers.push(setTimeout(() => {
      if (this.session !== session) return;
      if (i < this.scenes.length - 1) this.playRecorded(i + 1, session); else this.finish();
    }, wait));
    if (!url) return next(dur); // no recording for this line: show it at reading speed
    playClip(url).then((ok) => {
      if (this.session !== session) return;
      this.q(".actor").classList.remove("talk");
      if (ok) return next(450);
      // Couldn't play (blocked or missing file): carry on silently from here.
      this.goSilent(i);
    });
  }
  goSilent(from) {
    this.clear();
    this.voicedNow = false;
    if (!this.noticeShown) {
      this.noticeShown = true;
      toast("🔇 No voice? Check the Silent switch and volume, or tap 🎙️ to pick a voice.");
    }
    this.playing = true;
    this.autoplaySilent(from, (this.session = {}));
  }
  autoplaySilent(i, session) {
    const dur = this.render(i, true);
    this.timers.push(setTimeout(() => {
      if (this.session !== session) return;
      if (i < this.scenes.length - 1) this.autoplaySilent(i + 1, session); else this.finish();
    }, dur));
  }
  play() { this.start(this.ended ? 0 : this.i); }
  pause() { this.playing = false; this.clear(); this.q("[data-play]").textContent = "▶ Play"; this.render(this.i, false); }
  // Prev/next buttons: keep playing from the new scene, or speak just that line when paused.
  jump(i) {
    if (i < 0) i = 0;
    if (i > this.scenes.length - 1) return this.finish();
    if (this.playing) return this.start(i);
    this.clear(); this.ended = false;
    this.voicedNow = state.voice && (useStudio() || hasTTS);
    this.render(i, true);
    const s = this.scenes[i];
    if (this.voicedNow) sayLine(s.say, s.who).then(() => { if (this.i === i) this.q(".actor").classList.remove("talk"); });
  }
  finish() {
    this.playing = false; this.ended = true; this.clear();
    this.q("[data-play]").textContent = "🔁 Replay";
    $$(".segs i", this.root).forEach((s) => (s.className = "on"));
    this.q(".actor").classList.remove("talk");
    this.onEnd && this.onEnd();
  }
  destroy() { this.clear(); }
}

/* ---------- Swift syntax highlight ---------- */
function highlight(code) {
  const re = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|(@\w+)|\b(import|struct|var|let|func|some|return|if|else|guard|switch|case|default|private|in|true|false)\b|\b([A-Z]\w*)\b|\b(\d+(?:\.\d+)?)\b/g;
  let out = "", last = 0;
  code.replace(re, (m, cm, st, at, kw, ty, nu, idx) => {
    out += escapeHTML(code.slice(last, idx));
    const cls = cm ? "cm" : st ? "st" : at ? "at" : kw ? "kw" : ty ? "ty" : "nu";
    out += `<span class="${cls}">${escapeHTML(m)}</span>`;
    last = idx + m.length;
    return m;
  });
  return out + escapeHTML(code.slice(last));
}
async function copyText(text, label) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch { /* ignore */ } ta.remove();
  }
  toast(`📋 ${label} copied!`); sfx("click");
}

/* ---------- Lesson overlay ---------- */
let story = null;
function openLesson(i) {
  const m = MISSIONS[i];
  const ov = $("#lesson");
  const stepsDone = state.steps[m.id] || [];
  ov.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Mission ${i + 1}: ${escapeHTML(m.title)}">
      <div class="sheet-head"><span class="ic">${m.icon}</span><div><small>MISSION ${i + 1} OF ${MISSIONS.length}</small><h2 style="margin:0">${m.title}</h2><div>${m.sub}</div></div><button class="x" data-x aria-label="Close">✕</button></div>
      <div class="sheet-body">
        <div><div class="section-title">🎬 Watch the cartoon lesson</div><div data-story></div></div>
        ${m.video ? `<div class="card video-wrap"><div class="section-title">📺 Real Apple video: ${m.video.title}</div>
          <video controls preload="none" src="${m.video.src}"></video>
          <p class="muted">Needs internet. Can't play? <a href="${m.video.page}" target="_blank" rel="noopener">Watch it on Apple Developer</a>. Tip: the first 13 minutes cover everything in this mission.</p></div>` : ""}
        <div><div class="section-title">🪜 Step by step <span class="muted" style="font-size:.9rem">(+10 XP each)</span></div>
          <ul class="steps">${m.steps.map((s, k) => `<li class="${stepsDone.includes(k) ? "ok" : ""}"><label><input type="checkbox" data-step="${k}" ${stepsDone.includes(k) ? "checked" : ""}><span>${s}</span></label></li>`).join("")}</ul></div>
        ${m.code ? `<div><div class="section-title">💻 Code to try</div><div class="codebox"><pre class="code">${highlight(m.code)}</pre><button class="btn small ghost copy" data-copycode>Copy</button></div></div>` : ""}
        <div class="prompt"><div class="section-title">🤖 Byte's AI prompt: copy it into your AI sidekick</div><p>${escapeHTML(m.prompt)}</p><button class="btn small alt" data-copyprompt>Copy prompt</button></div>
        ${m.links ? `<div class="card"><div class="section-title">🔗 Helpful links</div>${m.links.map((l) => `<div>👉 <a href="${l.u}" target="_blank" rel="noopener">${l.t}</a></div>`).join("")}</div>` : ""}
        <div class="card quiz"><div class="section-title">🧠 Boss question <span class="muted" style="font-size:.9rem">(+50 XP)</span></div>
          <p><b>${m.quiz.q}</b></p>${m.quiz.options.map((o, k) => `<button class="opt" data-opt="${k}">${String.fromCharCode(65 + k)}. ${o}</button>`).join("")}
          <div class="feedback" data-fb aria-live="polite"></div></div>
        <div class="teaser"><b>🔮 Coming up:</b> ${escapeHTML(P(m.teaser))}</div>
        <div class="row"><button class="btn" data-complete>🏁 Complete mission (+150 XP)</button><span class="muted" data-req></span></div>
      </div>
    </div>`;
  ov.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  story = new Story($("[data-story]", ov), m.scenes, m.bg, () => {
    if (!state.watched.includes(m.id)) {
      state.watched.push(m.id); save(); addXP(20, "watched lesson");
      if (state.watched.length >= 3) award("watcher");
    }
  });
  const close = () => { story && story.destroy(); story = null; ov.classList.add("hidden"); ov.innerHTML = ""; document.body.style.overflow = ""; renderMap(); };
  $("[data-x]", ov).onclick = close;
  ov.onkeydown = (e) => { if (e.key === "Escape") close(); };
  $("[data-x]", ov).focus();

  $$("[data-step]", ov).forEach((cb) => (cb.onchange = () => {
    const k = +cb.dataset.step, list = (state.steps[m.id] = state.steps[m.id] || []);
    cb.closest("li").classList.toggle("ok", cb.checked);
    if (cb.checked && !list.includes(k)) { list.push(k); addXP(10, "step done"); }
    else if (!cb.checked) state.steps[m.id] = list.filter((x) => x !== k);
    save(); checkReady();
  }));
  m.code && ($("[data-copycode]", ov).onclick = () => copyText(m.code, "Code"));
  $("[data-copyprompt]", ov).onclick = () => copyText(m.prompt, "Prompt");

  const fb = $("[data-fb]", ov);
  const markRight = () => { $$("[data-opt]", ov)[m.quiz.answer].classList.add("right"); fb.textContent = P("✅ Correct, {nick}! ") + m.quiz.explain; };
  if (state.quiz[m.id]) markRight();
  $$("[data-opt]", ov).forEach((b) => (b.onclick = () => {
    if (state.quiz[m.id]) return;
    if (+b.dataset.opt === m.quiz.answer) {
      state.quiz[m.id] = true; save(); markRight(); addXP(50, "boss question"); confetti(); checkReady();
    } else {
      b.classList.add("wrong"); sfx("bad"); fb.textContent = P("❌ Not quite, {nick}. Think about it and have another go! 🤔");
      setTimeout(() => b.classList.remove("wrong"), 600);
    }
  }));

  function checkReady() {
    const stepsOk = (state.steps[m.id] || []).length === m.steps.length, quizOk = !!state.quiz[m.id];
    const done = state.completed.includes(m.id);
    const btn = $("[data-complete]", ov);
    btn.disabled = done || !(stepsOk && quizOk);
    btn.textContent = done ? "✅ Mission complete" : "🏁 Complete mission (+150 XP)";
    $("[data-req]", ov).textContent = done ? "" : [!stepsOk && "tick all steps", !quizOk && "answer the boss question"].filter(Boolean).join(" + ") || "Ready! 🎉";
  }
  checkReady();
  $("[data-complete]", ov).onclick = () => {
    if (state.completed.includes(m.id)) return;
    state.completed.push(m.id); save();
    addXP(150, `Mission ${i + 1} complete`);
    award(m.badge);
    confetti(); sfx("win");
    checkReady();
    openChest(i, close);
  };
}

function openChest(i, closeLesson) {
  const next = MISSIONS[i + 1];
  modal(`<span class="big">🎉</span><h2>Mission complete, ${escapeHTML(nickOf())}!</h2><p>Tap the mystery chest for your reward:</p>
    <button class="chest" data-chest aria-label="Open mystery chest"><span>🎁</span></button><div data-loot style="min-height:60px"></div>
    <div class="row" style="justify-content:center">${next ? `<button class="btn" data-next>Start Mission ${i + 2}: ${next.title} ➜</button>` : `<button class="btn" data-spin>🎰 Spin an idea for App #2</button>`}<button class="btn ghost" data-close>Back to map</button></div>`,
  (m, close) => {
    $("[data-chest]", m).onclick = (e) => {
      const btn = e.currentTarget; btn.onclick = null; btn.textContent = "💎";
      const coins = 10 + Math.floor(Math.random() * 21);
      state.coins += coins; save(); renderHUD(); sfx("win");
      $("[data-loot]", m).innerHTML = `<b>+${coins} coins 🪙</b><p class="muted">Fun fact: ${escapeHTML(FACTS[Math.floor(Math.random() * FACTS.length)])}</p>`;
    };
    $("[data-close]", m).addEventListener("click", closeLesson);
    next && ($("[data-next]", m).onclick = () => { close(); closeLesson(); openLesson(i + 1); });
    !next && ($("[data-spin]", m).onclick = () => { close(); closeLesson(); show("ideas"); });
  });
}

/* ---------- Demo lab ---------- */
let currentDemo = null, demoCleanup = null, demoTab = "play";
function renderDemoList() {
  const box = $("#demoList");
  box.innerHTML = "";
  DEMOS.forEach((d) => {
    const b = document.createElement("button");
    b.className = "demo-pick" + (d.id === currentDemo ? " active" : "");
    b.innerHTML = `<span class="ic">${d.icon}</span><span><b>${d.name} ${state.demos.includes(d.id) ? "✅" : ""}</b><small>${d.desc}</small><span class="tag">${d.tag}</span></span>`;
    b.onclick = () => openDemo(d.id);
    box.appendChild(b);
  });
  $("#demoCount").textContent = `${state.demos.length}/${DEMOS.length} tried`;
}
function openDemo(id) {
  demoCleanup && demoCleanup();
  currentDemo = id;
  const d = DEMOS.find((x) => x.id === id);
  renderDemoList();
  demoCleanup = d.mount($("#appbody"));
  $("#demoTitle").textContent = `${d.icon} ${d.name}`;
  renderDemoTab();
}
function renderDemoTab() {
  const d = DEMOS.find((x) => x.id === currentDemo), p = $("#demoPanel");
  $$("#demoTabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === demoTab));
  if (demoTab === "play") p.innerHTML = `<div class="card"><p><b>👈 Play with the live app on the phone!</b></p><p class="muted">${d.desc}</p><p>Then open <b>Build steps</b> to see how to make it on your iPhone, copy the <b>AI prompt</b> into your AI builder app, or peek at the <b>SwiftUI code</b> the AI writes.</p><p>🏅 Try all ${DEMOS.length} demos to unlock the <b>Demo Explorer</b> badge.</p></div>`;
  if (demoTab === "steps") p.innerHTML = `<ol class="steps">${d.steps.map((s, k) => `<li><label><span style="font-size:1.4rem">${["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"][k]}</span><span>${s}</span></label></li>`).join("")}</ol>`;
  if (demoTab === "code") {
    p.innerHTML = `<div class="codebox"><pre class="code">${highlight(d.code)}</pre><button class="btn small ghost copy">Copy</button></div><p class="muted">👀 This is the kind of SwiftUI code your AI builder writes for you. You don't have to type it! Read it to learn. Bonus: on an iPad, you can paste it into Apple's free Swift Playground app.</p>`;
    $(".copy", p).onclick = () => copyText(d.code, "Code");
  }
  if (demoTab === "prompt") {
    p.innerHTML = `<div class="prompt"><p>${escapeHTML(d.prompt)}</p><button class="btn small alt">Copy prompt</button></div><p class="muted">📱 Paste this into your AI builder app on iPhone. 💡 Remix it: change the theme, add your school's colours, or make it about your favourite sport.</p>`;
    $(".btn", p).onclick = () => copyText(d.prompt, "Prompt");
  }
}

/* ---------- Idea spinner ---------- */
let lastIdea = null;
function spin() {
  const keys = ["who", "problem", "twist"], reels = $$(".reel");
  $("#spinBtn").disabled = true;
  const result = keys.map((k) => IDEA_REELS[k][Math.floor(Math.random() * IDEA_REELS[k].length)]);
  reels.forEach((r, i) => {
    r.classList.add("spin");
    const span = $("span", r), arr = IDEA_REELS[keys[i]];
    const iv = setInterval(() => { span.textContent = arr[Math.floor(Math.random() * arr.length)]; sfx("click"); }, 90);
    setTimeout(() => {
      clearInterval(iv); r.classList.remove("spin"); span.textContent = result[i]; sfx("pop");
      if (i === 2) {
        lastIdea = `An app for ${result[0]} who ${result[1]}, ${result[2]}.`;
        $("#ideaOut").innerHTML = `💡 ${escapeHTML(lastIdea)}`;
        $("#ideaPrompt").textContent = `Build an iPhone app: ${lastIdea} Give it a fun name. SCREEN: one simple screen. ACTIONS: the 3 most important features for version 1. STYLE: bright, fun, big rounded text with emojis. RULES: native SwiftUI, no login, works offline. Before building, tell me your plan in 3 bullet points.`;
        $("#ideaActions").classList.remove("hidden");
        $("#spinBtn").disabled = false;
      }
    }, 900 + i * 500);
  });
}
function renderIdeas() {
  const ul = $("#notebook");
  ul.innerHTML = state.ideas.length ? "" : '<li class="muted">No saved ideas yet. Spin and save your favourites!</li>';
  state.ideas.slice().reverse().forEach((t) => { const li = document.createElement("li"); li.textContent = "💡 " + t; ul.appendChild(li); });
}

/* ---------- Money maker ---------- */
let model = "paid";
function calcMoney(silent) {
  const price = +$("#price").value, dl = +$("#downloads").value, conv = +$("#conv").value, tool = +$("#tool").value;
  $("#dlOut").textContent = dl.toLocaleString("en-AU");
  $("#convOut").textContent = conv + "%";
  $("#toolOut").textContent = tool ? `A$${tool}/month` : "A$0 (cancelled after launch)";
  $("#convWrap").classList.toggle("hidden", model !== "freemium");
  const buyers = model === "paid" ? dl : Math.round((dl * conv) / 100);
  // AU prices include 10% GST; Small Business Program commission 15%
  const monthly = ((buyers * price) / 1.1) * 0.85;
  const yearly = monthly * 12 - 149 - tool * 12;
  const f = (n) => new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(n);
  $("#mOut").textContent = f(monthly);
  $("#yOut").textContent = f(yearly);
  $("#buyersOut").textContent = `${buyers.toLocaleString("en-AU")} paying users / month`;
  const y = Math.max(0, yearly);
  $("#funOut").innerHTML = `<div>🍕 ${Math.floor(y / 20)} pizzas</div><div>🎮 ${Math.floor(y / 80)} video games</div><div>🎧 ${Math.floor(y / 400)} pairs of headphones</div><div>📱 ${(y / 1500).toFixed(1)} new phones</div>`;
  if (!silent && !state.moneyUsed) { state.moneyUsed = true; save(); award("money"); }
}

/* ---------- Trophies ---------- */
function renderTrophies() {
  const g = $("#badgeGrid");
  if (!g) return;
  g.innerHTML = BADGES.map((b) => {
    const on = state.badges.includes(b.id);
    return `<div class="badge ${on ? "" : "off"}"><span class="ic">${b.ic}</span><b>${on ? b.name : "???"}</b><small>${b.how}</small></div>`;
  }).join("");
  $("#stXP").textContent = state.xp;
  $("#stM").textContent = `${state.completed.length}/${MISSIONS.length}`;
  $("#stB").textContent = `${state.badges.length}/${BADGES.length}`;
  $("#stBest").textContent = state.best;
  $("#trophyTitle").textContent = state.name || state.nick ? `🏆 ${nickOf()}'s Trophy Room` : "🏆 Trophy Room";
  $("#nameIn").value = state.name || "";
  $("#nickIn").value = state.nick || "";
}

// Asks for the player's name (stored only on this device). Used on first launch and from the Trophy Room.
function askName(first) {
  modal(`<span class="big">🐨</span><h2>${first ? "G'day! What's your name?" : "Change your name"}</h2>
    <p>${first ? "I'm <b>Kip</b>. With <b>Byte</b> 🤖 and <b>Ruby Roo</b> 🦘, we'll take you from zero to the <b>App Store</b> in 10 missions, using just your <b>iPhone</b> 📱." : "Kip, Byte and Ruby will call you this."}</p>
    <label class="name-field">Your name<input data-name maxlength="20" autocomplete="given-name" placeholder="e.g. Alex" value="${escapeHTML(state.name || "")}"></label>
    <label class="name-field">What should we call you? (nickname)<input data-nick maxlength="20" placeholder="e.g. Al" value="${escapeHTML(state.nick || "")}"></label>
    <p class="muted" style="font-size:.8rem">🔐 Only saved on this device. It's never sent anywhere.</p>
    <button class="btn" data-save>Let's build! 🚀</button>`,
  (m, close) => {
    const done = () => {
      state.name = $("[data-name]", m).value.trim().slice(0, 20);
      state.nick = $("[data-nick]", m).value.trim().slice(0, 20);
      state.nameAsked = true; save();
      close(); renderMap(); renderTrophies();
      if (state.name || state.nick) toast(P("👋 Nice to meet you, {nick}!"));
    };
    $("[data-save]", m).onclick = done;
    $$("input", m).forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") done(); }));
    setTimeout(() => $("[data-name]", m).focus(), 50);
  });
}

/* ---------- Install (PWA) ---------- */
let deferredInstall = null;
function setupInstall() {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline support unavailable */ });
  }
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone || localStorage.getItem(STORE + "-install-dismissed")) return;
  const bar = $("#installBar"), how = $("#installHow"), btn = $("#installBtn");
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && "ontouchend" in document);
  if (isIOS) {
    const inSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    how.textContent = inSafari
      ? "Tap the Share button ⬆️ then “Add to Home Screen” ➕"
      : "Open this page in Safari, then tap Share ⬆️ → “Add to Home Screen” ➕";
    btn.classList.add("hidden");
    bar.classList.remove("hidden");
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferredInstall = e;
    how.textContent = "Install it like a real app. Works offline too!";
    btn.classList.remove("hidden"); bar.classList.remove("hidden");
  });
  btn.onclick = async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null; bar.classList.add("hidden");
  };
  $("#installClose").onclick = () => { bar.classList.add("hidden"); localStorage.setItem(STORE + "-install-dismissed", "1"); };
  window.addEventListener("appinstalled", () => { bar.classList.add("hidden"); toast("📲 Installed! Find AppQuest on your Home Screen."); });
}

/* ---------- Boot ---------- */
function init() {
  setupInstall();
  updateStreak();
  renderHUD(); renderMap(); renderDaily(); renderIdeas(); renderTrophies();
  $$("nav button").forEach((b) => (b.onclick = () => { sfx("click"); show(b.dataset.view); }));
  $("#continueBtn").onclick = () => openLesson(currentMissionIndex());
  $("#dailyBtn").onclick = () => { state.dailyDone = dayKey(); save(); addXP(30, "daily challenge"); award("daily"); confetti(); renderDaily(); };
  $("#soundBtn").onclick = () => { state.sound = !state.sound; save(); renderHUD(); };
  $("#voiceBtn").onclick = openVoiceSettings;
  $$("#demoTabs button").forEach((b) => (b.onclick = () => { demoTab = b.dataset.tab; renderDemoTab(); }));
  $("#spinBtn").onclick = spin;
  $("#saveIdea").onclick = () => {
    if (!lastIdea || state.ideas.includes(lastIdea)) return toast("Already saved 📒");
    state.ideas.push(lastIdea); save(); renderIdeas(); addXP(15, "idea saved");
    if (state.ideas.length >= 3) award("ideas");
  };
  $("#copyIdea").onclick = () => copyText($("#ideaPrompt").textContent, "Prompt");
  $$(".seg button").forEach((b) => (b.onclick = () => { model = b.dataset.model; $$(".seg button").forEach((x) => x.classList.toggle("active", x === b)); calcMoney(); }));
    ["#price", "#downloads", "#conv", "#tool"].forEach((s) => ($(s).oninput = () => calcMoney()));
  $("#resetBtn").onclick = () => {
    if (!confirm("Reset ALL progress, XP and badges?")) return;
    localStorage.removeItem(STORE); state = fresh(); save(); location.reload();
  };
  $("#nameForm").onsubmit = (e) => {
    e.preventDefault();
    state.name = $("#nameIn").value.trim().slice(0, 20);
    state.nick = $("#nickIn").value.trim().slice(0, 20);
    state.nameAsked = true; save();
    renderMap(); renderTrophies(); toast(P("✅ Saved! Hi {nick}!"));
  };
  if (!state.nameAsked && !state.name) {
    localStorage.setItem(STORE + "-welcomed", "1");
    askName(true);
  }
}
document.addEventListener("DOMContentLoaded", init);
