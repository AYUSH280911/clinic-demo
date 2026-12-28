(() => {
"use strict";
const C = window.CLINIC;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rs = n => "₹" + n.toLocaleString("en-IN");
const room = id => C.rooms.find(r => r.id === id);
const doc = id => C.doctors.find(d => d.id === id);
const item = id => C.items.find(i => i.id === id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- words in three languages: rate list and rights only ---------- */
const T = {
  en: { rates: "Rate list", search: "Search a test, visit or operation", all: "All rooms", from: p => `from ${p}`, none: "Nothing matches", noneHelp: "Try a shorter word, or look through all the rooms.", clear: "Clear search", add: "Add", added: "Added", sample: "All prices are samples. Medicines and anything the doctor adds later are extra, and you are told first.", rights: "Your rights as a patient", unit: { session: "per session", day: "per day", eye: "per eye", tooth: "per tooth" } },
  mr: { rates: "दर पत्रक", search: "तपासणी किंवा शस्त्रक्रिया शोधा", all: "सर्व विभाग", from: p => `${p} पासून`, none: "काही सापडले नाही", noneHelp: "छोटा शब्द वापरून पहा किंवा सर्व विभाग पहा.", clear: "शोध पुसा", add: "जोडा", added: "जोडले", sample: "सर्व दर नमुन्यासाठी आहेत. औषधे आणि डॉक्टरांनी नंतर सांगितलेल्या गोष्टींचा खर्च वेगळा असतो आणि तो आधी सांगितला जातो.", rights: "रुग्ण म्हणून तुमचे हक्क", unit: { session: "प्रत्येक सत्रासाठी", day: "एका दिवसासाठी", eye: "एका डोळ्यासाठी", tooth: "एका दातासाठी" } },
  hi: { rates: "रेट लिस्ट", search: "जाँच या ऑपरेशन खोजें", all: "सभी विभाग", from: p => `${p} से`, none: "कुछ नहीं मिला", noneHelp: "छोटा शब्द लिखकर देखें या सभी विभाग देखें।", clear: "खोज हटाएँ", add: "जोड़ें", added: "जुड़ गया", sample: "सभी दरें नमूने के लिए हैं। दवाइयाँ और डॉक्टर की बाद में बताई चीज़ों का ख़र्च अलग होता है, और वह पहले बताया जाता है।", rights: "मरीज़ के रूप में आपके अधिकार", unit: { session: "हर सेशन", day: "एक दिन का", eye: "एक आँख का", tooth: "एक दाँत का" } }
};
const NOTES = {
  fast: { en: "Come before breakfast. Water is fine.", mr: "नाश्ता करण्यापूर्वी या. पाणी चालेल.", hi: "नाश्ते से पहले आएँ। पानी पी सकते हैं।" },
  sex: { en: "The baby's sex is never told. Sex determination is a crime in India.", mr: "बाळाचे लिंग सांगितले जात नाही. गर्भलिंग निदान हा भारतात गुन्हा आहे.", hi: "बच्चे का लिंग नहीं बताया जाता। भ्रूण के लिंग की जाँच भारत में अपराध है।" },
  vaccine: { en: "The vaccine itself costs extra, at its printed price.", mr: "लसीची किंमत वेगळी, छापील दराप्रमाणे.", hi: "टीके की क़ीमत अलग, छपे हुए दाम पर।" }
};
const RIGHTS = [
  { en: "To be told what your illness is, which tests and treatment are planned and what they may cost. The estimate can change as treatment goes on.", mr: "तुमचा आजार काय आहे, कोणत्या तपासण्या आणि उपचार होणार आहेत आणि अंदाजे किती खर्च येईल याची माहिती मिळणे. उपचार सुरू असताना हा अंदाज बदलू शकतो.", hi: "आपकी बीमारी क्या है, कौन सी जाँच और इलाज होना है और अंदाज़न कितना ख़र्च आएगा, इसकी जानकारी पाना। इलाज के दौरान यह अनुमान बदल सकता है।" },
  { en: "To see your medical records and case papers, and to get copies.", mr: "तुमचे वैद्यकीय रेकॉर्ड आणि केस पेपर पाहणे आणि त्यांच्या प्रती मिळणे.", hi: "अपने मेडिकल रिकॉर्ड और केस पेपर देखना और उनकी कॉपी पाना।" },
  { en: "To say yes or no, knowing the facts, before any test or procedure. The one exception is when a life must be saved at once and consent cannot be taken.", mr: "कोणतीही तपासणी किंवा प्रक्रिया करण्यापूर्वी पूर्ण माहिती घेऊन होकार किंवा नकार देणे. जीव वाचवण्यासाठी तातडीने उपचार करावे लागतात आणि संमती घेणे शक्य नसते, तेवढाच अपवाद.", hi: "किसी भी जाँच या प्रक्रिया से पहले पूरी जानकारी लेकर हाँ या ना कहना। अपवाद सिर्फ़ तब, जब जान बचाने के लिए तुरंत इलाज करना हो और सहमति लेना संभव न हो।" },
  { en: "To ask another expert doctor for a second opinion.", mr: "दुसऱ्या तज्ज्ञ डॉक्टरांचे मत घेणे.", hi: "किसी दूसरे विशेषज्ञ डॉक्टर की राय लेना।" },
  { en: "To privacy, confidentiality and dignity during treatment, except where a law says something must be disclosed.", mr: "उपचारादरम्यान खासगीपणा, गोपनीयता आणि सन्मान मिळणे. कायद्यानुसार माहिती देणे आवश्यक असेल तेथे अपवाद.", hi: "इलाज के दौरान निजता, गोपनीयता और सम्मान पाना। जहाँ क़ानून के अनुसार जानकारी देना ज़रूरी हो, वहाँ अपवाद है।" },
  { en: "To equal treatment, whatever your religion, race, caste, sex, place of birth, language, disability, gender identity or health, HIV status included.", mr: "धर्म, वंश, जात, लिंग, जन्मस्थान, भाषा, दिव्यांगत्व, लिंगओळख किंवा एचआयव्हीसह कोणतीही आरोग्य स्थिती यांवरून भेदभाव न होता समान उपचार मिळणे.", hi: "धर्म, नस्ल, जाति, लिंग, जन्मस्थान, भाषा, दिव्यांगता, लैंगिक पहचान या एचआईवी सहित किसी भी स्वास्थ्य स्थिति के आधार पर भेदभाव के बिना समान इलाज पाना।" },
  { en: "To know the rates, and to get a bill that lists every item.", mr: "दर जाणून घेणे आणि प्रत्येक बाब लिहिलेले बिल मिळणे.", hi: "दरें जानना और हर चीज़ लिखा हुआ बिल पाना।" },
  { en: "To get a discharge card.", mr: "डिस्चार्ज कार्ड मिळणे.", hi: "डिस्चार्ज कार्ड पाना।" },
  { en: "To write a complaint in the clinic's complaint register.", mr: "क्लिनिकच्या तक्रार नोंदवहीत तक्रार लिहिणे.", hi: "क्लिनिक के शिकायत रजिस्टर में शिकायत लिखना।" },
  { en: "To choose another system of medicine.", mr: "दुसरी उपचार पद्धती निवडणे.", hi: "इलाज की दूसरी पद्धति चुनना।" },
  { en: "To choose where you buy medicines and where you get tests done.", mr: "औषधे कुठून घ्यायची आणि तपासण्या कुठे करायच्या हे स्वतः ठरवणे.", hi: "दवाइयाँ कहाँ से लेनी हैं और जाँच कहाँ करानी है, यह ख़ुद चुनना।" }
];

/* ---------- saved on this device only ---------- */
const S = Object.assign({ bill: [], lang: "en", draft: {}, booking: null }, load());
function load() { try { return JSON.parse(localStorage.getItem(C.key)) || {}; } catch { return {}; } }
function save() { try { localStorage.setItem(C.key, JSON.stringify(S)); } catch { /* private mode: keep going without saving */ } }
S.bill = (Array.isArray(S.bill) ? S.bill : []).filter(item);
if (!T[S.lang]) S.lang = "en";

/* ---------- India time ---------- */
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function now() {
  const p = {};
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).forEach(x => p[x.type] = +x.value);
  return { date: new Date(Date.UTC(p.year, p.month - 1, p.day)), min: p.hour * 60 + p.minute };
}
const addDays = (d, n) => new Date(d.getTime() + n * 864e5);
const iso = d => d.toISOString().slice(0, 10); /* d is always UTC midnight of an India date */
const clock = m => { const h = Math.floor(m / 60), x = m % 60; return `${h % 12 || 12}${x ? ":" + String(x).padStart(2, "0") : ""} ${h < 12 ? "AM" : "PM"}`; };
const span = s => `${clock(s[0])} to ${clock(s[1])}`;
const onDay = (h, dow) => h[dow] || [];
const isIn = (h, n) => onDay(h, n.date.getUTCDay()).find(s => n.min >= s[0] && n.min < s[1]);
function nextIn(h, n) {
  for (let i = 0; i < 8; i++) {
    const d = addDays(n.date, i), s = onDay(h, d.getUTCDay()).find(s => i > 0 || s[0] > n.min);
    if (s) return `${i === 0 ? "at " : i === 1 ? "tomorrow at " : "on " + DAYS[d.getUTCDay()] + " at "}${clock(s[0])}`;
  }
  return "";
}
const dayName = (d, n) => { const k = Math.round((d - n.date) / 864e5); return k === 0 ? "Today" : k === 1 ? "Tomorrow" : DAYS[d.getUTCDay()]; };
const dateText = d => `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;

/* ---------- small pieces ---------- */
const price = (i, l = "en") => i.from ? T[l].from(rs(i.price)) : rs(i.price);
const sum = () => S.bill.reduce((a, id) => a + item(id).price, 0);
const loose = () => S.bill.some(id => item(id).from);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const mark = `<svg class="mark" viewBox="0 0 34 34" aria-hidden="true"><g fill="none" stroke-width="4">${C.rooms.slice(0, 3).map((r, i) => `<path stroke="${r.color}" d="M0 ${7 + i * 8}h${20 - i * 7}a${5} ${5} 0 0 1 5 5V34"/>`).join("")}</g></svg>`;

function row(i, l = "en") {
  const on = S.bill.includes(i.id);
  return `<li class="rate"><div class="what"><span class="nm">${esc(i[l])}</span>${i.note ? `<span class="nt">${NOTES[i.note][l]}</span>` : ""}</div>
  <div class="pr"><b>${price(i, l)}</b>${i.unit ? `<span>${T[l].unit[i.unit]}</span>` : ""}</div>
  <button type="button" class="add" data-add="${i.id}" aria-pressed="${on}" aria-label="${esc((on ? T[l].added : T[l].add) + ": " + i[l])}">${on ? T[l].added : T[l].add}</button></li>`;
}
const lineLeft = (n, i) => `right:calc(var(--rp) + ${i} * var(--rg))`;

/* ---------- pages ---------- */
const V = {};
const TITLES = { home: "", rates: "Rates", doctors: "Doctors", book: "Book a visit", rights: "Your rights", visit: "Find us" };

V.home = () => {
  const n = C.rooms.length, shown = [...C.rooms].reverse();
  const rows = shown.map((r, i) => {
    const min = Math.min(...C.items.filter(x => x.room === r.id).map(x => x.price));
    return `<li style="--c:${r.color};--i:${i}"><a href="#${r.id}"><span class="lab">${esc(r.en)}</span><span class="hint">${esc(r.hint)}</span><span class="fr">from ${rs(min)}</span></a></li>`;
  }).join("");
  const lines = shown.map((r, i) => `<i class="ln" style="--c:${r.color};--i:${i};top:calc(${i + 1} * var(--row) - var(--w));${lineLeft(n, i)}"></i>`).join("");
  const rooms = C.rooms.map((r, k) => {
    const mine = n - 1 - k;
    const pass = shown.slice(0, mine).map((x, j) => `<i class="pass" style="--c:${x.color};${lineLeft(n, j)}"></i>`).join("");
    const docs = r.doctors.map(doc);
    const list = r.show.map(item), more = C.items.filter(i => i.room === r.id).length;
    return `<section class="room lay-${r.layout}" id="r-${r.id}" data-k="${k}" style="--c:${r.color}" aria-labelledby="h-${r.id}">
      ${pass}
      <div class="rhead"><i class="own" style="right:calc(${mine} * var(--rg) + var(--rp) - var(--rail))"></i>
        <h2 id="h-${r.id}" tabindex="-1">${esc(r.en)}</h2>${r.place ? `<p class="place">${esc(r.place)}</p>` : ""}</div>
      <div class="rbody">
        ${r.img ? `<figure><img src="${r.img}" alt="${esc(r.alt)}" loading="lazy" decoding="async"></figure>` : ""}
        <div class="rtext"><p class="about">${esc(r.about)}</p>
          ${C.board.solo ? "" : `<ul class="whos">${docs.map(d => `<li><b>${esc(d.name)}</b><span data-when="${d.id}"></span></li>`).join("")}</ul>`}
          <ul class="rates">${list.map(i => row(i)).join("")}</ul>
          <a class="more" href="#rates" data-room="${r.id}">${more > list.length ? `See all ${more} rates` : "See the rate list"} for ${esc(r.en.charAt(0).toLowerCase() + r.en.slice(1))}</a>
        </div>
      </div></section>`;
  }).join("");
  return `<section class="hero">
    <div class="wall"><img class="heroimg" src="${C.hero.src}" alt="${esc(C.hero.alt)}" fetchpriority="high">
      <div class="say"><h1 tabindex="-1">${esc(C.h1)}</h1><p>${esc(C.sub)}</p><p class="open" id="open"></p>${C.fact ? `<p class="fact">${esc(C.fact)}</p>` : ""}</div></div>
    <nav class="dado" aria-label="Rooms"><ul>${rows}</ul>${lines}</nav>
  </section>
  <div class="rooms"><div class="rail" aria-hidden="true"><i id="walker"></i></div>${rooms}</div>
  ${board()}
  <section class="end"><div><h2>Come and see us</h2><p>${C.address.map(esc).join("<br>")}</p><p class="tiny">${esc(C.addressNote)}</p></div>
    <div><h2>Your rights, in three languages</h2><p>Eleven things every patient can ask for here, from a copy of the case paper to a second opinion.</p><a class="more" href="#rights">Read them</a></div></section>`;
};

function board() {
  const single = C.doctors.length === 1;
  return `<section class="board${single ? " single" : ""}"><h2>${esc(C.board.title)}</h2>
    <div class="plate"><div class="cap" aria-hidden="true"><span>${esc(C.board.on)}</span><span>${esc(C.board.off)}</span></div>
    <ul>${C.doctors.map(d => `<li data-doc="${d.id}"><div><b>${esc(d.name)}</b><span class="role">${esc(d.role)}</span></div><span class="slot"><i class="peg"></i></span><span class="when" data-when="${d.id}"></span></li>`).join("")}</ul></div>
    ${C.board.note ? `<p class="tiny">${esc(C.board.note)}</p>` : ""}
    <div class="go"><a class="btn sun" href="#book">Book a visit</a><button type="button" class="btn line" data-call>Call ${esc(C.phone)}</button></div></section>`;
}

const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u093c\s\-(),.]/g, "");
const RS = { q: "", room: "" };
V.rates = () => `<section class="page wide ratespage"><div class="phead"><h1 tabindex="-1" id="rh"></h1>${langs()}</div>
  <div class="tools"><label class="srch"><span class="vh" id="sl"></span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><input id="q" type="search" autocomplete="off" enterkeyhint="search"></label>
  <div class="chips" id="chips" role="group"></div></div>
  <div id="list" aria-live="polite"></div><p class="tiny" id="rn"></p></section>`;
const langs = () => `<div class="langs" role="group" aria-label="Language of this page">${[["en", "English"], ["mr", "मराठी"], ["hi", "हिंदी"]].map(([k, v]) => `<button type="button" lang="${k}" data-lang="${k}" aria-pressed="${S.lang === k}">${v}</button>`).join("")}</div>`;
function drawRates() {
  const l = S.lang, t = T[l], q = plain(RS.q);
  $("main").lang = l;
  $("#rh").textContent = t.rates; $("#sl").textContent = t.search; $("#rn").textContent = t.sample;
  const inp = $("#q"); inp.placeholder = t.search; if (inp.value !== RS.q) inp.value = RS.q;
  $("#chips").innerHTML = `<button type="button" data-chip="" aria-pressed="${!RS.room}">${t.all}</button>` + C.rooms.map(r => `<button type="button" data-chip="${r.id}" aria-pressed="${RS.room === r.id}" style="--c:${r.color}">${esc(r[l])}</button>`).join("");
  /* look in the names first; if no name matches, look in the room names and hints */
  const has = (...w) => w.some(x => plain(x).includes(q)), named = i => has(i.en, i.mr, i.hi), any = q && C.items.some(named);
  const hit = i => { const r = room(i.room); return !q || (any ? named(i) : has(r.en, r.mr, r.hi, r.hint)); };
  const html = C.rooms.filter(r => !RS.room || r.id === RS.room).map(r => {
    const li = C.items.filter(i => i.room === r.id && hit(i));
    return li.length ? `<section class="grp" style="--c:${r.color}"><h2>${esc(r[l])}</h2><ul class="rates">${li.map(i => row(i, l)).join("")}</ul></section>` : "";
  }).join("");
  $("#list").innerHTML = html || `<div class="empty"><h2>${t.none}</h2><p>${t.noneHelp}</p><button type="button" class="btn wine" data-clear>${t.clear}</button></div>`;
}

V.doctors = () => {
  const n = now();
  const lo = 480, hi = 1260, x = m => ((m - lo) / (hi - lo) * 100).toFixed(2) + "%";
  if (C.board.solo) return `<section class="page wide"><h1 tabindex="-1">The doctor</h1><p class="lead">${esc(C.docLead)}</p>${creds()}</section>${board()}`;
  return `<section class="page wide"><h1 tabindex="-1">Who sits when</h1><p class="lead">Pick a day to see who is in and for how long.</p>
    <div class="daypick" role="group" aria-label="Day">${[...Array(7)].map((_, i) => { const d = addDays(n.date, i); return `<button type="button" data-day="${i}" aria-pressed="${i === 0}"><b>${i < 2 ? dayName(d, n) : DAYS[d.getUTCDay()].slice(0, 3)}</b><span>${dateText(d)}</span></button>`; }).join("")}</div>
    <div class="table" id="tt" data-lo="${lo}" data-hi="${hi}"><div class="hrs" aria-hidden="true">${[9, 11, 13, 15, 17, 19].map(h => `<span style="left:${x(h * 60)}">${clock(h * 60).replace(" ", " ")}</span>`).join("")}</div><ul id="ttl"></ul></div>
    ${creds()}</section>`;
};
function drawDay(k) {
  const n = now(), d = addDays(n.date, k), el = $("#tt"), lo = +el.dataset.lo, hi = +el.dataset.hi, w = hi - lo;
  $("#ttl").innerHTML = C.doctors.map(p => {
    const s = onDay(p.h, d.getUTCDay());
    return `<li style="--c:${room(p.room).color}"><div class="who"><b>${esc(p.name)}</b><span>${esc(p.role)}</span></div>
      <div class="trk">${s.map(a => `<i style="left:${(a[0] - lo) / w * 100}%;width:${(a[1] - a[0]) / w * 100}%"></i>`).join("")}${k === 0 && n.min > lo && n.min < hi ? `<u style="left:${(n.min - lo) / w * 100}%"></u>` : ""}</div>
      <p>${s.length ? s.map(span).join(", ") : "Not in"}</p>
      ${p.counter ? `<span class="walk">Walk in</span>` : s.some(a => k > 0 || a[1] - 20 > n.min) ? `<a class="more" href="#book" data-pick="${p.id}|${iso(d)}">Book</a>` : `<span class="walk"></span>`}</li>`;
  }).join("");
}
const creds = () => `<h2 class="sub">Names, degrees and registration numbers</h2>
  <p class="lead">${C.board.solo ? "This table is ready for the clinic's own details." : "Sample names. On your site this table carries each doctor's own details."}</p>
  <table class="creds"><thead><tr><th scope="col">Doctor</th><th scope="col">Qualification</th><th scope="col">Registration number</th></tr></thead><tbody>
  ${(C.credentials || C.doctors.filter(d => !d.counter)).map(d => `<tr><th scope="row">${esc(d.name)}<span>${esc(d.role)}</span></th><td data-l="Qualification"><em>Degree goes here</em></td><td data-l="Registration number"><em>Number goes here</em></td></tr>`).join("")}</tbody></table>`;

V.rights = () => `<section class="page wide"><div class="phead"><h1 tabindex="-1" id="gh"></h1>${langs()}</div><ol class="rights" id="gl"></ol>
  <div class="cert"><div class="frame" aria-hidden="true"><span>Certificate<br>photo<br>goes here</span></div><div><h2>Registration certificate</h2><p>A photo or scan of the clinic's certificate goes in this frame, so patients can open and read it.</p>
  <dl><div><dt>Registered name</dt><dd><em>Goes here</em></dd></div><div><dt>Registration number</dt><dd><em>Goes here</em></dd></div><div><dt>Valid until</dt><dd><em>Goes here</em></dd></div></dl></div></div>
  <p class="lead">Something went wrong? Ask at reception for the complaint register, or <button type="button" class="aslink" data-call>call ${esc(C.phone)}</button>.</p></section>`;
function drawRights() { const l = S.lang; $("#gh").textContent = T[l].rights; $("#gh").lang = l; const g = $("#gl"); g.lang = l; g.innerHTML = RIGHTS.map((r, i) => `<li style="--c:${C.rooms[i % C.rooms.length].color}">${r[l]}</li>`).join(""); }

V.visit = () => {
  const n = now(), order = [1, 2, 3, 4, 5, 6, 0], today = n.date.getUTCDay();
  return `<section class="page wide"><h1 tabindex="-1">Find us</h1>
  <div class="cols"><div><h2 class="sub">Address</h2><p class="big">${C.address.map(esc).join("<br>")}</p><p class="tiny">${esc(C.addressNote)}</p>
    <h2 class="sub">Phone</h2><p class="big">${esc(C.phone)}</p><p class="tiny">${esc(C.phoneNote)}</p>
    <div class="go"><button type="button" class="btn wine" data-call>Call reception</button><button type="button" class="btn edge" data-wa>WhatsApp us</button></div></div>
  <div><h2 class="sub">Timings</h2><table class="hours"><tbody>${order.map(d => `<tr${d === today ? ' class="now"' : ""}><th scope="row">${DAYS[d]}${d === today ? " (today)" : ""}</th><td>${onDay(C.hours, d).map(span).join(", ") || "Closed"}</td></tr>`).join("")}</tbody></table><p class="tiny">${esc(C.hoursNote)}</p></div></div>
  <h2 class="sub">Before you come</h2>
  <div class="faq">${(C.faq || FAQ).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
  <p class="amb">For an ambulance anywhere in Maharashtra, dial <b>108</b>.</p></section>`;
};
const FAQ = [
  ["What should I bring?", "Old reports, the medicines you take now (the strips are enough), and any insurance card. For a child, bring the vaccine card."],
  ["Do I need an appointment?", "Not for blood and urine tests. For a doctor it helps, because your turn is held for you. You can also walk in and wait."],
  ["Which tests need an empty stomach?", "The cholesterol test and the full body check-up. Come before breakfast. You can drink water. If you take medicine for sugar, ask reception what to do that morning."],
  ["How can I pay?", "UPI, card or cash. You get a bill that lists every item, whatever the amount."],
  ["When do I get my report?", "Most blood reports are ready the same evening. You can collect a printed copy, or ask for it on WhatsApp."]
];

/* ---------- booking ---------- */
const STEP = 20;
const taken = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 6 === 0; };
function slots(d, date, n) {
  const day0 = +date === +n.date, out = [];
  onDay(d.h, date.getUTCDay()).forEach(([a, b]) => { for (let m = a; m + STEP <= b; m += STEP) if (!day0 || m > n.min + 10) out.push({ m, off: taken(d.id + iso(date) + m) && !(S.booking && S.booking.doctor === d.id && S.booking.date === iso(date) && S.booking.m === m) }); });
  return out;
}
const bookable = () => C.doctors.filter(d => !d.counter);
function fixDraft() {
  const D = S.draft, n = now();
  if (!doc(D.doctor) || doc(D.doctor).counter) { const r = S.bill.map(id => room(item(id).room)).flatMap(r => r.doctors).find(id => !doc(id).counter); D.doctor = r || bookable()[0].id; D.date = D.m = null; }
  const d = doc(D.doctor), days = [...Array(10)].map((_, i) => addDays(n.date, i)).filter(x => slots(d, x, n).some(s => !s.off));
  if (!days.some(x => iso(x) === D.date)) { D.date = days[0] ? iso(days[0]) : null; D.m = null; }
  if (D.date && !slots(d, new Date(D.date), n).some(s => s.m === D.m && !s.off)) D.m = null;
  return { d, n, days };
}
V.book = () => S.booking && !S.draft.moving ? slip() : `<section class="page wide bookpage"><h1 tabindex="-1">${S.draft.moving ? "Pick a new time" : "Book a visit"}</h1>
  <div class="cols"><form id="bf" novalidate>
    ${bookable().length > 1 ? `<fieldset id="f-doc"><legend>Who do you want to see?</legend><div class="opts docs" id="o-doc"></div></fieldset>` : ""}
    <fieldset><legend>Which day?</legend><div class="opts days" id="o-day"></div></fieldset>
    <fieldset id="f-slot"><legend>What time?</legend><div class="opts times" id="o-slot"></div><p class="err" id="e-slot" hidden></p></fieldset>
    <div class="fld"><label for="name">Patient's name</label><input id="name" name="name" autocomplete="name" maxlength="60" aria-describedby="e-name"><p class="err" id="e-name" hidden></p></div>
    <div class="fld"><label for="phone">Mobile number</label><input id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="16" aria-describedby="e-phone"><p class="err" id="e-phone" hidden></p></div>
    <div class="fld"><label for="why">What is the trouble? <span>(if you want to say)</span></label><textarea id="why" name="why" rows="2" maxlength="200"></textarea></div>
    <button class="btn wine" type="submit">${S.draft.moving ? "Move my visit" : "Book this time"}</button>${S.draft.moving ? ` <button type="button" class="btn edge" data-keep>Keep the old time</button>` : ""}
    <p class="tiny">This is a demo. Nothing is sent to anyone. What you type stays on this device.</p>
  </form><aside id="paper"></aside></div></section>`;
function drawBook() {
  if (!$("#bf")) return;
  const D = S.draft, { d, n, days } = fixDraft();
  const opt = (nm, v, on, html, off, st = "") => `<label class="opt"${st}><input type="radio" name="${nm}" value="${v}"${on ? " checked" : ""}${off ? " disabled" : ""}><span>${html}</span></label>`;
  if ($("#o-doc")) $("#o-doc").innerHTML = bookable().map(p => opt("doc", p.id, p.id === D.doctor, `<b>${esc(p.name)}</b><small>${esc(p.role)}</small>`, 0, ` style="--c:${room(p.room).color}"`)).join("");
  $("#o-day").innerHTML = days.slice(0, 6).map(x => opt("day", iso(x), iso(x) === D.date, `<b>${dayName(x, n)}</b><small>${dateText(x)}</small>`)).join("");
  $("#o-slot").innerHTML = D.date ? slots(d, new Date(D.date), n).map(s => opt("slot", s.m, s.m === D.m, clock(s.m), s.off)).join("") : "<p>No free time in the next few days.</p>";
  for (const k of ["name", "phone", "why"]) { const e = $("#" + k); if (e.value !== (D[k] || "")) e.value = D[k] || ""; }
  drawPaper();
}
function drawPaper() {
  const p = $("#paper"); if (!p) return;
  p.innerHTML = `<h2>Your estimate</h2>` + (S.bill.length ? `<ul>${S.bill.map(item).map(i => `<li><span>${esc(i.en)}${i.unit ? ` <small>${T.en.unit[i.unit]}</small>` : ""}</span><b>${price(i)}</b><button type="button" data-add="${i.id}" data-rm aria-label="Remove ${esc(i.en)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button></li>`).join("")}</ul>
    <p class="tot"><span>Total</span><b>${loose() ? "from " : ""}${rs(sum())}</b></p><p class="tiny">Sample prices. Medicines and anything the doctor adds later are extra.</p><button type="button" class="aslink" data-empty>Clear the estimate</button>`
    : `<p>Nothing added yet. Add a visit or a test from the rate list and the total shows here.</p><a class="more" href="#rates">Open the rate list</a>`);
}
function slip() {
  const b = S.booking, d = doc(b.doctor), dt = new Date(b.date), r = room(d.room), its = b.items.map(item).filter(Boolean), tot = its.reduce((a, i) => a + i.price, 0);
  const when = `${DAYS[dt.getUTCDay()]}, ${dateText(dt)}, ${clock(b.m)}`;
  return `<section class="page wide bookpage"><h1 tabindex="-1">${b.moved ? "Your visit has moved" : "Your time is held"}</h1>
  <div class="cols"><div class="slip" style="--c:${r.color}"><div class="tok"><span>Token</span><b>${b.token}</b></div>
    <dl><div><dt>Patient</dt><dd>${esc(b.name)}</dd></div><div><dt>${C.board.solo ? "Clinic" : "Doctor"}</dt><dd>${C.board.solo ? esc(C.name) : esc(d.name) + ", " + esc(d.role.charAt(0).toLowerCase() + d.role.slice(1))}</dd></div><div><dt>When</dt><dd>${when}</dd></div>${C.board.solo ? "" : `<div><dt>Where</dt><dd>${esc(r.place)}</dd></div>`}${its.length ? `<div><dt>Estimate</dt><dd>${its.map(i => esc(i.en)).join(", ")}<br><b>${its.some(i => i.from) ? "from " : ""}${rs(tot)}</b></dd></div>` : ""}</dl>
    <div class="go" id="slipgo"><button type="button" class="btn wine" data-move>Change the time</button><button type="button" class="btn edge" data-cancel>Cancel the visit</button></div></div>
  <div class="wa"><h2 class="sub">What reception would get</h2><p class="lead">On your own site, this message reaches the clinic's WhatsApp. In the demo it goes nowhere.</p>
    <div class="bub">New visit, token ${b.token}<br>${esc(b.name)}, ${esc(b.phone.replace(/(\d{5})(\d{5})/, "$1 $2"))}<br>${C.board.solo ? "" : esc(d.name) + ", "}${when}${b.why ? "<br>Trouble: " + esc(b.why) : ""}${its.length ? `<br>Asked about: ${its.map(i => esc(i.en)).join(", ")}` : ""}</div></div></div></section>`;
}
function submit(e) {
  e.preventDefault();
  const D = S.draft, bad = [];
  const err = (id, field, msg) => { const p = $("#e-" + id); p.hidden = !msg; p.textContent = msg || ""; if (field) field.setAttribute("aria-invalid", !!msg); if (msg) bad.push(field || $("#o-slot input:not(:disabled)")); };
  fixDraft();
  err("slot", null, D.m == null ? "Pick a time first." : "");
  err("name", $("#name"), (D.name || "").trim().length < 2 ? "Write the patient's name." : "");
  let ph = (D.phone || "").replace(/\D/g, ""); if (ph.length === 12 && ph.startsWith("91")) ph = ph.slice(2); if (ph.length === 11 && ph.startsWith("0")) ph = ph.slice(1);
  err("phone", $("#phone"), /^[6-9]\d{9}$/.test(ph) ? "" : "Write a 10-digit mobile number that starts with 6, 7, 8 or 9.");
  if (bad.length) { bad[0] && bad[0].focus(); return; }
  const moved = !!(D.moving && S.booking);
  S.booking = { token: moved ? S.booking.token : 11 + Math.floor(D.m / STEP) % 60, doctor: D.doctor, date: D.date, m: D.m, name: D.name.trim(), phone: ph, why: (D.why || "").trim(), items: moved ? S.booking.items : [...S.bill], moved };
  S.draft = {}; S.bill = []; save(); show("book");
}

/* ---------- live bits ---------- */
function tick() {
  const n = now(), o = $("#open"), here = isIn(C.hours, n), inn = C.doctors.filter(d => !d.counter && isIn(d.h, n)).length;
  if (o) { o.className = "open" + (here ? " yes" : ""); o.textContent = here ? `Open now, till ${clock(here[1])}.${C.board.solo ? "" : inn ? ` ${plural(inn, "doctor")} in.` : ""}` : `Closed now. Opens ${nextIn(C.hours, n)}.`; }
  $$("[data-when]").forEach(e => { const d = doc(e.dataset.when), s = isIn(d.h, n); e.textContent = s ? `${C.board.on} till ${clock(s[1])}` : `${C.board.next || "Back"} ${nextIn(d.h, n)}`; });
  $$("[data-doc]").forEach(e => e.classList.toggle("isin", !!isIn(doc(e.dataset.doc).h, n)));
}
function bar() {
  const b = $("#billbar"), on = S.bill.length && view !== "book"; b.hidden = !on; document.body.classList.toggle("hasbar", !!on);
  if (on) b.innerHTML = `<p><b>${loose() ? "from " : ""}${rs(sum())}</b><span>${plural(S.bill.length, "item")} in your estimate</span></p><a class="btn sun" href="#book">See it and book</a>`;
}
function syncAdds() {
  const l = view === "rates" ? S.lang : "en";
  $$(".add").forEach(b => { const on = S.bill.includes(b.dataset.add), i = item(b.dataset.add); b.setAttribute("aria-pressed", on); b.textContent = on ? T[l].added : T[l].add; b.setAttribute("aria-label", b.textContent + ": " + i[l]); });
}
let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 4200); }

/* ---------- moving about ---------- */
let view = "";
function show(v, focus = true) {
  view = v; document.body.dataset.view = v; const m = $("#main"); m.lang = "en"; m.innerHTML = V[v]();
  document.title = (TITLES[v] ? TITLES[v] + " | " : "") + (C.title || C.name + " (demo)");
  $$("#top nav a").forEach(a => a.getAttribute("href") === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (v === "rates") drawRates(); if (v === "doctors" && !C.board.solo) drawDay(0); if (v === "rights") drawRights(); if (v === "book") drawBook();
  tick(); bar(); menu(false); watch(); scrollTo(0, 0);
  if (focus) $("h1", m).focus({ preventScroll: true });
}
let first = true;
function route() {
  const h = location.hash.slice(1), r = room(h);
  if (r) { if (view !== "home") show("home", false); const s = $("#r-" + r.id); s.scrollIntoView({ behavior: first || calm.matches ? "auto" : "smooth" }); $("h2", s).focus({ preventScroll: true }); }
  else { const v = V[h] ? h : "home"; show(v, !first); }
  first = false;
}
function go(h) { if (location.hash === "#" + h) route(); else location.hash = h; }
function menu(o) { const b = $("#mb"); if (b) { b.setAttribute("aria-expanded", o); b.textContent = o ? "Close" : "Menu"; $("#top").classList.toggle("openm", o); } }
let io;
function watch() {
  io && io.disconnect(); if (view !== "home") return;
  const n = C.rooms.length;
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -18% 0px" });
  $$(".room,.board").forEach(e => { if (e.getBoundingClientRect().top > innerHeight * .8 && !calm.matches) e.classList.add("wait"); io.observe(e); });
  walk(n);
}
function walk() {
  const w = $("#walker"); if (!w) return; const n = C.rooms.length, mid = innerHeight * .55; let k = -1;
  $$(".room").forEach((r, i) => { if ($(".rhead", r).getBoundingClientRect().bottom < mid) k = i; });
  const left = n - 2 - k; w.style.opacity = left < 0 ? 0 : 1; w.style.setProperty("--at", Math.max(0, left));
}
let raf; addEventListener("scroll", () => { raf = raf || requestAnimationFrame(() => { raf = 0; walk(); }); }, { passive: true });

/* ---------- frame ---------- */
$("#strip").textContent = C.strip; if (C.sample) document.body.classList.add("sample");
for (const k in C.theme || {}) document.documentElement.style.setProperty(k, C.theme[k]);
document.documentElement.style.setProperty("--n", C.rooms.length);
$("#top").innerHTML = `<a class="brand" href="#home">${mark}<span>${esc(C.name)}</span></a>
  <button type="button" id="mb" class="mb" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" aria-label="Main"><a href="#rates">Rates</a><a href="#doctors">${C.board.solo ? "Doctor" : "Doctors"}</a><a href="#rights">Your rights</a><a href="#visit">Find us</a></nav>
  <a class="btn wine topbook" href="#book">Book<i> a visit</i></a>`;
$("#foot").innerHTML = `<div class="fin"><p class="fname">${esc(C.name)}</p><p>${C.address.map(esc).join(", ")}</p><nav aria-label="Footer"><a href="#rates">Rates</a><a href="#doctors">${C.board.solo ? "Doctor" : "Doctors"}</a><a href="#rights">Your rights</a><a href="#visit">Find us</a><a href="#book">Book a visit</a></nav><p class="tiny">${esc(C.foot || C.strip + " Photos: Pexels, free to use. The people in them are not connected with any clinic.")}</p></div>`;

document.addEventListener("click", e => {
  const t = e.target.closest("button,a"); if (!t) return; const d = t.dataset;
  if (t.id === "skip") { e.preventDefault(); $("#main").focus(); }
  else if (t.id === "mb") menu(t.getAttribute("aria-expanded") !== "true");
  else if (d.add) { const id = d.add, on = S.bill.includes(id); S.bill = on ? S.bill.filter(x => x !== id) : [...S.bill, id]; save(); syncAdds(); bar(); if ("rm" in d) { drawPaper(); const f = $("#paper button,#paper a"); f && f.focus(); } }
  else if ("empty" in d) { S.bill = []; save(); drawPaper(); $("#paper a").focus(); }
  else if (d.lang) { S.lang = d.lang; save(); $$("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === S.lang)); view === "rates" ? drawRates() : drawRights(); }
  else if ("chip" in d) { RS.room = d.chip; drawRates(); $(`[data-chip="${d.chip}"]`).focus(); }
  else if ("clear" in d) { RS.q = ""; RS.room = ""; drawRates(); $("#q").focus(); }
  else if (d.room) { RS.room = d.room; RS.q = ""; }
  else if (d.day) { $$("[data-day]").forEach(b => b.setAttribute("aria-pressed", b === t)); drawDay(+d.day); }
  else if (d.pick) { const [p, x] = d.pick.split("|"); Object.assign(S.draft, { doctor: p, date: x, m: null }); if (S.booking) S.draft.moving = true; save(); }
  else if ("call" in d) toast("In this demo the button calls nobody. On your own site it dials reception.");
  else if ("wa" in d) toast("In this demo the button opens nothing. On your own site it opens WhatsApp to the clinic.");
  else if ("move" in d) { const b = S.booking; S.draft = { moving: true, doctor: b.doctor, date: b.date, m: b.m, name: b.name, phone: b.phone, why: b.why }; save(); show("book"); }
  else if ("keep" in d) { S.draft = {}; save(); show("book"); }
  else if ("cancel" in d) { $("#slipgo").innerHTML = `<p>Cancel this visit?</p><button type="button" class="btn wine" data-yes>Yes, cancel it</button><button type="button" class="btn edge" data-no>No, keep it</button>`; $("[data-no]").focus(); }
  else if ("no" in d) show("book");
  else if ("yes" in d) { S.booking = null; S.draft = {}; save(); show("book"); toast("The visit is cancelled."); }
  else if (t.matches('a[href^="#"]') && t.getAttribute("href") === location.hash) { e.preventDefault(); route(); }
  else if (t.matches("#nav a")) menu(false);
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "q") { RS.q = t.value; drawRates(); }
  else if (["name", "phone", "why"].includes(t.id)) { S.draft[t.id] = t.value; save(); const p = $("#e-" + t.id); if (p && !p.hidden) { p.hidden = true; t.removeAttribute("aria-invalid"); } }
});
document.addEventListener("change", e => {
  const t = e.target, D = S.draft; if (t.type !== "radio") return;
  if (t.name === "doc") { D.doctor = t.value; D.date = null; D.m = null; } else if (t.name === "day") { D.date = t.value; D.m = null; } else { D.m = +t.value; $("#e-slot").hidden = true; save(); return; }
  save(); drawBook(); const f = $(`input[name="${t.name}"]:checked`); f && f.focus({ preventScroll: true });
});
document.addEventListener("submit", e => { if (e.target.id === "bf") submit(e); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#top").classList.contains("openm")) { menu(false); $("#mb").focus(); } });
addEventListener("hashchange", route);
setInterval(tick, 30000);
route();
})();
