gsap.registerPlugin(ScrollTrigger);

/* ================= SMOOTH SCROLL (Lenis) ================= */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;
if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
  lenis = new Lenis({
    duration: 1.25,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // keep in-page anchor links (#flavors, #story, etc.) flowing through Lenis
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        lenis.scrollTo(id, { offset: -90, duration: 1.4 });
      }
    });
  });
}

/* ================= SCROLL PROGRESS BAR ================= */
const scrollProgress = document.getElementById('scrollProgress');
ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: self => { scrollProgress.style.width = (self.progress * 100) + '%'; }
});

/* ================= LOADER ================= */
const loader = document.getElementById('loader');
const loaderProgress = document.getElementById('loaderProgress');
if (loader && loaderProgress) {
  let progress = 0;
  const loaderInterval = setInterval(() => {
    progress += Math.random() * 18;
    if (progress >= 100) {
      progress = 100;
      clearInterval(loaderInterval);
      loaderProgress.style.width = '100%';
      setTimeout(() => {
        loader.classList.add('done');
        document.body.classList.add('loaded');
        playHeroIntro();
      }, 350);
    } else {
      loaderProgress.style.width = progress + '%';
    }
  }, 180);
} else {
  // no loader on inner pages — reveal above-the-fold page-hero content right away,
  // scroll-reveal + split-char triggers handle the rest as you scroll
  requestAnimationFrame(() => {
    document.querySelectorAll('.page-hero .reveal-up').forEach(e => e.classList.add('in'));
  });
}

/* ================= CUSTOM CURSOR ================= */
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;
window.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top = my + 'px';
});
function ringLoop() {
  rx += (mx - rx) * 0.16;
  ry += (my - ry) * 0.16;
  ring.style.left = rx + 'px';
  ring.style.top = ry + 'px';
  requestAnimationFrame(ringLoop);
}
ringLoop();
document.querySelectorAll('a, button, [data-tilt], .img-stage').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('big'));
  el.addEventListener('mouseleave', () => ring.classList.remove('big'));
});

/* ================= NAV ================= */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
burger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));

/* ================= HERO INTRO ANIMATION (3D) ================= */
function playHeroIntro() {
  if (!document.querySelector('.hero')) return;
  if (prefersReducedMotion) {
    gsap.set('.hero-title .word, .reveal-up, .img-stage, .orbit-badge', { opacity: 1, clearProps: 'transform' });
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  // words flip up in 3D, one after another
  tl.from('.hero-title .word', {
      rotationX: -92,
      y: 80,
      z: -80,
      opacity: 0,
      transformOrigin: '50% 100% -24px',
      transformPerspective: 800,
      duration: 1.15,
      stagger: 0.08
    })
    .to('.reveal-up', {
      opacity: 1,
      y: 0,
      duration: 0.9,
      stagger: 0.12
    }, '-=0.85')
    // product images float in from depth with a slight 3D rotation
    .fromTo('.img-stage',
      { opacity: 0, z: -220, scale: 0.82, rotationY: 16, y: 40 },
      { opacity: 1, z: 0, scale: 1, rotationY: 0, y: 0, transformPerspective: 1000, duration: 1.1, stagger: 0.16, ease: 'power3.out' }, '-=1')
    .fromTo('.orbit-badge', { opacity: 0, scale: 0.5, rotation: -40 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.8 }, '-=0.7');
}

/* ================= SPLIT-CHAR HEADING REVEAL ================= */
function splitChars(node) {
  const spans = [];
  Array.from(node.childNodes).forEach(child => {
    if (child.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      // group chars into word wrappers so lines break BETWEEN words, never mid-word
      child.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const word = document.createElement('span');
        word.className = 'wd';
        part.split('').forEach(ch => {
          const outer = document.createElement('span');
          outer.className = 'ch';
          const inner = document.createElement('span');
          inner.className = 'ch-in';
          inner.textContent = ch;
          outer.appendChild(inner);
          word.appendChild(outer);
          spans.push(inner);
        });
        frag.appendChild(word);
      });
      child.replaceWith(frag);
    } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
      spans.push(...splitChars(child));
    }
  });
  return spans;
}

document.querySelectorAll('[data-split]').forEach(heading => {
  const chars = splitChars(heading);
  ScrollTrigger.create({
    trigger: heading,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.to(chars, {
        y: '0%',
        opacity: 1,
        duration: 0.9,
        stagger: 0.018,
        ease: 'power4.out'
      });
    }
  });
});

/* ================= SCROLL REVEALS (sections below hero) ================= */
gsap.utils.toArray('.reveal-up').forEach(el => {
  if (el.closest('.hero')) return; // hero handled by intro timeline
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    onEnter: () => el.classList.add('in'),
    once: true
  });
});

/* ================= COUNTERS ================= */
gsap.utils.toArray('.counter').forEach(counter => {
  const target = +counter.dataset.count;
  ScrollTrigger.create({
    trigger: counter,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.to(counter, {
        innerText: target,
        duration: 1.6,
        ease: 'power2.out',
        snap: { innerText: 1 },
        onUpdate: function () { counter.innerText = Math.floor(counter.innerText); }
      });
    }
  });
});

/* ================= IMAGE CLIP REVEALS ================= */
gsap.utils.toArray('.fc-media img, .story-img img').forEach(img => {
  gsap.fromTo(img,
    { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      scale: 1,
      duration: 1.3,
      ease: 'power4.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: img, start: 'top 88%', once: true }
    }
  );
});

/* ================= TILT CARDS ================= */
document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card, {
      rotateY: px * 10,
      rotateX: -py * 10,
      transformPerspective: 800,
      duration: 0.5,
      ease: 'power2.out'
    });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power3.out' });
  });
});

/* ================= PARALLAX TEXTURE LAYERS ================= */
gsap.utils.toArray('.t-layer').forEach(layer => {
  const speed = parseFloat(layer.dataset.speed) || 0.2;
  gsap.to(layer, {
    yPercent: speed * 100,
    ease: 'none',
    scrollTrigger: {
      trigger: '.texture-stack',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });
});

/* ================= HERO 3D DEPTH PARALLAX (mouse-driven) ================= */
const heroEl = document.querySelector('.hero');
const imgStages = document.querySelectorAll('.img-stage');
const heroContent = document.querySelector('.hero-content');
if (heroEl && !prefersReducedMotion && (imgStages.length || heroContent) && window.matchMedia('(pointer:fine)').matches) {
  heroEl.addEventListener('mousemove', e => {
    const r = heroEl.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    // headline/content layer — gentle counter-tilt for depth
    if (heroContent) {
      gsap.to(heroContent, {
        rotateY: px * 6,
        rotateX: -py * 5,
        x: px * 14,
        transformPerspective: 1100,
        transformOrigin: 'left center',
        duration: 1,
        ease: 'power3.out'
      });
    }
    // product images — deeper layers move more
    imgStages.forEach(stage => {
      const depth = parseFloat(stage.dataset.depth) || 30;
      gsap.to(stage, {
        x: px * depth,
        y: py * depth,
        rotateY: px * 12,
        rotateX: -py * 12,
        transformPerspective: 900,
        duration: 0.9,
        ease: 'power3.out'
      });
    });
  });
  heroEl.addEventListener('mouseleave', () => {
    if (heroContent) gsap.to(heroContent, { rotateY: 0, rotateX: 0, x: 0, duration: 1.2, ease: 'elastic.out(1, 0.5)' });
    imgStages.forEach(stage => {
      gsap.to(stage, { x: 0, y: 0, rotateX: 0, rotateY: 0, duration: 1.1, ease: 'elastic.out(1, 0.5)' });
    });
  });
}

/* ================= HERO PRODUCT PARALLAX ON SCROLL ================= */
gsap.to('.hero-product', {
  yPercent: 18,
  ease: 'none',
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true
  }
});

/* ================= NEWSLETTER FORM ================= */
const ctaForm = document.getElementById('ctaForm');
const ctaNote = document.getElementById('ctaNote');
if (ctaForm) {
  ctaForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = ctaForm.querySelector('input');
    ctaNote.textContent = `Thanks! A 10% code is on its way to ${input.value}`;
    gsap.fromTo(ctaNote, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5 });
    input.value = '';
  });
}

/* ================= MAGNETIC BUTTONS ================= */
document.querySelectorAll('.btn, .add-btn, .nav-cta').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.3;
    const y = (e.clientY - r.top - r.height / 2) * 0.3;
    gsap.to(btn, { x, y, duration: 0.4, ease: 'power3.out' });
  });
  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
  });
});

/* ================= PRODUCT DATA (shared via js/products.js) ================= */
const PRODUCTS = window.PRODUCTS || [];

/* ================= RENDER MENU GRID ================= */
const menuGrid = document.getElementById('menuGrid');
function starString(r){const full=Math.round(r);return '★★★★★'.slice(0,full)+'☆☆☆☆☆'.slice(0,5-full);}
if (menuGrid) {
  PRODUCTS.forEach((p, i) => {
    const card = document.createElement('article');
    card.className = 'menu-card';
    card.dataset.cat = p.cat;
    card.dataset.index = i;
    card.innerHTML = `
      <div class="mc-media">
        <span class="mc-badge">${p.badge}</span>
        <img src="${p.img}" alt="${p.n} wafer" loading="lazy" decoding="async">
        <div class="mc-view"><span>View details</span><i>→</i></div>
      </div>
      <div class="mc-body">
        <div class="mc-row"><h3>${p.n}</h3><span class="mc-price">${p.price}</span></div>
        <div class="mc-tag-line">${p.kicker}<span class="mc-dot"></span>${p.weight}</div>
        <div class="mc-rating"><span class="mc-stars">${starString(p.rating)}</span> ${p.rating} · ${p.reviews}</div>
      </div>`;
    card.addEventListener('click', () => openModal(i));
    menuGrid.appendChild(card);
  });

  // staggered scroll reveal
  ScrollTrigger.batch('.menu-card', {
    start: 'top 90%',
    onEnter: batch => batch.forEach((el, idx) => setTimeout(() => el.classList.add('in'), idx * 70))
  });
}

/* ================= MENU FILTERS ================= */
const menuFilters = document.getElementById('menuFilters');
if (menuFilters) {
  menuFilters.addEventListener('click', e => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    menuFilters.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const f = chip.dataset.filter;
    document.querySelectorAll('.menu-card').forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      gsap.to(card, {
        opacity: show ? 1 : 0.12,
        scale: show ? 1 : 0.96,
        filter: show ? 'grayscale(0)' : 'grayscale(1)',
        duration: 0.45,
        ease: 'power2.out'
      });
      card.style.pointerEvents = show ? 'auto' : 'none';
    });
    ScrollTrigger.refresh();
  });
}

/* ================= PRODUCT MODAL ================= */
const modal = document.getElementById('productModal');
const toast = document.getElementById('toast');
let toastTimer = null;

function openModal(i) {
  const p = PRODUCTS[i];
  document.getElementById('mImg').src = p.img;
  document.getElementById('mImg').alt = p.n + ' wafer';
  document.getElementById('mBadge').textContent = p.badge;
  document.getElementById('mKicker').textContent = p.kicker;
  document.getElementById('mName').textContent = p.n;
  document.getElementById('mStars').textContent = starString(p.rating);
  document.getElementById('mReviews').textContent = `${p.rating} · ${p.reviews} reviews`;
  document.getElementById('mDesc').textContent = p.desc;
  document.getElementById('mPrice').textContent = p.price;
  document.getElementById('mSpecs').innerHTML = `
    <div class="m-spec"><span>Net weight</span><strong>${p.weight}</strong></div>
    <div class="m-spec"><span>Energy</span><strong>${p.cal}</strong></div>
    <div class="m-spec"><span>Build</span><strong>${p.layers}</strong></div>
    <div class="m-spec"><span>Profile</span><strong>${p.spice}</strong></div>`;
  document.getElementById('mIngredients').innerHTML = `<b>Ingredients</b>${p.ing}`;
  document.getElementById('mAdd').onclick = () => { addToCart(i); closeModal(); };

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  if (lenis) lenis.stop();
}
function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (lenis) lenis.start();
}
if (modal) {
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
}

/* make the 4 featured flavor cards open the matching modal too */
document.querySelectorAll('.flavor-card').forEach((card, i) => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', e => { if (!e.target.closest('.add-btn')) openModal(i); });
});

/* ================= TOAST ================= */
function showToast(msg) {
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
document.querySelectorAll('.flavor-card .add-btn').forEach((b, i) => {
  b.addEventListener('click', e => { e.stopPropagation(); addToCart(i); });
});

/* ================= INSTAGRAM GRID ================= */
const instaGrid = document.getElementById('instaGrid');
if (instaGrid) {
  const tiles = [
    {img:'images/menu/ig1.jpg',likes:'2.4k',comments:'118'},
    {img:'images/menu/strawberry.jpg',likes:'3.1k',comments:'204'},
    {img:'images/menu/ig2.jpg',likes:'1.8k',comments:'92'},
    {img:'images/menu/tiramisu.jpg',likes:'4.6k',comments:'331'},
    {img:'images/menu/ig3.jpg',likes:'2.2k',comments:'140'},
    {img:'images/menu/lemon.jpg',likes:'1.5k',comments:'77'}
  ];
  tiles.forEach(t => {
    const a = document.createElement('a');
    a.href = '#';
    a.className = 'insta-tile';
    a.setAttribute('aria-label', 'View Instagram post');
    a.innerHTML = `
      <img src="${t.img}" alt="CRISPO on Instagram" loading="lazy" decoding="async">
      <div class="insta-meta"><span>♥ ${t.likes}</span><span>💬 ${t.comments}</span></div>`;
    instaGrid.appendChild(a);
  });
  ScrollTrigger.batch('.insta-tile', {
    start: 'top 92%',
    onEnter: batch => batch.forEach((el, idx) => setTimeout(() => el.classList.add('in'), idx * 90))
  });
}

/* ================= CRAFT — HORIZONTAL PIN SCROLL (responsive) ================= */
const craftSection = document.querySelector('.craft');
const craftTrack = document.getElementById('craftTrack');
if (craftSection && craftTrack && gsap.matchMedia) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const getScrollAmount = () => Math.max(0, craftTrack.scrollWidth - window.innerWidth);
    const tween = gsap.to(craftTrack, {
      x: () => -getScrollAmount(),
      ease: 'none',
      scrollTrigger: {
        trigger: craftSection,
        start: 'top top',
        end: () => '+=' + getScrollAmount(),
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });
    return () => tween.kill(); // auto-cleanup when leaving this breakpoint
  });
}

/* ================= CART + CHECKOUT ENGINE ================= */
const priceNum = s => parseFloat(String(s).replace(/[^0-9.]/g, '')) || 0;
const fmt = n => '$' + n.toFixed(2);
const FREE_SHIP = 40;

let cart = [];
try { cart = JSON.parse(localStorage.getItem('crispo_cart')) || []; } catch (e) { cart = []; }
const saveCart = () => { try { localStorage.setItem('crispo_cart', JSON.stringify(cart)); } catch (e) {} };

// promo codes
const PROMOS = { 'CRISPO10': { rate: 0.10, label: '10% off' }, 'CRUNCH15': { rate: 0.15, label: '15% off' } };
let promo = null; // { code, rate, label }
const discountAmount = sub => promo ? sub * promo.rate : 0;

const cartBtn = document.getElementById('cartBtn');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartCount = document.getElementById('cartCount');
const cartBody = document.getElementById('cartBody');
const cartEmpty = document.getElementById('cartEmpty');
const cartFoot = document.getElementById('cartFoot');
const cartPageEl = document.getElementById('cartPage');

function cartTotals() {
  const count = cart.reduce((s, it) => s + it.qty, 0);
  const subtotal = cart.reduce((s, it) => s + priceNum(it.price) * it.qty, 0);
  return { count, subtotal };
}

function addToCart(i) {
  const p = PRODUCTS[i];
  if (!p) return;
  const existing = cart.find(it => it.n === p.n);
  if (existing) existing.qty++;
  else cart.push({ n: p.n, price: p.price, img: p.img, qty: 1 });
  saveCart();
  renderCart(true);
  showToast(`${p.n} added to your box`);
  openCart();
}
function changeQty(idx, delta) {
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
  renderCart();
}
function removeItem(idx) { cart.splice(idx, 1); saveCart(); renderCart(); }

function renderCart(bump) {
  const { count, subtotal } = cartTotals();
  // badge
  cartCount.textContent = count;
  cartCount.classList.toggle('show', count > 0);
  if (bump && count > 0) { cartCount.classList.remove('bump'); void cartCount.offsetWidth; cartCount.classList.add('bump'); }
  document.getElementById('cartItemCount').textContent = count + (count === 1 ? ' item' : ' items');

  // empty vs filled
  const empty = cart.length === 0;
  cartEmpty.classList.toggle('show', empty);
  cartFoot.classList.toggle('hide', empty);
  cartBody.style.display = empty ? 'none' : 'flex';

  // items
  cartBody.innerHTML = cart.map((it, idx) => `
    <div class="cart-item">
      <img src="${it.img}" alt="${it.n}">
      <div class="cart-item-info">
        <h4>${it.n}</h4>
        <span class="ci-price">${it.price}</span>
        <div class="cart-qty">
          <button data-dec="${idx}" aria-label="Decrease">−</button>
          <span>${it.qty}</span>
          <button data-inc="${idx}" aria-label="Increase">+</button>
        </div>
      </div>
      <button class="ci-remove" data-rm="${idx}">Remove</button>
    </div>`).join('');

  // totals + free-ship progress
  document.getElementById('cartSubtotal').textContent = fmt(subtotal);
  const remaining = Math.max(0, FREE_SHIP - subtotal);
  const bar = document.getElementById('cartProgressBar');
  const msg = document.getElementById('cartProgressMsg');
  bar.style.width = Math.min(100, (subtotal / FREE_SHIP) * 100) + '%';
  if (remaining > 0) { msg.textContent = `Add ${fmt(remaining)} more for free shipping`; document.getElementById('cartShip').textContent = 'FREE over $40'; }
  else { msg.textContent = '🎉 You unlocked free shipping!'; document.getElementById('cartShip').textContent = 'FREE'; }

  if (typeof renderCartPage === 'function') renderCartPage();
}

// delegate qty/remove clicks
cartBody.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), rm = e.target.closest('[data-rm]');
  if (inc) changeQty(+inc.dataset.inc, 1);
  else if (dec) changeQty(+dec.dataset.dec, -1);
  else if (rm) removeItem(+rm.dataset.rm);
});

function openCart() { cartDrawer.classList.add('open'); cartBackdrop.classList.add('open'); cartDrawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open'); if (lenis) lenis.stop(); }
function closeCart() { cartDrawer.classList.remove('open'); cartBackdrop.classList.remove('open'); cartDrawer.setAttribute('aria-hidden', 'true'); if (!document.getElementById('checkout').classList.contains('open')) { document.body.classList.remove('modal-open'); if (lenis) lenis.start(); } }
cartBtn.addEventListener('click', openCart);
document.querySelectorAll('[data-cart-close]').forEach(el => el.addEventListener('click', closeCart));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && cartDrawer.classList.contains('open')) closeCart(); });

/* ---------- CHECKOUT ---------- */
const checkout = document.getElementById('checkout');
const cartCheckoutBtn = document.getElementById('cartCheckout');
let currentStep = 1;

function summaryHTML() {
  const { subtotal } = cartTotals();
  const ship = subtotal >= FREE_SHIP || subtotal === 0 ? 0 : 4.5;
  const disc = discountAmount(subtotal);
  const total = subtotal - disc + ship;
  return `
    <div class="cs-row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
    ${disc > 0 ? `<div class="cs-row"><span>Discount (${promo.code})</span><span>−${fmt(disc)}</span></div>` : ''}
    <div class="cs-row"><span>Shipping</span><span>${ship === 0 ? 'Free' : fmt(ship)}</span></div>
    <div class="cs-row total"><span>Total</span><span>${fmt(total)}</span></div>`;
}
function checkoutTotal() {
  const { subtotal } = cartTotals();
  const ship = subtotal >= FREE_SHIP || subtotal === 0 ? 0 : 4.5;
  return subtotal - discountAmount(subtotal) + ship;
}

function renderCheckout() {
  document.getElementById('checkoutItems').innerHTML = cart.map(it => `
    <div class="co-item">
      <img src="${it.img}" alt="${it.n}">
      <span class="co-name">${it.n}</span>
      <span class="co-qty">×${it.qty}</span>
      <span class="co-line">${fmt(priceNum(it.price) * it.qty)}</span>
    </div>`).join('');
  document.getElementById('checkoutSummary1').innerHTML = summaryHTML();
  document.getElementById('checkoutSummary3').innerHTML = summaryHTML();
  document.getElementById('payAmt').textContent = '· ' + fmt(checkoutTotal());
}

function goToStep(n) {
  currentStep = n;
  document.querySelectorAll('.cpane').forEach(p => p.classList.toggle('active', +p.dataset.pane === n));
  document.querySelectorAll('.cstep').forEach(s => {
    const sn = +s.dataset.step;
    s.classList.toggle('active', sn === n);
    s.classList.toggle('done', sn < n);
  });
  document.querySelector('.checkout-panes').scrollTop = 0;
}

function openCheckout() {
  if (cart.length === 0) { showToast('Your box is empty'); return; }
  renderCheckout();
  goToStep(1);
  closeCart();
  checkout.classList.add('open');
  checkout.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  if (lenis) lenis.stop();
}
function closeCheckout() {
  checkout.classList.remove('open');
  checkout.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (lenis) lenis.start();
}
cartCheckoutBtn.addEventListener('click', openCheckout);
document.querySelectorAll('[data-checkout-close]').forEach(el => el.addEventListener('click', closeCheckout));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && checkout.classList.contains('open') && currentStep !== 4) closeCheckout(); });

// step navigation buttons
document.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => goToStep(+b.dataset.next)));
document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => goToStep(+b.dataset.back)));

// delivery form -> payment
document.getElementById('deliveryForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.target);
  checkout.dataset.name = data.get('name');
  checkout.dataset.email = data.get('email');
  goToStep(3);
});

// card number light formatting
const cardInput = document.querySelector('#paymentForm input[name="card"]');
if (cardInput) cardInput.addEventListener('input', () => {
  let v = cardInput.value.replace(/\D/g, '').slice(0, 16);
  cardInput.value = v.replace(/(.{4})/g, '$1 ').trim();
});

// payment chips
document.querySelectorAll('.pay-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.pay-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
}));

// place order -> confirmation
document.getElementById('paymentForm').addEventListener('submit', e => {
  e.preventDefault();
  const btn = document.getElementById('placeOrderBtn');
  btn.querySelector('span').textContent = 'Processing…';
  setTimeout(() => {
    const orderNo = '#CR-' + Math.floor(10000 + Math.random() * 89999);
    document.getElementById('doneName').textContent = (checkout.dataset.name || 'friend').split(' ')[0];
    document.getElementById('doneEmail').textContent = checkout.dataset.email || 'your inbox';
    document.getElementById('doneOrderNo').textContent = orderNo;
    document.getElementById('doneTotal').textContent = fmt(checkoutTotal());
    goToStep(4);
    btn.querySelector('span').textContent = 'Place order';
    // clear cart after successful order
    cart = []; saveCart(); renderCart();
  }, 1100);
});

// initial paint
renderCart();

/* ================= SHOP PAGE ================= */
function productCardHTML(p, i, linkToProduct) {
  return `
    <article class="menu-card" data-cat="${p.cat}" data-index="${i}">
      <div class="mc-media">
        <span class="mc-badge">${p.badge}</span>
        <img src="${p.img}" alt="${p.n} wafer" loading="lazy" decoding="async">
        <div class="mc-view"><span>${linkToProduct ? 'View product' : 'View details'}</span><i>→</i></div>
      </div>
      <div class="mc-body">
        <div class="mc-row"><h3>${p.n}</h3><span class="mc-price">${p.price}</span></div>
        <div class="mc-tag-line">${p.kicker}<span class="mc-dot"></span>${p.weight}</div>
        <div class="mc-rating"><span class="mc-stars">${starString(p.rating)}</span> ${p.rating} · ${p.reviews}</div>
        <button class="mc-add" data-add="${i}">Add to box <i>+</i></button>
      </div>
    </article>`;
}

const shopGrid = document.getElementById('shopGrid');
if (shopGrid) {
  const shopCount = document.getElementById('shopCount');
  shopGrid.innerHTML = PRODUCTS.map((p, i) => productCardHTML(p, i, true)).join('');
  if (shopCount) shopCount.textContent = PRODUCTS.length + ' flavors';

  // navigate to product page on card click (except add button)
  shopGrid.querySelectorAll('.menu-card').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', e => {
      if (e.target.closest('[data-add]')) return;
      location.href = 'product.html?id=' + card.dataset.index;
    });
  });
  shopGrid.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); addToCart(+b.dataset.add); }));

  ScrollTrigger.batch('#shopGrid .menu-card', {
    start: 'top 94%',
    onEnter: batch => batch.forEach((el, idx) => setTimeout(() => el.classList.add('in'), idx * 50))
  });

  // shop filters
  const shopFilters = document.getElementById('shopFilters');
  if (shopFilters) {
    shopFilters.addEventListener('click', e => {
      const chip = e.target.closest('.filter-chip'); if (!chip) return;
      shopFilters.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const f = chip.dataset.filter; let shown = 0;
      shopGrid.querySelectorAll('.menu-card').forEach(card => {
        const show = f === 'all' || card.dataset.cat === f;
        card.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      if (shopCount) shopCount.textContent = shown + (shown === 1 ? ' flavor' : ' flavors');
      ScrollTrigger.refresh();
    });
  }
}

/* ================= PRODUCT DETAIL PAGE ================= */
const productDetail = document.getElementById('productDetail');
if (productDetail) {
  const id = parseInt(new URLSearchParams(location.search).get('id'), 10);
  const i = (id >= 0 && id < PRODUCTS.length) ? id : 0;
  const p = PRODUCTS[i];
  document.title = `${p.n} — CRISPO Wafers`;

  productDetail.innerHTML = `
    <div class="pd-media">
      <span class="pd-badge">${p.badge}</span>
      <img src="${p.img}" alt="${p.n} wafer" fetchpriority="high" decoding="async">
    </div>
    <div class="pd-info">
      <a href="shop.html" class="pd-back">← All flavors</a>
      <span class="pd-kicker">${p.kicker}</span>
      <h1>${p.n}</h1>
      <div class="pd-rating"><span class="stars">${starString(p.rating)}</span> ${p.rating} · ${p.reviews} reviews</div>
      <p class="pd-desc">${p.desc}</p>
      <div class="pd-specs">
        <div class="m-spec"><span>Net weight</span><strong>${p.weight}</strong></div>
        <div class="m-spec"><span>Energy</span><strong>${p.cal}</strong></div>
        <div class="m-spec"><span>Build</span><strong>${p.layers}</strong></div>
        <div class="m-spec"><span>Profile</span><strong>${p.spice}</strong></div>
      </div>
      <p class="pd-ing"><b>Ingredients</b>${p.ing}</p>
      <div class="pd-buy">
        <div class="pd-qty"><button id="pdMinus" aria-label="Decrease">−</button><span id="pdQty">1</span><button id="pdPlus" aria-label="Increase">+</button></div>
        <button class="pd-add" id="pdAdd"><span>Add to box · ${p.price}</span><i>→</i></button>
      </div>
      <ul class="pd-perks">
        <li>🚚 Free shipping over $40</li>
        <li>🥨 Baked &amp; shipped within 24h</li>
        <li>🌿 100% natural · zero palm oil</li>
      </ul>
    </div>`;

  let qty = 1;
  const qtyEl = document.getElementById('pdQty');
  document.getElementById('pdMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); qtyEl.textContent = qty; });
  document.getElementById('pdPlus').addEventListener('click', () => { qty++; qtyEl.textContent = qty; });
  document.getElementById('pdAdd').addEventListener('click', () => { for (let k = 0; k < qty; k++) addToCart(i); });

  // related products (same category, excluding current)
  const relWrap = document.getElementById('relatedGrid');
  if (relWrap) {
    const related = PRODUCTS.map((pp, idx) => ({ pp, idx })).filter(o => o.pp.cat === p.cat && o.idx !== i).slice(0, 4);
    const pool = related.length ? related : PRODUCTS.map((pp, idx) => ({ pp, idx })).filter(o => o.idx !== i).slice(0, 4);
    relWrap.innerHTML = pool.map(o => productCardHTML(o.pp, o.idx, true)).join('');
    relWrap.querySelectorAll('.menu-card').forEach(card => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', e => { if (e.target.closest('[data-add]')) return; location.href = 'product.html?id=' + card.dataset.index; });
    });
    relWrap.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); addToCart(+b.dataset.add); }));
  }
}

/* ================= CONTACT FORM ================= */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = (new FormData(contactForm).get('name') || 'there').split(' ')[0];
    const note = document.getElementById('contactNote');
    note.textContent = `Thanks, ${name}! Your message is on its way — we'll reply within a day.`;
    gsap.fromTo(note, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5 });
    contactForm.reset();
  });
}

/* ================= FAQ ACCORDION ================= */
document.querySelectorAll('.faq-item').forEach(item => {
  const a = item.querySelector('.faq-a');
  item.querySelector('.faq-q').addEventListener('click', () => {
    const open = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(o => { o.classList.remove('open'); o.querySelector('.faq-a').style.maxHeight = null; });
    if (!open) { item.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
  });
});

/* ================= DEDICATED CART PAGE ================= */
function renderCartPage() {
  if (!cartPageEl) return;
  const { subtotal, count } = cartTotals();
  if (cart.length === 0) {
    cartPageEl.innerHTML = `
      <div class="cartpage-empty">
        <div class="cart-empty-ic">🥨</div>
        <h2>Your bag is empty</h2>
        <p>Looks like you haven't added a crunch yet. Let's fix that.</p>
        <a href="shop.html" class="btn btn-primary"><span>Browse all flavors</span><i>→</i></a>
      </div>`;
    return;
  }
  const disc = discountAmount(subtotal);
  const ship = subtotal >= FREE_SHIP ? 0 : 4.5;
  const total = subtotal - disc + ship;
  const remaining = Math.max(0, FREE_SHIP - subtotal);

  cartPageEl.innerHTML = `
    <div class="cartpage-items">
      <div class="cartpage-head"><span>Product</span><span>Qty</span><span>Total</span></div>
      ${cart.map((it, idx) => `
        <div class="cartpage-row">
          <div class="cpr-product">
            <img src="${it.img}" alt="${it.n}">
            <div><h4>${it.n}</h4><span>${it.price} each</span><button class="cpr-remove" data-rm="${idx}">Remove</button></div>
          </div>
          <div class="cart-qty cpr-qty"><button data-dec="${idx}">−</button><span>${it.qty}</span><button data-inc="${idx}">+</button></div>
          <div class="cpr-line">${fmt(priceNum(it.price) * it.qty)}</div>
        </div>`).join('')}
      <a href="shop.html" class="cartpage-continue">← Continue shopping</a>
    </div>
    <aside class="cartpage-summary">
      <h3>Order summary</h3>
      <div class="cs-row"><span>Subtotal (${count})</span><span>${fmt(subtotal)}</span></div>
      ${disc > 0 ? `<div class="cs-row discount"><span>Discount (${promo.code})</span><span>−${fmt(disc)}</span></div>` : ''}
      <div class="cs-row"><span>Shipping</span><span>${ship === 0 ? 'Free' : fmt(ship)}</span></div>
      ${remaining > 0 ? `<div class="cs-shipnote">Add ${fmt(remaining)} more for free shipping</div>` : `<div class="cs-shipnote ok">🎉 You've unlocked free shipping</div>`}
      <div class="promo-row">
        <input type="text" id="promoInput" placeholder="Promo code (try CRISPO10)" ${promo ? 'disabled value="' + promo.code + '"' : ''}>
        <button id="promoApply">${promo ? 'Applied' : 'Apply'}</button>
      </div>
      <p class="promo-msg" id="promoMsg">${promo ? '✓ ' + promo.label + ' applied' : ''}</p>
      <div class="cs-row total"><span>Total</span><span>${fmt(total)}</span></div>
      <button class="pd-add cartpage-checkout" id="cartpageCheckout"><span>Proceed to checkout</span><i>→</i></button>
      <p class="cart-secure">🔒 Secure demo checkout · No real payment taken</p>
    </aside>`;
}
if (cartPageEl) {
  cartPageEl.addEventListener('click', e => {
    const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), rm = e.target.closest('[data-rm]');
    if (inc) changeQty(+inc.dataset.inc, 1);
    else if (dec) changeQty(+dec.dataset.dec, -1);
    else if (rm) removeItem(+rm.dataset.rm);
    else if (e.target.closest('#promoApply')) {
      const input = document.getElementById('promoInput');
      const msg = document.getElementById('promoMsg');
      if (!input || promo) return;
      const code = (input.value || '').trim().toUpperCase();
      if (PROMOS[code]) { promo = { code, ...PROMOS[code] }; renderCart(); }
      else if (msg) { msg.textContent = '✗ That code isn\'t valid'; msg.style.color = 'var(--brand)'; }
    }
    else if (e.target.closest('#cartpageCheckout')) { if (typeof openCheckout === 'function') openCheckout(); }
  });
  renderCartPage();
}

/* refresh triggers once everything is in the DOM */
ScrollTrigger.refresh();
