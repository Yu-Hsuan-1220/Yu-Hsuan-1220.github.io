/* =========================================
   Easter egg — avatar hover swaps name
   ========================================= */
const avatarWrap   = document.querySelector('.avatar-wrap');
const sidebarName  = document.querySelector('.sidebar-name');

if (avatarWrap && sidebarName) {
  const origHTML   = sidebarName.innerHTML;
  const easterHTML = 'Kim Chaewon<br><span style="font-weight:400;font-size:0.9em;">Wife</span>';

  avatarWrap.addEventListener('mouseenter', () => { sidebarName.innerHTML = easterHTML; });
  avatarWrap.addEventListener('mouseleave', () => { sidebarName.innerHTML = origHTML;   });
}

/* =========================================
   0. Typed.js tagline
   ========================================= */
const taglineEl = document.getElementById('tagline-typed');
if (taglineEl) {
  new Typed('#tagline-typed', {
    strings: [
      '"Turning curiosity into code."',
      '"Stay hungry, stay foolish."',
      '"Simplicity is the ultimate sophistication."',
      '"Driven by passion, defined by code."',
      '"Code is poetry in motion."',
      '"Make it work, make it right, make it fast."',
      '"Dream big. Code daily. Stay humble."',
      '"Chasing excellence, one line at a time."',
      '"The best way to predict the future is to invent it."',
      '"First, solve the problem. Then, write the code."',
      '"Chaewon is my wife."',
    ],
    startDelay:  600,
    typeSpeed:   60,
    backSpeed:   30,
    backDelay:  2000,
    loop:        true,
    smartBackspace: true,
  });
}

/* =========================================
   1. Footer year
   ========================================= */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* =========================================
   2. Reduced-motion: skip all animations
   ========================================= */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
  document.querySelectorAll('.fade-in-section').forEach(el => {
    el.classList.add('is-visible');
  });
}

/* =========================================
   3. Entrance animations (Intersection Observer)
   ========================================= */
if (!prefersReducedMotion) {
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.fade-in-section').forEach(el => {
    fadeObserver.observe(el);
  });
}

/* =========================================
   4. Scrollspy — active sidebar nav link
   ========================================= */
const sectionIds = ['about', 'experience', 'news', 'publications', 'projects', 'teaching', 'contact'];
const navLinks = {};

sectionIds.forEach(id => {
  navLinks[id] = document.querySelector(`.sidebar-nav a[href="#${id}"]`);
});

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      Object.values(navLinks).forEach(link => link?.classList.remove('active'));
      navLinks[entry.target.id]?.classList.add('active');
    }
  });
}, { rootMargin: '-38% 0px -58% 0px' });

sectionIds.forEach(id => {
  const el = document.getElementById(id);
  if (el) sectionObserver.observe(el);
});

/* =========================================
   5. News filter + "Show more / Show less"
   ========================================= */
const newsItems  = Array.from(document.querySelectorAll('.news-item'));
const newsToggle = document.getElementById('news-toggle');
const filterBtns = document.querySelectorAll('.filter-btn');
const subfilter     = document.getElementById('news-subfilter');
const subfilterBtns = document.querySelectorAll('.subfilter-btn');
const NEWS_PREVIEW = 5;
let currentFilter    = 'all';
let currentSubfilter = 'all';
let newsExpanded     = false;

// Dates are written as "June 2026" in the HTML; show them as a two-digit
// month under a per-year heading instead.
const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const newsYears = new Map(); // year -> heading <li>

newsItems.forEach(el => {
  const dateEl = el.querySelector('.news-date');
  const [mon, year] = dateEl.textContent.trim().split(/\s+/);
  const m = MONTHS.indexOf(mon.slice(0, 3).toLowerCase()) + 1;
  if (!year || m === 0) return;

  el.dataset.year = year;
  dateEl.title = dateEl.textContent.trim();
  dateEl.textContent = String(m).padStart(2, '0');

  if (!newsYears.has(year)) {
    const heading = document.createElement('li');
    heading.className = 'news-year';
    heading.textContent = year;
    el.before(heading);
    newsYears.set(year, heading);
  }
});

function renderNews() {
  let visible = currentFilter === 'all'
    ? newsItems
    : newsItems.filter(el => el.dataset.category === currentFilter);

  if (currentFilter === 'education-award' && currentSubfilter !== 'all') {
    visible = visible.filter(el => el.dataset.subcategory === currentSubfilter);
  }

  newsItems.forEach(el => el.style.display = 'none');

  if (currentFilter === 'all') {
    visible.forEach((el, i) => {
      el.style.display = (i < NEWS_PREVIEW || newsExpanded) ? '' : 'none';
    });
    if (newsToggle) {
      newsToggle.style.display = visible.length > NEWS_PREVIEW ? '' : 'none';
      newsToggle.textContent = newsExpanded ? 'Show less' : 'Show more';
    }
  } else {
    visible.forEach(el => el.style.display = '');
    if (newsToggle) newsToggle.style.display = 'none';
  }

  newsYears.forEach((heading, year) => {
    const any = newsItems.some(el => el.dataset.year === year && el.style.display !== 'none');
    heading.style.display = any ? '' : 'none';
  });
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    newsExpanded  = false;

    // Show the award sub-filter only under "Education Award"; reset it otherwise.
    const showSub = currentFilter === 'education-award';
    if (subfilter) subfilter.hidden = !showSub;
    if (!showSub) {
      currentSubfilter = 'all';
      subfilterBtns.forEach(b => b.classList.toggle('active', b.dataset.subfilter === 'all'));
    }

    renderNews();
  });
});

subfilterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    subfilterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSubfilter = btn.dataset.subfilter;
    renderNews();
  });
});

newsToggle?.addEventListener('click', () => {
  newsExpanded = !newsExpanded;
  renderNews();
});

renderNews();

/* =========================================
   6. Timeline expand / collapse
   ========================================= */
document.querySelectorAll('.texpand-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.timelineitem');
    const expanded = item.classList.toggle('expanded');
    btn.textContent = expanded ? 'Show less' : 'Show more';
  });
});

/* =========================================
   7. Mobile sidebar drawer
   ========================================= */
const burgerBtn = document.getElementById('burger-btn');
const sidebar   = document.getElementById('sidebar');
const overlay   = document.getElementById('sidebar-overlay');

function openSidebar() {
  sidebar?.classList.add('sidebar-open');
  overlay?.classList.add('active');
  burgerBtn?.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  sidebar?.classList.remove('sidebar-open');
  overlay?.classList.remove('active');
  burgerBtn?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

burgerBtn?.addEventListener('click', () => {
  const isOpen = sidebar?.classList.contains('sidebar-open');
  isOpen ? closeSidebar() : openSidebar();
});

overlay?.addEventListener('click', closeSidebar);

document.querySelectorAll('.sidebar-nav a').forEach(link => {
  link.addEventListener('click', closeSidebar);
});

/* Close drawer on Escape key */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSidebar();
});

/* =========================================
   Lightbox — click publication / project media to enlarge
   ========================================= */
const lightbox = document.getElementById('lightbox');
const lbImg    = lightbox?.querySelector('img');
const lbVid    = lightbox?.querySelector('video');

function openLightbox(media) {
  if (media.tagName === 'VIDEO') {
    lbImg.hidden = true;
    lbVid.hidden = false;
    lbVid.src = media.currentSrc || media.src;
    lbVid.muted = true;
    lbVid.play();
  } else {
    lbVid.hidden = true;
    lbImg.hidden = false;
    lbImg.src = media.currentSrc || media.src;
    lbImg.alt = media.alt;
  }
  lightbox.classList.add('open');
  document.body.classList.add('no-scroll');
  lightbox.querySelector('.lightbox-close').focus();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.classList.remove('no-scroll');
  lbVid.pause();
  lbVid.removeAttribute('src');
  lbVid.load();
  lbImg.removeAttribute('src');
}

if (lightbox) {
  document.querySelectorAll('.pub-thumb, .project-img-wrap').forEach(wrap => {
    wrap.addEventListener('click', () => {
      const media = wrap.querySelector('img, video');
      if (media) openLightbox(media);
    });
  });

  lightbox.addEventListener('click', e => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-close')) closeLightbox();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });
}

/* =========================================
   Live stats on pill links
   - (Publications section only) GitHub stars next to every github.com/{owner}/{repo} link
   - Hugging Face all-time downloads next to every huggingface.co/datasets/{id} link
   Results are cached in localStorage for 6 h (GitHub allows 60 unauthenticated req/h).
   ========================================= */
const STATS_TTL = 6 * 3600e3;
const GH_USER = 'Yu-Hsuan-1220';

function readCache(key) {
  try {
    const c = JSON.parse(localStorage.getItem(key));
    return c && Date.now() - c.t < STATS_TTL ? c.v : null;
  } catch (e) { return null; }
}
function writeCache(key, v) {
  try { if (Object.keys(v).length) localStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch (e) {}
}
function fmtCount(n) {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
}
function appendStat(link, icon, n, title) {
  const s = document.createElement('span');
  s.className = 'pill-stat';
  s.title = title;
  s.innerHTML = `<i class="${icon}" aria-hidden="true"></i>${fmtCount(n)}`;
  link.append(s);
}
const getJSON = url => fetch(url).then(r => (r.ok ? r.json() : Promise.reject(r.status)));

async function addGitHubStars() {
  const links = [...document.querySelectorAll('#publications .pill-link[href^="https://github.com/"]')]
    .map(a => [a, a.getAttribute('href').split('/').slice(3, 5).join('/').toLowerCase()])
    .filter(([, repo]) => /^[^/]+\/[^/]+$/.test(repo));
  if (!links.length) return;

  const wanted = [...new Set(links.map(([, repo]) => repo))];
  let stars = readCache('gh-stars');
  if (!stars || !wanted.every(r => r in stars)) {
    stars = {};
    // One request covers all of my own repos; other people's repos are fetched one by one
    const mine = await getJSON(`https://api.github.com/users/${GH_USER}/repos?per_page=100`).catch(() => []);
    mine.forEach(r => { stars[r.full_name.toLowerCase()] = r.stargazers_count; });
    await Promise.all(wanted.filter(r => !(r in stars)).map(r =>
      getJSON(`https://api.github.com/repos/${r}`)
        .then(d => { stars[r] = d.stargazers_count; })
        .catch(() => {})));
    writeCache('gh-stars', stars);
  }
  links.forEach(([a, repo]) => {
    const n = stars[repo];
    if (n) appendStat(a, 'fas fa-star', n, `${n} GitHub stars`);
  });
}

async function addHFDownloads() {
  const links = [...document.querySelectorAll('#publications .pill-link[href^="https://huggingface.co/datasets/"]')]
    .map(a => [a, a.getAttribute('href').split('/').slice(4, 6).join('/')])
    .filter(([, id]) => /^[^/]+\/[^/]+$/.test(id));
  if (!links.length) return;

  const wanted = [...new Set(links.map(([, id]) => id))];
  let dls = readCache('hf-downloads');
  if (!dls || !wanted.every(id => id in dls)) {
    dls = {};
    await Promise.all(wanted.map(id =>
      getJSON(`https://huggingface.co/api/datasets/${id}?expand[]=downloads&expand[]=downloadsAllTime`)
        .then(d => { dls[id] = d.downloadsAllTime ?? d.downloads; })
        .catch(() => {})));
    writeCache('hf-downloads', dls);
  }
  links.forEach(([a, id]) => {
    const n = dls[id];
    if (n) appendStat(a, 'fas fa-download', n, `${n} downloads on Hugging Face`);
  });
}

addGitHubStars();
addHFDownloads();

/* =========================================
   Google Scholar citations (Publications section)
   data/scholar.json is refreshed daily by .github/workflows/scholar.yml.
   Each publication card is matched to a Scholar entry by its title.
   ========================================= */
async function addCitations() {
  const data = await getJSON('data/scholar.json').catch(() => null);
  if (!data?.publications?.length) return;

  const tip = `Google Scholar · updated ${data.updated}`;
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const byTitle = new Map(data.publications.map(p => [norm(p.title), p]));

  // Per paper: "Cited by N" label after the last badge (venue, then author position)
  document.querySelectorAll('#publications .pub-card').forEach(card => {
    const title = card.querySelector('.pub-title')?.textContent;
    const p = title && byTitle.get(norm(title));
    const badges = card.querySelectorAll('.venue-badge');
    const lastBadge = badges[badges.length - 1];
    if (!p || !p.citations || !lastBadge) return; // not on Scholar yet, or 0 citations

    const s = document.createElement('span');
    s.className = 'cite-badge';
    s.title = tip;
    s.innerHTML = `<i class="fas fa-quote-right" aria-hidden="true"></i>Cited by ${fmtCount(p.citations)}`;
    lastBadge.after(s);
  });

  // Total next to the "Publications" heading
  const heading = document.querySelector('#publications .section-title');
  if (heading && data.citations) {
    const t = document.createElement('span');
    t.className = 'cite-total';
    t.title = tip;
    t.textContent = `${fmtCount(data.citations)} citations`;
    heading.append(t);
  }
}

addCitations();
