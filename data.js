// Content for AppQuest Academy (iPhone-first edition). Swift code uses String.raw so "\(...)" survives.
// voice: which kind of Australian voice to prefer; pitch/rate kept near 1.0 so speech sounds natural.
const CHARS = {
  kip: { emoji: "🐨", name: "Kip the Koala · Mentor", voice: "male", pitch: 0.95, rate: 0.96, sample: "G'day {nick}! I'm Kip. Let's build your first app together." },
  byte: { emoji: "🤖", name: "Byte · AI Sidekick", voice: "alt", pitch: 1.12, rate: 1.04, sample: "Beep boop! Hi {nick}, I'm Byte. Tell me your idea!" },
  roo: { emoji: "🦘", name: "Ruby Roo · Young Creator", voice: "female", pitch: 1.06, rate: 1.0, sample: "Hiya {nick}! I'm Ruby Roo. Building apps is heaps of fun!" },
};

const MISSIONS = [
  {
    id: "m1", icon: "💡", title: "Dream It", sub: "Find an idea worth building", bg: "bg-sky", badge: "dreamer",
    scenes: [
      { who: "kip", say: "G'day {nick}! I'm Kip. Welcome to AppQuest, {name}! Every famous app started as a tiny annoyance that someone decided to fix.", props: ["💡", "✨"] },
      { who: "roo", say: "Hi {nick}, I'm Ruby Roo! I forget my homework ALL the time. 😩 And like you, I've only got an iPhone!", props: ["📚", "📱"] },
      { who: "kip", say: "Your iPhone is enough, {nick}! One small problem plus one screen equals a perfect first app.", props: ["📱", "🎯"] },
      { who: "byte", say: "Beep boop! I'm Byte, your AI sidekick, {nick}. Tell me your idea in normal words and I'll help you build it. No laptop needed!", props: ["⚡", "🧠"] },
    ],
    steps: [
      "Open the <b>Notes</b> app on your iPhone and write <b>3 things that annoy you</b> at school, home, sport or work.",
      "Pick the one that could be solved on <b>ONE screen</b> (timer, checklist, tiny game).",
      "Paste the prompt below into a free AI chat app (ChatGPT, Claude, Copilot) for 10 twists on your idea.",
      "Give your app a <b>catchy name</b> and sketch the screen on paper or in Notes. ✏️",
    ],
    prompt: "I'm a high-school student in Australia. I only have an iPhone and I'll build my app with an AI app-builder app. Suggest 10 simple iPhone app ideas that solve everyday problems for students or office workers. Each must work on ONE screen, need no login, and be simple enough for a first app. Give each a fun name and a one-line pitch.",
    quiz: { q: "What makes the BEST first app?", options: ["A social network to beat Instagram", "A one-screen app that solves one small problem", "A 3D open-world game"], answer: 1, explain: "Small and finished beats huge and abandoned. You can always add features in version 2!" },
    teaser: "Next up, {nick}: turn your iPhone into an app factory. 📱🏭",
  },
  {
    id: "m2", icon: "📲", title: "Gear Up", sub: "Turn your iPhone into an app studio", bg: "bg-lab", badge: "gear",
    scenes: [
      { who: "roo", say: "Wait, {nick}... don't we need a Mac to make apps?", props: ["💻", "❓"] },
      { who: "kip", say: "Not anymore, {nick}! AI app-builder apps run on your iPhone. You describe the app, and a computer in the cloud builds it for you.", props: ["📱", "☁️"] },
      { who: "byte", say: "I write real Swift code for you, {nick}, show a live preview, and can even send your app to the App Store.", props: ["⚙️", "🚀"] },
      { who: "kip", say: "These are paid services, {nick}, so set them up with Mum or Dad. Got an iPad too? Apple's free Swift Playground works there!", props: ["👨‍👩‍👧", "📲"] },
    ],
    steps: [
      "Update your iPhone: <b>Settings → General → Software Update</b>.",
      "Make sure you have an <b>Apple Account</b> with <b>two-factor authentication</b> on (ask a parent if you're under 13).",
      "With a parent, install an <b>AI app-builder app</b> from the App Store (for example <b>Vibecode</b> or <b>Rork</b>). Compare free trials and prices together.",
      "Install a free AI chat app (ChatGPT, Claude or Copilot) for brainstorming and questions.",
      "Also install Apple's free <b>TestFlight</b> and <b>Apple Developer</b> apps. You'll use them later. ✈️",
      "Bonus: got an iPad? Install Apple's free <b>Swift Playground</b>. It can build apps and submit them too.",
    ],
    links: [
      { t: "Vibecode guide: build an iPhone app with AI (no Mac)", u: "https://www.vibecodeapp.com/docs/guides/build-iphone-app-with-ai" },
      { t: "Apple: Swift Playground (iPad & Mac)", u: "https://developer.apple.com/swift-playground/" },
      { t: "Apple: TestFlight", u: "https://developer.apple.com/testflight/" },
    ],
    prompt: "I'm a teenager with only an iPhone. Explain in simple words how AI app-builder apps can build a real iPhone app without a Mac (what happens in the cloud?). Then give my parent and me a checklist to compare two builder apps: price, free trial, App Store publishing, age rules, and privacy.",
    quiz: { q: "You only have an iPhone. What can build a real App Store app?", options: ["Swift Playground on iPhone", "An AI app-builder app that builds your app in the cloud", "The Calculator app"], answer: 1, explain: "Swift Playground runs on iPad and Mac only. On iPhone, AI builder apps write the code and build it on cloud computers for you." },
    teaser: "Next up, {nick}: the secret prompt formula that makes your AI builder 10× better. 🤖",
  },
  {
    id: "m3", icon: "🤖", title: "AI Sidekick", sub: "Describe apps like a pro", bg: "bg-night", badge: "prompter",
    scenes: [
      { who: "byte", say: "I build exactly what you describe, {nick}, so be clear! Tell me the Screen, the Actions, the Style, and the Rules.", props: ["📱", "👆", "🎨", "📏"] },
      { who: "roo", say: "{nick}, so we shouldn't just type 'make me a cool app'?", props: ["🤔"] },
      { who: "byte", say: "Exactly! Try this, {nick}: 'One screen with a big Boost button. When I tap it, show a random motivational message. Purple and yellow, big rounded text.'", props: ["✅"] },
      { who: "kip", say: "Golden rule, {name}: change ONE thing at a time, then test. And never type passwords, your full name or address into AI.", props: ["1️⃣", "🔐"] },
    ],
    steps: [
      "Learn the formula: <b>Screen + Actions + Style + Rules</b>.",
      "Ask for <b>one change at a time</b>, then test it in the preview.",
      "Something wrong? Say what you <b>did</b>, what <b>happened</b>, and what you <b>expected</b>.",
      "Keep secrets out: <b>no passwords, addresses, school name or private info</b> in prompts. 🔐",
      "Ask <b>\"why?\"</b> and <b>\"explain that simply\"</b> as much as you like. That's how you learn!",
    ],
    prompt: "Build an iPhone app called Boost Me.\nSCREEN: one screen with a big message in the middle and a button underneath.\nACTIONS: when I tap 'Boost me', show a random motivational message from a list of 10.\nSTYLE: purple background, yellow button, big rounded bold text, fun emojis.\nRULES: no login, no internet, works offline. Keep it simple.",
    quiz: { q: "Which description will build the best app?", options: ["make app", "One screen, a Start button, a 25-minute countdown, green colours, plays a sound at zero", "Make TikTok but better"], answer: 1, explain: "Screen + Actions + Style + Rules. Clear descriptions get working apps on the first try." },
    teaser: "Next up, {nick}: peek inside the code your AI writes. Plus a real Apple video! 🧱",
  },
  {
    id: "m4", icon: "🧱", title: "Peek at the Code", sub: "Understand what the AI wrote", bg: "bg-school", badge: "swifty",
    scenes: [
      { who: "kip", say: "{nick}, your AI builder writes SwiftUI, Apple's app language. It's like LEGO: Text, Image and Button are your bricks.", props: ["🧱", "🔤", "🔘"] },
      { who: "kip", say: "VStack stacks bricks top to bottom. HStack lines them up side by side. Easy, right {nick}?", props: ["⬇️", "➡️"] },
      { who: "byte", say: "@State is the app's memory, {nick}. Change it, and the screen updates by magic! ✨", props: ["🧠", "✨"] },
      { who: "roo", say: "So if you can read it, {nick}, you can ask for smarter changes. Like 'make the @State score start at 10'!", props: ["🔢", "💡"] },
    ],
    steps: [
      "<b>Text(\"Hi\")</b> shows words. <b>Image(systemName: \"star\")</b> shows icons.",
      "<b>Button</b> runs code when tapped.",
      "<b>VStack</b> = vertical, <b>HStack</b> = horizontal, <b>ZStack</b> = layered on top.",
      "<b>@State</b> stores values that change, like a score.",
      "If your builder has a <b>Code</b> view, open it and find a Text, a Button and a @State. 🔍",
      "Watch the real Apple video below on your iPhone (even 10 minutes is enough!). 🎬",
    ],
    code: String.raw`import SwiftUI

struct ContentView: View {
    @State private var taps = 0   // the app's memory

    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "star.fill")
                .font(.system(size: 60))
                .foregroundStyle(.yellow)
            Text("You tapped \(taps) times")
                .font(.title2.bold())
            Button("Tap me!") {
                taps += 1
            }
            .buttonStyle(.borderedProminent)
        }
    }
}`,
    video: {
      title: "Apple WWDC: SwiftUI essentials",
      src: "https://devstreaming-cdn.apple.com/videos/wwdc/2024/10150/4/43B9EF68-FA39-44B2-9CCD-82D0EB4CA44D/downloads/wwdc2024-10150_sd.mp4?dl=1",
      page: "https://developer.apple.com/videos/play/wwdc2024/10150/",
    },
    links: [{ t: "Apple tutorials: Learning SwiftUI", u: "https://developer.apple.com/tutorials/swiftui-concepts" }],
    prompt: "Explain the code of my app to me like I'm 14. Point out every Text, Button, VStack and @State, and say what each one does on the screen. Then suggest 3 tiny changes I could ask for to learn more.",
    quiz: { q: "What does @State do?", options: ["Makes the app run faster", "Stores a value that can change and refreshes the screen", "Uploads the app to the store"], answer: 1, explain: "When a @State value changes, SwiftUI redraws the screen automatically." },
    teaser: "Next up, {nick}: you build your very first real app ON YOUR iPHONE. Ready? 🚀",
  },
  {
    id: "m5", icon: "🚀", title: "First App", sub: "Build it on your iPhone", bg: "bg-sunset", badge: "builder",
    scenes: [
      { who: "kip", say: "This is the big one, {name}! Open your AI builder app and start a new iOS app project.", props: ["📱", "🆕"] },
      { who: "roo", say: "Now paste the Boost Me description and hit Send, {nick}. Go on!", props: ["✍️", "📨"] },
      { who: "byte", say: "Building in the cloud... done! {nick}, a live preview of YOUR app is right there on your phone. ▶️", props: ["☁️", "▶️"] },
      { who: "kip", say: "Tap your button, ask for one improvement, then install it on your iPhone. Screenshot it, {nick}. This is history! 📸", props: ["📸", "🎉"] },
    ],
    steps: [
      "In your AI builder app, start a <b>new iOS (native) app</b> project.",
      "Paste the <b>Boost Me</b> prompt from the box below and send it.",
      "Wait for the build, then play with the <b>live preview</b>. Tap that button!",
      "Ask for <b>one</b> improvement, like \"add a confetti animation when I tap\". 🎊",
      "Use the builder's <b>Install on iPhone</b> option (it may ask for a parent's Apple sign-in), or keep using the preview for now.",
      "Take a screenshot (<b>side button + volume up</b>) and show your family! 📸",
    ],
    code: String.raw`import SwiftUI

struct ContentView: View {
    @State private var message = "Tap for a boost!"
    let boosts = [
        "You've got this! 💪",
        "Ship it! 🚀",
        "Small steps, big wins 🌟",
        "Future app legend 🏆"
    ]

    var body: some View {
        VStack(spacing: 30) {
            Text(message)
                .font(.title.bold())
                .multilineTextAlignment(.center)
            Button("Boost me ⚡️") {
                message = boosts.randomElement()!
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}`,
    prompt: "Build an iPhone app called Boost Me.\nSCREEN: one screen, a big message in the middle and a 'Boost me ⚡️' button underneath.\nACTIONS: tapping the button shows a random message from this list: You've got this! 💪 / Ship it! 🚀 / Small steps, big wins 🌟 / Future app legend 🏆 (add 6 more of your own).\nSTYLE: purple-to-pink background, yellow button, big rounded white text.\nRULES: native SwiftUI, no login, works offline.",
    quiz: { q: "Your app works in the preview. What's the smartest next step?", options: ["Ask for 20 new features at once", "Ask for ONE improvement, then test it again", "Delete it and start over"], answer: 1, explain: "One change at a time means you always know what broke, and what made it better." },
    teaser: "Next up, {nick}: bugs! 🐛 Every pro meets them. Learn the trick to squash them fast...",
  },
  {
    id: "m6", icon: "🐛", title: "Bug Squad", sub: "Test, fix, share", bg: "bg-night", badge: "debugger",
    scenes: [
      { who: "roo", say: "{nick}, help! When I tap Start, my timer goes BACKWARDS! 😱", props: ["⏱️", "🐛"] },
      { who: "byte", say: "No worries, {nick}. Tell me exactly: what you tapped, what happened, and what you expected. A screenshot or screen recording helps!", props: ["📋", "🎥"] },
      { who: "kip", say: "Then test it on your real iPhone, {nick}. Later, TestFlight lets your friends install and test it too.", props: ["📱", "✈️"] },
      { who: "roo", say: "{nick}, every bug we find is basically XP. Got it! 🐛➡️🏆", props: ["🏆"] },
    ],
    steps: [
      "Test every button in the preview. Write bugs in <b>Notes</b>.",
      "Report bugs to your AI builder like this: <b>I did… → it did… → I expected…</b>",
      "Attach a screenshot or <b>screen recording</b> (Control Centre → Screen Recording) if your builder accepts images.",
      "Ask 3 friends or family members to try it. Write down what confused them. 📝",
      "Later (with a developer membership): share test versions through <b>TestFlight</b>. ✈️",
    ],
    links: [{ t: "Apple: TestFlight", u: "https://developer.apple.com/testflight/" }],
    prompt: "There's a bug in my app.\nI DID: tapped Start on the timer.\nIT DID: the numbers went up instead of down.\nI EXPECTED: a countdown from 25:00 to 00:00.\nPlease fix only this bug, don't change anything else, and explain in one sentence what was wrong.",
    quiz: { q: "Your app has a bug. What's the best bug report?", options: ["\"it's broken fix it\"", "\"I tapped Save, the list went blank, I expected my item to appear\"", "Say nothing and hope"], answer: 1, explain: "Did → Happened → Expected. Clear bug reports get fixed fast, and you learn why." },
    teaser: "Next up, {nick}: make it SHINE ✨ Icons, screenshots, and the 3-second rule...",
  },
  {
    id: "m7", icon: "🎨", title: "Make It Shine", sub: "Icon, name, screenshots", bg: "bg-beach", badge: "designer",
    scenes: [
      { who: "kip", say: "{nick}, people decide in about 3 seconds. Your app's icon, name and screenshots really matter!", props: ["⏱️", "👀"] },
      { who: "byte", say: "Ask me for icon ideas, {nick}, or ask your builder to design one. It must be a square 1024 by 1024 pixel image.", props: ["🖼️"] },
      { who: "roo", say: "{nick}, you can take screenshots right on your iPhone and add big friendly captions!", props: ["📸", "🔠"] },
      { who: "kip", say: "Bonus points, {nick}: test Dark Mode and big text in Settings, so everyone can use your app. 💛", props: ["🌙", "♿"] },
    ],
    steps: [
      "Ask your AI builder for an <b>app icon</b>: simple shape, bold colour, no tiny text (1024×1024 px).",
      "Write a name (max 30 characters) and a punchy subtitle.",
      "Take screenshots of your best features (<b>side button + volume up</b>).",
      "Add captions with the <b>Photos</b> markup tool or a free design app.",
      "Test with <b>Dark Mode</b> and <b>Larger Text</b> on (Settings → Display & Brightness / Accessibility). ♿",
    ],
    links: [{ t: "Apple: Human Interface Guidelines", u: "https://developer.apple.com/design/human-interface-guidelines/" }],
    prompt: "My app is called [name] and it [what it does] for [who]. Suggest: 5 app icon concepts (simple shapes and colours), 5 subtitles under 30 characters, and short captions for 4 App Store screenshots.",
    quiz: { q: "What size should your App Store icon be?", options: ["64×64 px", "1024×1024 px", "Any size"], answer: 1, explain: "Provide a 1024×1024 square image. The other sizes are made from it automatically." },
    teaser: "Next up, {nick}: join the pros. There's one grown-up step... and a team-up twist. 🤝",
  },
  {
    id: "m8", icon: "🎟️", title: "Join the Pros", sub: "Apple Developer Program", bg: "bg-office", badge: "pro",
    scenes: [
      { who: "kip", say: "{name}, to publish on the App Store you join the Apple Developer Program: US$99 a year, about A$149 in Australia.", props: ["🎟️", "💳"] },
      { who: "roo", say: "But {nick}, we're still kids...", props: ["🙋"] },
      { who: "kip", say: "The account holder must be an adult (18 in Australia). So Mum or Dad enrols and becomes the seller, and you build the app, {nick}. Teamwork!", props: ["👨‍👩‍👧", "🤝"] },
      { who: "byte", say: "And here's the best bit, {nick}: they can enrol right on an iPhone with Apple's free Apple Developer app!", props: ["📱", "✅"] },
    ],
    steps: [
      "Under 18? <b>Team up with a parent or guardian</b>. They enrol and are listed as the seller.",
      "Turn on <b>two-factor authentication</b> for their Apple Account.",
      "On iPhone, open the <b>Apple Developer</b> app → <b>Account</b> → enrol as an <b>Individual</b>, using the legal name.",
      "Pay the yearly fee (US$99 / about A$149).",
      "Wait for the confirmation email, then connect the account to your AI builder when it asks. 📧",
    ],
    links: [
      { t: "Apple: Enrolling in the Apple Developer app", u: "https://developer.apple.com/help/account/membership/enrolling-in-the-app/" },
      { t: "Apple: Program enrollment help", u: "https://developer.apple.com/help/account/membership/program-enrollment/" },
    ],
    prompt: "I'm a teen in Australia and my parent will enrol in the Apple Developer Program as an individual using the Apple Developer app on iPhone, so we can publish my app built with an AI app builder. Make us a checklist of what to have ready, and explain simply what App Store Connect is.",
    quiz: { q: "You're 15 in Australia. How can you publish your app?", options: ["Lie about your age", "A parent or guardian enrols and publishes with you", "You can't ever"], answer: 1, explain: "Apple requires the account holder to be the legal age of majority. Team up with a trusted adult!" },
    teaser: "Next up, {nick}: LAUNCH DAY 🚀 Tap Publish and wait for Apple's verdict...",
  },
  {
    id: "m9", icon: "🛫", title: "Launch Day", sub: "Publish from your iPhone", bg: "bg-sky", badge: "launcher",
    scenes: [
      { who: "kip", say: "Launch day, {name}! In your AI builder, tap Publish, then App Store. Connect the developer account and confirm your app's ID.", props: ["🚀", "🔗"] },
      { who: "byte", say: "The builder builds, signs and uploads your app to Apple, {nick}. Some builders submit it for review too!", props: ["📦", "⬆️"] },
      { who: "roo", say: "Then, {nick}, you finish the listing: screenshots, description, privacy policy and age rating. You can do it in Safari on your phone!", props: ["📸", "🔏"] },
      { who: "kip", say: "Apple reviews most apps within a day or two. Rejected? Read the note, fix it, resubmit. Totally normal, {nick}!", props: ["⏳", "✅"] },
    ],
    steps: [
      "In your AI builder: <b>Publish → App Store</b>. Sign in with the developer account and choose a unique bundle ID (e.g. com.yourname.boostme).",
      "Let the builder <b>build, sign and upload</b> your app. Check its help page for the exact steps.",
      "Open <b>appstoreconnect.apple.com</b> in Safari (or the App Store Connect app) to finish the listing: description, keywords, screenshots, support URL and <b>privacy policy URL</b>.",
      "Answer the <b>App Privacy</b> questions and the <b>age rating</b> questionnaire honestly.",
      "Press <b>Submit for Review</b> (if your builder didn't already). Common rejections: crashes, placeholder text, broken links, too little functionality.",
    ],
    links: [
      { t: "Vibecode: publish to the App Store", u: "https://www.vibecodeapp.com/docs/getting-started/deploy-app-store" },
      { t: "App Store Review Guidelines", u: "https://developer.apple.com/app-store/review/guidelines/" },
      { t: "App Store Connect", u: "https://appstoreconnect.apple.com/" },
    ],
    prompt: "Write an App Store description (under 170 words, fun and clear), 100 characters of keywords, and a simple privacy policy for my app [name] that [what it does]. It collects no personal data and works offline.",
    quiz: { q: "Your app was rejected. What now?", options: ["Quit forever", "Read Apple's note, fix the issue, resubmit", "Make a new Apple Account"], answer: 1, explain: "Rejections are common and fixable. Pros get them too!" },
    teaser: "FINAL mission, {nick}: turn your app into pocket money 💰 and grow your fan base...",
  },
  {
    id: "m10", icon: "💰", title: "Earn and Grow", sub: "Money and marketing", bg: "bg-sunset", badge: "legend",
    scenes: [
      { who: "kip", say: "{nick}, there are a few ways to earn: a paid app, free with in-app purchases, subscriptions, or ads.", props: ["💵", "🛒", "🔁"] },
      { who: "byte", say: "Before selling, {nick}, Mum or Dad accepts the Paid Apps agreement and adds bank and tax info in App Store Connect.", props: ["🏦", "🧾"] },
      { who: "roo", say: "The Small Business Program means Apple takes 15% instead of 30%. But remember, {nick}, the builder subscription costs money too!", props: ["📉", "🧮"] },
      { who: "kip", say: "Film a 15-second demo with Screen Recording, ask happy users for reviews, and update often. {name}, your next app will be even better! 🚀", props: ["🎬", "⭐", "🔄"] },
    ],
    steps: [
      "Pick a model: <b>Free</b>, <b>Paid</b>, <b>Freemium</b> (in-app purchases) or <b>Subscription</b>.",
      "Account holder: sign the <b>Paid Apps agreement</b> and add bank and tax info.",
      "Apply for the <b>App Store Small Business Program</b> (15% commission).",
      "Do the maths: earnings minus <b>Apple's fee</b> and your <b>AI builder subscription</b>. Try the Money Maker! 🧮",
      "Market it: Screen Recording demo videos, a club or school noticeboard, friends' reviews. 📣",
    ],
    links: [
      { t: "Apple: Small Business Program", u: "https://developer.apple.com/app-store/small-business-program/" },
      { t: "Apple: Business models", u: "https://developer.apple.com/app-store/business-models/" },
    ],
    prompt: "My app [name] helps [who] to [what]. Give me a 2-week launch plan for a teen creator with only an iPhone and no budget: 5 short-video ideas I can film with Screen Recording, a school-friendly poster slogan, how to ask for reviews politely, and 3 ideas for a paid upgrade.",
    quiz: { q: "Small Business Program commission is...", options: ["0%", "15%", "50%"], answer: 1, explain: "Eligible developers earning under US$1 million a year pay a 15% commission on paid apps and in-app purchases." },
    teaser: "You did it, {name}! 🏆 Now spin the Idea Machine and start App #2!",
  },
];

const BADGES = [
  { id: "dreamer", ic: "💡", name: "Dreamer", how: "Finish Mission 1" },
  { id: "gear", ic: "📲", name: "Geared Up", how: "Finish Mission 2" },
  { id: "prompter", ic: "🤖", name: "Prompt Whisperer", how: "Finish Mission 3" },
  { id: "swifty", ic: "🧱", name: "Code Peeker", how: "Finish Mission 4" },
  { id: "builder", ic: "🚀", name: "First Builder", how: "Finish Mission 5" },
  { id: "debugger", ic: "🐛", name: "Bug Squasher", how: "Finish Mission 6" },
  { id: "designer", ic: "🎨", name: "Designer", how: "Finish Mission 7" },
  { id: "pro", ic: "🎟️", name: "Team Pro", how: "Finish Mission 8" },
  { id: "launcher", ic: "🛫", name: "Launcher", how: "Finish Mission 9" },
  { id: "legend", ic: "👑", name: "App Legend", how: "Finish all 10 missions" },
  { id: "watcher", ic: "🎬", name: "Movie Buff", how: "Watch 3 cartoon lessons" },
  { id: "gamer", ic: "🦘", name: "Roo Wrangler", how: "Score 15+ in Roo Rush" },
  { id: "explorer", ic: "🧭", name: "Demo Explorer", how: "Try all 5 demo apps" },
  { id: "ideas", ic: "🎰", name: "Idea Machine", how: "Save 3 app ideas" },
  { id: "money", ic: "💸", name: "Money Brain", how: "Use the Money Maker" },
  { id: "streak3", ic: "🔥", name: "On Fire", how: "3-day learning streak" },
  { id: "daily", ic: "📅", name: "Challenger", how: "Finish a daily challenge" },
];

const DAILY = [
  "Ask your AI builder to change one colour in your app.",
  "Ask an AI chat app to explain what 'struct' means in Swift.",
  "Write 3 app ideas for your school canteen in Notes.",
  "Find an app you love. What does its first screenshot say?",
  "Sketch an app icon using only 2 colours and 1 shape.",
  "Ask a friend or family member: 'What annoys you every day?'",
  "Ask your AI builder to add a reset button to your app.",
  "Write a 1-line pitch for your dream app (under 15 words).",
  "Make a 10-second Screen Recording showing off your app.",
  "Ask AI for 5 funny loading messages for your app.",
];

const FACTS = [
  "The App Store launched in 2008 with about 500 apps. Now there are millions!",
  "Swift was introduced by Apple in 2014 and is open source.",
  "Lots of hit apps started as weekend projects.",
  "SF Symbols gives you thousands of free icons to use in your apps.",
  "Apple's Swift Student Challenge invites students to show off their Swift skills.",
  "Version 1.0 is never perfect. Updates are how great apps grow!",
  "Apple's Swift Playground lets you build apps on an iPad, no Mac needed.",
  "AI builders compile your app on Macs in the cloud, so your iPhone doesn't have to.",
];

const IDEA_REELS = {
  who: ["Year 9 students", "Office workers", "Netball teams", "Grandparents", "Dog owners", "Café casuals", "Surf club members", "Gamers", "New uni students", "Music students"],
  problem: ["forget homework", "zone out in meetings", "lose track of pocket money", "forget sunscreen", "can't decide what's for lunch", "get bored on the bus", "forget to drink water", "need study breaks", "forget training times", "struggle to split bills"],
  twist: ["with a pet that levels up", "as a 30-second game", "with emoji rewards", "with a countdown timer", "with daily streaks", "in neon dark mode", "with a daily surprise", "with a silly voice", "with Aussie slang", "with a friend leaderboard"],
};

// ---------- Recorded voices ----------
// Shared by the app and installer/make-voices.js, so both agree on which audio file belongs to which line.
// Each whole line is one recording. The standard recording says "mate" in place of names; an optional
// personal recording (audio/names/) says the player's actual names.
const cleanSpeech = (t) => String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
const speechText = (text, nick, name) => cleanSpeech(String(text).replace(/\{nick\}/g, nick || name || "mate").replace(/\{name\}/g, name || nick || "mate"));
const hasNames = (text) => /\{nick\}|\{name\}/.test(text);
// Stable file name from the character + words (FNV-1a hash), so changed lines get new recordings automatically.
function clipName(who, text) {
  let h = 0x811c9dc5;
  const s = who + "|" + text;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return `${who}-${h.toString(16).padStart(8, "0")}`;
}
