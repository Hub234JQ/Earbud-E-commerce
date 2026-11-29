/* EarSound store (concept) — 2026 refresh.
   One small script for every page: product data, a cart saved in localStorage (so it follows you between pages),
   working search + filters, checkout -> order confirmation, theme switch. Nothing is really for sale. */

const PRODUCTS = [
  { id: 'nothing-ear-2', name: 'Nothing Ear (2)', full: '[Local SG Stock] Nothing Ear (2) Ultra Light Wireless Buds (White)', price: 199.00, img: 'p1', type: 'earbuds', link: 'https://sg.nothing.tech/products/ear-2' },
  { id: 'redmi-buds-3-lite', name: 'Xiaomi Redmi Buds 3 Lite', full: 'Xiaomi Redmi Buds 3 Lite Global Version', price: 19.90, img: 'p2', type: 'earbuds', link: 'https://www.mi.com/sg/product/redmi-buds-3-lite/', tag: 'Best value' },
  { id: 'hoco-ew42', name: 'HOCO EW42', full: 'HOCO Original EW42 True Wireless Earphone, Bluetooth 5.3, built-in microphone, in-ear handsfree', price: 19.70, img: 'p3', type: 'earbuds', link: 'https://hocotech.com/' },
  { id: 'bw-px8', name: 'Bowers & Wilkins Px8', full: 'B&W Bowers & Wilkins Px8 over-ear wireless headphones with active noise cancelling', price: 939.00, img: 'p4', type: 'headphones', link: 'https://www.bowerswilkins.com/en-eu/product/headphones/px8', tag: 'Premium', note: 'Pre-order' },
  { id: 'rock-space-o2', name: 'Rock Space O2', full: 'Rock Space [SG] O2 wireless headphone, Bluetooth, foldable, with built-in microphone', price: 35.00, img: 'p5', type: 'headphones' },
  { id: 'sg-super-bass', name: 'Super Bass Bluetooth Headphone', full: 'Singapore wireless Bluetooth headphone, super bass stereo, noise cancelling, with microphone (gaming headset)', price: 18.00, img: 'p6', type: 'headphones', link: 'https://shopee.sg/Singapore-Wireless-Bluetooth-Headphone-Super-Bass-Stereo-Noise-Cancelling-Headphones-with-microphone-Gaming-Headset-i.1230567.14708321551' },
];
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => '$' + n.toFixed(2);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

/* ---------- Cart ---------- */
const CART = 'es_cart';
const cart = {
  items() { return store.get(CART, {}); },
  save(c) { store.set(CART, c); renderBadge(true); },
  add(id, n = 1) { const c = this.items(); c[id] = (c[id] || 0) + n; this.save(c); },
  set(id, n) { const c = this.items(); if (n <= 0) delete c[id]; else c[id] = n; this.save(c); },
  clear() { this.save({}); },
  count() { return Object.values(this.items()).reduce((a, b) => a + b, 0); },
  lines() { return Object.entries(this.items()).filter(([id]) => byId[id]).map(([id, qty]) => ({ ...byId[id], qty, total: byId[id].price * qty })); },
};
function renderBadge(bump) {
  const b = $('.badge'); if (!b) return;
  const n = cart.count();
  b.textContent = n; b.hidden = n === 0;
  $('.cart-link')?.setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`);
  if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}

let toastTimer;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = `<span>${esc(msg)}</span><a href="cart.html">View cart</a>`;
  t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- Product cards ---------- */
const card = (p) => `
  <article class="card" data-type="${p.type}">
    <div class="card__img">
      ${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ''}${p.note ? `<span class="tag tag--warn">${esc(p.note)}</span>` : ''}
      <picture><source srcset="image/web/${p.img}.webp" type="image/webp"><img src="image/web/${p.img}.jpg" alt="${esc(p.name)}" loading="lazy" width="320" height="320"></picture>
    </div>
    <div class="card__body">
      <h3 class="card__name">${esc(p.name)}</h3>
      <p class="card__full">${esc(p.full)}</p>
      ${p.link ? `<a class="card__more" href="${p.link}" target="_blank" rel="noopener">Product details ↗</a>` : ''}
      <div class="card__row">
        <span class="price">${money(p.price)}</span>
        <button type="button" class="btn btn--sm" data-add="${p.id}">Add to cart</button>
      </div>
    </div>
  </article>`;

document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) { const p = byId[add.dataset.add]; cart.add(p.id); toast(`${p.name} added to your cart`); }
});

/* ---------- Home: grid + search + filters ---------- */
function mountShop() {
  const grid = $('#products'); if (!grid) return;
  const params = new URLSearchParams(location.search);
  const input = $('#q');
  let type = 'all';
  if (params.get('q') && input) input.value = params.get('q');
  const draw = () => {
    const q = (input?.value || '').trim().toLowerCase();
    const list = PRODUCTS.filter((p) => (type === 'all' || p.type === type) && (!q || (p.name + ' ' + p.full).toLowerCase().includes(q)));
    grid.innerHTML = list.length ? list.map(card).join('') : `<p class="empty">No products match “${esc(q)}”. Try “buds” or “headphone”.</p>`;
    $('#count') && ($('#count').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`);
  };
  $$('.chip').forEach((c) => c.addEventListener('click', () => {
    type = c.dataset.type;
    $$('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    draw();
  }));
  input?.addEventListener('input', draw);
  draw();
  if (params.get('q')) $('#shop')?.scrollIntoView();
}

/* ---------- Cart page ---------- */
function mountCart() {
  const box = $('#cart'); if (!box) return;
  const draw = () => {
    const lines = cart.lines();
    const sub = lines.reduce((a, l) => a + l.total, 0);
    const ship = sub === 0 || sub >= 50 ? 0 : 3.5;
    box.innerHTML = lines.length ? `
      <div class="lines">${lines.map((l) => `
        <div class="line">
          <picture><source srcset="image/web/${l.img}.webp" type="image/webp"><img src="image/web/${l.img}.jpg" alt=""></picture>
          <div><p class="line__name">${esc(l.name)}</p><span class="line__price">${money(l.price)} each</span><br><button type="button" class="link-btn" data-remove="${l.id}">Remove</button></div>
          <div class="line__side">
            <div class="qty" role="group" aria-label="Quantity for ${esc(l.name)}">
              <button type="button" data-dec="${l.id}" aria-label="One less">−</button><output>${l.qty}</output><button type="button" data-inc="${l.id}" aria-label="One more">+</button>
            </div>
            <span class="line__total">${money(l.total)}</span>
          </div>
        </div>`).join('')}
        <button type="button" class="link-btn" data-clear style="justify-self:start">Clear cart</button>
      </div>
      <aside class="summary">
        <h2>Order summary</h2>
        <dl><dt>Items</dt><dd>${cart.count()}</dd><dt>Subtotal</dt><dd>${money(sub)}</dd><dt>Delivery</dt><dd>${ship ? money(ship) : 'Free'}</dd></dl>
        <dl class="total"><dt>Total</dt><dd>${money(sub + ship)}</dd></dl>
        <button type="button" class="btn btn--block" data-checkout>Checkout</button>
        <p class="small">${sub < 50 ? `Add ${money(50 - sub)} more for free delivery. ` : ''}Demo store: no payment is taken.</p>
      </aside>` : `
      <div class="empty" style="grid-column:1/-1">
        <p><strong>Your cart is empty.</strong></p>
        <p>Pick something you'd like to hear.</p>
        <a class="btn" href="index.html#shop">Browse products</a>
      </div>`;
  };
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    const c = cart.items();
    if (t.dataset.inc) cart.set(t.dataset.inc, (c[t.dataset.inc] || 0) + 1);
    if (t.dataset.dec) cart.set(t.dataset.dec, (c[t.dataset.dec] || 0) - 1);
    if (t.dataset.remove) cart.set(t.dataset.remove, 0);
    if ('clear' in t.dataset) cart.clear();
    if ('checkout' in t.dataset) {
      const lines = cart.lines(); if (!lines.length) return;
      const sub = lines.reduce((a, l) => a + l.total, 0);
      store.set('es_last_order', { no: 'ES-' + Date.now().toString(36).toUpperCase().slice(-6), at: new Date().toISOString(), lines: lines.map(({ name, qty, total }) => ({ name, qty, total })), sub, ship: sub >= 50 ? 0 : 3.5 });
      cart.clear(); location.href = 'buy.html'; return;
    }
    draw();
  });
  draw();
  const sug = $('#suggest'); if (sug) sug.innerHTML = PRODUCTS.slice(0, 4).map(card).join('');
  document.addEventListener('click', (e) => { if (e.target.closest('[data-add]')) setTimeout(draw, 0); });
}

/* ---------- Order confirmation ---------- */
function mountOrder() {
  const box = $('#order'); if (!box) return;
  const o = store.get('es_last_order', null);
  if (!o) { box.innerHTML = `<p class="hint">No recent order. <a href="index.html#shop">Go shopping</a>.</p>`; return; }
  const eta = new Date(new Date(o.at).getTime() + 7 * 864e5).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' });
  box.innerHTML = `
    <p>Order <strong>${esc(o.no)}</strong> · estimated delivery <strong>${eta}</strong></p>
    <div class="receipt"><table>
      <tbody>${o.lines.map((l) => `<tr><td>${esc(l.name)} × ${l.qty}</td><td>${money(l.total)}</td></tr>`).join('')}
      <tr><td>Delivery</td><td>${o.ship ? money(o.ship) : 'Free'}</td></tr></tbody>
      <tfoot><tr><td>Total</td><td>${money(o.sub + o.ship)}</td></tr></tfoot>
    </table></div>`;
}

/* ---------- Contact form (no server: confirm on the page) ---------- */
function mountContact() {
  const f = $('#feedback'); if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = $('#thanks');
    n.hidden = false;
    n.innerHTML = `<strong>Thanks, ${esc(f.name.value.split(' ')[0])}!</strong> This is a demo store, so your feedback wasn't sent anywhere, but it would have reached our (fictional) team.`;
    f.reset(); n.scrollIntoView({ block: 'center' });
  });
}

/* ---------- Header: search on other pages, mobile menu, theme ---------- */
function mountHeader() {
  const form = $('.search');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $('#q').value.trim();
    if ($('#products')) { $('#shop').scrollIntoView(); return; }
    location.href = 'index.html' + (q ? '?q=' + encodeURIComponent(q) : '') + '#shop';
  });
  const menu = $('.menu-btn'), nav = $('.nav');
  menu?.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav?.classList.contains('open')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.focus(); } });
  const tb = $('.theme-btn');
  const label = () => tb && tb.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  label();
  tb?.addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('es_theme', t); } catch { /* ignore */ }
    label();
  });
  $$('.js-year').forEach((y) => (y.textContent = new Date().getFullYear()));
}

mountHeader(); renderBadge(); mountShop(); mountCart(); mountOrder(); mountContact();
window.addEventListener('storage', (e) => { if (e.key === CART) renderBadge(); });
