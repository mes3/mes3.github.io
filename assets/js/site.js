/* ═══════════════════════════════════════════════════════════
   Site configuration — edit here to update every page at once
   ═══════════════════════════════════════════════════════════ */
const PROFILE = {
  name: 'Ismael Mestre Espada',
  role: 'Mechanical Engineer',
  email: 'imestre@uc.cl',
  phone: '+61 494 816 224',
  linkedin: '',            // ← paste your LinkedIn URL here, e.g. 'https://www.linkedin.com/in/your-name'
  cv: 'assets/docs/Ismael_Mestre_Resume.pdf',
  location: 'Australia'
};

/* To add a project: add an entry here and create its page in /projects/ */
const PROJECTS = [
  {
    slug: 'conveyor-3d-visualizer',
    title: 'Conveyor 3D Visualizer',
    sub: '3D web app · rendering in Maya',
    desc: 'Interactive Three.js explorer of a conveyor transfer chute with 11 component hotspots, cutaway views and a rendered product animation.',
    img: 'assets/img/hero-conveyor.jpg',
    tags: ['Three.js', 'glTF', 'Maya', 'Bilingual UI'],
    color: 'c-blue',
    icon: 'globe'
  },
  {
    slug: 'forklift-lifting-cage',
    title: 'Forklift Lifting Cage',
    sub: 'Structural FEA in Nastran',
    desc: 'Below-the-hook forklift attachment for 14 suspended loads. Linear static FEA in Inventor Nastran with analytical bolt validation.',
    img: 'assets/img/cage/support-plate-stress.jpg',
    tags: ['Inventor Nastran', 'AISC 360', 'ASME BTH-1', 'NCh 427'],
    color: 'c-gold',
    icon: 'cube'
  },
  {
    slug: 'height-adjustable-trestle',
    title: 'Height-Adjustable Trestle',
    sub: 'Structural FEA in Nastran · drivetrain calculation',
    desc: 'A 1,500 kg trestle in two reports: Nastran models of the moving and fixed frames, and the ball-screw drivetrain with worm gearbox, duplex chain, shafts and bearings.',
    img: 'assets/img/trestle/m1-stress.jpg',
    tags: ['Inventor Nastran', 'AISC 360 ASD', 'ISO 606', 'Goodman fatigue'],
    color: 'c-steel',
    icon: 'gear'
  }
];

const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8.02h4.56V23H.22zM8.12 8.02h4.37v2.05h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 6.99V23h-4.55v-7.4c0-1.77-.03-4.04-2.46-4.04-2.46 0-2.84 1.92-2.84 3.91V23H8.12z"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20"/></svg>',
  cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8l-9-5-9 5v8l9 5 9-5z"/><path d="M3.3 7.6L12 12.5l8.7-4.9M12 22V12.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>'
};

const ROOT = document.body.dataset.root || '';
const PAGE = document.body.dataset.page || '';
const projUrl = p => `${ROOT}projects/${p.slug}.html`;

function renderHeader(){
  const el = document.getElementById('site-header'); if(!el) return;
  const dd = PROJECTS.map((p,i)=>`
      <a class="dd-link${PAGE===p.slug?' current':''}" href="${projUrl(p)}">
        <span class="dd-num">${String(i+1).padStart(2,'0')}</span>
        <span class="dd-text"><b>${p.title}</b><small>${p.sub}</small></span>
      </a>`).join('');
  const inProject = PAGE==='projects' || PROJECTS.some(p=>p.slug===PAGE);
  el.innerHTML = `
  <header class="topbar" id="topbar">
    <a class="brand" href="${ROOT}index.html">
      <img class="brand-mark" src="${ROOT}assets/img/logo-puc.png" alt="Pontifical Catholic University of Chile crest">
      <span><span class="brand-name">ISMAEL MESTRE ESPADA</span><span class="brand-sub">Mechanical Engineer</span></span>
    </a>
    <nav class="nav">
      <div class="nav-item"><a class="nav-btn${PAGE==='home'?' active':''}" href="${ROOT}index.html">${ICONS.home}<span>Home</span></a></div>
      <div class="nav-item" id="nav-projects">
        <a class="nav-btn${inProject?' active':''}" href="${ROOT}projects.html">${ICONS.grid}<span>2026 Projects<span class="caret">▾</span></span></a>
        <button class="caret-btn" aria-label="Show 2026 projects">▾</button>
        <div class="dropdown">${dd}<a class="dd-all" href="${ROOT}projects.html">View all 2026 projects →</a></div>
      </div>
      <div class="nav-item"><a class="nav-btn" href="${ROOT}index.html#experience">${ICONS.user}<span>Experience</span></a></div>
      <div class="nav-item"><a class="nav-btn" href="${ROOT}index.html#contact">${ICONS.mail}<span>Contact</span></a></div>
    </nav>
    <div class="topbar-right">
      ${PROFILE.linkedin?`<a class="icon-btn" href="${PROFILE.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${ICONS.linkedin}</a>`:''}
      <a class="cta-btn" href="${ROOT}${PROFILE.cv}" target="_blank" rel="noopener">${ICONS.file}<span>Download resume</span></a>
      <button class="icon-btn menu-toggle" aria-label="Menu">${ICONS.menu}</button>
    </div>
  </header>`;
  const item = document.getElementById('nav-projects');
  item.querySelector('.caret-btn').addEventListener('click', e=>{e.stopPropagation(); item.classList.toggle('open');});
  document.addEventListener('click', e=>{ if(!item.contains(e.target)) item.classList.remove('open'); });
  el.querySelector('.menu-toggle').addEventListener('click', ()=>document.getElementById('topbar').classList.toggle('menu-open'));
}

function renderFooter(){
  const el = document.getElementById('site-footer'); if(!el) return;
  el.innerHTML = `<footer class="footer"><span>© ${new Date().getFullYear()} ${PROFILE.name} · ${PROFILE.role}</span><span><a href="mailto:${PROFILE.email}">${PROFILE.email}</a> · <a href="tel:${PROFILE.phone.replace(/\s/g,'')}">${PROFILE.phone}</a></span><span>Built with AI assistance · Claude</span></footer>`;
}

function renderProjectCards(){
  const grid = document.getElementById('project-grid');
  if(grid) grid.innerHTML = PROJECTS.map((p,i)=>`
    <a class="project-card" href="${projUrl(p)}">
      <div class="pc-media"><img src="${ROOT}${p.img}" alt="${p.title}" loading="lazy"><span class="pc-num">${String(i+1).padStart(2,'0')}</span></div>
      <div class="pc-body">
        <span class="eyebrow">${p.sub}</span>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <div class="pc-tags">${p.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
        <span class="pc-more">View project →</span>
      </div>
    </a>`).join('');
  const mods = document.getElementById('module-grid');
  if(mods) mods.innerHTML = PROJECTS.slice(0,3).map(p=>`
    <a class="module-card ${p.color}" href="${projUrl(p)}">
      <span class="mc-icon">${ICONS[p.icon]}</span>
      <div class="mc-body"><div class="mc-title">${p.title}</div><div class="mc-desc">${p.sub}</div></div>
      <span class="mc-arrow">→</span>
    </a>`).join('');
}

/* Tabs on project pages */
function initTabs(){
  document.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',()=>{
    const id = btn.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b===btn));
    document.querySelectorAll('.tab-panel').forEach(p=>p.classList.toggle('active',p.id===id));
    if(id!=='tab-video'){ const v=document.querySelector('#tab-video video'); if(v) v.pause(); }
    document.dispatchEvent(new CustomEvent('tabchange',{detail:id}));
  }));
}

/* Click-to-zoom on figures */
function initLightbox(){
  const imgs = document.querySelectorAll('.figure img'); if(!imgs.length) return;
  const lb = document.createElement('div'); lb.className='lightbox'; lb.innerHTML='<img alt="">';
  document.body.appendChild(lb);
  imgs.forEach(i=>i.addEventListener('click',()=>{ lb.querySelector('img').src=i.src; lb.classList.add('open'); }));
  lb.addEventListener('click',()=>lb.classList.remove('open'));
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') lb.classList.remove('open'); });
}

/* Contact links */
function renderContact(){
  const el = document.getElementById('contact-links'); if(!el) return;
  const rows = [
    `<a class="contact-row" href="mailto:${PROFILE.email}">${ICONS.mail}<span><small>Email</small><b>${PROFILE.email}</b></span></a>`,
    `<a class="contact-row" href="tel:${PROFILE.phone.replace(/\s/g,'')}">${ICONS.phone}<span><small>Phone</small><b>${PROFILE.phone}</b></span></a>`,
    PROFILE.linkedin ? `<a class="contact-row" href="${PROFILE.linkedin}" target="_blank" rel="noopener">${ICONS.linkedin}<span><small>LinkedIn</small><b>View profile</b></span></a>` : '',
  ];
  el.innerHTML = rows.join('');
}

renderHeader(); renderFooter(); renderProjectCards(); renderContact();
initTabs(); initLightbox();
