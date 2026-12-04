(function () {
  const FREE = 999, SHIP = 129;
  const $ = s => document.querySelector(s);
  const fmt = n => '$' + Number(n).toLocaleString('es-MX');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const ICONS = {
    consolas: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="20" width="52" height="26" rx="13"/><path d="M20 28v10M15 33h10"/><circle cx="42" cy="30" r="2.5" fill="currentColor"/><circle cx="48" cy="36" r="2.5" fill="currentColor"/></svg>',
    telefonia: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="6" width="28" height="52" rx="6"/><path d="M28 12h8"/><circle cx="32" cy="50" r="2" fill="currentColor"/></svg>',
    computadoras: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="12" width="44" height="30" rx="3"/><path d="M4 50h56M24 42l-2 8M40 42l2 8"/></svg>',
    cables: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="26" width="12" height="12" rx="2"/><rect x="46" y="26" width="12" height="12" rx="2"/><path d="M18 32h6c6 0 4-10 10-10s4 20 10 20h2"/></svg>',
    componentes: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="16" width="32" height="32" rx="3"/><rect x="26" y="26" width="12" height="12"/><path d="M24 8v8M32 8v8M40 8v8M24 48v8M32 48v8M40 48v8M8 24h8M8 32h8M8 40h8M48 24h8M48 32h8M48 40h8"/></svg>'
  };
  function iconFor(name) {
    const n = norm(name || '');
    if (n.includes('consol') || n.includes('juego')) return ICONS.consolas;
    if (n.includes('telef') || n.includes('celular') || n.includes('movil')) return ICONS.telefonia;
    if (n.includes('comput') || n.includes('laptop') || n.includes('monitor')) return ICONS.computadoras;
    if (n.includes('cable')) return ICONS.cables;
    return ICONS.componentes;
  }
  document.querySelectorAll('.pic[data-cat]').forEach(el => el.insertAdjacentHTML('afterbegin', iconFor(el.dataset.cat)));

  let cart = {}, open = false, done = false;
  try { cart = JSON.parse(localStorage.getItem('voltio-cart')) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem('voltio-cart', JSON.stringify(cart)); } catch (e) {} };
  const count = () => Object.values(cart).reduce((a, i) => a + i.qty, 0);
  const total = () => Object.values(cart).reduce((a, i) => a + i.price * i.qty, 0);

  function render() {
    $('#cartN').textContent = count();
    const root = $('#cartRoot');
    if (!open) { root.innerHTML = ''; return; }
    const ids = Object.keys(cart);
    const t = total(), left = Math.max(0, FREE - t), ship = (t >= FREE || t === 0) ? 0 : SHIP;
    let body;
    if (done) {
      body = '<div class="done"><h3>Pedido de ejemplo registrado</h3><p class="note">Esta tienda es una demostración, no se hizo ningún cobro ni envío.</p><button class="pay" id="again" style="margin-top:12px;width:100%">Seguir comprando</button></div>';
    } else {
      body = '<ul class="lines">' + (ids.length ? ids.map(id => {
        const i = cart[id];
        return `<li class="line"><span class="nm">${esc(i.name)}</span><span class="pr">${fmt(i.price * i.qty)}</span>
          <div class="qty"><button data-dec="${id}" aria-label="Quitar uno">−</button><span>${i.qty}</span><button data-inc="${id}" aria-label="Agregar uno">+</button></div>
          <button class="rm" data-rm="${id}">Eliminar</button></li>`;
      }).join('') : '<li class="note" style="padding:24px 0">Tu carrito está vacío. Agrega algún producto del catálogo.</li>') + '</ul>' +
      `<div class="foot">
        ${ids.length ? `<div class="ship">${left > 0 ? 'Te faltan ' + fmt(left) + ' para envío gratis' : 'Tienes envío gratis'}</div><div class="meter"><i style="width:${Math.min(100, t / FREE * 100)}%"></i></div>` : ''}
        <div class="row"><span>Subtotal</span><span>${fmt(t)}</span></div>
        <div class="row"><span>Envío</span><span>${ids.length ? (ship ? fmt(ship) : 'Gratis') : '—'}</span></div>
        <div class="row t"><span>Total</span><span>${fmt(t + ship)} MXN</span></div>
        <button class="pay" id="pay" ${ids.length ? '' : 'disabled'}>Finalizar compra</button>
        <p class="note" style="margin:0">Demostración: el pago no se procesa.</p></div>`;
    }
    root.innerHTML = `<div class="scrim" id="scrim"></div><aside class="drawer" role="dialog" aria-label="Carrito de compras"><header><h2>Tu carrito</h2><button class="x" id="close" aria-label="Cerrar carrito">×</button></header>${body}</aside>`;
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button,#scrim');
    if (!t) return;
    const d = t.dataset;
    if (d.add) {
      const it = cart[d.add] || { name: d.name, price: parseFloat(d.price), qty: 0 };
      it.qty++; cart[d.add] = it; save(); open = true; done = false; render(); return;
    }
    if (d.inc) { cart[d.inc].qty++; save(); render(); return; }
    if (d.dec) { if (--cart[d.dec].qty <= 0) delete cart[d.dec]; save(); render(); return; }
    if (d.rm) { delete cart[d.rm]; save(); render(); return; }
    if (t.id === 'openCart') { open = true; done = false; render(); return; }
    if (t.id === 'close' || t.id === 'scrim') { open = false; render(); return; }
    if (t.id === 'pay') { cart = {}; save(); done = true; render(); return; }
    if (t.id === 'again') { open = false; done = false; render(); return; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { open = false; render(); } });
  render();
})();