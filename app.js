/* ============================================
   app.js — Sushi Belle Core Application Logic
   ============================================ */

// ── DEFAULT MENU ──
const DEFAULT_MENU = [
  { id: 1, name: "Salmon Sushi Roll",   price: 320,  category: "Sushi",  image: "sushi photo.jpg",   description: "Fresh Atlantic salmon with cucumber & avocado" },
  { id: 2, name: "Surf & Turf Platter", price: 890,  category: "Mains",  image: "surf-and-turf.jpg", description: "Grilled lobster tail & premium beef medallion" },
  { id: 3, name: "Nasi Goreng Special", price: 250,  category: "Rice",   image: "Nasi Goreng.jpg",   description: "Indonesian fried rice with egg, chicken & prawn" },
  { id: 4, name: "Dragon Roll",         price: 420,  category: "Sushi",  image: "sushi photo.jpg",   description: "Spicy tuna inside, avocado & eel sauce on top" },
  { id: 5, name: "Wagyu Beef Steak",    price: 1200, category: "Mains",  image: "surf-and-turf.jpg", description: "A5 Wagyu, truffle butter, seasonal vegetables" },
  { id: 6, name: "Miso Soup",           price: 120,  category: "Soups",  image: "sushi photo.jpg",   description: "Classic Japanese miso with tofu & wakame" },
];

// ── DEFAULT USERS ──
const DEFAULT_USERS = [
  { id: 1, name: "Zabia Admin",    username: "admin",   password: "admin123",   role: "admin" },
  { id: 2, name: "Sara Manager",  username: "manager", password: "manager123", role: "manager" },
  { id: 3, name: "Rina Cashier",  username: "cashier", password: "cashier123", role: "cashier" },
  { id: 4, name: "Karim Waiter",  username: "waiter",  password: "waiter123",  role: "waiter" },
];

// ── ROLE PERMISSIONS ──
const PERMISSIONS = {
  admin:   { manageMenu: true,  manageUsers: true,  viewOrders: true,  confirmOrders: true,  takeOrders: true,  manageDiscounts: true,  approveDay: true },
  manager: { manageMenu: true,  manageUsers: false,  viewOrders: true,  confirmOrders: true,  takeOrders: true,  manageDiscounts: true,  approveDay: true },
  cashier: { manageMenu: false, manageUsers: false,  viewOrders: true,  confirmOrders: true,  takeOrders: false, manageDiscounts: false, approveDay: false },
  waiter:  { manageMenu: false, manageUsers: false,  viewOrders: false, confirmOrders: false, takeOrders: true,  manageDiscounts: false, approveDay: false },
};

// ── AUTH ──
function getUsers() {
  const s = localStorage.getItem('sb_users');
  if (!s) { localStorage.setItem('sb_users', JSON.stringify(DEFAULT_USERS)); return DEFAULT_USERS; }
  return JSON.parse(s);
}
function saveUsers(u) { localStorage.setItem('sb_users', JSON.stringify(u)); }

function getCurrentUser() {
  const s = sessionStorage.getItem('sb_current_user');
  return s ? JSON.parse(s) : null;
}
function setCurrentUser(user) { sessionStorage.setItem('sb_current_user', JSON.stringify(user)); }
function logout() { sessionStorage.removeItem('sb_current_user'); window.location.href = 'login.html'; }

function requireAuth(allowedRoles) {
  const user = getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return null; }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    showToast('Access denied for your role', 'error');
    setTimeout(() => window.location.href = 'index.html', 1200);
    return null;
  }
  return user;
}

function can(permission) {
  const user = getCurrentUser();
  if (!user) return false;
  return PERMISSIONS[user.role]?.[permission] || false;
}

// ── STORAGE HELPERS ──
function getMenu() {
  const s = localStorage.getItem('sb_menu');
  if (!s) { localStorage.setItem('sb_menu', JSON.stringify(DEFAULT_MENU)); return DEFAULT_MENU; }
  return JSON.parse(s);
}
function saveMenu(menu) { localStorage.setItem('sb_menu', JSON.stringify(menu)); }

function getCart() {
  const s = localStorage.getItem('sb_cart');
  return s ? JSON.parse(s) : [];
}
function saveCart(cart) { localStorage.setItem('sb_cart', JSON.stringify(cart)); }

function getOrders() {
  const s = localStorage.getItem('sb_orders');
  return s ? JSON.parse(s) : [];
}
function saveOrders(orders) { localStorage.setItem('sb_orders', JSON.stringify(orders)); }

function getDiscounts() {
  const s = localStorage.getItem('sb_discounts');
  return s ? JSON.parse(s) : [];
}
function saveDiscounts(d) { localStorage.setItem('sb_discounts', JSON.stringify(d)); }

// ── CART OPS ──
function addToCart(itemId, qty = 1) {
  const item = getMenu().find(i => i.id === itemId);
  if (!item) return;
  const cart = getCart();
  const ex = cart.find(c => c.id === itemId);
  if (ex) ex.qty += qty; else cart.push({ id: item.id, name: item.name, price: item.price, image: item.image, qty });
  saveCart(cart);
  updateNavCart();
  showToast(`✓ ${item.name} added to cart`);
}
function removeFromCart(id) { saveCart(getCart().filter(c => c.id !== id)); updateNavCart(); }
function clearCart() { saveCart([]); updateNavCart(); }
function getCartCount() { return getCart().reduce((s, c) => s + c.qty, 0); }
function getCartTotal() { return getCart().reduce((s, c) => s + c.price * c.qty, 0); }

// ── NAV ──
function updateNavCart() {
  const el = document.getElementById('navCartCount');
  if (el) el.textContent = getCartCount();
}

function renderUserBadge() {
  const el = document.getElementById('userBadge');
  if (!el) return;
  const user = getCurrentUser();
  if (!user) return;
  const colors = { admin:'#6a0dad', manager:'#1565c0', cashier:'#1a7a4a', waiter:'#c8860a' };
  el.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px">
      <div style="background:${colors[user.role]||'#555'};color:#fff;padding:5px 12px;border-radius:20px;font-size:0.78rem;font-weight:700;text-transform:uppercase;letter-spacing:1px">${user.role}</div>
      <span style="color:#fff;font-size:0.9rem;font-weight:600">${user.name}</span>
      <button onclick="logout()" style="background:rgba(255,255,255,0.18);border:none;color:#fff;padding:5px 12px;border-radius:6px;cursor:pointer;font-size:0.8rem;font-weight:700">Logout</button>
    </div>`;
}

// ── TOAST ──
function showToast(msg, type = 'success') {
  let c = document.getElementById('toast-container');
  if (!c) { c = document.createElement('div'); c.id = 'toast-container'; document.body.appendChild(c); }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<i class="fas ${type==='success'?'fa-check-circle':'fa-exclamation-circle'}"></i> ${msg}`;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity='0'; t.style.transform='translateX(60px)'; t.style.transition='.3s'; setTimeout(()=>t.remove(),300); }, 3000);
}

// ── UTILS ──
function nextMenuId() { const m=getMenu(); return m.length?Math.max(...m.map(i=>i.id))+1:1; }
function formatTaka(n) { return '৳ '+Number(n).toLocaleString('en-BD'); }
function formatDateTime(ts) { return new Date(ts).toLocaleString('en-BD',{dateStyle:'medium',timeStyle:'short'}); }

// ── DISCOUNT HELPERS ──
function applyDiscount(subtotal, code) {
  const discounts = getDiscounts();
  const d = discounts.find(x => x.code.toUpperCase() === code.toUpperCase() && x.active);
  if (!d) return { valid: false, amount: 0, label: '' };
  const amount = d.type === 'percent' ? Math.round(subtotal * d.value / 100) : Math.min(d.value, subtotal);
  return { valid: true, amount, label: `${d.code} (${d.type==='percent'?d.value+'%':'৳'+d.value} off)`, id: d.id };
}

// ── PRINT BILL ──
function printBill(order) {
  const win = window.open('', '_blank', 'width=420,height=750');
  if (!win || !win.document) {
    showToast('Unable to open the print window. Please allow pop-ups and try again.', 'error');
    return;
  }
  const items = order.items.map(i => `
    <tr>
      <td style="padding:5px 0">${i.name}</td>
      <td style="text-align:center">${i.qty}</td>
      <td style="text-align:right">${formatTaka(i.price*i.qty)}</td>
    </tr>`).join('');
  const subtotal = order.subtotal || order.items.reduce((s,i)=>s+i.price*i.qty,0);
  const discount = order.discountAmount || 0;
  const vat = order.vat || Math.round((subtotal-discount)*0.05);
  const total = order.total || (subtotal - discount + vat);
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Bill #${order.id}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Courier New',monospace;width:320px;margin:0 auto;padding:20px;font-size:13px;color:#000}
  .center{text-align:center}.divider{border-top:1px dashed #000;margin:8px 0}
  table{width:100%;border-collapse:collapse}th{font-size:11px;border-bottom:1px solid #000;padding-bottom:4px}
  .total-row td{font-weight:bold;font-size:14px;padding-top:6px}
  .restaurant-name{font-size:20px;font-weight:bold;letter-spacing:2px}
  @media print{button{display:none}}
</style></head><body>
<div class="center">
  <div class="restaurant-name">SUSHI BELLE</div>
  <div style="font-size:10px;margin-bottom:4px">Where Japan Meets France</div>
  <div>Dhaka, Bangladesh | Tel: 01XXXXXXXXX</div>
</div>
<div class="divider"></div>
<div>Bill No: #${String(order.id).padStart(4,'0')}</div>
<div>Date: ${formatDateTime(order.timestamp)}</div>
${order.tableNo?`<div>Table: ${order.tableNo}</div>`:''}
${order.cashierName?`<div>Cashier: ${order.cashierName}</div>`:''}
${order.waiterName?`<div>Waiter: ${order.waiterName}</div>`:''}
<div class="divider"></div>
<table>
  <tr><th style="text-align:left">Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Amount</th></tr>
  ${items}
</table>
<div class="divider"></div>
<table>
  <tr><td>Subtotal</td><td style="text-align:right">${formatTaka(subtotal)}</td></tr>
  ${discount?`<tr><td>Discount${order.discountLabel?' ('+order.discountLabel+')':''}</td><td style="text-align:right">- ${formatTaka(discount)}</td></tr>`:''}
  <tr><td>VAT (5%)</td><td style="text-align:right">${formatTaka(vat)}</td></tr>
  <tr class="total-row"><td>TOTAL</td><td style="text-align:right">${formatTaka(total)}</td></tr>
  ${order.paid?`<tr><td>Paid</td><td style="text-align:right">${formatTaka(order.paid)}</td></tr>`:''}
  ${order.change!=null?`<tr><td>Change</td><td style="text-align:right">${formatTaka(order.change)}</td></tr>`:''}
</table>
<div class="divider"></div>
<div class="center" style="font-size:11px;margin-top:10px">
  <div>Thank you for dining with us!</div>
  <div>Please visit again ❤</div>
  <div style="margin-top:8px;font-size:10px">Powered by Sushi Belle POS</div>
</div>
<br><div class="center"><button onclick="window.print()">🖨 Print Bill</button></div>
</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => { if (!win.closed) win.print(); }, 500);
}
