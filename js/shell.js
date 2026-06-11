/* CRISPO — shared site shell (nav, footer, cart, checkout, modal) injected on every page */
(function () {
  const page = document.body.dataset.page || '';
  const file = (location.pathname.split('/').pop() || 'index.html');
  const is = n => file === n || (n === 'index.html' && (file === '' || page === 'home'));

  const logoSVG = `<svg class="logo-mark" width="34" height="34" viewBox="0 0 40 40" fill="none">
    <rect x="6" y="26" width="28" height="6" rx="3" fill="currentColor"/>
    <rect x="9" y="17" width="22" height="6" rx="3" fill="currentColor" opacity=".7"/>
    <rect x="12" y="8" width="16" height="6" rx="3" fill="currentColor" opacity=".45"/></svg>`;

  const links = [
    { href: 'index.html', label: 'Home' },
    { href: 'shop.html', label: 'Shop' },
    { href: 'about.html', label: 'About' },
    { href: 'contact.html', label: 'Contact' }
  ];
  const navLinks = links.map(l => `<a href="${l.href}" class="${is(l.href) ? 'active' : ''}"><span>${l.label}</span></a>`).join('');
  const mobLinks = links.map(l => `<a href="${l.href}" class="${is(l.href) ? 'active' : ''}">${l.label}</a>`).join('');

  // ---- TOP CHROME (cursor, progress, loader on home only, noise, nav, mobile menu) ----
  const loader = is('index.html') ? `
  <div class="loader" id="loader">
    <div class="loader-text">${logoSVG.replace('logo-mark', 'loader-mark').replace('width="34" height="34"', 'width="46" height="46"')} CRISPO</div>
    <div class="loader-bar"><span id="loaderProgress"></span></div>
  </div>` : '';

  const top = `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="cursor" id="cursor"></div>
  <div class="cursor-ring" id="cursorRing"></div>
  <div class="scroll-progress"><span id="scrollProgress"></span></div>
  ${loader}
  <div class="noise"></div>
  <header class="nav" id="nav">
    <div class="nav-inner">
      <a href="index.html" class="logo">${logoSVG}<span class="logo-word">CRISPO<i>.</i></span></a>
      <nav class="nav-links">${navLinks}</nav>
      <div class="nav-right">
        <a href="shop.html" class="nav-cta"><span>Shop Now</span></a>
        <button class="cart-btn" id="cartBtn" aria-label="Open cart">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
          <span class="cart-count" id="cartCount">0</span>
        </button>
        <button class="burger" id="burger" aria-label="menu"><i></i><i></i></button>
      </div>
    </div>
  </header>
  <div class="mobile-menu" id="mobileMenu">
    ${mobLinks}
    <a href="shop.html" class="mm-cta">Shop Now</a>
  </div>`;

  // ---- FOOTER ----
  const footer = `
  <footer class="footer">
    <div class="footer-top">
      <h2>${logoSVG.replace('logo-mark', 'footer-mark').replace('width="34" height="34"', 'width="56" height="56"')} CRISPO<span>.</span></h2>
      <a href="#top" class="back-top" data-top>Back to top ↑</a>
    </div>
    <div class="footer-grid">
      <div><h4>Shop</h4><a href="shop.html">All Flavors</a><a href="shop.html">Gift Boxes</a><a href="shop.html">Subscriptions</a></div>
      <div><h4>Company</h4><a href="about.html">Our Story</a><a href="about.html">Sustainability</a><a href="contact.html">Careers</a></div>
      <div><h4>Help</h4><a href="contact.html">Contact</a><a href="contact.html">Shipping</a><a href="contact.html">Returns</a></div>
      <div><h4>Connect</h4><a href="#">Instagram</a><a href="#">TikTok</a><a href="contact.html">Email Us</a></div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 Crispo Wafers Co. All crumbs reserved.</span>
      <span>Designed &amp; baked with ♥</span>
    </div>
  </footer>`;

  // ---- CART DRAWER + CHECKOUT + MODAL + TOAST ----
  const overlays = `
  <div class="cart-backdrop" id="cartBackdrop" data-cart-close></div>
  <aside class="cart-drawer" id="cartDrawer" aria-label="Shopping cart" aria-hidden="true">
    <div class="cart-head"><div><h3>Your box</h3><span id="cartItemCount">0 items</span></div>
      <button class="cart-x" data-cart-close aria-label="Close cart">&times;</button></div>
    <div class="cart-body" id="cartBody"></div>
    <div class="cart-empty" id="cartEmpty">
      <div class="cart-empty-ic">🥨</div><p>Your box is empty.</p>
      <span>Add a wafer or three — they ship fresh within 24 hours.</span>
      <a href="shop.html" class="btn btn-primary"><span>Start snacking</span><i>→</i></a>
    </div>
    <div class="cart-foot" id="cartFoot">
      <div class="cart-row"><span>Subtotal</span><strong id="cartSubtotal">$0.00</strong></div>
      <div class="cart-row muted"><span>Shipping</span><span id="cartShip">FREE over $40</span></div>
      <div class="cart-progress"><div class="cart-progress-bar"><span id="cartProgressBar"></span></div>
        <p id="cartProgressMsg">Add $40.00 more for free shipping</p></div>
      <button class="cart-checkout" id="cartCheckout"><span>Checkout</span><i>→</i></button>
      <a href="cart.html" class="cart-viewfull">View full bag →</a>
      <p class="cart-secure">🔒 Secure demo checkout · No real payment taken</p>
    </div>
  </aside>

  <div class="checkout" id="checkout" aria-hidden="true">
    <div class="checkout-overlay" data-checkout-close></div>
    <div class="checkout-card">
      <button class="checkout-x" data-checkout-close aria-label="Close checkout">&times;</button>
      <div class="checkout-steps" id="checkoutSteps">
        <span class="cstep active" data-step="1"><i>1</i> Bag</span>
        <span class="cstep" data-step="2"><i>2</i> Delivery</span>
        <span class="cstep" data-step="3"><i>3</i> Payment</span>
        <span class="cstep" data-step="4"><i>4</i> Done</span>
      </div>
      <div class="checkout-panes">
        <section class="cpane active" data-pane="1">
          <h3>Review your bag</h3>
          <div class="checkout-items" id="checkoutItems"></div>
          <div class="checkout-summary" id="checkoutSummary1"></div>
          <button class="checkout-next" data-next="2"><span>Continue to delivery</span><i>→</i></button>
        </section>
        <section class="cpane" data-pane="2">
          <h3>Where's it going?</h3>
          <form class="checkout-form" id="deliveryForm">
            <div class="field"><label>Full name</label><input type="text" name="name" required placeholder="Jordan Baker"></div>
            <div class="field"><label>Email</label><input type="email" name="email" required placeholder="you@email.com"></div>
            <div class="field full"><label>Street address</label><input type="text" name="address" required placeholder="221B Baker Street"></div>
            <div class="field"><label>City</label><input type="text" name="city" required placeholder="London"></div>
            <div class="field"><label>Postcode</label><input type="text" name="zip" required placeholder="NW1 6XE"></div>
            <div class="field full"><label>Delivery note <span>(optional)</span></label><input type="text" name="note" placeholder="Leave at the door, please"></div>
            <div class="checkout-actions"><button type="button" class="checkout-back" data-back="1">← Back</button>
              <button type="submit" class="checkout-next"><span>Continue to payment</span><i>→</i></button></div>
          </form>
        </section>
        <section class="cpane" data-pane="3">
          <h3>Payment</h3>
          <div class="demo-note">⚠️ This is a demo store — do not enter real card details. No payment is processed.</div>
          <form class="checkout-form" id="paymentForm">
            <div class="field full"><label>Card number</label><input type="text" inputmode="numeric" name="card" placeholder="4242 4242 4242 4242" maxlength="19"></div>
            <div class="field"><label>Expiry</label><input type="text" name="exp" placeholder="12 / 28" maxlength="7"></div>
            <div class="field"><label>CVC</label><input type="text" inputmode="numeric" name="cvc" placeholder="123" maxlength="4"></div>
            <div class="pay-methods"><span class="pay-chip active">💳 Card</span><span class="pay-chip">  Apple Pay</span><span class="pay-chip">🅿️ PayPal</span></div>
            <div class="checkout-summary" id="checkoutSummary3"></div>
            <div class="checkout-actions"><button type="button" class="checkout-back" data-back="2">← Back</button>
              <button type="submit" class="checkout-pay" id="placeOrderBtn"><span>Place order</span><i id="payAmt">→</i></button></div>
          </form>
        </section>
        <section class="cpane cpane-done" data-pane="4">
          <div class="done-check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none"/><path fill="none" d="M14 27l8 8 16-16"/></svg></div>
          <h3>Order confirmed!</h3>
          <p class="done-sub">Thank you, <span id="doneName">friend</span>. Your wafers are being hand-packed right now.</p>
          <div class="done-order">
            <div><span>Order number</span><strong id="doneOrderNo">#CR-00000</strong></div>
            <div><span>Total paid</span><strong id="doneTotal">$0.00</strong></div>
            <div><span>Arriving</span><strong id="doneEta">in 2–3 days</strong></div>
          </div>
          <p class="done-email">A receipt is on its way to <span id="doneEmail">your inbox</span>.</p>
          <button class="checkout-next" data-checkout-close id="doneClose"><span>Keep browsing</span><i>→</i></button>
        </section>
      </div>
    </div>
  </div>

  <div class="modal" id="productModal" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="modal-overlay" data-close></div>
    <div class="modal-card">
      <button class="modal-close" data-close aria-label="Close">&times;</button>
      <div class="modal-media"><span class="m-badge" id="mBadge">Best Seller</span><img id="mImg" src="" alt="" decoding="async"></div>
      <div class="modal-body">
        <span class="m-kicker" id="mKicker">Signature</span>
        <h3 id="mName">Vanilla Dream</h3>
        <div class="m-rating"><span class="stars" id="mStars">★★★★★</span><span id="mReviews">4.9 · 212 reviews</span></div>
        <p class="m-desc" id="mDesc"></p>
        <div class="m-specs" id="mSpecs"></div>
        <p class="m-ingredients" id="mIngredients"></p>
        <div class="m-foot"><span class="m-price" id="mPrice">$8.50</span>
          <button class="m-add" id="mAdd"><span>Add to box</span><i>+</i></button></div>
      </div>
    </div>
  </div>

  <div class="toast" id="toast"><i>✓</i><span id="toastMsg">Added to your box</span></div>`;

  document.body.insertAdjacentHTML('afterbegin', top);
  document.body.insertAdjacentHTML('beforeend', footer + overlays);

  // Fail-safe: never leave a visitor stuck on the loader if a script errors
  function rescue() {
    const l = document.getElementById('loader');
    if (l && !l.classList.contains('done')) l.classList.add('done');
    document.querySelectorAll('.reveal-up').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; });
    document.querySelectorAll('.ch-in,.hero-title .word').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; });
    document.querySelectorAll('.menu-card,.insta-tile').forEach(e => e.classList.add('in'));
  }
  setTimeout(rescue, 4000);
  window.addEventListener('error', () => setTimeout(rescue, 200));

  // smooth-scroll "back to top" links
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-top]');
    if (t) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
})();
