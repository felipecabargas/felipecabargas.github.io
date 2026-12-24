/* Builds /lajalauncher/ (English) and /lajalauncher/es/ (Spanish): node scripts/build-laja.js
 * The page is an A–Z list, so each language has its own order. Edit the words here, then run it. */
const fs = require("fs");
const path = require("path");
const out = path.join(__dirname, "..", "lajalauncher");
// Changes with the files, so browsers fetch new versions right away.
const version = require("crypto").createHash("sha1").update(["lajalauncher/laja.css", "lajalauncher/laja.js", "js/analytics.js"].map((f) => fs.readFileSync(path.join(__dirname, "..", f))).join("")).digest("hex").slice(0, 8);

const glyphs = {
  phone: ["#2FA35A", "M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"],
  messages: ["#3D7BE0", "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"],
  mail: ["#D8802A", "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"],
  maps: ["#2E9E6B", "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"],
  music: ["#C2417C", "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"],
  calendar: ["#D9534A", "M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"],
  photos: ["#7A56C4", "M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"],
  notes: ["#C79A22", "M3 18h12v-2H3v2zM3 6v2h18V6H3zm0 7h18v-2H3v2z"],
};
const glyph = (n) => `<svg viewBox="0 0 24 24" style="--c:${glyphs[n][0]}" aria-hidden="true"><path d="${glyphs[n][1]}"/></svg>`;

const en = {
  lang: "en", url: "https://cabargas.com/lajalauncher/", base: "",
  title: "Laja, the superuser’s minimalist launcher", desc: "An Android home screen that’s one clean list, with nearly everything about it yours to change.",
  tag: "The superuser’s minimalist launcher", badge: "Get it on Google Play", alphabet: "Alphabet. Slide to jump to a letter.",
  apps: { phone: "Phone", messages: "Messages", mail: "Mail", maps: "Maps", music: "Music", calendar: "Calendar", photos: "Photos", notes: "Notes" },
  names: { alphabet: "Alphabet", describe: "Describe", fade: "Fade", foldables: "Foldables", icons: "Icons", nothing: "Nothing", price: "Price", root: "Root", pairs: "Side by side", tabletop: "Tabletop", wallpapers: "Wallpapers", widgets: "Widgets" },
  say: {
    alphabet: ["Every app you have is one slide away. Put your thumb on the edge and run it along the letters. Your apps follow. Stop, and tap the one you want.", "This page works the same way. Try the edge."],
    shot: "Laja’s app list with the alphabet bending around a finger at the letter M",
    describe: ["Need a widget nobody makes? Say what it should do."],
    describeNote: "Laja builds it with the AI model inside your phone, so what you type stays there. Your phone needs to support that model. If it doesn’t, there are ready-made widgets.",
    fade: ["Your wallpaper, as loud or as quiet as you like. Set it once for light mode and once for dark."],
    foldables: ["Unfold, and the list becomes two columns.", "Each screen can have its own setup, with different apps, widgets, icons and text size. Fold the phone and the other one is waiting."],
    pairs: ["Some apps belong together. Put two in one row, tap it, and they open side by side."],
    pairsNote: "Press and hold an app, then choose “Pair with another app”. You need Android 12L or newer.",
    tabletop: ["Unfolded, it’s your home screen. Stand it half open on the table and it becomes a clock and a player. The upright half is for looking, the flat half for touching."],
    icons: ["Full color, one color, or no icons at all. Bring your own font, too."],
    nothing: ["That’s everything Laja adds to your home screen. No ads, no feed, no account."],
    price: ["Everything is free for 14 days. After that you buy it once, and that’s it. No subscription, and nothing is charged on its own.", "If you don’t buy it, your home screen locks, but you can still open your apps from it or switch to another launcher."],
    priceNote: "The price in your country may differ.",
    root: ["Not needed. “Superuser” is about you, not your phone."],
    wallpapers: ["The hills from our pictures, for your own screen. They’re free, with Laja or without it."],
    widgets: ["Bring widgets from your apps, mix them with Laja’s own, and make each one the size you want. Drag the corner."],
  },
  cost: "4.99", light: "Light", dark: "Dark", fold: "Unfold", size: "Text size",
  looks: { color: "Color", accent: "Accent", gray: "Gray", dot: "Dot", none: "None" },
  asks: { water: "Count my glasses of water", year: "How much of the year is gone", today: "Three things to do today" },
  words: { glasses: "Glasses today", less: "One less", more: "One more", year: "of {y} is gone", todo: ["Move", "Read", "Call someone"], size: "Resize the widget, now {x} by {y}. Use the arrow keys." },
  skies: { day: "Day", dusk: "Dusk", mist: "Mist" }, sizes: { phone: "Phone", unfolded: "Unfolded or tablet", computer: "Computer" }, download: "Download {sky} for {size}",
  gone: "of the year is gone", song: "Slow River", band: "The Paper Boats", next: "Coffee with Ana",
  last: "Laja is on Google Play.", needs: "Free for 14 days, then US$4.99 once. For phones and tablets with Android 8 or newer.", marks: "Google Play and the Google Play logo are trademarks of Google LLC.",
  origin: "Named after Salto del Laja, a waterfall in southern Chile.", privacy: "App privacy", sitePrivacy: "Site privacy", cookies: "Cookie settings", by: "Made by Felipe Cabargas", handle: "Resize", swap: "Swap sides", play: "Play or pause", prev: "Previous", skip: "Next",
  inbox: [["Ana", "Coffee at eleven?"], ["Tomás", "Photos from the falls"], ["Library", "Your book is ready"], ["Mom", "Call me when you can"]], day: [["09:30", "Stand-up"], ["11:00", "Coffee with Ana"], ["15:00", "Dentist"]],
};
const es = {
  lang: "es", url: "https://cabargas.com/lajalauncher/es/", base: "../",
  title: "Laja, el launcher minimalista para superusuarios", desc: "Una pantalla de inicio para Android que es una sola lista limpia, y casi todo en ella se puede cambiar.",
  tag: "El launcher minimalista para superusuarios", badge: "Descargar en Google Play", alphabet: "Abecedario. Desliza para saltar a una letra.",
  apps: { phone: "Teléfono", messages: "Mensajes", mail: "Correo", maps: "Mapas", music: "Música", calendar: "Calendario", photos: "Fotos", notes: "Notas" },
  names: { alphabet: "Abecedario", describe: "Describe", fade: "Fondo", foldables: "Plegables", icons: "Íconos", nothing: "Nada", price: "Precio", root: "Root", pairs: "Lado a lado", tabletop: "Sobremesa", wallpapers: "Paisajes", widgets: "Widgets" },
  say: {
    alphabet: ["Todas tus apps están a un deslizamiento. Pon el pulgar en el borde y recorre las letras. Tus apps te siguen. Detente y toca la que buscas.", "Esta página funciona igual. Prueba el borde."],
    shot: "La lista de apps de Laja con el abecedario curvándose alrededor del dedo en la letra M",
    describe: ["¿Necesitas un widget que nadie hace? Di qué debería hacer."],
    describeNote: "Laja lo crea con el modelo de IA que vive en tu teléfono, así que lo que escribes no sale de ahí. Tu teléfono tiene que ser compatible con ese modelo. Si no lo es, hay widgets ya hechos.",
    fade: ["Tu fondo de pantalla, tan intenso o tan discreto como quieras. Lo ajustas una vez para el modo claro y otra para el oscuro."],
    foldables: ["Abres el teléfono y la lista pasa a dos columnas.", "Cada pantalla puede tener su propia configuración, con otras apps, widgets, íconos y tamaño de texto. Cierras el teléfono y la otra te espera."],
    pairs: ["Hay apps que van juntas. Pon dos en una fila, tócala y se abren lado a lado."],
    pairsNote: "Mantén presionada una app y elige “Pair with another app”. Necesitas Android 12L o posterior.",
    tabletop: ["Abierto, es tu pantalla de inicio. Déjalo a medio abrir sobre la mesa y se vuelve reloj y reproductor. La mitad de arriba es para mirar y la de abajo, para tocar."],
    icons: ["A todo color, de un solo color o sin íconos. También puedes usar tu propia tipografía."],
    nothing: ["Es todo lo que Laja agrega a tu pantalla de inicio. Sin anuncios, sin noticias, sin cuenta."],
    price: ["Todo es gratis por 14 días. Después lo compras una vez y listo. No es una suscripción y nada se cobra solo.", "Si no lo compras, la pantalla de inicio se bloquea, pero igual puedes abrir tus apps desde ahí o cambiar a otro launcher."],
    priceNote: "El precio en tu país puede ser distinto.",
    root: ["No hace falta. Lo de “superusuario” es por ti, no por tu teléfono."],
    wallpapers: ["Las colinas de nuestras imágenes, como fondo para tu pantalla. Son gratis, con Laja o sin Laja."],
    widgets: ["Trae widgets de tus apps, mézclalos con los de Laja y dale a cada uno el tamaño que quieras. Arrastra la esquina."],
  },
  cost: "4,99", light: "Claro", dark: "Oscuro", fold: "Abrir", size: "Tamaño del texto",
  looks: { color: "Color", accent: "Acento", gray: "Gris", dot: "Punto", none: "Ninguno" },
  asks: { water: "Cuenta mis vasos de agua", year: "Cuánto del año ya pasó", today: "Tres cosas para hacer hoy" },
  words: { glasses: "Vasos hoy", less: "Uno menos", more: "Uno más", year: "de {y} ya pasó", todo: ["Moverme", "Leer", "Llamar a alguien"], size: "Cambia el tamaño del widget, ahora {x} por {y}. Usa las flechas." },
  skies: { day: "Día", dusk: "Atardecer", mist: "Neblina" }, sizes: { phone: "Teléfono", unfolded: "Plegable abierto o tablet", computer: "Computador" }, download: "Descargar {sky} para {size}",
  gone: "del año ya pasó", song: "Río lento", band: "Los Barcos de Papel", next: "Café con Ana",
  last: "Laja ya está en Google Play.", needs: "Gratis por 14 días, después US$4,99 una sola vez. Para teléfonos y tablets con Android 8 o posterior.", marks: "Google Play y el logotipo de Google Play son marcas comerciales de Google LLC.",
  origin: "Se llama así por el Salto del Laja, una cascada en el sur de Chile.", privacy: "Privacidad de la app (en inglés)", sitePrivacy: "Privacidad del sitio", cookies: "Cookies", by: "Hecho por Felipe Cabargas", handle: "Cambiar tamaño", swap: "Cambiar de lado", play: "Reproducir o pausar", prev: "Anterior", skip: "Siguiente",
  inbox: [["Ana", "¿Café a las once?"], ["Tomás", "Fotos del salto"], ["Biblioteca", "Tu libro está listo"], ["Mamá", "Llámame cuando puedas"]], day: [["09:30", "Reunión"], ["11:00", "Café con Ana"], ["15:00", "Dentista"]],
};

// Google's own badge, unchanged but for its empty margin. The referrer shows up in Play Console's acquisition reports.
const badges = { en: [564, 168], es: [646, 192] };
const play = (t, from) => `<a class="play-badge" href="https://play.google.com/store/apps/details?id=com.cabargas.laja&amp;hl=${t.lang}&amp;referrer=utm_source%3Dcabargas.com%26utm_medium%3D${from}"><img src="${t.base}img/google-play-${t.lang}.png" width="${badges[t.lang][0]}" height="${badges[t.lang][1]}" alt="${t.badge}"></a>`;
const fall = `<svg class="fall" aria-hidden="true"><path fill="none"/></svg>`;
const li = (t, n) => `<li>${glyph(n)}${t.apps[n]}</li>`;
const say = (a) => a.map((p) => `<p class="say">${p}</p>`).join("\n    ");
const ring = `<svg viewBox="0 0 100 100"></svg>`;

const bodies = {
  alphabet: (t) => `${say(t.say.alphabet)}
    <img class="shot" src="${t.base}img/alphabet.webp" width="1080" height="1920" alt="${t.say.shot}" loading="lazy">`,
  describe: (t) => `${say(t.say.describe)}
    <div class="ask">
      <div>
        <p class="typed" aria-live="polite">${t.asks.water}</p>
        <div class="asks">${Object.entries(t.asks).map(([k, v], i) => `<button type="button" data-make="${k}" aria-pressed="${!i}">${v}</button>`).join("")}</div>
      </div>
      <div class="made"></div>
    </div>
    <p class="quiet">${t.say.describeNote}</p>`,
  fade: (t) => `${say(t.say.fade)}
    <div class="dials">
      <label><span>${t.light}</span><output>20%</output><input type="range" min="0" max="100" value="20" data-mode="light"></label>
      <label><span>${t.dark}</span><output>35%</output><input type="range" min="0" max="100" value="35" data-mode="dark"></label>
    </div>`,
  foldables: (t) => `<div class="bench">
      <div>
        ${say(t.say.foldables)}
        <label class="unfold">${t.fold}<input id="crease" type="range" min="0" max="100" value="100"></label>
      </div>
      <div class="stage" aria-hidden="true"><div class="phone" style="--open:1">
        <div class="pane left"><div class="big">9:41</div>${t.next}<ul class="apps">${["phone", "messages", "mail", "maps", "music"].map((n) => li(t, n)).join("")}</ul></div>
        <div class="pane right">
          <div class="tiles"><div><span>${t.words.glasses}</span><b>5/8</b></div><div><span>${t.song}</span><b>▸</b></div></div>
          <ul class="apps">${["calendar", "photos"].map((n) => li(t, n)).join("")}<li><span class="pair">${glyph("mail")}${glyph("calendar")}</span>${t.apps.mail} + ${t.apps.calendar}</li>${["notes"].map((n) => li(t, n)).join("")}</ul>
          <div class="cover"><div class="big">9:41</div>${t.next}<ul class="apps">${["phone", "messages", "mail", "maps", "music"].map((n) => li(t, n)).join("")}</ul></div>
        </div>
      </div></div>
    </div>`,
  icons: (t) => `${say(t.say.icons)}
    <ul class="look" data-icons="color">${["phone", "music", "maps", "notes"].map((n) => `<li><span class="i" style="--c:${glyphs[n][0]}">${glyph(n)}</span>${t.apps[n]}</li>`).join("")}</ul>
    <div class="pick">${Object.entries(t.looks).map(([k, v], i) => `<button type="button" data-icons="${k}" aria-pressed="${!i}">${v}</button>`).join("")}</div>
    <div class="dials"><label><span>${t.size}</span><output>100%</output><input id="size" type="range" min="80" max="150" value="100"></label></div>`,
  nothing: (t) => say(t.say.nothing),
  price: (t) => `<p class="cost"><sup>US$</sup>${t.cost}</p>
    ${say(t.say.price)}
    <p class="quiet">${t.say.priceNote}</p>`,
  root: (t) => say(t.say.root),
  pairs: (t) => `${say(t.say.pairs)}
    <button class="duo" type="button" aria-expanded="false" aria-controls="split"><span class="pair">${glyph("mail")}${glyph("calendar")}</span><span>${t.apps.mail} + ${t.apps.calendar}</span></button>
    <div class="split" id="split">
      <div class="half"><h3>${t.apps.mail}</h3><ul>${t.inbox.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ul></div>
      <div class="half day"><h3>${t.apps.calendar}</h3><ul>${t.day.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ul></div>
    </div>
    <p class="quiet"><button class="swap" type="button">${t.swap}</button></p>
    <p class="quiet">${t.say.pairsNote}</p>`,
  // The unfolded home screen. As --bend goes from 0 to 1 its own parts move into the tabletop view.
  tabletop: (t) => {
    const rows = [["phone", 0, 0], ["messages", 0, 1], ["mail", 0, 2], ["maps", 0, 3], ["calendar", 1, 0], ["photos", 1, 1]];
    return `<div class="table"><div class="stand" style="--bend:0">
      <div class="up">
        <b class="time"></b><div class="under"><span class="date"></span><em>11:00 ${t.next}</em></div>
        <div class="card player"><div><strong>${t.song}</strong>${t.band}</div><span class="mini"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg></span></div>
        <span class="song"></span>
        <div class="card water"><div><strong>5/8</strong>${t.words.glasses}</div></div>
      </div>
      <div class="flat">
        ${rows.map(([n, c, r], i) => `<div class="row" aria-hidden="true" style="--c0:${c};--r0:${r};--k:${i}">${glyph(n)}<span>${t.apps[n]}</span></div>`).join("")}
        <div class="row gone" aria-hidden="true" style="--c0:1;--r0:2;--k:3"><span class="pair">${glyph("mail")}${glyph("calendar")}</span><span>${t.apps.mail} + ${t.apps.calendar}</span></div>
        <div class="row gone" aria-hidden="true" style="--c0:1;--r0:3;--k:4">${glyph("notes")}<span>${t.apps.notes}</span></div>
        <div class="deck"><p><strong>${t.song}</strong>${t.band}</p><div class="track"><i></i></div>
          <div class="keys"><button type="button" aria-label="${t.prev}"><svg viewBox="0 0 24 24"><path d="M6 5h2.5v14H6zM19 5v14L9 12z"/></svg></button><button type="button" class="go" aria-label="${t.play}"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg></button><button type="button" aria-label="${t.skip}"><svg viewBox="0 0 24 24"><path d="M15.5 5H18v14h-2.5zM5 5v14l10-7z"/></svg></button></div></div>
      </div>
    </div></div>`;
  },
  // The pictures come from scripts/laja-wallpapers.py.
  wallpapers: (t) => `${say(t.say.wallpapers)}
    <ul class="skies">${Object.entries(t.skies).map(([k, name]) => `
      <li><a class="sky" href="${t.base}wallpapers/laja-${k}-phone.jpg" download tabindex="-1" aria-hidden="true"><img src="${t.base}wallpapers/${k}.webp" width="540" height="1200" alt="" loading="lazy"></a>
        <div><h3>${name}</h3>${Object.entries(t.sizes).map(([z, label]) => `<a href="${t.base}wallpapers/laja-${k}-${z}.jpg" download aria-label="${t.download.replace("{sky}", name).replace("{size}", label.toLowerCase())}">${label}</a>`).join("")}</div></li>`).join("")}
    </ul>`,
  widgets: (t) => `${say(t.say.widgets)}
    <div class="grid">
      <div class="w you"><div><b id="gone"></b><small>${t.gone}</small></div>${ring}<button class="grip" type="button" aria-label="${t.words.size.replace("{x}", 2).replace("{y}", 2)}"></button></div>
      <div class="w"><div><b>5/8</b><small>${t.words.glasses}</small></div></div>
      <div class="w"><div><b>11:00</b><small>${t.next}</small></div></div>
      <div class="w" style="--x:4"><span class="song"></span><div style="flex:1"><small style="font-weight:600">${t.song}</small><small style="opacity:.75">${t.band}</small></div><span class="play"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg></span></div>
    </div>`,
};
const hills = `<svg class="hills" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#3a3560"/><stop offset=".7" stop-color="#e39a6b"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h1000v1000H0z"/><path fill="#7a4a62" d="M0 520C160 470 260 610 430 580S700 440 1000 520V1000H0z"/><path fill="#4a3150" d="M0 700C180 640 300 640 470 720S800 800 1000 680V1000H0z"/><path fill="#271d38" d="M0 830C200 900 360 780 560 830S840 920 1000 850V1000H0z"/></svg><div class="veil"></div>`;

function page(t) {
  const order = Object.keys(t.names).sort((a, b) => t.names[a].localeCompare(t.names[b], t.lang));
  const letter = (k) => t.names[k][0].normalize("NFD")[0];
  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t.title}</title>
  <meta name="description" content="${t.desc}">
  <meta name="theme-color" content="#0e3b3a">
  <link rel="canonical" href="${t.url}">
  <link rel="alternate" hreflang="en" href="${en.url}">
  <link rel="alternate" hreflang="es" href="${es.url}">
  <meta property="og:title" content="${t.title}">
  <meta property="og:description" content="${t.desc}">
  <meta property="og:image" content="https://cabargas.com/lajalauncher/img/share.png">
  <meta property="og:url" content="${t.url}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${t.base}icon.svg" type="image/svg+xml">
  <link rel="preload" href="${t.base}fonts/laja-narrow-medium.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${t.base}laja.css?v=${version}">
${t.lang === "en" ? `  <script>try{var q=new URLSearchParams(location.search).get("lang"),k=q||localStorage.getItem("laja-lang")||(/^es/i.test(navigator.language)?"es":"en");if(k==="es")location.replace("es/"+location.hash)}catch(e){}</script>\n` : ""}  <script src="/js/analytics.js?v=${version}" data-ga="G-LCHNL5N7R4" defer></script>
</head>
<body>

<header class="hero">
  <canvas id="water" aria-hidden="true"></canvas>
  <h1 class="sr">Laja</h1>
  <div class="top">
    <div class="clock"><span id="time"></span><small id="date"></small></div>
    <nav class="langs" aria-label="${t.lang === "en" ? "Language" : "Idioma"}"><a href="${t.lang === "en" ? "./" : "../"}" hreflang="en" lang="en"${t.lang === "en" ? ' aria-current="true"' : ""}>English</a><a href="${t.lang === "en" ? "es/" : "./"}" hreflang="es" lang="es"${t.lang === "es" ? ' aria-current="true"' : ""}>Español</a></nav>
  </div>
  <div class="line"><p>${t.tag}</p>${play(t, "hero")}</div>
</header>

<main>
${order.map((k) => `
<section class="entry" id="${k}"${k === "fade" ? ' data-mode="dark"' : ""}>
  ${k === "fade" ? hills : ""}${fall}
  ${k === "tabletop" ? `<div class="pin">\n  <div>` : ""}<div class="letter" aria-hidden="true">${letter(k)}</div>
  <h2>${t.names[k]}</h2>${k === "tabletop" ? `\n    ${say(t.say[k])}</div>` : ""}
  <div class="body">
    ${bodies[k](t)}
  </div>${k === "tabletop" ? "</div>" : ""}
</section>`).join("\n")}
</main>

<footer>
  ${fall}
  <p class="last">${t.last}</p>
  <p class="quiet">${t.needs}</p>
  ${play(t, "footer")}
  <div class="fine"><p>${t.origin} ${t.marks}</p><nav><a href="/laja/privacy.html">${t.privacy}</a><a href="/privacy${t.lang === "es" ? "?lang=es" : ""}">${t.sitePrivacy}</a><a href="#" data-consent-settings>${t.cookies}</a><a href="mailto:apps@cabargas.com">apps@cabargas.com</a><a href="/">${t.by}</a></nav></div>
</footer>

<div class="index" aria-hidden="true"><ol>${order.map((k) => `<li><b>${letter(k)}</b><span>${t.names[k]}</span></li>`).join("")}</ol></div>
<nav class="rail" aria-label="${t.alphabet}"><svg><path/></svg>${order.map((k, i) => `<a href="#${k}" style="top:${((i + 0.5) / order.length * 100).toFixed(2)}%" aria-label="${t.names[k]}">${letter(k)}</a>`).join("")}<span class="bubble" aria-hidden="true"></span></nav>

<script type="application/json" id="words">${JSON.stringify(t.words)}</script>
<script src="${t.base}laja.js?v=${version}"></script>
</body>
</html>
`;
}

fs.mkdirSync(path.join(out, "es"), { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), page(en));
fs.writeFileSync(path.join(out, "es", "index.html"), page(es));
console.log("Built /lajalauncher/ and /lajalauncher/es/");
