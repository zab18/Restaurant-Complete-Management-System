/* navbar.js — renders the nav dynamically based on role */
function renderNav(activePage) {
  const user = getCurrentUser();
  if (!user) return;
  const c = can;
  const lockClass = (perm) => c(perm) ? '' : 'locked';

  const html = `
  <div class="nav-brand"><i class="fas fa-fish"></i><span>Sushi Belle</span></div>
  <nav class="nav-links">
    <a href="index.html" ${activePage==='home'?'class="active"':''}>Home</a>
    <div class="dropdown">
      <a href="${c('takeOrders')||c('confirmOrders')?'menu.html':'#'}">
        Menu <i class="fas fa-chevron-down fa-xs"></i>
      </a>
      <div class="dropdown-menu"><div class="dropdown-menu-inner">
        <a href="menu.html" ${activePage==='menu'?'class="active"':''}>View Menu & Order</a>
        <a href="cart.html" class="${lockClass('confirmOrders')}" ${activePage==='cart'?'class="active"':''}>Cart & Billing</a>
      </div></div>
    </div>
    ${user.role !== 'waiter' ? `
    <div class="dropdown">
      <a href="orders.html">Admin <i class="fas fa-chevron-down fa-xs"></i></a>
      <div class="dropdown-menu"><div class="dropdown-menu-inner">
        <a href="admin.html" class="${lockClass('manageMenu')}" ${activePage==='admin'?'class="active"':''}>Manage Menu</a>
        <a href="orders.html" class="${lockClass('viewOrders')}" ${activePage==='orders'?'class="active"':''}>Order History</a>
        <a href="discounts.html" class="${lockClass('manageDiscounts')}" ${activePage==='discounts'?'class="active"':''}>Discount Codes</a>
      </div></div>
    </div>` : ''}
  </nav>
  <div class="nav-actions" style="display:flex;align-items:center;gap:10px">
    <div id="userBadge"></div>
    <a href="cart.html" class="cart-btn">
      <i class="fas fa-shopping-basket"></i>
      <span class="cart-count" id="navCartCount">0</span>
    </a>
  </div>`;

  const nav = document.getElementById('mainNav');
  if (nav) nav.innerHTML = html;
  renderUserBadge();
  updateNavCart();
}
