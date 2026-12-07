// Playable sample apps shown inside the phone mockup. Each mount() returns a cleanup function.
const DEMOS = [
  {
    id: "roo", icon: "🦘", name: "Roo Rush", tag: "Simple game",
    desc: "Tap the kangaroos, dodge the crocs! A 20-second arcade game.",
    steps: [
      "Open your AI builder app on iPhone and start a <b>new iOS app</b> called <b>Roo Rush</b>.",
      "Paste the <b>AI prompt</b> (see the 🤖 tab) and send it.",
      "Play it in the live preview. Is the roo too fast or too slow? Tell the AI!",
      "Remix it: \"add a croc 🐊 that takes away 3 points\" and \"save my high score\".",
      "Install it on your iPhone and challenge your friends to beat your score! 🏆",
    ],
    code: String.raw`import SwiftUI

struct ContentView: View {
    @State private var score = 0
    @State private var timeLeft = 20
    @State private var rooPosition = CGPoint(x: 150, y: 300)
    @State private var playing = false
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var body: some View {
        GeometryReader { geo in
            ZStack {
                Color.orange.opacity(0.3).ignoresSafeArea()
                VStack {
                    Text("Score: \(score)   ⏱ \(timeLeft)")
                        .font(.title2.bold())
                    Spacer()
                }
                if playing {
                    Text("🦘")
                        .font(.system(size: 64))
                        .position(rooPosition)
                        .onTapGesture {
                            score += 1
                            moveRoo(in: geo.size)
                        }
                } else {
                    Button("Start Game") {
                        score = 0
                        timeLeft = 20
                        playing = true
                        moveRoo(in: geo.size)
                    }
                    .buttonStyle(.borderedProminent)
                }
            }
        }
        .onReceive(timer) { _ in
            guard playing else { return }
            if timeLeft > 0 { timeLeft -= 1 } else { playing = false }
        }
    }

    func moveRoo(in size: CGSize) {
        rooPosition = CGPoint(x: .random(in: 50...(size.width - 50)),
                              y: .random(in: 120...(size.height - 80)))
    }
}`,
    prompt: "Build an iPhone game called Roo Rush. SCREEN: an outback-orange play area with score, a 20-second timer and the high score at the top. ACTIONS: a kangaroo emoji 🦘 pops up at random spots; tapping it gives +1 point; a croc 🐊 sometimes appears and takes away 3 points; a Start button begins the round. STYLE: big bold rounded text, bouncy animations. RULES: save the high score on the phone, native SwiftUI, works offline.",
    mount(el) {
      el.innerHTML = `
        <div class="ios-title">Roo Rush 🦘</div>
        <div class="hud-mini"><span>Score <b data-s>0</b></span><span>⏱ <b data-t>20</b></span><span>🏅 <b data-b>${state.best}</b></span></div>
        <div class="field" data-f><button class="ios-btn" data-go>Start game 🦘</button></div>
        <p style="font-size:.8rem;color:#666">🦘 = +1 · 🐊 = −3 · ⭐ = +5</p>`;
      const f = el.querySelector("[data-f]"), sEl = el.querySelector("[data-s]"), tEl = el.querySelector("[data-t]");
      let score = 0, time = 20, tick, spawn;
      const float = (x, y, txt, color) => {
        const d = document.createElement("div");
        d.className = "floater"; d.textContent = txt; d.style.left = x + "px"; d.style.top = y + "px"; d.style.color = color;
        f.appendChild(d); setTimeout(() => d.remove(), 800);
      };
      const end = () => {
        clearInterval(tick); clearInterval(spawn);
        f.innerHTML = "";
        const isBest = score > state.best;
        if (isBest) { state.best = score; save(); el.querySelector("[data-b]").textContent = score; }
        const box = document.createElement("div");
        box.style.textAlign = "center";
        box.innerHTML = `<div style="font-size:3rem">${score >= 15 ? "🏆" : "🦘"}</div><h3 style="margin:4px 0">Score: ${score}</h3><p>${isBest ? "NEW HIGH SCORE! 🎉" : "Can you beat " + state.best + "?"}</p>`;
        const again = document.createElement("button");
        again.className = "ios-btn"; again.textContent = "Play again"; again.onclick = start;
        box.appendChild(again); f.appendChild(box);
        if (isBest) confetti();
        if (score >= 15) award("gamer");
        sfx("win");
      };
      const spawnOne = () => {
        const r = Math.random();
        const kind = r < 0.68 ? "🦘" : r < 0.92 ? "🐊" : "⭐";
        const b = document.createElement("button");
        b.className = "t"; b.textContent = kind; b.setAttribute("aria-label", kind === "🐊" ? "crocodile" : kind === "⭐" ? "star" : "kangaroo");
        const x = 10 + Math.random() * (f.clientWidth - 70), y = 10 + Math.random() * (f.clientHeight - 70);
        b.style.left = x + "px"; b.style.top = y + "px";
        b.onclick = () => {
          const pts = kind === "🦘" ? 1 : kind === "⭐" ? 5 : -3;
          score = Math.max(0, score + pts); sEl.textContent = score;
          float(x + 10, y, (pts > 0 ? "+" : "") + pts, pts > 0 ? "#16a34a" : "#dc2626");
          sfx(pts > 0 ? "pop" : "bad");
          b.classList.add("gone"); b.onclick = null; setTimeout(() => b.remove(), 250);
        };
        f.appendChild(b);
        setTimeout(() => b.isConnected && b.remove(), Math.max(650, 1300 - (20 - time) * 30));
      };
      const start = () => {
        score = 0; time = 20; sEl.textContent = 0; tEl.textContent = 20; f.innerHTML = "";
        demoUsed("roo");
        tick = setInterval(() => { time--; tEl.textContent = time; if (time <= 0) end(); }, 1000);
        spawn = setInterval(spawnOne, 650);
      };
      el.querySelector("[data-go]").onclick = start;
      return () => { clearInterval(tick); clearInterval(spawn); };
    },
  },
  {
    id: "hw", icon: "🦸", name: "Homework Hero", tag: "High school life",
    desc: "Track homework by subject, tick it off, and count down to the school holidays.",
    steps: [
      "In your AI builder, start a <b>new iOS app</b> called <b>Homework Hero</b>.",
      "Paste the <b>AI prompt</b> and send it.",
      "In the preview, add a homework item, tick it off, and swipe to delete it.",
      "Remix it: \"use my school's colours\" or \"add a due date and sort by it\".",
      "Install it on your iPhone and use it for a real week of school! 📚",
    ],
    code: String.raw`import SwiftUI

struct Homework: Identifiable {
    let id = UUID()
    var title: String
    var subject: String
    var done = false
}

struct ContentView: View {
    @State private var items: [Homework] = []
    @State private var newTitle = ""
    @State private var subject = "Maths"
    let subjects = ["Maths", "English", "Science", "HASS", "PE"]

    var body: some View {
        NavigationStack {
            List {
                Section("Add homework") {
                    TextField("e.g. Algebra worksheet", text: $newTitle)
                    Picker("Subject", selection: $subject) {
                        ForEach(subjects, id: \.self) { Text($0) }
                    }
                    Button("Add ➕") {
                        guard !newTitle.isEmpty else { return }
                        items.append(Homework(title: newTitle, subject: subject))
                        newTitle = ""
                    }
                }
                Section("To do") {
                    ForEach($items) { $item in
                        Toggle(isOn: $item.done) {
                            VStack(alignment: .leading) {
                                Text(item.title).strikethrough(item.done)
                                Text(item.subject)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                    .onDelete { items.remove(atOffsets: $0) }
                }
            }
            .navigationTitle("Homework Hero 🦸")
        }
    }
}`,
    prompt: "Build an iPhone app 'Homework Hero' for Australian high-school students. SCREEN: a list of homework with a box at the top to add new items. ACTIONS: type a task, pick a subject (Maths, English, Science, HASS, PE), tap Add; tick items off; swipe to delete; show 'days until school holidays' from a date I choose. STYLE: purple and pink, a subject emoji next to each item. RULES: save everything on the phone, no login, native SwiftUI.",
    mount(el) {
      const SUBJ = { Maths: "➗", English: "📖", Science: "🧪", HASS: "🌏", PE: "⚽" };
      if (!state.hw) state.hw = [{ t: "Algebra worksheet", s: "Maths", d: false }, { t: "Read Ch. 3 of novel", s: "English", d: true }];
      const nextHoliday = () => {
        const now = new Date(), y = now.getFullYear();
        // Approximate end-of-term dates (vary by state)
        const ends = [[3, 11], [6, 4], [9, 26], [12, 18]].map(([m, d]) => new Date(y, m - 1, d));
        ends.push(new Date(y + 1, 3, 11));
        const n = ends.find((d) => d > now);
        return Math.ceil((n - now) / 86400000);
      };
      el.innerHTML = `
        <div class="ios-title">Homework Hero 🦸</div>
        <div class="ios-card" style="background:linear-gradient(90deg,#a78bfa,#f472b6);color:#fff">
          <b>🏖️ About ${nextHoliday()} days</b> until the next school holidays!
          <div style="font-size:.75rem;opacity:.9">Approximate; term dates vary by state</div>
        </div>
        <div class="ios-card">
          <input class="ios-input" data-in placeholder="e.g. Science report" maxlength="40" aria-label="Homework title">
          <select class="ios-input" data-sub aria-label="Subject">${Object.keys(SUBJ).map((s) => `<option>${s}</option>`).join("")}</select>
          <button class="ios-btn" data-add style="width:100%">Add ➕</button>
        </div>
        <div data-prog style="font-weight:700;margin:6px 0"></div>
        <div data-list></div>`;
      const list = el.querySelector("[data-list]");
      const render = () => {
        list.innerHTML = "";
        state.hw.forEach((h, i) => {
          const row = document.createElement("label");
          row.className = "ios-card"; row.style.cssText = "display:flex;gap:10px;align-items:center;cursor:pointer";
          const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = h.d; cb.style.cssText = "width:22px;height:22px;accent-color:#34c759";
          cb.onchange = () => { h.d = cb.checked; if (h.d) { sfx("pop"); if (state.hw.every((x) => x.d)) confetti(); } save(); render(); };
          const txt = document.createElement("div"); txt.style.flex = "1";
          const t = document.createElement("div"); t.textContent = h.t; if (h.d) t.style.cssText = "text-decoration:line-through;color:#999";
          const s = document.createElement("small"); s.style.color = "#888"; s.textContent = SUBJ[h.s] + " " + h.s;
          txt.append(t, s);
          const del = document.createElement("button"); del.textContent = "🗑️"; del.style.cssText = "border:0;background:none;font-size:1.1rem"; del.setAttribute("aria-label", "Delete " + h.t);
          del.onclick = (e) => { e.preventDefault(); state.hw.splice(i, 1); save(); render(); };
          row.append(cb, txt, del); list.appendChild(row);
        });
        const done = state.hw.filter((h) => h.d).length;
        el.querySelector("[data-prog]").textContent = state.hw.length ? `Progress: ${done}/${state.hw.length} ${done === state.hw.length ? "🏆 All done, legend!" : "💪"}` : "No homework? Lucky you! 😎";
      };
      const add = () => {
        const inp = el.querySelector("[data-in]"), v = inp.value.trim();
        if (!v) { inp.classList.add("shake"); setTimeout(() => inp.classList.remove("shake"), 400); return; }
        state.hw.push({ t: v, s: el.querySelector("[data-sub]").value, d: false });
        inp.value = ""; save(); render(); demoUsed("hw");
      };
      el.querySelector("[data-add]").onclick = add;
      el.querySelector("[data-in]").onkeydown = (e) => { if (e.key === "Enter") add(); };
      render();
      return () => {};
    },
  },
  {
    id: "focus", icon: "🌱", name: "Focus Buddy", tag: "Office & study",
    desc: "A focus timer where a plant grows while you work. Great for office work or study.",
    steps: [
      "In your AI builder, start a <b>new iOS app</b> called <b>Focus Buddy</b>.",
      "Paste the <b>AI prompt</b> and send it.",
      "Test it in the preview. Tip: ask for a \"test mode where 1 second = 1 minute\" so you don't wait 25 minutes!",
      "Remix it: \"play a gentle sound at the end\" or \"pick a cactus instead of a tree\" 🌵.",
      "Install it on your iPhone and use it for homework or work sessions. 🌳",
    ],
    code: String.raw`import SwiftUI

struct ContentView: View {
    @State private var secondsLeft = 25 * 60
    @State private var running = false
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var plant: String {
        let progress = 1 - Double(secondsLeft) / 1500
        switch progress {
        case ..<0.33: return "🌱"
        case ..<0.66: return "🌿"
        case ..<1: return "🪴"
        default: return "🌳"
        }
    }

    var body: some View {
        VStack(spacing: 24) {
            Text(plant).font(.system(size: 120))
            Text(String(format: "%02d:%02d", secondsLeft / 60, secondsLeft % 60))
                .font(.system(size: 56, weight: .bold, design: .rounded))
                .monospacedDigit()
            HStack {
                Button(running ? "Pause" : "Start") { running.toggle() }
                    .buttonStyle(.borderedProminent)
                Button("Reset") {
                    running = false
                    secondsLeft = 25 * 60
                }
                .buttonStyle(.bordered)
            }
        }
        .onReceive(timer) { _ in
            guard running, secondsLeft > 0 else { return }
            secondsLeft -= 1
        }
    }
}`,
    prompt: "Build an iPhone focus timer called 'Focus Buddy' for students and office workers. SCREEN: a big plant emoji, a 25:00 countdown, Start/Pause and Reset buttons. ACTIONS: the plant grows 🌱→🌿→🪴→🌳 as time passes; at zero, play a gentle sound and start a 5-minute break; count 'trees grown today'. STYLE: calm greens, big rounded numbers. RULES: add a test mode where 1 second = 1 minute, native SwiftUI, works offline.",
    mount(el) {
      const TOTAL = 25 * 60;
      let left = TOTAL, running = false, t;
      el.innerHTML = `
        <div class="ios-title">Focus Buddy 🌱</div>
        <div style="text-align:center">
          <div data-p style="font-size:7rem;transition:transform .3s">🌱</div>
          <div data-time style="font-size:3.2rem;font-weight:800;font-variant-numeric:tabular-nums">25:00</div>
          <div style="height:10px;background:#e5e5ea;border-radius:9px;overflow:hidden;margin:10px 0"><div data-bar style="height:100%;width:0;background:#34c759;transition:width .3s"></div></div>
          <div style="display:flex;gap:8px;justify-content:center">
            <button class="ios-btn" data-go>Start</button><button class="ios-btn grey" data-reset>Reset</button>
          </div>
          <label style="display:block;margin-top:14px;font-size:.85rem"><input type="checkbox" data-turbo checked> ⚡ Demo turbo (1 sec = 1 min)</label>
          <p data-msg style="color:#666;font-size:.9rem">Focus on one task. Phone face-down! 📵</p>
          <div class="ios-card" style="text-align:left">🌳 Trees grown: <b data-trees>${state.trees || 0}</b></div>
        </div>`;
      const q = (s) => el.querySelector(s);
      const draw = () => {
        const p = 1 - left / TOTAL;
        q("[data-p]").textContent = p < 0.33 ? "🌱" : p < 0.66 ? "🌿" : p < 1 ? "🪴" : "🌳";
        q("[data-p]").style.transform = `scale(${0.8 + p * 0.4})`;
        q("[data-time]").textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
        q("[data-bar]").style.width = p * 100 + "%";
      };
      const stop = () => { clearInterval(t); running = false; q("[data-go]").textContent = "Start"; };
      q("[data-go]").onclick = () => {
        if (running) return stop();
        if (left <= 0) left = TOTAL;
        running = true; q("[data-go]").textContent = "Pause"; demoUsed("focus");
        t = setInterval(() => {
          left = Math.max(0, left - (q("[data-turbo]").checked ? 60 : 1));
          draw();
          if (left === 0) {
            stop(); state.trees = (state.trees || 0) + 1; save();
            q("[data-trees]").textContent = state.trees;
            q("[data-msg]").textContent = "Session complete! Take a 5-minute break 🧃";
            confetti(); sfx("win");
          }
        }, 1000);
      };
      q("[data-reset]").onclick = () => { stop(); left = TOTAL; draw(); };
      draw();
      return () => clearInterval(t);
    },
  },
  {
    id: "sun", icon: "☀️", name: "Sun Buddy", tag: "Aussie life",
    desc: "Check the UV and complete Slip, Slop, Slap, Seek, Slide before heading out.",
    steps: [
      "In your AI builder, start a <b>new iOS app</b> called <b>Sun Buddy</b>.",
      "Paste the <b>AI prompt</b> and send it.",
      "In the preview, slide the UV level and tick all five Slip, Slop, Slap, Seek, Slide items.",
      "Remix it: \"add a beach background\" or \"remind me to reapply sunscreen in 2 hours\".",
      "Install it and check it before footy, swimming or the beach! 🏖️",
    ],
    code: String.raw`import SwiftUI

struct ContentView: View {
    @State private var uv = 8.0
    @State private var checks = [false, false, false, false, false]
    let steps = ["👕 Slip on clothing", "🧴 Slop on SPF50+",
                 "🧢 Slap on a hat", "🌳 Seek shade", "🕶️ Slide on sunnies"]

    var advice: String {
        uv >= 3 ? "Sun protection needed!" : "Low UV, enjoy outside 😎"
    }

    var body: some View {
        VStack(spacing: 16) {
            Text("☀️ UV \(Int(uv))").font(.largeTitle.bold())
            Slider(value: $uv, in: 0...14, step: 1)
            Text(advice).font(.headline)
            ForEach(steps.indices, id: \.self) { i in
                Toggle(steps[i], isOn: $checks[i])
            }
            if checks.allSatisfy({ $0 }) {
                Text("🏆 Sun Smart Legend!").font(.title2)
            }
        }
        .padding()
    }
}`,
    prompt: "Build an iPhone app called 'Sun Buddy' for Australians. SCREEN: a big UV number with a colour (green low → purple extreme), a UV slider from 0 to 14, and five checklist items: Slip on clothing, Slop on SPF50+, Slap on a hat, Seek shade, Slide on sunnies. ACTIONS: when all five are ticked, celebrate with '🏆 Sun Smart Legend!'; offer a reminder notification to reapply sunscreen in 2 hours. STYLE: sunny beach colours. RULES: native SwiftUI, no login.",
    mount(el) {
      const items = ["👕 Slip on clothing", "🧴 Slop on SPF50+ sunscreen", "🧢 Slap on a hat", "🌳 Seek shade", "🕶️ Slide on sunnies"];
      const lv = (u) => u < 3 ? ["Low", "#34c759", "Low UV, enjoy outside 😎"] : u < 6 ? ["Moderate", "#ffcc00", "Sun protection needed 🧴"] : u < 8 ? ["High", "#ff9500", "Protect up! Seek shade at midday"] : u < 11 ? ["Very high", "#ff3b30", "Full Slip Slop Slap! 🔥"] : ["Extreme", "#af52de", "Extreme! Stay in shade if you can 🥵"];
      el.innerHTML = `
        <div class="ios-title">Sun Buddy ☀️</div>
        <div class="ios-card" data-uvc style="text-align:center;color:#fff">
          <div data-uv style="font-size:2.4rem;font-weight:800"></div><div data-adv style="font-weight:700"></div>
        </div>
        <input type="range" min="0" max="14" value="8" data-sl style="accent-color:#ff9500" aria-label="UV index">
        <div data-list></div>
        <div data-win style="text-align:center;font-size:1.3rem;font-weight:800;min-height:40px"></div>
        <p style="font-size:.75rem;color:#888">Tip: reapply sunscreen every 2 hours and after swimming.</p>`;
      const q = (s) => el.querySelector(s);
      const checks = items.map(() => false);
      const list = q("[data-list]");
      items.forEach((txt, i) => {
        const row = document.createElement("label");
        row.className = "ios-card"; row.style.cssText = "display:flex;justify-content:space-between;align-items:center;cursor:pointer;margin-bottom:6px";
        const span = document.createElement("span"); span.textContent = txt;
        const cb = document.createElement("input"); cb.type = "checkbox"; cb.style.cssText = "width:22px;height:22px;accent-color:#34c759";
        cb.onchange = () => {
          checks[i] = cb.checked; demoUsed("sun"); sfx("pop");
          const all = checks.every(Boolean);
          q("[data-win]").textContent = all ? "🏆 Sun Smart Legend!" : `${checks.filter(Boolean).length}/5 done`;
          if (all) confetti();
        };
        row.append(span, cb); list.appendChild(row);
      });
      const upd = () => {
        const u = +q("[data-sl]").value, [n, c, a] = lv(u);
        q("[data-uv]").textContent = `UV ${u} · ${n}`; q("[data-adv]").textContent = a; q("[data-uvc]").style.background = c;
      };
      q("[data-sl]").oninput = () => { upd(); demoUsed("sun"); };
      upd();
      return () => {};
    },
  },
  {
    id: "split", icon: "🍕", name: "Lunch Split", tag: "Office & friends",
    desc: "Split the bill for team lunch or pizza night in seconds.",
    steps: [
      "In your AI builder, start a <b>new iOS app</b> called <b>Lunch Split</b>.",
      "Paste the <b>AI prompt</b> and send it.",
      "In the preview, type a bill total, change the number of people and the tip.",
      "Remix it: \"add a 'round up to the nearest dollar' switch\" or \"share the result by message\".",
      "Install it and be the hero at the next team lunch or pizza night! 🍕",
    ],
    code: String.raw`import SwiftUI

struct ContentView: View {
    @State private var total = ""
    @State private var people = 2
    @State private var tip = 10

    var each: Double {
        let amount = Double(total) ?? 0
        return amount * (1 + Double(tip) / 100) / Double(people)
    }

    var body: some View {
        Form {
            TextField("Bill total ($)", text: $total)
                .keyboardType(.decimalPad)
            Stepper("People: \(people)", value: $people, in: 1...20)
            Picker("Tip", selection: $tip) {
                ForEach([0, 5, 10, 15], id: \.self) { Text("\($0)%") }
            }
            .pickerStyle(.segmented)
            Section("Each person pays") {
                Text(each, format: .currency(code: "AUD"))
                    .font(.largeTitle.bold())
            }
        }
    }
}`,
    prompt: "Build an iPhone app called 'Lunch Split'. SCREEN: a bill total box (number keyboard), a people counter with − and + (1 to 20), tip buttons for 0/5/10/15%, and a big 'each person pays' amount in AUD. ACTIONS: everything updates instantly as I change things. STYLE: clean iOS look, blue accents, a row of people emojis. RULES: native SwiftUI, works offline.",
    mount(el) {
      el.innerHTML = `
        <div class="ios-title">Lunch Split 🍕</div>
        <div class="ios-card">
          <label style="font-size:.8rem;color:#888">Bill total (A$)</label>
          <input class="ios-input" type="number" min="0" step="0.01" value="86.50" data-tot aria-label="Bill total">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span>People: <b data-pn>4</b></span>
            <span><button class="ios-btn grey" data-m aria-label="Fewer people">−</button> <button class="ios-btn grey" data-p aria-label="More people">＋</button></span>
          </div>
        </div>
        <div class="ios-card"><div style="font-size:.8rem;color:#888;margin-bottom:6px">Tip</div>
          <div style="display:flex;gap:4px" data-tips>${[0, 5, 10, 15].map((t) => `<button class="ios-btn ${t === 10 ? "" : "grey"}" style="flex:1;padding:8px" data-tip="${t}">${t}%</button>`).join("")}</div>
        </div>
        <div class="ios-card" style="text-align:center"><div style="color:#888">Each person pays</div><div data-each style="font-size:2.6rem;font-weight:800;color:#007aff"></div><div data-people style="font-size:1.6rem"></div></div>`;
      const q = (s) => el.querySelector(s);
      let people = 4, tip = 10;
      const calc = () => {
        const tot = Math.max(0, parseFloat(q("[data-tot]").value) || 0);
        const each = (tot * (1 + tip / 100)) / people;
        q("[data-each]").textContent = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(each);
        q("[data-pn]").textContent = people;
        q("[data-people]").textContent = "🧑".repeat(Math.min(people, 12));
      };
      q("[data-m]").onclick = () => { people = Math.max(1, people - 1); calc(); demoUsed("split"); };
      q("[data-p]").onclick = () => { people = Math.min(20, people + 1); calc(); demoUsed("split"); };
      q("[data-tot]").oninput = () => { calc(); demoUsed("split"); };
      el.querySelectorAll("[data-tip]").forEach((b) => (b.onclick = () => {
        tip = +b.dataset.tip;
        el.querySelectorAll("[data-tip]").forEach((x) => x.classList.toggle("grey", x !== b));
        calc(); demoUsed("split");
      }));
      calc();
      return () => {};
    },
  },
];
