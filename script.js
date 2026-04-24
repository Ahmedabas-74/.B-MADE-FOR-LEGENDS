/* ==========================================================
   .B SPORTS STORE — script.js
   Ahmed Abas
   ========================================================== */


/* ──────────────────────────────────────────────
   1. CART & WISHLIST — localStorage
   ────────────────────────────────────────────── */

const Cart = {
  get()          { return JSON.parse(localStorage.getItem('b_cart') || '[]'); },
  save(items)    { localStorage.setItem('b_cart', JSON.stringify(items)); },
  count()        { return this.get().reduce((s, i) => s + i.qty, 0); },

  add(name, price, brand, imgSrc) {
    const items = this.get();
    const found = items.find(i => i.name === name);
    if (found) { found.qty += 1; }
    else        { items.push({ name, price, brand, imgSrc, qty: 1 }); }
    this.save(items);
    this.updateBadge();
    showToast('"' + name + '" added to cart');
  },

  remove(name) {
    this.save(this.get().filter(i => i.name !== name));
    this.updateBadge();
  },

  updateBadge() {
    const n = this.count();
    document.querySelectorAll('.cart-badge').forEach(b => b.textContent = n);
  }
};

const Wishlist = {
  get()          { return JSON.parse(localStorage.getItem('b_wishlist') || '[]'); },
  save(items)    { localStorage.setItem('b_wishlist', JSON.stringify(items)); },
  has(name)      { return this.get().some(i => i.name === name); },
  count()        { return this.get().length; },

  toggle(name, price, brand, imgSrc) {
    const items = this.get();
    const idx   = items.findIndex(i => i.name === name);
    if (idx > -1) {
      items.splice(idx, 1);
      this.save(items);
      this.updateBadge();
      showToast('"' + name + '" removed from wishlist');
      return false;
    }
    items.push({ name, price, brand, imgSrc });
    this.save(items);
    this.updateBadge();
    showToast('"' + name + '" saved to wishlist');
    return true;
  },

  updateBadge() {
    const n = this.count();
    document.querySelectorAll('.wishlist-badge').forEach(b => {
      b.textContent   = n;
      b.style.display = n === 0 ? 'none' : 'flex';
    });
  }
};


/* ──────────────────────────────────────────────
   2. TOAST
   ────────────────────────────────────────────── */

function showToast(msg) {
  document.querySelectorAll('.b-toast').forEach(t => t.remove());

  if (!document.querySelector('#b-toast-style')) {
    const s = document.createElement('style');
    s.id = 'b-toast-style';
    s.textContent = `
      @keyframes toastIn  { from{transform:translateX(120%);opacity:0} to{transform:translateX(0);opacity:1} }
      @keyframes toastOut { from{transform:translateX(0);opacity:1}    to{transform:translateX(120%);opacity:0} }
      .b-toast {
        position:fixed; bottom:30px; right:30px;
        background:#fff; color:#000;
        padding:13px 22px; font-size:13px; font-weight:600;
        letter-spacing:.4px; z-index:99999;
        box-shadow:0 4px 20px rgba(0,0,0,.5);
        border-left:4px solid #000; max-width:300px;
        animation: toastIn .35s ease forwards;
      }
    `;
    document.head.appendChild(s);
  }

  const t = document.createElement('div');
  t.className   = 'b-toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.animation = 'toastOut .35s ease forwards';
    setTimeout(() => t.remove(), 350);
  }, 2800);
}


/* ──────────────────────────────────────────────
   3. SHARED MODAL STYLES (injected once)
   ────────────────────────────────────────────── */

function injectModalStyles() {
  if (document.querySelector('#b-modal-style')) return;
  const s = document.createElement('style');
  s.id = 'b-modal-style';
  s.textContent = `
    @keyframes fadeModalBg    { from{opacity:0}              to{opacity:1} }
    @keyframes slideFromRight { from{transform:translateX(100%)} to{transform:translateX(0)} }

    .b-side-panel {
      background:#0d0d0d; width:420px; max-width:100vw;
      height:100%; overflow-y:auto; padding:28px 22px;
      border-left:1px solid #222;
      animation: slideFromRight .35s ease;
      display:flex; flex-direction:column;
    }

    .b-modal-item {
      display:flex; gap:13px; align-items:flex-start;
      border-bottom:1px solid #1a1a1a; padding:13px 0;
    }
    .b-modal-item img {
      width:68px; height:68px; object-fit:cover;
      flex-shrink:0; border-radius:4px; background:#1a1a1a;
    }
    .b-modal-item-info  { flex:1; }
    .b-modal-item-name  { font-size:13px; font-weight:600; color:#fff; margin-bottom:3px; }
    .b-modal-item-brand { font-size:11px; color:#666; text-transform:uppercase; letter-spacing:.5px; }
    .b-modal-item-price { font-size:14px; font-weight:700; color:#fff; margin-top:4px; }

    .b-modal-remove {
      background:none; border:none; color:#555; font-size:17px;
      cursor:pointer; padding:3px; transition:color .2s; flex-shrink:0;
    }
    .b-modal-remove:hover { color:#e00; }

    .b-move-cart {
      background:#fff; color:#000; border:none;
      font-size:11px; font-weight:700; letter-spacing:1px;
      text-transform:uppercase; padding:6px 11px; cursor:pointer;
      margin-top:7px; transition:all .2s;
    }
    .b-move-cart:hover { background:#ddd; }

    .b-modal-empty {
      flex:1; display:flex; flex-direction:column;
      align-items:center; justify-content:center;
      color:#444; font-size:14px; gap:12px; text-align:center;
    }
    .b-modal-empty i { font-size:46px; }

    .b-modal-cta { margin-top:auto; padding-top:18px; }

    .b-btn-primary {
      display:block; width:100%; text-align:center;
      padding:13px; font-weight:700; font-size:14px;
      text-transform:uppercase; letter-spacing:1px;
      cursor:pointer; border:none; margin-bottom:9px;
      background:#fff; color:#000; transition:all .2s;
    }
    .b-btn-primary:hover { background:#ddd; }

    .b-btn-ghost {
      display:block; width:100%; text-align:center;
      padding:13px; font-weight:600; font-size:13px;
      text-transform:uppercase; letter-spacing:1px;
      cursor:pointer; background:transparent; color:#777;
      border:1px solid #333; transition:all .2s;
    }
    .b-btn-ghost:hover { color:#fff; border-color:#fff; }

    .qty-ctrl {
      display:flex; align-items:center; gap:8px; margin-top:6px;
    }
    .qty-btn {
      background:#222; border:none; color:#fff;
      width:24px; height:24px; cursor:pointer;
      font-size:14px; border-radius:3px; line-height:1;
      transition:background .2s;
    }
    .qty-btn:hover { background:#444; }
    .qty-val { min-width:20px; text-align:center; font-size:13px; }
  `;
  document.head.appendChild(s);
}


/* ──────────────────────────────────────────────
   4. WISHLIST MODAL
   ────────────────────────────────────────────── */

function openWishlistModal() {
  document.querySelectorAll('#b-wish-overlay').forEach(el => el.remove());
  injectModalStyles();

  const overlay = document.createElement('div');
  overlay.id = 'b-wish-overlay';
  overlay.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,.85);
    z-index:9999;display:flex;justify-content:flex-end;
    animation:fadeModalBg .3s ease;
  `;

  const panel = document.createElement('div');
  panel.className = 'b-side-panel';

  const items = Wishlist.get();

  // Header
  const hdr = document.createElement('div');
  hdr.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;';
  hdr.innerHTML = `
    <h3 style="font-size:15px;letter-spacing:2px;text-transform:uppercase;">
      Wishlist &nbsp;<span style="color:#666;font-weight:400;font-size:13px;" id="wish-count">(${items.length})</span>
    </h3>
    <button id="b-wish-close" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;line-height:1;">&times;</button>
  `;
  panel.appendChild(hdr);

  if (items.length === 0) {
    panel.innerHTML += `
      <div class="b-modal-empty">
        <i class="fa-regular fa-heart"></i>
        <p>Your wishlist is empty</p>
        <small style="color:#3a3a3a;">Tap the heart icon on any shoe to save it here</small>
      </div>
    `;
  } else {
    const list = document.createElement('div');
    list.id    = 'wish-list';
    list.style.flex = '1';

    items.forEach(item => {
      list.appendChild(buildWishRow(item));
    });
    panel.appendChild(list);

    const cta = document.createElement('div');
    cta.className = 'b-modal-cta';
    cta.innerHTML = `
      <button class="b-btn-primary" id="wish-to-checkout">View Cart &amp; Checkout</button>
      <button class="b-btn-ghost"   id="wish-continue">Continue Shopping</button>
    `;
    panel.appendChild(cta);
  }

  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  // Events
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  panel.querySelector('#b-wish-close').addEventListener('click',  () => overlay.remove());
  panel.querySelector('#wish-continue')?.addEventListener('click', () => overlay.remove());
  panel.querySelector('#wish-to-checkout')?.addEventListener('click', () => {
    showToast('Checkout coming soon!');
  });

  // Delegate remove & move-to-cart
  panel.addEventListener('click', (e) => {
    // Remove
    const removeBtn = e.target.closest('.b-modal-remove');
    if (removeBtn) {
      const name = removeBtn.dataset.name;
      Wishlist.toggle(name, '', '', '');
      syncHeartOnPage(name, false);
      document.querySelector('[data-wish-row="' + name + '"]')?.remove();
      const count = Wishlist.count();
      const countEl = panel.querySelector('#wish-count');
      if (countEl) countEl.textContent = '(' + count + ')';
      if (count === 0) overlay.remove();
    }

    // Move to cart
    const moveBtn = e.target.closest('.b-move-cart');
    if (moveBtn) {
      Cart.add(moveBtn.dataset.name, moveBtn.dataset.price, moveBtn.dataset.brand, moveBtn.dataset.img);
      moveBtn.textContent = '✓ Added!';
      moveBtn.disabled    = true;
      setTimeout(() => { moveBtn.textContent = 'Add to Cart'; moveBtn.disabled = false; }, 2000);
    }
  });
}

function buildWishRow(item) {
  const row = document.createElement('div');
  row.className = 'b-modal-item';
  row.dataset.wishRow = item.name;
  row.innerHTML = `
    <img src="${item.imgSrc || ''}" alt="${item.name}" onerror="this.src='';this.style.background='#1a1a1a';">
    <div class="b-modal-item-info">
      <div class="b-modal-item-name">${item.name}</div>
      <div class="b-modal-item-brand">${item.brand || ''}</div>
      <div class="b-modal-item-price">${item.price || ''}</div>
      <button class="b-move-cart"
        data-name="${item.name}"
        data-price="${item.price || ''}"
        data-brand="${item.brand || ''}"
        data-img="${item.imgSrc || ''}">Add to Cart</button>
    </div>
    <button class="b-modal-remove" data-name="${item.name}" title="Remove">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;
  return row;
}

function syncHeartOnPage(name, filled) {
  document.querySelectorAll('.sho-card').forEach(card => {
    if (card.querySelector('.name-shoes')?.textContent.trim() !== name) return;
    const heart = card.querySelector('.ico .fa-heart');
    if (!heart) return;
    if (filled) {
      heart.classList.replace('fa-regular', 'fa-solid');
      heart.style.color = '#e00';
    } else {
      heart.classList.replace('fa-solid', 'fa-regular');
      heart.style.color = '';
    }
  });
}


/* ──────────────────────────────────────────────
   5. CART MODAL
   ────────────────────────────────────────────── */

function openCartModal() {
  document.querySelectorAll('#b-cart-overlay').forEach(el => el.remove());
  injectModalStyles();

  const overlay = document.createElement('div');
  overlay.id = 'b-cart-overlay';
  overlay.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,.85);
    z-index:9999;display:flex;justify-content:flex-end;
    animation:fadeModalBg .3s ease;
  `;

  const panel = document.createElement('div');
  panel.className = 'b-side-panel';

  const items = Cart.get();
  const total = items.reduce((s, i) => {
    return s + (parseFloat(String(i.price).replace(/[^0-9.]/g, '')) || 0) * i.qty;
  }, 0);

  // Header
  const hdr = document.createElement('div');
  hdr.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;';
  hdr.innerHTML = `
    <h3 style="font-size:15px;letter-spacing:2px;text-transform:uppercase;">
      Cart &nbsp;<span style="color:#666;font-weight:400;font-size:13px;" id="cart-count">(${Cart.count()})</span>
    </h3>
    <button id="b-cart-close" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;line-height:1;">&times;</button>
  `;
  panel.appendChild(hdr);

  if (items.length === 0) {
    panel.innerHTML += `
      <div class="b-modal-empty">
        <i class="fa-solid fa-bag-shopping"></i>
        <p>Your cart is empty</p>
        <small style="color:#3a3a3a;">Add shoes using the bag icon on any product</small>
      </div>
    `;
  } else {
    const list = document.createElement('div');
    list.id    = 'cart-list';
    list.style.flex = '1';
    items.forEach(item => list.appendChild(buildCartRow(item)));
    panel.appendChild(list);

    const cta = document.createElement('div');
    cta.className = 'b-modal-cta';
    cta.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:13px 0;border-top:1px solid #1a1a1a;margin-bottom:13px;">
        <span style="font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;">Total</span>
        <span style="font-size:18px;font-weight:700;" id="cart-total">$${total.toFixed(2)}</span>
      </div>
      <button class="b-btn-primary" id="cart-checkout">Checkout</button>
      <button class="b-btn-ghost"   id="cart-continue">Continue Shopping</button>
    `;
    panel.appendChild(cta);
  }

  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  // Events
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  panel.querySelector('#b-cart-close').addEventListener('click',   () => overlay.remove());
  panel.querySelector('#cart-continue')?.addEventListener('click', () => overlay.remove());
  panel.querySelector('#cart-checkout')?.addEventListener('click', () => showToast('Checkout coming soon!'));

  // Delegate remove & qty
  panel.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.b-modal-remove');
    if (removeBtn) {
      const name = removeBtn.dataset.name;
      Cart.remove(name);
      document.querySelector('[data-cart-row="' + name + '"]')?.remove();
      const countEl = panel.querySelector('#cart-count');
      if (countEl) countEl.textContent = '(' + Cart.count() + ')';
      recalcTotal(panel);
      if (Cart.count() === 0) overlay.remove();
    }

    const qtyBtn = e.target.closest('.qty-btn');
    if (qtyBtn) {
      const name   = qtyBtn.dataset.name;
      const items  = Cart.get();
      const item   = items.find(i => i.name === name);
      if (!item) return;
      if (qtyBtn.dataset.action === 'plus')  item.qty += 1;
      if (qtyBtn.dataset.action === 'minus') item.qty  = Math.max(1, item.qty - 1);
      Cart.save(items);
      Cart.updateBadge();
      const row = panel.querySelector('[data-cart-row="' + name + '"]');
      if (row) row.querySelector('.qty-val').textContent = item.qty;
      const countEl = panel.querySelector('#cart-count');
      if (countEl) countEl.textContent = '(' + Cart.count() + ')';
      recalcTotal(panel);
    }
  });
}

function buildCartRow(item) {
  const row = document.createElement('div');
  row.className = 'b-modal-item';
  row.dataset.cartRow = item.name;
  row.innerHTML = `
    <img src="${item.imgSrc || ''}" alt="${item.name}" onerror="this.src='';this.style.background='#1a1a1a';">
    <div class="b-modal-item-info">
      <div class="b-modal-item-name">${item.name}</div>
      <div class="b-modal-item-brand">${item.brand || ''}</div>
      <div class="b-modal-item-price">${item.price}</div>
      <div class="qty-ctrl">
        <button class="qty-btn" data-action="minus" data-name="${item.name}">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" data-action="plus"  data-name="${item.name}">+</button>
      </div>
    </div>
    <button class="b-modal-remove" data-name="${item.name}" title="Remove">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;
  return row;
}

function recalcTotal(panel) {
  const totalEl = panel.querySelector('#cart-total');
  if (!totalEl) return;
  const total = Cart.get().reduce((s, i) => {
    return s + (parseFloat(String(i.price).replace(/[^0-9.]/g, '')) || 0) * i.qty;
  }, 0);
  totalEl.textContent = '$' + total.toFixed(2);
}


/* ──────────────────────────────────────────────
   6. HEADER BADGES + CLICK HANDLERS
   ────────────────────────────────────────────── */

function injectHeaderBadges() {
  const iconLinks = document.querySelectorAll('.header-icon-l a');
  const wishLink  = iconLinks[0];   // heart
  const cartLink  = iconLinks[1];   // bag

  const mkBadge = (cls, bg, fg) => {
    const b = document.createElement('span');
    b.className     = cls;
    b.style.cssText = `
      position:absolute;top:-8px;right:-8px;
      background:${bg};color:${fg};
      font-size:10px;font-weight:700;
      width:18px;height:18px;border-radius:50%;
      display:none;align-items:center;justify-content:center;
      pointer-events:none;
    `;
    return b;
  };

  if (wishLink && !wishLink.querySelector('.wishlist-badge')) {
    wishLink.style.position = 'relative';
    wishLink.appendChild(mkBadge('wishlist-badge', '#e00', '#fff'));
    wishLink.addEventListener('click', (e) => { e.preventDefault(); openWishlistModal(); });
  }

  if (cartLink && !cartLink.querySelector('.cart-badge')) {
    cartLink.style.position = 'relative';
    cartLink.appendChild(mkBadge('cart-badge', '#fff', '#000'));
    cartLink.addEventListener('click', (e) => { e.preventDefault(); openCartModal(); });
  }

  Cart.updateBadge();
  Wishlist.updateBadge();
}


/* ──────────────────────────────────────────────
   7. PRODUCT CARDS — cart & wishlist interactions
   ────────────────────────────────────────────── */

function initProductCards() {
  document.querySelectorAll('.sho-card').forEach(card => {
    const nameEl   = card.querySelector('.name-shoes');
    const priceEl  = card.querySelector('strong');
    const brandEl  = card.querySelector('.COLOR');
    const imgEl    = card.querySelector('img');
    const cartIcon = card.querySelector('.ico .fa-bag-shopping');
    const heartIcon= card.querySelector('.ico .fa-heart');

    if (!nameEl || !priceEl) return;

    const name   = nameEl.textContent.trim();
    const price  = priceEl.textContent.trim();
    const brand  = brandEl?.textContent.trim() || '';
    const imgSrc = imgEl?.src || '';

    // Cart icon
    if (cartIcon) {
      cartIcon.style.cursor = 'pointer';
      cartIcon.title = 'Add to Cart';
      cartIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        Cart.add(name, price, brand, imgSrc);
        cartIcon.style.transform = 'scale(1.4)';
        setTimeout(() => cartIcon.style.transform = '', 250);
      });
    }

    // Heart icon
    if (heartIcon) {
      heartIcon.style.cursor = 'pointer';
      heartIcon.title = 'Save to Wishlist';

      // Restore persisted state on load — do NOT touch opacity/transform
      if (Wishlist.has(name)) {
        heartIcon.classList.replace('fa-regular', 'fa-solid');
        heartIcon.style.color = '#e00';
      }

      heartIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        const added = Wishlist.toggle(name, price, brand, imgSrc);
        syncHeartOnPage(name, added);
        const badge = document.querySelector('.wishlist-badge');
        if (badge) badge.style.display = Wishlist.count() === 0 ? 'none' : 'flex';
      });
    }
  });
}


/* ──────────────────────────────────────────────
   8. HEADER — scroll + active nav
   ────────────────────────────────────────────── */

function initHeader() {
  const header = document.querySelector('header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    header.style.background = window.scrollY > 60
      ? 'rgba(0,0,0,0.97)'
      : 'rgba(0,0,0,0.486)';
  }, { passive: true });

  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.header-linkes a').forEach(a => {
    if (a.getAttribute('href').replace('./', '') === page) {
      a.style.borderBottom  = '2px solid #fff';
      a.style.paddingBottom = '3px';
    }
  });
}


/* ──────────────────────────────────────────────
   9. LIVE SEARCH
   ────────────────────────────────────────────── */

function initSearch() {
  const input = document.getElementById('search');
  const form  = document.querySelector('.header-icon form');
  if (!input || !form) return;

  const getProducts = () => [...document.querySelectorAll('.sho-card')].map(card => ({
    name  : card.querySelector('.name-shoes')?.textContent.trim() || '',
    brand : card.querySelector('.COLOR')?.textContent.trim()       || '',
    price : card.querySelector('strong')?.textContent.trim()       || '',
    card
  })).filter(p => p.name);

  const dropdown = document.createElement('div');
  dropdown.style.cssText = `
    position:absolute;top:100%;left:0;width:100%;
    background:#111;border:1px solid #2a2a2a;
    z-index:9999;max-height:260px;overflow-y:auto;display:none;
  `;
  form.style.position = 'relative';
  form.appendChild(dropdown);

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    dropdown.innerHTML = '';
    if (q.length < 2) { dropdown.style.display = 'none'; return; }

    const matches = getProducts().filter(p =>
      p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    ).slice(0, 6);

    if (matches.length === 0) {
      dropdown.innerHTML = '<div style="padding:12px 16px;color:#555;font-size:13px;">No results</div>';
    } else {
      matches.forEach(p => {
        const item = document.createElement('div');
        item.style.cssText = `
          padding:10px 15px;cursor:pointer;border-bottom:1px solid #1a1a1a;
          display:flex;justify-content:space-between;
          font-size:13px;color:#fff;transition:background .15s;
        `;
        item.innerHTML = `
          <span>${p.name} <small style="color:#555;margin-left:7px;">${p.brand}</small></span>
          <span style="font-weight:700;">${p.price}</span>
        `;
        item.addEventListener('mouseenter', () => item.style.background = '#1a1a1a');
        item.addEventListener('mouseleave', () => item.style.background = '');
        item.addEventListener('click', () => {
          p.card.scrollIntoView({ behavior:'smooth', block:'center' });
          p.card.style.outline = '2px solid #fff';
          setTimeout(() => p.card.style.outline = '', 1500);
          dropdown.style.display = 'none';
          input.value = '';
        });
        dropdown.appendChild(item);
      });
    }
    dropdown.style.display = 'block';
  });

  document.addEventListener('click', (e) => {
    if (!form.contains(e.target)) dropdown.style.display = 'none';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim().toLowerCase();
    if (!q) return;
    const match = getProducts().find(p =>
      p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );
    if (match) {
      match.card.scrollIntoView({ behavior:'smooth', block:'center' });
      match.card.style.outline = '2px solid #fff';
      setTimeout(() => match.card.style.outline = '', 1500);
    } else {
      showToast('No products found for "' + input.value + '"');
    }
    dropdown.style.display = 'none';
    input.value = '';
  });
}


/* ──────────────────────────────────────────────
   10. FILTER & SORT MODAL
   ────────────────────────────────────────────── */

function initFilterSort() {
  const sortBtn = document.getElementById('sort-by');
  if (!sortBtn) return;

  if (!document.querySelector('#b-filter-style')) {
    const s = document.createElement('style');
    s.id = 'b-filter-style';
    s.textContent = `
      @keyframes slideUpModal { from{transform:translateY(100%)} to{transform:translateY(0)} }
      #b-filter-overlay{
        position:fixed;inset:0;background:rgba(0,0,0,.85);
        z-index:9000;display:none;align-items:flex-end;justify-content:center;
      }
      #b-filter-panel{
        background:#111;width:100%;max-width:620px;
        padding:34px 26px 26px;border-top:3px solid #fff;
        animation:slideUpModal .3s ease;
      }
      .fp-sec{margin-bottom:20px;}
      .fp-sec h4{font-size:11px;letter-spacing:2px;color:#555;margin-bottom:9px;text-transform:uppercase;}
      .fp-pills{display:flex;flex-wrap:wrap;gap:7px;}
      .fp-pill{
        padding:7px 15px;border:1px solid #2a2a2a;color:#888;
        font-size:12px;cursor:pointer;transition:all .2s;
        background:transparent;text-transform:uppercase;letter-spacing:.5px;
      }
      .fp-pill.active,.fp-pill:hover{background:#fff;color:#000;border-color:#fff;}
      .fp-actions{display:flex;gap:10px;margin-top:20px;}
      #fp-apply{
        flex:1;padding:13px;background:#fff;color:#000;border:none;
        font-weight:700;font-size:13px;text-transform:uppercase;
        letter-spacing:1px;cursor:pointer;
      }
      #fp-apply:hover{background:#ddd;}
      #fp-clear{
        padding:13px 20px;background:transparent;color:#fff;
        border:1px solid #333;font-size:13px;cursor:pointer;
        text-transform:uppercase;transition:all .2s;
      }
      #fp-clear:hover{border-color:#fff;}
    `;
    document.head.appendChild(s);
  }

  const overlay = document.createElement('div');
  overlay.id = 'b-filter-overlay';
  overlay.innerHTML = `
    <div id="b-filter-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
        <h3 style="font-size:15px;letter-spacing:2px;text-transform:uppercase;">Filter &amp; Sort</h3>
        <button id="fp-close" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;">&times;</button>
      </div>

      <div class="fp-sec">
        <h4>Sort By</h4>
        <div class="fp-pills" data-group="sort">
          <button class="fp-pill active" data-val="default">Featured</button>
          <button class="fp-pill" data-val="price-low">Price Low–High</button>
          <button class="fp-pill" data-val="price-high">Price High–Low</button>
          <button class="fp-pill" data-val="name">Name A–Z</button>
        </div>
      </div>

      <div class="fp-sec">
        <h4>Brand</h4>
        <div class="fp-pills" data-group="brand">
          <button class="fp-pill active" data-val="all">All</button>
          <button class="fp-pill" data-val="NIKE">Nike</button>
          <button class="fp-pill" data-val="ADIDAS">Adidas</button>
          <button class="fp-pill" data-val="PUMA">Puma</button>
          <button class="fp-pill" data-val="NEW BALLANCE">New Balance</button>
          <button class="fp-pill" data-val="ASICS">Asics</button>
          <button class="fp-pill" data-val="JORDAN">Jordan</button>
        </div>
      </div>

      <div class="fp-sec">
        <h4>Price</h4>
        <div class="fp-pills" data-group="price">
          <button class="fp-pill active" data-val="all">All</button>
          <button class="fp-pill" data-val="under120">Under $120</button>
          <button class="fp-pill" data-val="120-150">$120 – $150</button>
          <button class="fp-pill" data-val="over150">Over $150</button>
        </div>
      </div>

      <div class="fp-actions">
        <button id="fp-apply">Apply</button>
        <button id="fp-clear">Clear All</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  sortBtn.addEventListener('click', () => overlay.style.display = 'flex');
  overlay.querySelector('#fp-close').addEventListener('click', () => overlay.style.display = 'none');
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.style.display = 'none'; });

  overlay.querySelectorAll('[data-group]').forEach(group => {
    group.querySelectorAll('.fp-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        group.querySelectorAll('.fp-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      });
    });
  });

  overlay.querySelector('#fp-apply').addEventListener('click', () => {
    const sortV  = overlay.querySelector('[data-group="sort"]  .fp-pill.active')?.dataset.val || 'default';
    const brandV = overlay.querySelector('[data-group="brand"] .fp-pill.active')?.dataset.val || 'all';
    const priceV = overlay.querySelector('[data-group="price"] .fp-pill.active')?.dataset.val || 'all';

    const container = document.querySelector('.container');
    if (!container) { overlay.style.display = 'none'; return; }

    const cards = [...container.querySelectorAll('.sho-card')];

    cards.forEach(card => {
      const brand = card.querySelector('.COLOR')?.textContent.trim().toUpperCase() || '';
      const pNum  = parseInt(card.querySelector('strong')?.textContent.replace(/[^0-9]/g,'') || '0');
      let show = true;
      if (brandV !== 'all' && !brand.includes(brandV))            show = false;
      if (priceV === 'under120'  && pNum >= 120)                   show = false;
      if (priceV === '120-150'   && (pNum < 120 || pNum > 150))    show = false;
      if (priceV === 'over150'   && pNum <= 150)                   show = false;
      card.style.display = show ? '' : 'none';
    });

    if (sortV !== 'default') {
      const visible = cards.filter(c => c.style.display !== 'none');
      visible.sort((a, b) => {
        const pa = parseInt(a.querySelector('strong')?.textContent.replace(/[^0-9]/g,'') || 0);
        const pb = parseInt(b.querySelector('strong')?.textContent.replace(/[^0-9]/g,'') || 0);
        const na = a.querySelector('.name-shoes')?.textContent.trim() || '';
        const nb = b.querySelector('.name-shoes')?.textContent.trim() || '';
        if (sortV === 'price-low')  return pa - pb;
        if (sortV === 'price-high') return pb - pa;
        if (sortV === 'name')       return na.localeCompare(nb);
        return 0;
      });
      visible.forEach(c => container.appendChild(c));
    }

    overlay.style.display = 'none';
    const count = cards.filter(c => c.style.display !== 'none').length;
    showToast(count + ' product' + (count !== 1 ? 's' : '') + ' found');
  });

  overlay.querySelector('#fp-clear').addEventListener('click', () => {
    document.querySelectorAll('.sho-card').forEach(c => c.style.display = '');
    overlay.querySelectorAll('[data-group]').forEach(group => {
      group.querySelectorAll('.fp-pill').forEach((p, i) => p.classList.toggle('active', i === 0));
    });
    showToast('Filters cleared');
    overlay.style.display = 'none';
  });
}


/* ──────────────────────────────────────────────
   11. SHOW MORE / LESS
   ────────────────────────────────────────────── */

function initShowMore() {
  const btn       = document.querySelector('.btn-more');
  const container = document.querySelector('.container');
  if (!btn || !container) return;

  const INITIAL  = 8;
  const allCards = [...container.querySelectorAll('.sho-card')];

  allCards.forEach((c, i) => { if (i >= INITIAL) c.style.display = 'none'; });

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const hidden = allCards.filter(c => c.style.display === 'none');

    if (hidden.length === 0) {
      allCards.forEach((c, i) => { if (i >= INITIAL) c.style.display = 'none'; });
      btn.textContent = 'SHOW MORE';
      container.scrollIntoView({ behavior:'smooth', block:'start' });
      return;
    }

    hidden.slice(0, 4).forEach(c => c.style.display = '');
    if (allCards.filter(c => c.style.display === 'none').length === 0) {
      btn.textContent = 'SHOW LESS';
    }
  });
}


/* ──────────────────────────────────────────────
   12. CONTACT FORM
   ────────────────────────────────────────────── */

function initContactForm() {
  const form = document.querySelector('.div-form form');
  if (!form) return;

  const sendBtn = form.querySelector('.btn-send');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name    = form.querySelector('#first-name');
    const email   = form.querySelector('#email');
    const subject = form.querySelector('#subject');
    const msg     = form.querySelector('#message');
    let valid = true;

    [name, email, subject, msg].forEach(f => f.style.border = '');

    if (!name.value.trim()    || name.value.trim().length < 2)                     { name.style.border    = '2px solid #e00'; valid = false; }
    if (!email.value.trim()   || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { email.style.border   = '2px solid #e00'; valid = false; }
    if (!subject.value.trim())                                                      { subject.style.border = '2px solid #e00'; valid = false; }
    if (!msg.value.trim()     || msg.value.trim().length < 5)                      { msg.style.border     = '2px solid #e00'; valid = false; }

    if (!valid) { showToast('Please fill in all fields correctly.'); return; }

    sendBtn.textContent   = 'Sending…';
    sendBtn.disabled      = true;

    setTimeout(() => {
      sendBtn.textContent        = '✓ Sent!';
      sendBtn.style.background   = '#1a7a1a';
      sendBtn.style.color        = '#fff';
      form.reset();
      showToast('Message sent! We will get back to you soon.');
      setTimeout(() => {
        sendBtn.textContent      = 'Send Message';
        sendBtn.style.background = '';
        sendBtn.style.color      = '';
        sendBtn.disabled         = false;
      }, 3000);
    }, 1500);
  });

  form.querySelectorAll('input, textarea').forEach(f => {
    f.addEventListener('input', () => {
      f.style.border = f.value.trim() ? '2px solid #2a7a2a' : '';
    });
  });
}


/* ──────────────────────────────────────────────
   13. SIGN-UP POPUP
   ────────────────────────────────────────────── */

function initSignupBanner() {
  const btn = document.querySelector('.btn-sign');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();

    if (localStorage.getItem('b_member') === 'true') {
      showToast('You are already a member! Use code: B15OFF');
      return;
    }

    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position:fixed;inset:0;background:rgba(0,0,0,.9);
      z-index:9999;display:flex;align-items:center;justify-content:center;
    `;
    overlay.innerHTML = `
      <div style="background:#0b055f;padding:48px 38px;max-width:450px;width:90%;text-align:center;position:relative;">
        <button id="su-close" style="position:absolute;top:13px;right:17px;background:none;border:none;color:#fff;font-size:20px;cursor:pointer;">&times;</button>
        <h2 style="font-size:22px;margin-bottom:8px;letter-spacing:2px;text-transform:uppercase;">Join .B Club</h2>
        <p style="color:#aaa;font-size:14px;margin-bottom:24px;">Get 15% off your first order + exclusive drops</p>
        <input id="su-email" type="email" placeholder="your@email.com" style="
          width:100%;padding:12px;background:#111;border:1px solid #333;
          color:#fff;font-size:14px;margin-bottom:11px;outline:none;
        ">
        <button id="su-confirm" style="
          width:100%;padding:12px;background:#fff;color:#000;
          border:none;font-weight:700;font-size:14px;
          text-transform:uppercase;letter-spacing:1px;cursor:pointer;
        ">Get My 15% Off</button>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#su-close').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (ev) => { if (ev.target === overlay) overlay.remove(); });

    overlay.querySelector('#su-confirm').addEventListener('click', () => {
      const val = overlay.querySelector('#su-email').value.trim();
      if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        overlay.querySelector('#su-email').style.border = '2px solid #e00';
        return;
      }
      localStorage.setItem('b_member', 'true');
      localStorage.setItem('b_member_email', val);
      overlay.remove();
      showToast('Welcome to .B Club! Code: B15OFF');
    });
  });
}


/* ──────────────────────────────────────────────
   14. MOBILE HAMBURGER
   ────────────────────────────────────────────── */

function initMobileMenu() {
  const header = document.querySelector('header');
  const nav    = document.querySelector('.header-linkes');
  if (!header || !nav) return;

  const burger = document.createElement('button');
  burger.id = 'b-burger';
  burger.innerHTML = '<i class="fa-solid fa-bars"></i>';
  burger.style.cssText = `
    display:none;background:none;border:none;
    color:#fff;font-size:22px;cursor:pointer;padding:5px;
  `;
  header.appendChild(burger);

  if (!document.querySelector('#b-mobile-style')) {
    const s = document.createElement('style');
    s.id = 'b-mobile-style';
    s.textContent = `
      @media(max-width:768px){
        #b-burger{ display:block !important; }
        .header-linkes{
          display:none !important;flex-direction:column;gap:0;
          position:fixed;top:70px;left:0;width:100%;
          background:#000;z-index:998;padding:14px 0;
        }
        .header-linkes.b-open{ display:flex !important; }
        .header-linkes a{
          padding:12px 26px;border-bottom:1px solid #1a1a1a;font-size:16px;
        }
        .header-icon form{ display:none; }
      }
    `;
    document.head.appendChild(s);
  }

  burger.addEventListener('click', () => {
    nav.classList.toggle('b-open');
    burger.innerHTML = nav.classList.contains('b-open')
      ? '<i class="fa-solid fa-xmark"></i>'
      : '<i class="fa-solid fa-bars"></i>';
  });

  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('b-open');
    burger.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }));
}


/* ──────────────────────────────────────────────
   15. BACK TO TOP
   ────────────────────────────────────────────── */

function initBackToTop() {
  const btn = document.createElement('button');
  btn.title = 'Back to top';
  btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  btn.style.cssText = `
    position:fixed;bottom:86px;right:26px;
    width:43px;height:43px;background:#fff;color:#000;
    border:none;border-radius:50%;font-size:15px;cursor:pointer;
    z-index:8888;display:none;align-items:center;justify-content:center;
    box-shadow:0 4px 16px rgba(0,0,0,.5);transition:all .25s;
  `;
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.style.display = window.scrollY > 400 ? 'flex' : 'none';
  }, { passive:true });

  btn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
  btn.addEventListener('mouseenter', () => { btn.style.background='#000'; btn.style.color='#fff'; });
  btn.addEventListener('mouseleave', () => { btn.style.background='#fff'; btn.style.color='#000'; });
}


/* ──────────────────────────────────────────────
   INIT
   ────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  injectHeaderBadges();
  initMobileMenu();
  initBackToTop();
  initSearch();
  initProductCards();
  initShowMore();
  initFilterSort();
  initContactForm();
  initSignupBanner();

  console.log('%c.B Sports Store ✓', 'color:#fff;background:#000;padding:5px 12px;font-weight:bold;');
});