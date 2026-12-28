(() => {
  const config = window.BLACKOUT_CONFIG || {};
  let products = config.products || [];
  const displayText = (value) => String(value ?? '').replace(/CTRP Coins/g, 'BRP Coins');
  const normalizeCategory = (category) => displayText(category || 'Other');
  let categories = [];
  const cart = new Map();
  const $ = (s) => document.querySelector(s);
  const money = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: config.currency || 'USD' }).format(n);
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  let activeCategory = 'all';

  const deptDescriptions = {
    'BRP Coins': 'In-game currency', 'VIP Memberships': 'Monthly memberships', 'Vehicle Imports': 'Custom vehicle imports',
    'Clothing Imports': 'Custom clothing & textures', 'Gang Packages': 'Build your crew', 'Warehouses': 'Warehouse options',
    'Personal Services': 'Personal upgrades', 'Unban Packages': 'Account services'
  };
  const deptBlurbs = {
    'BRP Coins': 'Coin packs from 100 to 12,000 BRP Coins.', 'VIP Memberships': 'Five tiers, from Bronze to Diamond.',
    'Vehicle Imports': '1 of 1 imports, gang cars and liveries.', 'Clothing Imports': 'Custom clothing and chain imports.',
    'Gang Packages': 'Pick the tier that fits your crew.', 'Warehouses': 'Three sizes for your operation.',
    'Personal Services': 'Money wash and your own gang business.', 'Unban Packages': 'Discord and server unban requests.'
  };
  const deptImages = { 'BRP Coins':'brp_coins', 'VIP Memberships':'vip_memberships', 'Vehicle Imports':'vehicle_imports', 'Clothing Imports':'clothing_imports', 'Gang Packages':'gang_packages', 'Warehouses':'warehouses', 'Personal Services':'personal_services', 'Unban Packages':'unban_packages' };
  const deptIcons = { 'BRP Coins':'◈', 'VIP Memberships':'♛', 'Vehicle Imports':'⌁', 'Clothing Imports':'✦', 'Gang Packages':'⚑', 'Warehouses':'▦', 'Personal Services':'✧', 'Unban Packages':'⬡' };

  function renderDepartments() {
    $('#department-grid').innerHTML = categories.map((cat, i) => `<button class="department-card dept-${i % 8}" data-category="${cat}">${deptImages[cat] ? `<img class="dept-image" src="assets/categories/${deptImages[cat]}.webp" alt="">` : `<span class="dept-icon">${deptIcons[cat] || '✦'}</span>`}<span class="dept-copy"><small>${(deptDescriptions[cat] || 'BLACKOUT STORE').toUpperCase()}</small><strong>${cat}</strong><em>${deptBlurbs[cat] || 'Explore this department.'}</em></span></button>`).join('');
    $('#category-filter').innerHTML += categories.map(c => `<option value="${c}">${c}</option>`).join('');
    document.querySelectorAll('.department-card').forEach(btn => btn.addEventListener('click', () => { activeCategory = btn.dataset.category; $('#category-filter').value = activeCategory; $('#catalog').scrollIntoView({behavior:'smooth'}); renderProducts(); }));
  }

  function renderProducts() {
    const q = $('#search').value.trim().toLowerCase();
    const filtered = products.map((p, index) => ({
      ...p,
      name: displayText(p.name),
      description: displayText(p.description),
      category: normalizeCategory(p.category),
      tag: displayText(p.tag),
      index
    })).filter(p =>
      (activeCategory === 'all' || p.category === activeCategory) &&
      (`${p.name} ${p.category} ${p.description || ''}`.toLowerCase().includes(q))
    );

    const sections = categories.map(category => {
      const items = filtered.filter(p => p.category === category);
      if (!items.length) return '';
      const cards = items.map(p => `
        <article class="product-card">
          <div class="product-art art-${slug(p.category)}${p.image ? ' has-image' : ''}">${p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : ''}
            <span class="art-watermark">${p.category.split(' ').map(w => w[0]).join('').slice(0,3)}</span>
            <span class="product-tag">${p.tag || 'BLACKOUT'}</span>
            <div class="art-title">${p.name}</div>
            <div class="art-bottom">BLACKOUT ROLEPLAY <b>✦</b></div>
          </div>
          <div class="product-info">
            <div>
              <small>${p.category.toUpperCase()}</small>
              <h3>${p.name}</h3>
              <p>${p.description || 'Premium BLACKOUT package.'}</p>
            </div>
            <div class="product-buy">
              <strong>${money(p.price)}${p.recurring ? '<small>/MO</small>' : ''}</strong>
              ${p.id ? `<button class="add-btn" data-index="${p.index}">ADD <span>＋</span></button>` : '<button class="add-btn" disabled>SOON</button>'}
            </div>
          </div>
        </article>
      `).join('');

      return `
        <section class="product-category-section" data-category-section="${category}">
          <div class="product-category-heading">
            <div><span class="eyebrow">BLACKOUT DEPARTMENT</span><h3>${category}</h3></div>
            <span class="product-category-count">${items.length} ${items.length === 1 ? 'PACKAGE' : 'PACKAGES'}</span>
          </div>
          <div class="product-grid category-product-grid">${cards}</div>
        </section>
      `;
    }).join('');

    $('#product-grid').innerHTML = sections;
    $('#empty-state').hidden = filtered.length > 0;
    document.querySelectorAll('.add-btn').forEach(btn =>
      btn.addEventListener('click', () => addToCart(Number(btn.dataset.index)))
    );
  }

  function addToCart(index) {
    const p = products[index];
    if (!p) return;
    cart.set(index, (cart.get(index) || 0) + 1);
    renderCart(); toast(`${p.name} added to your cart.`);
  }
  function removeFromCart(index) { cart.delete(index); renderCart(); }
  function renderCart() {
    const count = [...cart.values()].reduce((a,b)=>a+b,0);
    const total = [...cart.entries()].reduce((sum,[i,qty])=>sum + products[i].price*qty,0);
    $('#cart-count').textContent = count; $('#drawer-count').textContent = `(${count})`; $('#cart-total').textContent = money(total);
    $('#cart-items').innerHTML = cart.size ? [...cart.entries()].map(([i,qty]) => { const p=products[i]; return `<div class="cart-line"><div class="cart-line-icon">${p.image ? `<img src="${p.image}" alt="">` : (deptIcons[normalizeCategory(p.category)] || '✦')}</div><div class="cart-line-copy"><strong>${p.name}</strong><small>${normalizeCategory(p.category)} · Qty ${qty}</small><button data-remove="${i}">REMOVE</button></div><b>${money(p.price*qty)}</b></div>`; }).join('') : '<div class="cart-empty"><span>◈</span><h3>YOUR CART IS EMPTY</h3><p>Your next move is waiting.</p><button id="browse-store">BROWSE THE STORE ↗</button></div>';
    document.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>removeFromCart(Number(b.dataset.remove))));
    const browse = $('#browse-store'); if (browse) browse.addEventListener('click', closeCart);
    $('#checkout').disabled = count === 0;
  }
  function openCart() { $('#cart-drawer').classList.add('open'); $('#drawer-backdrop').classList.add('show'); $('#cart-drawer').setAttribute('aria-hidden','false'); document.body.classList.add('locked'); }
  function closeCart() { $('#cart-drawer').classList.remove('open'); $('#drawer-backdrop').classList.remove('show'); $('#cart-drawer').setAttribute('aria-hidden','true'); document.body.classList.remove('locked'); }
  let toastTimer; function toast(message) { const el=$('#toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2600); }

  const tebexBase = () => `https://headless.tebex.io/api/accounts/${encodeURIComponent((config.tebexPublicToken || '').trim())}`;
  const storeUrl = () => location.origin + location.pathname;
  async function tebexJson(url, body) {
    const options = body ? { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { headers: { 'Accept': 'application/json' } };
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || data.title || 'Tebex request failed.');
    return data.data || data;
  }
  function resetCheckoutButton() { const btn=$('#checkout'); btn.disabled = cart.size === 0; btn.innerHTML='PROCEED TO CHECKOUT <span>↗</span>'; }

  // Tebex is the source of truth: live price + image for every product, packages added in Tebex appear here
  // on their own, and packages deleted in Tebex disappear. Products with no Tebex ID yet show as SOON.
  const plainText = (html) => new DOMParser().parseFromString(html || '', 'text/html').body.textContent.trim();
  async function syncTebex() {
    const token = (config.tebexPublicToken || '').trim();
    if (!token || token === 'ADD_YOUR_TEBEX_PUBLIC_TOKEN') return;
    try {
      const tebexCategories = await tebexJson(`${tebexBase()}/categories?includePackages=1`);
      const byId = new Map(products.filter(p => p.id).map(p => [String(p.id), p]));
      const live = new Set();
      for (const cat of tebexCategories) {
        const packages = cat.packages || [];
        const known = packages.map(pkg => byId.get(String(pkg.id))).find(Boolean);
        const siteCategory = known ? known.category : cat.name;
        for (const pkg of packages) {
          live.add(String(pkg.id));
          const product = byId.get(String(pkg.id));
          const fresh = { price: Number(pkg.total_price), image: pkg.image || (product && product.image) || '' };
          if (product) Object.assign(product, fresh);
          else products.push({ id: String(pkg.id), name: pkg.name, category: siteCategory, tag: 'NEW', description: plainText(pkg.description), ...fresh });
        }
      }
      products = products.filter(p => !p.id || live.has(String(p.id)));
    } catch (error) { console.warn('Tebex sync failed, showing the prices saved in config.js', error); }
  }

  // Step 1: a FiveM store needs the buyer's Cfx.re login before packages can go in the basket,
  // so create the basket, keep the cart, and send the buyer to log in.
  async function checkout() {
    const token = (config.tebexPublicToken || '').trim();
    if (!token || token === 'ADD_YOUR_TEBEX_PUBLIC_TOKEN') { toast('Store preview: add your Tebex public token and package IDs in config.js to enable checkout.'); return; }
    const entries = [...cart.entries()];
    const missing = entries.filter(([i]) => !String(products[i].id || '').trim());
    if (missing.length) { toast(`${missing.map(([i]) => products[i].name).join(', ')} cannot be bought online yet.`); return; }
    const btn=$('#checkout'); btn.disabled=true; btn.innerHTML='CONNECTING TO TEBEX…';
    try {
      const basket = await tebexJson(`${tebexBase()}/baskets`, { complete_url: storeUrl() + '?checkout=complete', cancel_url: storeUrl(), complete_auto_redirect: true });
      const ident = basket.ident;
      if (!ident) throw new Error('Tebex did not return a basket identifier.');
      localStorage.setItem('blackout_basket', JSON.stringify({ ident, items: entries.map(([i, qty]) => [String(products[i].id), qty]) }));
      const links = await tebexJson(`${tebexBase()}/baskets/${encodeURIComponent(ident)}/auth?returnUrl=${encodeURIComponent(storeUrl() + '?basket=' + ident)}`);
      const login = Array.isArray(links) ? links[0] : null;
      if (!login || !login.url) throw new Error('Tebex did not return a FiveM login link.');
      location.assign(login.url);
    } catch(error) { toast(error.message || 'Checkout failed. Please try again.'); resetCheckoutButton(); }
  }

  // Step 2: back from the Cfx.re login, put the saved cart in the basket and go to the Tebex checkout.
  async function finishCheckout(ident) {
    const saved = JSON.parse(localStorage.getItem('blackout_basket') || 'null');
    localStorage.removeItem('blackout_basket'); // never add the same cart twice on a reload
    if (!saved || saved.ident !== ident) { toast('Your checkout expired. Please add the packages again.'); return; }
    toast('Logged in. Preparing your checkout…');
    try {
      for (const [package_id, quantity] of saved.items) await tebexJson(`https://headless.tebex.io/api/baskets/${encodeURIComponent(ident)}/packages`, { package_id, quantity });
      const basket = await tebexJson(`${tebexBase()}/baskets/${encodeURIComponent(ident)}`);
      if (!basket.links || !basket.links.checkout) throw new Error('Tebex basket created, but no checkout link was returned.');
      location.assign(basket.links.checkout);
    } catch(error) { toast(error.message || 'Checkout failed. Please try again.'); }
  }

  $('#open-cart').addEventListener('click',openCart); $('#close-cart').addEventListener('click',closeCart); $('#drawer-backdrop').addEventListener('click',closeCart);
  $('#checkout').addEventListener('click',checkout); $('#search').addEventListener('input',renderProducts);
  $('#category-filter').addEventListener('change',e=>{activeCategory=e.target.value;renderProducts();});
  document.querySelectorAll('[data-filter-link]').forEach(a=>a.addEventListener('click',()=>{activeCategory=a.dataset.filterLink; $('#category-filter').value=activeCategory;}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCart();});
  $('#year').textContent=new Date().getFullYear(); syncTebex().finally(() => { categories = [...new Set(products.map(p => normalizeCategory(p.category)))]; renderDepartments(); renderProducts(); renderCart(); });
  if(new URLSearchParams(location.search).get('checkout')==='complete') toast('Thanks for supporting BLACKOUT ROLEPLAY!');
  const returningBasket = new URLSearchParams(location.search).get('basket'); if (returningBasket) finishCheckout(returningBasket);
})();
