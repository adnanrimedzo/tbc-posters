// Fills a layout from window.POSTER (injected by render.mjs) and shrinks text that overflows.
// Open a layout directly in a browser to see it with SAMPLE data.
(() => {
  const SAMPLE = {
    type: "society", lang: "en", format: "STEM Talks",
    title: "Building deep tech from Barcelona",
    subtitle: "Founders and engineers on taking research out of the lab and into the market.",
    date: "2027-01-21", time: "19:00", end_time: "21:00",
    venue: "Pier01, Barcelona Tech City", city: "Barcelona",
    speakers: [{ name: "Dr. Elif Kaya", role: "CTO, Quantix Labs" }],
    url: "lu.ma/tbc-stem-talks"
  };
  const d = Object.assign({}, window.POSTER || SAMPLE);
  if (d.type === "social" || d.type === "open") d.type = "society";
  const lang = d.lang === "tr" ? "tr" : "en";

  const L = {
    en: { society: "Society · Open to all", hub: "Hub · Members", club: "TB Club · Members only",
          cta: "Register", save: "Save the date", speaker: "With", where: "Where", when: "When", online: "Online", tba: "Time TBA" },
    tr: { society: "Society · Herkese açık", hub: "Hub · Üyeler", club: "TB Club · Sadece üyeler",
          cta: "Kayıt ol", save: "Tarihi kaydet", speaker: "Konuk", where: "Nerede", when: "Ne zaman", online: "Online", tba: "Saat yakında" }
  }[lang];
  // Uppercase in JS, not CSS: with lang=tr, CSS turns "Society" into "SOCİETY". Brand names and
  // English text use English rules; text with Turkish letters uses Turkish rules.
  const up = (t) => String(t || "").toLocaleUpperCase(/[çğıöşüİ]/i.test(t) ? "tr" : "en");

  // Society events carry the Turkish STEM+ logo (as on the site's Society tier art); Hub and Club carry TBC.
  // img.logo on a dark background gets data-on="dark".
  const LOGO = {
    society: { light: "stem-navy.png", dark: "stem-white.png" },
    hub: { light: "tbc-black.png", dark: "tbc-white.png" },
    club: { light: "tbc-white.png", dark: "tbc-white.png" }
  };
  const MARK = `<svg viewBox="0 0 277 313" aria-hidden="true">
    <defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6dc8c"/><stop offset=".45" stop-color="#d4a640"/><stop offset=".7" stop-color="#f0cf7a"/><stop offset="1" stop-color="#a8792a"/>
    </linearGradient></defs>
    <path class="mark__band" d="M134 80 L150 98 L115 146 L98 131 Z"/>
    <path class="mark__band" d="M115 196 L156 235 L138 250 L98 219 Z"/>
    <rect class="mark__sq" x="26" y="131" width="89" height="88" rx="8"/>
    <rect class="mark__sq" x="134" y="10" width="88" height="88" rx="8"/>
    <rect class="mark__sq" x="13" y="30" width="54" height="54" rx="7"/>
    <rect class="mark__sq" x="209" y="128" width="60" height="60" rx="7"/>
    <rect class="mark__sq" x="138" y="235" width="59" height="60" rx="7"/>
    <rect class="mark__sq" x="8" y="243" width="59" height="60" rx="7"/></svg>`;

  // Derived fields the layouts can use.
  if (d.date) {
    const dt = new Date(d.date + "T12:00:00");
    const loc = lang === "tr" ? "tr-TR" : "en-GB";
    const f = (o) => new Intl.DateTimeFormat(loc, o).format(dt);
    d.day = f({ day: "numeric" });
    d.month = f({ month: "long" });
    d.month_short = f({ month: "short" }).replace(".", "");
    d.weekday = f({ weekday: "long" });
    d.year = f({ year: "numeric" });
    d.date_long = f({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  d.time_range = d.time ? (d.end_time ? `${d.time} – ${d.end_time}` : d.time) : L.tba;
  d.place = [d.venue, d.city].filter(Boolean).join(", ") || (d.online ? L.online : "");
  d.type_label = (L[d.type] || L.society).split(" · ").map(up).join(" · ");
  d.cta = d.cta || L.cta;
  d.format_uc = up(d.format);
  d.month_uc = (d.month_short || "").toLocaleUpperCase(lang);
  d.speaker_label = L.speaker;
  const speakers = (d.speakers || []).filter((s) => s && s.name);
  d.speaker_line = speakers.map((s) => s.name).join(", ");
  d.speaker_name = speakers[0]?.name || "";
  d.speaker_role = speakers[0]?.role || "";
  const withPhoto = speakers.filter((s) => s.photo);
  // Text for the circular stamp: repeated to go once around the ring (~30 characters).
  const unit = `${up(d.format || L.save)} · ${lang === "tr" ? L.save.toLocaleUpperCase("tr") : up(L.save)} · `;
  d.stamp_text = unit.repeat(Math.max(1, Math.round(30 / unit.length)));
  d.url_display = String(d.url || "").replace(/^https?:\/\//, "").replace(/\/$/, "");

  const b = document.body;
  b.dataset.type = d.type;
  b.dataset.lang = lang;
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-f]").forEach((el) => { el.textContent = d[el.dataset.f] ?? ""; });
  document.querySelectorAll("[data-if]").forEach((el) => {
    if (!el.dataset.if.split(" ").every((k) => d[k])) el.remove();
  });
  document.querySelectorAll("[data-unless]").forEach((el) => { if (d[el.dataset.unless]) el.remove(); });
  // Speakers: people standing in the artwork ([data-people]) and their name captions ([data-captions]).
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  b.dataset.speakers = withPhoto.length;
  b.dataset.cut = withPhoto.length && withPhoto.every((s) => s.cut) ? "1" : "0";
  document.querySelectorAll("[data-people]").forEach((box) => {
    if (!withPhoto.length) return box.remove();
    box.classList.add("people");
    withPhoto.forEach((s, i) => {
      const f = el("figure", "spk" + (s.cut ? "" : " spk--round"));
      f.style.setProperty("--i", i);
      const img = el("img"); img.src = s.photo; img.alt = s.name;
      f.append(img); box.append(f);
    });
  });
  document.querySelectorAll("[data-captions]").forEach((box) => {
    if (!speakers.length) return box.remove();
    box.classList.add("captions");
    speakers.forEach((s) => { const c = el("div", "cap"); c.append(el("b", "", s.name)); if (s.role) c.append(el("span", "", s.role)); box.append(c); });
  });
  document.querySelectorAll("[data-mark]").forEach((el) => { el.innerHTML = MARK; });
  document.querySelectorAll("[data-art]").forEach((el) => { el.classList.add("art"); el.insertAdjacentHTML("afterbegin", '<i class="orb"></i><i class="orb"></i>'); });
  document.querySelectorAll("img.logo").forEach((el) => {
    el.src = "../assets/logo/" + LOGO[d.type][el.dataset.on === "dark" ? "dark" : "light"];
    el.alt = d.type === "society" ? "Turkish STEM+" : "Tech Business Club";
  });
  document.querySelectorAll("img[data-photo]").forEach((el) => { el.src = d[el.dataset.photo]; });

  // Shrink-to-fit: any [data-fit] element is scaled down until it no longer overflows its own box
  // and, when data-fit names a selector (e.g. data-fit=".body"), until that ancestor column fits too.
  const fit = () => document.querySelectorAll("[data-fit]").forEach((el) => {
    let size = parseFloat(getComputedStyle(el).fontSize);
    const min = size * 0.35;
    const box = el.dataset.fit ? el.closest(el.dataset.fit) : null;
    // Tolerance: with line-height < 1 Saira glyphs poke ~0.34em below the box; a real overflow adds a whole line (0.9em).
    const over = () => el.scrollHeight > el.clientHeight + size * 0.45 || el.scrollWidth > el.clientWidth + 1 ||
      (box && box.scrollHeight > box.clientHeight + 1);
    while (over() && size > min) {
      size *= 0.95;
      el.style.fontSize = size + "px";
    }
  });
  const imgs = [...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }));
  Promise.all([document.fonts.ready, ...imgs]).then(() => { fit(); b.dataset.ready = "1"; });
})();
