const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const SITE_URL = 'https://cabargas.com';
const ARTICLES_SRC = path.join(__dirname, '..', '_articles');
const ARTICLES_OUT = path.join(__dirname, '..', 'articles');
const INDEX_HTML = path.join(__dirname, '..', 'index.html');
const ROOT = path.join(__dirname, '..');

// Cache-busting: a short hash of the shared CSS and JS, added as ?v= to every
// link, so browsers fetch the new files as soon as they change.
const ASSET_V = require('crypto').createHash('sha1')
  .update(['style.css', 'js/site.js', 'js/grain-gradient.js', 'js/lap-player.js']
    .map(f => { try { return fs.readFileSync(path.join(ROOT, f)); } catch (e) { return ''; } }).join(''))
  .digest('hex').slice(0, 8);
function versionAssets(html) {
  return html.replace(/(["'])(\/style\.css|\/js\/[\w-]+\.js)(\?v=\w+)?\1/g, `$1$2?v=${ASSET_V}$1`);
}

// Fix 1: escapeAttr helper for safe HTML attribute / title injection
function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Topic → display name and gradient preset ("Two hemispheres" design)
const TOPICS = {
  ai:          { en: 'AI',          es: 'IA',          preset: 'aurora' },
  governance:  { en: 'Governance',  es: 'Gobernanza',  preset: 'halo' },
  product:     { en: 'Product',     es: 'Producto',    preset: 'ribbon' },
  policy:      { en: 'Policy',      es: 'Política',    preset: 'tide' },
  startups:    { en: 'Startups',    es: 'Startups',    preset: 'bloom' },
  engineering: { en: 'Engineering', es: 'Ingeniería',  preset: 'beams' },
};
// The article's main topic: its first specific topic with a gradient. Almost every
// essay is tagged "ai", so AI is used only when nothing more specific is listed.
function primaryTopic(topics = []) {
  return topics.find(t => TOPICS[t] && t !== 'ai') || 'ai';
}

function buildArticleContent(slug, frontmatter, bodyHTML, lang, originalLang) {
  const { title, date, readtime, tags = [], excerpt, type } = frontmatter;
  const isNote = type === 'note';
  const typeClass = isNote ? 'type-note' : 'type-essay';
  const typeLabel = isNote ? (lang === 'es' ? 'Nota' : 'Note') : (lang === 'es' ? 'Ensayo' : 'Essay');
  const shareLabel = isNote
    ? (lang === 'es' ? 'Compartir esta nota' : 'Share this note')
    : (lang === 'es' ? 'Compartir este ensayo' : 'Share this essay');
  const tagPills = tags.map(t => `<span class="article-topic-tag">${escapeAttr(t)}</span>`).join('\n        ');
  const noteBanner = isNote ? `
    <div class="note-banner">
      ${lang === 'es'
        ? 'Esta es una nota, por tanto más breve.'
        : 'This is a note, so it\'s shorter.'
      }
    </div>` : '';

  const isTranslation = lang !== originalLang;
  const translationNotice = isTranslation ? `
    <div class="translation-notice">
      ${lang === 'es'
        ? 'Escrito originalmente en inglés. Traducción al español por IA.'
        : 'Originally written in Spanish. English translation by AI.'
      }
    </div>` : '';

  const header = `
    <header class="article-header">
      <div class="article-eyebrow">
        <span class="article-type ${typeClass}">${typeLabel}</span>
        <span class="dot-sep">·</span>
        <span class="article-date">${escapeAttr(date)}</span>
        <span class="dot-sep">·</span>
        <span class="article-readtime">${escapeAttr(readtime)}</span>
      </div>
      <h1 class="article-title">${escapeAttr(title)}</h1>
      <div class="article-topic-tags">
        ${tagPills}
      </div>
    </header>`;

  const article = `
  <article class="article">
${translationNotice}
${noteBanner}
    <div class="article-body">
      ${bodyHTML}
    </div>

    <hr class="article-divider">

    <div class="share-label">${shareLabel}</div>
    <div class="share-links">
      <a class="share-btn share-linkedin" data-title="${escapeAttr(title)}" target="_blank" rel="noopener">Share on LinkedIn</a>
      <a class="share-btn share-x" data-title="${escapeAttr(title)}" target="_blank" rel="noopener">Share on X</a>
      <a class="share-btn" href="#" onclick="navigator.clipboard.writeText(location.href); this.textContent='Copied!'; setTimeout(()=>this.textContent='Copy link',2000); return false;">Copy link</a>
    </div>

    <div class="author-bio">
      <div class="author-avatar" aria-hidden="true">FC</div>
      <div class="author-info">
        <div class="author-name">Felipe Cabargas</div>
        <div class="author-desc">${lang === 'es'
          ? 'Profesional de producto con +10 años impulsando crecimiento, cumplimiento normativo y estrategia de IA. Entre Santiago y Copenhague.'
          : 'Product professional with 10+ years driving growth, compliance, and AI strategy. Based between Santiago and Copenhagen.'
        }</div>
      </div>
    </div>

    <div class="consulting-cta">
      <div class="cta-text">
        <strong>${lang === 'es' ? '¿Necesitas estrategia, no solo opiniones?' : 'Need a strategy, not just an opinion?'}</strong>
        ${lang === 'es'
          ? 'Trabajo con startups en producto, preparación para IA y gobernanza.'
          : 'I work with startups on product, AI readiness, and governance.'
        }
      </div>
      <a class="cta-btn" href="https://cabargas.consulting" target="_blank" rel="noopener">${lang === 'es' ? 'Trabaja conmigo ↗' : 'Work with me ↗'}</a>
    </div>
  </article>`;

  return { header, article };
}

// esData is null when no es.md exists; populated when both language files are present
function buildPageHTML(slug, enData, esData) {
  const { frontmatter: enFm } = enData;
  const { title, excerpt } = enFm;
  const originalLang = enFm.originalLang || 'en';
  const hasEs = !!esData;
  const articleUrl = `${SITE_URL}/articles/${slug}`;

  const langSwitcher = hasEs ? `
  <div class="lang-switcher">
    <button class="lang-btn" data-lang="en" aria-label="Read in English" title="Read in English">EN</button>
    <span class="lang-sep">·</span>
    <button class="lang-btn" data-lang="es" lang="es" aria-label="Leer en español" title="Leer en español">ES</button>
  </div>` : '';

  const enContent = buildArticleContent(slug, enFm, enData.bodyHTML, 'en', originalLang);
  const esContent = hasEs ? buildArticleContent(slug, esData.frontmatter, esData.bodyHTML, 'es', originalLang) : '';

  const preset = TOPICS[primaryTopic(enFm.topics)].preset;

  const hreflangEs = hasEs ? `\n  <link rel="alternate" hreflang="es" href="${articleUrl}?lang=es">` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeAttr(title)} — Felipe Cabargas</title>
  <meta name="description" content="${escapeAttr(excerpt)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeAttr(title)}">
  <meta property="og:description" content="${escapeAttr(excerpt)}">
  <meta property="og:url" content="${articleUrl}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeAttr(title)}">
  <meta name="twitter:description" content="${escapeAttr(excerpt)}">
  <link rel="alternate" hreflang="en" href="${articleUrl}">${hreflangEs}
  <link rel="alternate" type="application/rss+xml" title="Felipe Cabargas" href="/feed.xml">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="theme-color" content="#07080a">
  <link rel="preload" href="/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <script>try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}</script>
  <link rel="stylesheet" href="/style.css">
  <script src="/js/analytics.js" data-ga="G-LCHNL5N7R4" defer></script>
</head>
<body>

<nav class="site-nav">
  <a class="site-name" href="/">Felipe Cabargas</a>
  <div class="nav-links">
    <a href="/#writing" class="back-link">← All writing</a>
    <a href="/apps/">Apps</a>
    <a href="/about">About</a>
    <a class="consulting-link" href="https://cabargas.consulting" target="_blank" rel="noopener">Consulting ↗</a>${langSwitcher}
    <button class="theme-btn" type="button"><span class="theme-icon" aria-hidden="true">☀</span><span class="theme-label">Light mode</span></button>
  </div>
</nav>

<div class="article-hero" data-article-sky="${preset}">
  <div class="article-hero-inner">
    <div class="lang-content" data-lang="en">${enContent.header}
    </div>${hasEs ? `
    <div class="lang-content" data-lang="es" hidden>${esContent.header}
    </div>` : ''}
  </div>
</div>

<main class="page narrow">
  <div class="lang-content" data-lang="en">${enContent.article}
  </div>${hasEs ? `
  <div class="lang-content" data-lang="es" hidden>${esContent.article}
  </div>` : ''}
</main>

<footer class="site-footer">
  <span>© 2026 Felipe Cabargas</span>
  <div class="social-links">
    <a href="https://linkedin.com/in/cabargas" target="_blank" rel="noopener">LinkedIn</a>
    <a href="https://github.com/felipecabargas" target="_blank" rel="noopener">GitHub</a>
    <a href="/feed.xml">RSS</a>
  </div>
  <div class="footer-legal">
    <a href="/privacy">Privacy</a>
    <a href="#" data-consent-settings>Cookie settings</a>
  </div>
</footer>

<script src="/js/grain-gradient.js"></script>
<script src="/js/site.js"></script>
<script>
  (function () {
    var hasEs = ${hasEs ? 'true' : 'false'};
    function detect() {
      var param = new URLSearchParams(location.search).get('lang');
      if (param === 'en' || param === 'es') return hasEs ? param : 'en';
      try { var saved = localStorage.getItem('lang'); if (saved === 'en' || saved === 'es') return hasEs ? saved : 'en'; } catch (e) {}
      if (hasEs && (navigator.language || '').toLowerCase().startsWith('es')) return 'es';
      // Spanish-speaking Latin America (not Brazil), by time zone
      try {
        var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        if (hasEs && /^(America\\/(Santiago|Punta_Arenas|Argentina\\/\\w+|Buenos_Aires|Catamarca|Cordoba|Jujuy|Mendoza|Montevideo|Asuncion|La_Paz|Lima|Guayaquil|Bogota|Caracas|Panama|Costa_Rica|Managua|Tegucigalpa|El_Salvador|Guatemala|Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Hermosillo|Mazatlan|Bahia_Banderas|Tijuana|Havana|Santo_Domingo|Puerto_Rico)|Pacific\\/(Easter|Galapagos))$/.test(tz)) return 'es';
      } catch (e) {}
      return 'en';
    }
    function apply(lang) {
      document.querySelectorAll('.lang-content').forEach(function (el) {
        el.hidden = el.dataset.lang !== lang;
      });
      document.querySelectorAll('.lang-btn').forEach(function (btn) {
        btn.classList.toggle('active', btn.dataset.lang === lang);
      });
      var url = new URL(location.href);
      lang === 'en' ? url.searchParams.delete('lang') : url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
      document.documentElement.lang = lang;
      var encoded = encodeURIComponent(location.href);
      document.querySelectorAll('.share-linkedin').forEach(function (el) {
        el.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encoded;
      });
      document.querySelectorAll('.share-x').forEach(function (el) {
        el.href = 'https://x.com/intent/tweet?url=' + encoded + '&text=' + encodeURIComponent(el.dataset.title || '');
      });
    }
    apply(detect());
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { try { localStorage.setItem('lang', btn.dataset.lang); } catch (e) {} apply(btn.dataset.lang); });
    });
  })();
</script>

</body>
</html>`;
}

function readLang(slugDir, lang) {
  const fp = path.join(slugDir, `${lang}.md`);
  if (!fs.existsSync(fp)) return null;
  try {
    const { data: frontmatter, content } = matter(fs.readFileSync(fp, 'utf8'));
    return { frontmatter, bodyHTML: marked(content) };
  } catch (err) {
    console.error(`Error parsing ${fp}: ${err.message}`);
    return null;
  }
}

function escapeXML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateFeed(articles) {
  const feedPath = path.join(__dirname, '..', 'feed.xml');
  const lastBuild = new Date().toUTCString();
  const items = articles.map(({ frontmatter }) => {
    const { title, excerpt, slug, date } = frontmatter;
    const url = `${SITE_URL}/articles/${slug}`;
    const pubDate = new Date(date).toUTCString();
    return `    <item>
      <title>${escapeXML(title)}</title>
      <link>${url}</link>
      <description>${escapeXML(excerpt)}</description>
      <pubDate>${pubDate}</pubDate>
      <guid isPermaLink="true">${url}</guid>
    </item>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Felipe Cabargas — Views Are My Own</title>
    <link>${SITE_URL}</link>
    <description>Thinking out loud on product, AI, and what it means to build responsibly.</description>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
    <language>en-us</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${items}
  </channel>
</rss>`;

  fs.writeFileSync(feedPath, xml);
  console.log('Generated feed.xml');
}

function bilingual(en, es, hasEs) {
  return hasEs
    ? `<span data-lang="en">${escapeAttr(en)}</span><span data-lang="es" hidden>${escapeAttr(es)}</span>`
    : escapeAttr(en);
}

function buildArticleItem(frontmatter, hasEs, esFrontmatter) {
  const { title, type, topics = [], slug, date, excerpt } = frontmatter;
  const typeLabel = type === 'note' ? 'Note' : 'Essay';
  const typeLabelEs = type === 'note' ? 'Nota' : 'Ensayo';
  const es = esFrontmatter || {};
  const topic = primaryTopic(topics);

  return `    <a class="article-item c-${topic} reveal" data-topics="${escapeAttr(topics.join(' '))}" href="/articles/${slug}">
      <span class="article-date">${bilingual(date, es.date || date, hasEs)}</span>
      <span class="article-main">
        <span class="article-title">${bilingual(title, es.title || title, hasEs)}</span>
        <span class="article-excerpt">${bilingual(excerpt, es.excerpt || excerpt, hasEs)}</span>
      </span>
      <span class="article-topic"><i></i>${bilingual(TOPICS[topic].en, TOPICS[topic].es, true)}</span>
      <span class="article-type">${bilingual(typeLabel, typeLabelEs, true)}</span>
    </a>`;
}

// The newest article, shown large on the homepage with its topic gradient
function buildFeatured(a) {
  const { title, type, topics = [], slug, date, excerpt } = a.frontmatter;
  const es = a.esFrontmatter || {};
  const topic = primaryTopic(topics);
  const typeLabel = type === 'note' ? 'Note' : 'Essay';
  const typeLabelEs = type === 'note' ? 'Nota' : 'Ensayo';
  return `<a class="featured grain" href="/articles/${slug}">
      <div class="tg tg-${TOPICS[topic].preset}"></div>
      <span class="eyebrow">${bilingual(typeLabel, typeLabelEs, true)} · ${bilingual(TOPICS[topic].en, TOPICS[topic].es, true)} · ${bilingual(date, es.date || date, a.hasEs)}</span>
      <h3>${bilingual(title, es.title || title, a.hasEs)}</h3>
      <p>${bilingual(excerpt, es.excerpt || excerpt, a.hasEs)}</p>
    </a>`;
}

function updateIndex(articles) {
  let html = fs.readFileSync(INDEX_HTML, 'utf8');
  const items = articles.map(a => buildArticleItem(a.frontmatter, a.hasEs, a.esFrontmatter)).join('\n\n');
  const replacement = `<!-- ARTICLES START -->\n${items}\n\n    <!-- ARTICLES END -->`;
  html = html.replace(/<!-- ARTICLES START -->[\s\S]*?<!-- ARTICLES END -->/, replacement);
  if (articles.length) {
    html = html.replace(/<!-- FEATURED START -->[\s\S]*?<!-- FEATURED END -->/,
      `<!-- FEATURED START -->\n    ${buildFeatured(articles[0])}\n    <!-- FEATURED END -->`);
  }
  fs.writeFileSync(INDEX_HTML, versionAssets(html));
  ['about.html', 'projects.html', 'privacy.html', '404.html', 'apps/index.html', 'apps/quetoca/privacy.html'].forEach(f => {
    const fp = path.join(ROOT, f);
    if (fs.existsSync(fp)) fs.writeFileSync(fp, versionAssets(fs.readFileSync(fp, 'utf8')));
  });
}

function main() {
  if (!fs.existsSync(ARTICLES_SRC)) {
    console.log('No _articles/ directory found — nothing to build.');
    return;
  }

  // Fix 2: ensure articles/ output directory exists
  fs.mkdirSync(ARTICLES_OUT, { recursive: true });

  const slugs = fs.readdirSync(ARTICLES_SRC, { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => e.name);

  if (slugs.length === 0) {
    console.log('No article directories in _articles/ — nothing to build.');
    return;
  }

  const articles = [];

  for (const slug of slugs) {
    const slugDir = path.join(ARTICLES_SRC, slug);
    const en = readLang(slugDir, 'en');

    if (!en) {
      console.error(`Skipping ${slug}: missing en.md`);
      continue;
    }

    en.frontmatter.slug = slug;
    en.frontmatter.topics = en.frontmatter.topics || [];
    en.frontmatter.tags = en.frontmatter.tags || [];

    const required = ['title', 'date', 'type', 'excerpt'];
    const missing = required.filter(k => !en.frontmatter[k]);
    if (missing.length > 0) {
      console.error(`Skipping ${slug}: missing required frontmatter fields: ${missing.join(', ')}`);
      continue;
    }

    if (!en.frontmatter.sortDate) {
      console.warn(`Warning: ${slug} has no sortDate — article may sort incorrectly.`);
    }

    const es = readLang(slugDir, 'es');
    const pageHTML = buildPageHTML(slug, en, es);
    const outFile = path.join(ARTICLES_OUT, `${slug}.html`);
    fs.writeFileSync(outFile, versionAssets(pageHTML));
    console.log(`Built: articles/${slug}.html`);

    articles.push({ frontmatter: en.frontmatter, hasEs: !!es, esFrontmatter: es ? es.frontmatter : null });
  }

  // Fix 3: sort by sortDate (ISO YYYY-MM) with graceful fallback
  articles.sort((a, b) => {
    const da = a.frontmatter.sortDate || '';
    const db = b.frontmatter.sortDate || '';
    return db.localeCompare(da);
  });

  updateIndex(articles);
  console.log('Updated index.html article list.');
  generateFeed(articles);
}

main();
