(() => {
  const config = window.BLACKOUT_CONFIG || {};
  const products = config.products || [];
  const displayText = (value) => String(value ?? '').replace(/CTRP Coins/g, 'BRP Coins');
  const normalizeCategory = (category) => displayText(category || 'Other');
  const categories = [...new Set(products.map(p => normalizeCategory(p.category)))];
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
  const deptIcons = { 'BRP Coins':'◈', 'VIP Memberships':'♛', 'Vehicle Imports':'⌁', 'Clothing Imports':'✦', 'Gang Packages':'⚑', 'Warehouses':'▦', 'Personal Services':'✧', 'Unban Packages':'⬡' };

  function renderDepartments() {
    $('#department-grid').innerHTML = categories.map((cat, i) => `<button class="department-card dept-${i % 8}" data-category="${cat}"><span class="dept-number">0${i+1}</span><span class="dept-icon">${deptIcons[cat] || '✦'}</span><span class="dept-copy"><small>${(deptDescriptions[cat] || 'BLACKOUT STORE').toUpperCase()}</small><strong>${cat}</strong><em>EXPLORE DEPARTMENT ↗</em></span></button>`).join('');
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
          <div class="product-art art-${slug(p.category)}">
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
              <button class="add-btn" data-index="${p.index}">ADD <span>＋</span></button>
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
    $('#cart-items').innerHTML = cart.size ? [...cart.entries()].map(([i,qty]) => { const p=products[i]; return `<div class="cart-line"><div class="cart-line-icon">${deptIcons[normalizeCategory(p.category)] || '✦'}</div><div class="cart-line-copy"><strong>${p.name}</strong><small>${normalizeCategory(p.category)} · Qty ${qty}</small><button data-remove="${i}">REMOVE</button></div><b>${money(p.price*qty)}</b></div>`; }).join('') : '<div class="cart-empty"><span>◈</span><h3>YOUR CART IS EMPTY</h3><p>Your next move is waiting.</p><button id="browse-store">BROWSE THE STORE ↗</button></div>';
    document.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>removeFromCart(Number(b.dataset.remove))));
    const browse = $('#browse-store'); if (browse) browse.addEventListener('click', closeCart);
    $('#checkout').disabled = count === 0;
  }
  function openCart() { $('#cart-drawer').classList.add('open'); $('#drawer-backdrop').classList.add('show'); $('#cart-drawer').setAttribute('aria-hidden','false'); document.body.classList.add('locked'); }
  function closeCart() { $('#cart-drawer').classList.remove('open'); $('#drawer-backdrop').classList.remove('show'); $('#cart-drawer').setAttribute('aria-hidden','true'); document.body.classList.remove('locked'); }
  let toastTimer; function toast(message) { const el=$('#toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2600); }

  async function checkout() {
    const token = (config.tebexPublicToken || '').trim();
    if (!token || token === 'ADD_YOUR_TEBEX_PUBLIC_TOKEN') { toast('Store preview: add your Tebex public token and package IDs in config.js to enable checkout.'); return; }
    const entries = [...cart.entries()];
    const missing = entries.filter(([i]) => !String(products[i].id || '').trim());
    if (missing.length) { toast('Some selected products still need their Tebex package IDs in config.js.'); return; }
    const btn=$('#checkout'); btn.disabled=true; btn.innerHTML='CONNECTING TO TEBEX…';
    try {
      const base=`https://headless.tebex.io/api/accounts/${encodeURIComponent(token)}`;
      const create=await fetch(`${base}/baskets`,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({complete_url:location.origin+'/?checkout=complete',cancel_url:location.href,complete_auto_redirect:true})});
      const basketData=await create.json(); if(!create.ok) throw new Error(basketData.detail || basketData.title || 'Could not create Tebex basket.');
      const basket=basketData.data || basketData; const ident=basket.ident || basket.id;
      if(!ident) throw new Error('Tebex did not return a basket identifier.');
      for (const [i,qty] of entries) {
        const response=await fetch(`https://headless.tebex.io/api/baskets/${encodeURIComponent(ident)}/packages`,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({package_id:String(products[i].id),quantity:qty})});
        if(!response.ok) { const err=await response.json().catch(()=>({})); throw new Error(err.detail || `Could not add ${products[i].name} to the Tebex basket.`); }
      }
      const basketResponse=await fetch(`${base}/baskets/${encodeURIComponent(ident)}`,{headers:{'Accept':'application/json'}});
      const finalData=await basketResponse.json(); const finalBasket=finalData.data || finalData;
      const checkoutUrl=finalBasket.links?.checkout || basket.links?.checkout;
      if(!checkoutUrl) throw new Error('Tebex basket created, but no checkout link was returned.');
      location.assign(checkoutUrl);
    } catch(error) { toast(error.message || 'Checkout failed. Please try again.'); btn.disabled=false; btn.innerHTML='PROCEED TO CHECKOUT <span>↗</span>'; }
  }

  $('#open-cart').addEventListener('click',openCart); $('#close-cart').addEventListener('click',closeCart); $('#drawer-backdrop').addEventListener('click',closeCart);
  $('#checkout').addEventListener('click',checkout); $('#search').addEventListener('input',renderProducts);
  $('#category-filter').addEventListener('change',e=>{activeCategory=e.target.value;renderProducts();});
  document.querySelectorAll('[data-filter-link]').forEach(a=>a.addEventListener('click',()=>{activeCategory=a.dataset.filterLink; $('#category-filter').value=activeCategory;}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCart();});
  $('#year').textContent=new Date().getFullYear(); renderDepartments(); renderProducts(); renderCart();
  if(new URLSearchParams(location.search).get('checkout')==='complete') toast('Thanks for supporting BLACKOUT ROLEPLAY!');
})();
