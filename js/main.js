/* ============================================================
   BRENT ARCHER — AUTHOR WEBSITE
   main.js

   Handles: navigation scroll behavior, mobile menu, dropdowns,
   active page detection, and Google Sheets events loading.
   ============================================================ */

/* =====================
   EVENTS CONFIG
   =====================
   To enable Brent's self-service event updates:
   1. Create a Google Sheet with these columns (row 1 = headers):
      Date | Event Name | Venue | City | State | Ticket URL | Poster URL
   2. File > Share > Publish to web > Sheet1 > CSV
   3. Copy the URL and paste it below.
   4. Brent adds/edits rows in the sheet — changes go live automatically.
   ============================================================ */
const EVENTS_SHEET_URL = ''; // <-- paste Google Sheets CSV URL here

/* Fallback event data (used when sheet URL is not set or fetch fails) */
const FALLBACK_EVENTS = [
  {
    date: '2026-11-28',
    name: 'Jingle Bell Book Bash',
    venue: 'We Be Book\'n',
    city: 'Monroe',
    state: 'WA',
    ticketUrl: '',
    posterUrl: 'https://brentarcher.net/wp-content/uploads/2026/11/Jingle-Bell-Book-Bash-We-Be-Bookn-Monroe-WA-November-28-2026.png'
  },
  {
    date: '2026-12-06',
    name: 'Holidays and HEAs',
    venue: 'Beguiled Books',
    city: 'Seattle',
    state: 'WA',
    ticketUrl: '',
    posterUrl: 'https://brentarcher.net/wp-content/uploads/2026/11/Beguiled-Books-Dec-6-2026.png'
  },
  {
    date: '2026-12-12',
    name: "We're Going Down With Our Ships",
    venue: '',
    city: 'Olympia',
    state: 'WA',
    ticketUrl: '',
    posterUrl: 'https://brentarcher.net/wp-content/uploads/2026/11/Going-Down-With-Our-Ships-Dec-12-2026-Olympia-WA.png'
  },
  {
    date: '2027-02-27',
    name: 'Swoon & Sin',
    venue: 'JupiterNEXT',
    city: 'Portland',
    state: 'OR',
    ticketUrl: '',
    posterUrl: ''
  },
  {
    date: '2027-07-10',
    name: 'Emerald City Romance Reader Event',
    venue: 'South Seattle College',
    city: 'Seattle',
    state: 'WA',
    ticketUrl: '',
    posterUrl: ''
  },
  {
    date: '2027-10-02',
    name: 'NW Book Fair',
    venue: 'Heathman Lodge',
    city: 'Vancouver',
    state: 'WA',
    ticketUrl: '',
    posterUrl: ''
  },
  {
    date: '2027-10-14',
    name: 'Hollywood Gliterature',
    venue: 'Hollywood Roosevelt Hotel',
    city: 'Hollywood',
    state: 'CA',
    ticketUrl: '',
    posterUrl: ''
  }
];

/* =====================
   NAVIGATION
   ===================== */
function initNav() {
  const nav = document.getElementById('site-nav');
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  const dropdowns = document.querySelectorAll('.nav-dropdown');

  // Scroll: transparent → solid
  function onScroll() {
    if (window.scrollY > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
    });
  }

  // Dropdown toggles (mobile: click; desktop: hover handled by CSS)
  dropdowns.forEach(dropdown => {
    const toggleBtn = dropdown.querySelector('.nav-dropdown-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
          e.preventDefault();
          dropdown.classList.toggle('open');
        }
      });
    }
  });

  // Close mobile menu on link click
  document.querySelectorAll('.nav-links a:not(.nav-dropdown-toggle)').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) {
      links.classList.remove('open');
      toggle.classList.remove('open');
      dropdowns.forEach(d => d.classList.remove('open'));
    }
  });

  // Active page highlighting
  setActiveNavLink();
}

function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href') || '';
    const hrefPage = href.split('/').pop();
    if (hrefPage === path || (path === '' && hrefPage === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* =====================
   EVENTS LOADER
   ===================== */
function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  // Skip header row (row 0)
  return lines.slice(1).map(line => {
    // Basic CSV parse (handles quoted fields)
    const cols = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cols.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return {
      date:      cols[0] || '',
      name:      cols[1] || '',
      venue:     cols[2] || '',
      city:      cols[3] || '',
      state:     cols[4] || '',
      ticketUrl: cols[5] || '',
      posterUrl: cols[6] || ''
    };
  }).filter(e => e.date && e.name);
}

function formatEventDate(dateStr) {
  // dateStr: YYYY-MM-DD
  const parts = dateStr.split('-');
  if (parts.length < 3) return { month: '', day: dateStr, year: '' };
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  return {
    month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    day:   d.getDate(),
    year:  d.getFullYear()
  };
}

function isUpcoming(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parts = dateStr.split('-');
  const eventDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  return eventDate >= today;
}

function renderEventCard(event, isPast = false) {
  const { month, day, year } = formatEventDate(event.date);
  const venue = event.venue ? `<span class="event-venue">${event.venue}</span>` : '';
  const location = `<span class="event-location">${[event.city, event.state].filter(Boolean).join(', ')}</span>`;
  const ticket = event.ticketUrl
    ? `<a href="${event.ticketUrl}" class="btn btn-sm btn-outline" target="_blank" rel="noopener">Info / Tickets</a>`
    : '';
  const poster = event.posterUrl
    ? `<img src="${event.posterUrl}" alt="${event.name} poster" class="event-poster" loading="lazy">`
    : '';

  return `
    <div class="event-card${isPast ? ' past' : ''}">
      <div class="event-date">
        <span class="event-date-month">${month}</span>
        <span class="event-date-day">${day}</span>
        <span class="event-date-year">${year}</span>
      </div>
      <div class="event-info">
        <h3>${event.name}</h3>
        ${venue}
        ${location}
        ${ticket ? `<div style="margin-top:.6em">${ticket}</div>` : ''}
      </div>
      ${poster}
    </div>
  `;
}

function renderEvents(events, containerId, maxItems = null) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const upcoming = events.filter(e => isUpcoming(e.date));
  const past = events.filter(e => !isUpcoming(e.date)).reverse();

  let html = '';

  if (upcoming.length === 0 && past.length === 0) {
    html = '<p class="events-empty">No events listed at this time. Check back soon!</p>';
  } else {
    if (upcoming.length > 0) {
      const items = maxItems ? upcoming.slice(0, maxItems) : upcoming;
      if (!maxItems) html += `<p class="events-section-title">Upcoming</p>`;
      html += items.map(e => renderEventCard(e, false)).join('');
    }

    if (past.length > 0 && !maxItems) {
      html += `<p class="events-section-title" style="margin-top:var(--sp-xl)">Past Events</p>`;
      html += past.map(e => renderEventCard(e, true)).join('');
    }
  }

  container.innerHTML = html;
}

async function loadEvents(containerId, maxItems = null) {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    const res = await fetch('/data/events.json');
    if (!res.ok) throw new Error('Fetch failed');
    const data = await res.json();
    const events = (data.events || [])
      .filter(e => e.date && e.name)
      .map(e => ({
        date:      e.date,
        name:      e.name,
        venue:     e.venue     || '',
        city:      e.city      || '',
        state:     e.state     || '',
        ticketUrl: e.ticket_url || '',
        posterUrl: e.poster_url || ''
      }));
    renderEvents(events.length > 0 ? events : FALLBACK_EVENTS, containerId, maxItems);
  } catch {
    renderEvents(FALLBACK_EVENTS, containerId, maxItems);
  }
}

/* =====================
   BOOKS LOADER
   ===================== */
function renderBookCard(book) {
  if (book.coming_soon) {
    return `
      <article class="book-card">
        <div class="book-cover">
          <div class="book-cover-placeholder">
            <div class="cover-line"></div>
            <p class="cover-title">${book.title}</p>
            <div class="cover-line"></div>
          </div>
          <div class="book-number"><span class="badge badge-dark">Book ${book.number}</span></div>
          <div class="book-coming-soon">
            <span class="badge badge-gold">Coming ${book.coming_year}</span>
          </div>
        </div>
        <div class="book-meta">
          <p class="book-year">${book.year}</p>
          <h3 class="book-title">${book.title}</h3>
          <p class="book-blurb">${book.blurb}</p>
          <div class="buy-links">
            <span class="badge badge-dark" style="font-size:.78rem;padding:.4em .9em">Coming Soon</span>
          </div>
        </div>
      </article>`;
  }

  const links = [];
  if (book.amazon_url) links.push(`<a href="${book.amazon_url}" class="btn btn-sm btn-primary" target="_blank" rel="noopener">Kindle</a>`);
  if (book.kobo_url)   links.push(`<a href="${book.kobo_url}"   class="btn btn-sm btn-outline" target="_blank" rel="noopener">Kobo</a>`);
  if (book.bn_url)     links.push(`<a href="${book.bn_url}"     class="btn btn-sm btn-ghost"   target="_blank" rel="noopener">B&amp;N</a>`);
  if (book.print_url)  links.push(`<a href="${book.print_url}"  class="btn btn-sm btn-ghost"   target="_blank" rel="noopener">Print</a>`);

  const yearLabel = book.year_label || book.year;
  const newReleaseBadge = book.badge === 'gold'
    ? '<div class="book-new-release"><span class="badge badge-gold">New Release</span></div>'
    : '';

  return `
    <article class="book-card">
      <div class="book-cover">
        <img src="${book.cover_url}" alt="${book.title} by Brent Archer — gay romance book cover" loading="lazy">
        <div class="book-number"><span class="badge badge-dark">Book ${book.number}</span></div>
        ${newReleaseBadge}
      </div>
      <div class="book-meta">
        <p class="book-year">${yearLabel}</p>
        <h3 class="book-title">${book.title}</h3>
        <p class="book-blurb">${book.blurb}</p>
        <div class="buy-links">${links.join('')}</div>
      </div>
    </article>`;
}

async function loadBooks(containerId, dataFile) {
  const container = document.getElementById(containerId);
  if (!container) return;
  try {
    const res = await fetch(dataFile);
    if (!res.ok) throw new Error('Failed');
    const data = await res.json();
    container.innerHTML = data.books.map(renderBookCard).join('');
  } catch (e) {
    console.error('Failed to load books:', e);
  }
}

/* =====================
   STANDALONES LOADER
   ===================== */
function renderStandalonesFeatured(novel) {
  const links = [];
  if (novel.amazon_url) links.push(`<a href="${novel.amazon_url}" class="btn btn-primary" target="_blank" rel="noopener">Kindle</a>`);
  if (novel.kobo_url)   links.push(`<a href="${novel.kobo_url}"   class="btn btn-outline" target="_blank" rel="noopener">Kobo</a>`);
  if (novel.print_url)  links.push(`<a href="${novel.print_url}"  class="btn btn-ghost"   target="_blank" rel="noopener">Print</a>`);
  const extBlurb = novel.blurb_extended
    ? `<p>${novel.blurb_extended.replace(novel.title, `<em>${novel.title}</em>`)}</p>`
    : '';
  const genre = novel.genre ? `${novel.genre} &nbsp;&middot;&nbsp; ` : '';
  return `
    <div class="new-release">
      <div class="new-release-cover">
        <div class="book-cover">
          <img src="${novel.cover_url}" alt="${novel.title} by Brent Archer" loading="lazy">
        </div>
      </div>
      <div class="new-release-body">
        <span class="label">Standalone Novel</span>
        <div class="divider"></div>
        <h2>${novel.title}</h2>
        <p class="book-series-tag">${genre}${novel.year}</p>
        <p>${novel.blurb}</p>
        ${extBlurb}
        <div class="new-release-links">${links.join('')}</div>
      </div>
    </div>`;
}

function renderGoldenSceptreCard(book) {
  const oop = book.out_of_print
    ? '<p style="color:var(--color-text-muted); font-style:italic; font-size:.85rem; margin-top:.5rem;">Out of print</p>'
    : '';
  return `
    <article class="book-card">
      <div class="book-cover">
        <img src="${book.cover_url}" alt="${book.title} by Brent Archer" loading="lazy">
        <div class="book-number"><span class="badge badge-dark">Book ${book.number}</span></div>
      </div>
      <div class="book-meta">
        <p class="book-series-tag">The Golden Sceptre &nbsp;&middot;&nbsp; ${book.year}</p>
        <h3 class="book-title">${book.title}</h3>
        <p class="book-blurb">${book.blurb}</p>
        ${oop}
      </div>
    </article>`;
}

function renderAnthologyCard(entry) {
  const year = parseInt(entry.year);
  const badge = year >= 2024 ? 'gold' : 'dark';
  const hasRetail = entry.kobo_url || entry.print_url;
  const links = [];
  if (entry.amazon_url) {
    const label = hasRetail ? 'Kindle' : 'Amazon';
    const cls   = hasRetail ? 'btn-primary' : 'btn-ghost';
    links.push(`<a href="${entry.amazon_url}" class="btn btn-sm ${cls}" target="_blank" rel="noopener">${label}</a>`);
  }
  if (entry.kobo_url)  links.push(`<a href="${entry.kobo_url}"  class="btn btn-sm btn-outline" target="_blank" rel="noopener">Kobo</a>`);
  if (entry.print_url) links.push(`<a href="${entry.print_url}" class="btn btn-sm btn-ghost"   target="_blank" rel="noopener">Print</a>`);
  const oop = entry.out_of_print
    ? '<p style="color:var(--color-text-muted); font-style:italic; font-size:.85rem; margin-top:.5rem;">Out of print</p>'
    : '';
  return `
    <article class="book-card">
      <div class="book-cover">
        <img src="${entry.cover_url}" alt="${entry.anthology_title} featuring Brent Archer — gay romance anthology" loading="lazy">
        <div class="book-number"><span class="badge badge-${badge}">${entry.year}</span></div>
      </div>
      <div class="book-meta">
        <p class="book-series-tag">${entry.anthology_title}</p>
        <h3 class="book-title">"${entry.story_title}"</h3>
        <p class="book-blurb">${entry.blurb}</p>
        ${oop}
        ${links.length ? `<div class="buy-links">${links.join('')}</div>` : ''}
      </div>
    </article>`;
}

function renderOutOfPrintCard(book) {
  return `
    <article class="book-card">
      <div class="book-cover">
        <img src="${book.cover_url}" alt="${book.title} by Brent Archer" loading="lazy">
      </div>
      <div class="book-meta">
        <p class="book-series-tag">${book.publisher || ''} &nbsp;&middot;&nbsp; ${book.year}</p>
        <h3 class="book-title">${book.title}</h3>
        <p class="book-blurb">${book.blurb}</p>
        <p style="color:var(--color-text-muted); font-style:italic; font-size:.85rem; margin-top:.5rem;">Out of print</p>
      </div>
    </article>`;
}

async function loadStandalones() {
  try {
    const res = await fetch('/data/standalones.json');
    if (!res.ok) throw new Error('Failed');
    const data = await res.json();

    const featuredEl = document.getElementById('standalone-featured');
    if (featuredEl && data.standalone_novels) {
      const featured = data.standalone_novels.find(n => n.featured) || data.standalone_novels[0];
      if (featured) featuredEl.innerHTML = renderStandalonesFeatured(featured);
    }

    const gsGrid = document.getElementById('golden-sceptre-grid');
    if (gsGrid && data.golden_sceptre) {
      gsGrid.innerHTML = data.golden_sceptre.map(renderGoldenSceptreCard).join('');
    }

    const anthGrid = document.getElementById('anthology-grid');
    if (anthGrid && data.anthologies) {
      const sorted = [...data.anthologies].sort((a, b) => parseInt(b.year) - parseInt(a.year));
      anthGrid.innerHTML = sorted.map(renderAnthologyCard).join('');
    }

    const oopGrid = document.getElementById('out-of-print-grid');
    if (oopGrid && data.out_of_print_standalones) {
      oopGrid.innerHTML = data.out_of_print_standalones.map(renderOutOfPrintCard).join('');
    }
  } catch (e) {
    console.error('Failed to load standalones:', e);
  }
}

/* =====================
   INIT
   ===================== */
document.addEventListener('DOMContentLoaded', () => {
  initNav();

  // Load events on events page
  if (document.getElementById('events-list')) {
    loadEvents('events-list');
  }

  // Load events preview on home page (3 upcoming)
  if (document.getElementById('events-preview')) {
    loadEvents('events-preview', 3);
  }

  // Load books dynamically (Rain City Tales, Black Rock Cult)
  const booksGrid = document.getElementById('books-grid');
  if (booksGrid) {
    loadBooks('books-grid', booksGrid.dataset.source);
  }

  // Load standalones page
  if (document.getElementById('standalone-featured') || document.getElementById('golden-sceptre-grid')) {
    loadStandalones();
  }
});
