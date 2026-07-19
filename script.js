/* ==========================================================================
   BODYBURST FITNESS — SCRIPT
   Modular vanilla JS. No dependencies.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initHeaderScroll();
  initNavToggle();
  initSmoothAnchors();
  initReveal();
  initCounters();
  initMagnetic();
  initHeroCanvas();
  initGallery();
  initTestimonials();
  initFAQ();
  initContactForm();
  document.getElementById('year').textContent = new Date().getFullYear();
});

/* --------------------------------------------------------------------
   1. PRELOADER — hides once window is ready, min display time for polish
   -------------------------------------------------------------------- */
function initPreloader(){
  const pre = document.getElementById('preloader');
  const minTime = new Promise(res => setTimeout(res, 1600));
  const ready = new Promise(res => {
    if (document.readyState === 'complete') res();
    else window.addEventListener('load', res);
  });
  Promise.all([minTime, ready]).then(() => {
    pre.classList.add('done');
    document.body.style.overflow = '';
  });
  document.body.style.overflow = 'hidden';
  setTimeout(() => { document.body.style.overflow = ''; }, 2200); // safety fallback
}

/* --------------------------------------------------------------------
   2. HEADER — condense on scroll
   -------------------------------------------------------------------- */
function initHeaderScroll(){
  const header = document.getElementById('siteHeader');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* --------------------------------------------------------------------
   3. MOBILE NAV TOGGLE
   -------------------------------------------------------------------- */
function initNavToggle(){
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', false);
  }));
}

/* --------------------------------------------------------------------
   4. SMOOTH ANCHOR SCROLL (with header offset)
   -------------------------------------------------------------------- */
function initSmoothAnchors(){
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 76;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* --------------------------------------------------------------------
   5. SCROLL REVEALS — IntersectionObserver
   -------------------------------------------------------------------- */
function initReveal(){
  const items = document.querySelectorAll('.reveal, .reveal-text');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  items.forEach(el => io.observe(el));
}

/* --------------------------------------------------------------------
   6. STAT COUNTERS
   -------------------------------------------------------------------- */
function initCounters(){
  const nums = document.querySelectorAll('.stat-num');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const duration = 1400;
      const start = performance.now();
      function tick(now){
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toFixed(decimals);
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.6 });
  nums.forEach(el => io.observe(el));
}

/* --------------------------------------------------------------------
   7. MAGNETIC BUTTONS
   -------------------------------------------------------------------- */
function initMagnetic(){
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip on touch
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.4}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

/* --------------------------------------------------------------------
   8. HERO CANVAS — cinematic animated turf-floor grid
   Draws a perspective grid (echoing BodyBurst's real turf flooring)
   with slow-drifting neon scanlines converging toward a vanishing point.
   -------------------------------------------------------------------- */
function initHeroCanvas(){
  const canvas = document.getElementById('turfCanvas');
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  let offset = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const horizon = () => h * 0.42;
  const vanishX = () => w * 0.5;

  function drawFrame(){
    ctx.clearRect(0, 0, w, h);

    // Perspective floor grid (turf lines)
    const hz = horizon();
    const vx = vanishX();
    const rows = 22;
    ctx.save();
    for (let i = 0; i < rows; i++){
      const p = i / rows;
      const y = hz + Math.pow(p, 2.2) * (h - hz);
      const alpha = 0.05 + p * 0.16;
      ctx.strokeStyle = `rgba(53,212,97,${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // converging verticals
    const cols = 14;
    for (let i = -cols; i <= cols; i++){
      const spread = i / cols;
      const topX = vx + spread * w * 0.06;
      const botX = vx + spread * w * 0.9 + (offset % (w / cols)) * 0.0;
      ctx.strokeStyle = `rgba(53,212,97,0.09)`;
      ctx.beginPath();
      ctx.moveTo(topX, hz);
      ctx.lineTo(botX, h);
      ctx.stroke();
    }
    ctx.restore();

    // Drifting glow line (energy pulse)
    const pulseY = hz + ((offset * 1.4) % (h - hz));
    const grad = ctx.createLinearGradient(0, pulseY - 2, 0, pulseY + 2);
    grad.addColorStop(0, 'rgba(109,255,154,0)');
    grad.addColorStop(0.5, 'rgba(109,255,154,0.35)');
    grad.addColorStop(1, 'rgba(109,255,154,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, pulseY - 2, w, 4);

    if (!reduceMotion){ offset += 0.6; }
    requestAnimationFrame(drawFrame);
  }
  requestAnimationFrame(drawFrame);
}

/* --------------------------------------------------------------------
   9. GALLERY — placeholder tiles (swap `data-img` with real photo paths)
   and lightbox viewer
   -------------------------------------------------------------------- */
const GALLERY_ITEMS = [
  { label: 'Turf-Floor Training Zone', src: '' },
  { label: 'CrossFit Rig', src: '' },
  { label: 'Cardio Deck', src: '' },
  { label: 'Boxing Corner', src: '' },
  { label: 'BBF Brew House Cafeteria', src: '' },
  { label: 'Locker & Changing Rooms', src: '' },
  { label: 'Zumba Studio', src: '' },
  { label: 'Grand Opening Day', src: '' },
];

function initGallery(){
  const grid = document.getElementById('galleryGrid');
  grid.innerHTML = GALLERY_ITEMS.map((item, i) => `
    <div class="gallery-tile reveal" data-index="${i}" tabindex="0" role="button" aria-label="View ${item.label}">
      ${item.src ? `<img src="${item.src}" alt="${item.label}" loading="lazy">` : ''}
      <span>${item.label}</span>
    </div>
  `).join('');

  // Re-run reveal observer for newly injected tiles
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting){ entry.target.classList.add('in-view'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.15 });
  grid.querySelectorAll('.reveal').forEach(el => io.observe(el));

  const lightbox = document.getElementById('lightbox');
  const stage = document.getElementById('lightboxStage');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  let current = 0;

  function open(index){
    current = index;
    render();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function render(){
    const item = GALLERY_ITEMS[current];
    stage.innerHTML = item.src
      ? `<img src="${item.src}" alt="${item.label}">`
      : `<div style="width:60vw;max-width:640px;aspect-ratio:4/3;border-radius:12px;
           background:linear-gradient(135deg,#1f6d3a,#0a0c0a);display:flex;align-items:center;
           justify-content:center;color:#f4f6f2;font-family:'Bebas Neue',sans-serif;font-size:1.4rem;
           letter-spacing:0.04em;text-align:center;padding:20px;">${item.label}</div>`;
  }
  function close(){
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  grid.querySelectorAll('.gallery-tile').forEach(tile => {
    tile.addEventListener('click', () => open(parseInt(tile.dataset.index, 10)));
    tile.addEventListener('keypress', e => { if (e.key === 'Enter') open(parseInt(tile.dataset.index, 10)); });
  });
  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
  prevBtn.addEventListener('click', () => { current = (current - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length; render(); });
  nextBtn.addEventListener('click', () => { current = (current + 1) % GALLERY_ITEMS.length; render(); });
  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prevBtn.click();
    if (e.key === 'ArrowRight') nextBtn.click();
  });
}

/* --------------------------------------------------------------------
   10. TESTIMONIALS — real Google Maps reviews, horizontal carousel
   -------------------------------------------------------------------- */
const REVIEWS = [
  { name: 'Parul Chandok', meta: '1 review · a year ago', stars: 5,
    quote: `Joining BBF put an end to my search for a perfect gym after moving to Vrindavan. Adequate equipment, a friendly and competent trainer, and a pleasant ambience.` },
  { name: 'Manish Chaudhary', meta: 'Local Guide · 15 reviews · 2 years ago', stars: 5,
    quote: `Great gym! Friendly staff, clean facilities, and a variety of equipment. Highly recommended!` },
  { name: 'Anoop Sharma', meta: 'Local Guide · 13 reviews · 4 years ago', stars: 5,
    quote: `Amazing co-operative trainer and owner, having good knowledge of fitness and muscles. I joined and I'm so happy — god bless them.` },
  { name: 'Manju Goswami', meta: '15 reviews · 4 years ago', stars: 5,
    quote: `Awesome coach, awesome environment, and women friendly.` },
  { name: 'Sandeep Chaudhary', meta: '4 reviews · 5 years ago', stars: 5,
    quote: `Best gym in the city, best trainers, and the best and all new equipment.` },
  { name: 'Megha Mishra', meta: '4 reviews · 3 years ago', stars: 5,
    quote: `Best gym in the city and the best trainers.` },
  { name: 'Shiv Charan Dasa', meta: 'Local Guide · 11 reviews · 2 years ago', stars: 5,
    quote: `Great place, sufficient equipment, friendly trainers, good atmosphere.` },
  { name: 'Tapas Sahoo', meta: 'Local Guide · 228 reviews · 4 years ago', stars: 5,
    quote: `Very good arrangements, well managed, all gym instruments available.` },
];

function initTestimonials(){
  const track = document.getElementById('testimonialTrack');
  track.innerHTML = REVIEWS.map(r => `
    <article class="testimonial-card">
      <div class="testimonial-stars" aria-hidden="true">${'★'.repeat(r.stars)}</div>
      <p class="testimonial-quote">&ldquo;${r.quote}&rdquo;</p>
      <p class="testimonial-name">${r.name}</p>
      <p class="testimonial-meta">${r.meta}</p>
    </article>
  `).join('');

  const prev = document.getElementById('testPrev');
  const next = document.getElementById('testNext');
  let index = 0;

  function cardWidth(){
    const card = track.querySelector('.testimonial-card');
    return card ? card.offsetWidth + 20 : 380;
  }
  function update(){
    const max = Math.max(0, track.scrollWidth - track.parentElement.offsetWidth);
    const x = Math.min(index * cardWidth(), max);
    track.style.transform = `translateX(-${x}px)`;
  }
  next.addEventListener('click', () => {
    if ((index + 1) * cardWidth() < track.scrollWidth) index++;
    update();
  });
  prev.addEventListener('click', () => {
    index = Math.max(0, index - 1);
    update();
  });
  window.addEventListener('resize', update);
}

/* --------------------------------------------------------------------
   11. FAQ ACCORDION
   -------------------------------------------------------------------- */
function initFAQ(){
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-a');
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.faq-q').forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        b.closest('.faq-item').querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen){
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

/* --------------------------------------------------------------------
   12. CONTACT FORM — client-side only (no backend in static build)
   Wire this up to Formspree / WhatsApp API / your backend of choice.
   -------------------------------------------------------------------- */
function initContactForm(){
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const name = data.get('name');
    const phone = data.get('phone');
    const message = data.get('message') || '';
    // Fallback: route straight to WhatsApp with pre-filled details
    const text = encodeURIComponent(`Hi, I'm ${name} (${phone}). ${message}`);
    note.textContent = 'Opening WhatsApp to send your enquiry…';
    window.open(`https://wa.me/919625102106?text=${text}`, '_blank');
    form.reset();
  });
}
