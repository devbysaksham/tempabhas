/* ============================================================
   Bean & Bloom Cafe — shared script for all pages
   Every feature checks that its elements exist, so one file
   powers Home, Menu, About, Order, Cart, Reviews and Feedback.
   ============================================================ */
const PACKAGING_FEE = 10;
const STORAGE_KEY = "bb-cart-v3";
const REVIEWS_KEY = "bb-reviews-v1";

const menuItems = [
  {id:1,name:"Classic Cappuccino",category:"Coffee",price:140,description:"Rich espresso with silky steamed milk.",image:"https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=700&q=80",tag:"Bestseller"},
  {id:2,name:"Iced Latte",category:"Coffee",price:160,description:"Chilled espresso, creamy milk and ice.",image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80"},
  {id:7,name:"Flat White",category:"Coffee",price:150,description:"Velvety microfoam over a double shot.",image:"https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=700&q=80",tag:"New"},
  {id:3,name:"Chocolate Brownie",category:"Dessert",price:120,description:"A soft, rich chocolate treat.",image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=80"},
  {id:4,name:"Veggie Sandwich",category:"Food",price:180,description:"Fresh vegetables with a creamy house spread.",image:"https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80"},
  {id:8,name:"Butter Croissant",category:"Food",price:130,description:"Flaky, golden and baked fresh every morning.",image:"https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80",tag:"Fresh"},
  {id:5,name:"Blueberry Cheesecake",category:"Dessert",price:190,description:"Creamy cheesecake with blueberry topping.",image:"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=80",tag:"Bestseller"},
  {id:6,name:"French Fries",category:"Food",price:110,description:"Golden, crispy and perfectly seasoned.",image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=80"},
  {id:9,name:"Espresso Shot",category:"Coffee",price:100,description:"Bold, short and beautifully intense.",image:"https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=700&q=80"}
];
const FEATURED_IDS = [1, 7, 5];

const defaultReviews = [
  {name:"Riya S.", rating:5, message:"A lovely place to relax. The coffee is smooth and the vibe is just perfect."},
  {name:"Arjun M.", rating:5, message:"Loved the sandwiches and the friendly service. Definitely coming back!"},
  {name:"Neha P.", rating:5, message:"My favourite spot for a peaceful study break and a great cappuccino."},
  {name:"Karan T.", rating:4, message:"The brownie is dangerously good. Cosy seating and quick service too."},
  {name:"Sneha R.", rating:5, message:"Perfect for catching up with friends. The croissants are always fresh."},
  {name:"Vikram D.", rating:5, message:"Best flat white around. Warm staff and a calm, comfortable atmosphere."}
];

const categoryEmoji = {Coffee:"☕", Food:"🥪", Dessert:"🍰"};
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollBehavior = () => prefersReducedMotion ? "auto" : "smooth";

let selectedCategory = "All";
let orderType = "takeaway";
let note = "";
let cart = [];
let orderCounter = 1024;

const $ = id => document.getElementById(id);
const escapeHTML = str => String(str).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n => `₹${n}`;

/* ---------- Persistence ---------- */
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({cart, orderType, note, orderCounter})); } catch (e) {}
}
function loadState() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!data) return;
    if (Array.isArray(data.cart)) {
      cart = data.cart
        .map(c => ({...menuItems.find(m => m.id === c.id), quantity: Math.max(1, Number(c.quantity) || 1)}))
        .filter(c => c.name);
    }
    if (data.orderType === "dine-in" || data.orderType === "takeaway") orderType = data.orderType;
    if (typeof data.note === "string") note = data.note.slice(0, 140);
    if (Number(data.orderCounter) > orderCounter) orderCounter = Number(data.orderCounter);
  } catch (e) {}
}
function loadUserReviews() {
  try {
    const list = JSON.parse(localStorage.getItem(REVIEWS_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch (e) { return []; }
}
function saveUserReview(review) {
  try {
    const list = loadUserReviews();
    list.unshift(review);
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(list.slice(0, 20)));
  } catch (e) {}
}
const allReviews = () => [...loadUserReviews(), ...defaultReviews];

/* ---------- Toasts ---------- */
function showToast(message, icon = "✓") {
  const container = $("toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span class="toast-icon" aria-hidden="true">${icon}</span><span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);
  while (container.children.length > 3) container.firstElementChild.remove();
  setTimeout(() => {
    toast.classList.add("leaving");
    toast.addEventListener("animationend", () => toast.remove(), {once: true});
    setTimeout(() => toast.remove(), 500);
  }, 2600);
}

/* ---------- Menu cards ---------- */
function cardHTML(item, i) {
  return `
    <article class="menu-card" style="--i:${i}" data-category="${item.category}">
      <div class="menu-card-media img-loading">
        <img src="${item.image}" alt="${escapeHTML(item.name)}" loading="lazy" data-emoji="${categoryEmoji[item.category]}">
        ${item.tag ? `<span class="menu-tag">${item.tag}</span>` : ""}
        <span class="menu-cat">${item.category}</span>
      </div>
      <div class="menu-card-body">
        <div class="menu-card-top"><h3>${escapeHTML(item.name)}</h3><span class="price">${money(item.price)}</span></div>
        <p>${escapeHTML(item.description)}</p>
        <button class="add-btn" type="button" data-add="${item.id}">+ Add to cart</button>
      </div>
    </article>`;
}

const menuGrid = $("menuGrid");
const searchInput = $("searchInput");
const clearSearch = $("clearSearch");
const sortSelect = $("sortSelect");
const menuStatus = $("menuStatus");

function getVisibleItems() {
  const query = searchInput.value.trim().toLowerCase();
  let list = menuItems.filter(item =>
    (selectedCategory === "All" || item.category === selectedCategory) &&
    (item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query))
  );
  if (sortSelect.value === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (sortSelect.value === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  return list;
}

function renderMenu() {
  if (!menuGrid) return;
  const list = getVisibleItems();
  clearSearch.hidden = !searchInput.value;
  menuStatus.textContent = list.length
    ? `Showing ${list.length} ${list.length === 1 ? "item" : "items"}${selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}`
    : "";
  menuGrid.innerHTML = list.length
    ? list.map(cardHTML).join("")
    : '<p class="empty-cart no-results">No menu items found. Try another search.</p>';
}

function renderFeatured() {
  const grid = $("featuredGrid");
  if (!grid) return;
  grid.innerHTML = FEATURED_IDS.map((id, i) => cardHTML(menuItems.find(m => m.id === id), i)).join("");
}

/* Image load / error handling */
document.addEventListener("load", e => {
  if (e.target.tagName === "IMG") e.target.closest(".img-loading")?.classList.remove("img-loading");
}, true);
document.addEventListener("error", e => {
  const img = e.target;
  if (img.tagName !== "IMG" || !img.closest(".menu-card-media")) return;
  const wrap = img.closest(".menu-card-media");
  wrap.classList.remove("img-loading");
  wrap.classList.add("img-fallback");
  wrap.dataset.emoji = img.dataset.emoji || "☕";
  img.remove();
}, true);

/* ---------- Cart ---------- */
function getTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const packaging = cart.length && orderType === "takeaway" ? PACKAGING_FEE : 0;
  return {subtotal, packaging, total: subtotal + packaging};
}

function bumpCartCount() {
  const el = $("cartCount");
  if (!el) return;
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity++;
  else cart.push({...menuItems.find(item => item.id === id), quantity: 1});
  renderCart();
  bumpCartCount();
  showToast(`${menuItems.find(i => i.id === id).name} added to cart`, "☕");
}

function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(product => product.id !== id);
  renderCart();
}

function removeFromCart(id, rowEl) {
  const finish = () => { cart = cart.filter(item => item.id !== id); renderCart(); };
  if (rowEl && !prefersReducedMotion) {
    rowEl.classList.add("removing");
    setTimeout(finish, 280);
  } else finish();
}

function setText(id, value) { const el = $(id); if (el) el.textContent = value; }

function renderOrderMini() {
  const list = $("orderMiniList");
  if (!list) return;
  const {subtotal, packaging, total} = getTotals();
  list.innerHTML = cart.length
    ? cart.map(i => `<li><span>${i.quantity} × ${escapeHTML(i.name)}</span><strong>${money(i.price * i.quantity)}</strong></li>`).join("")
    : '<li class="mini-empty">Nothing in your cart yet. <a href="menu.html">Browse the menu →</a></li>';
  setText("miniSubtotal", money(subtotal));
  setText("miniPackaging", money(packaging));
  setText("miniTotal", money(total));
}

function renderCart() {
  const {subtotal, packaging, total} = getTotals();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  setText("cartCount", count);

  const pill = $("cartPill");
  if (pill) {
    pill.classList.toggle("show", count > 0);
    setText("cartPillCount", `${count} ${count === 1 ? "item" : "items"}`);
    setText("cartPillTotal", money(total));
  }

  renderOrderMini();

  const cartItems = $("cartItems");
  if (cartItems) {
    setText("subtotal", money(subtotal));
    setText("packagingFee", money(packaging));
    setText("packagingLabel", orderType === "takeaway" ? "Takeaway packaging" : "Packaging (dine-in)");
    setText("total", money(total));
    setText("summaryOrderBadge", orderType === "takeaway" ? "Takeaway" : "Dine-in");
    $("clearCartBtn").hidden = !cart.length;
    $("summaryNoteRow").hidden = !note;
    setText("summaryNoteText", note);

    cartItems.innerHTML = cart.length ? cart.map(item => `
      <div class="cart-row">
        <img class="cart-thumb" src="${item.image.replace("w=700","w=160")}" alt="" loading="lazy">
        <div class="cart-info"><h3>${escapeHTML(item.name)}</h3><small>${money(item.price)} each · ${money(item.price * item.quantity)}</small></div>
        <div class="cart-controls">
          <button class="qty-btn" type="button" data-qty="-1" data-id="${item.id}" aria-label="Decrease quantity of ${escapeHTML(item.name)}">−</button>
          <strong>${item.quantity}</strong>
          <button class="qty-btn" type="button" data-qty="1" data-id="${item.id}" aria-label="Increase quantity of ${escapeHTML(item.name)}">+</button>
          <button class="remove-btn" type="button" data-remove="${item.id}">Remove</button>
        </div>
      </div>
    `).join("") : '<div class="empty-cart"><span class="empty-icon" aria-hidden="true">☕</span><p>Your cart is empty. Add something tasty from our menu!</p><a class="btn btn-primary" href="menu.html">Browse the menu <span aria-hidden="true">→</span></a></div>';
  }
  saveState();
}

/* ---------- Order modal (Cart page) ---------- */
let lastFocus = null;
function openModal(order) {
  lastFocus = document.activeElement;
  setText("modalOrderId", `#BB-${order.id}`);
  $("modalOrderDetails").innerHTML = `
    <ul class="modal-items">
      ${order.items.map(i => `<li><span>${i.quantity} × ${escapeHTML(i.name)}</span><span>${money(i.price * i.quantity)}</span></li>`).join("")}
    </ul>
    <div class="modal-line"><span>Service</span><strong>${order.type === "takeaway" ? "Takeaway" : "Dine-in"}</strong></div>
    <div class="modal-line"><span>Packaging</span><strong>${money(order.packaging)}</strong></div>
    ${order.note ? `<div class="modal-line"><span>Note</span><strong class="modal-note">${escapeHTML(order.note)}</strong></div>` : ""}
    <div class="modal-line total"><span>Total</span><strong>${money(order.total)}</strong></div>
  `;
  $("orderModal").hidden = false;
  document.body.classList.add("modal-open");
  $("modalDoneBtn").focus();
}
function closeModal() {
  $("orderModal").hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function launchConfetti() {
  if (prefersReducedMotion) return;
  const colors = ["#c77b4b", "#4b3026", "#d89b3c", "#e3aa7e", "#76513e"];
  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement("span");
    piece.style.left = Math.random() * 100 + "%";
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = Math.random() * 0.4 + "s";
    piece.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
    piece.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
    layer.appendChild(piece);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3400);
}

/* ---------- Reviews ---------- */
function reviewHTML(r, isNew) {
  const rating = Math.min(5, Math.max(1, Number(r.rating) || 5));
  return `
    <article class="review-card${isNew ? " new-review" : ""}">
      <div class="stars" aria-label="${rating} out of 5 stars">${"★".repeat(rating)}<span class="star-off">${"★".repeat(5 - rating)}</span></div>
      <p>“${escapeHTML(r.message)}”</p>
      <strong>— ${escapeHTML(r.name)}</strong>
    </article>`;
}
function renderReviews() {
  const reviews = allReviews();
  const grid = $("reviewGrid");
  if (grid) {
    grid.innerHTML = reviews.map(r => reviewHTML(r)).join("");
    const avg = reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length;
    setText("ratingAvg", avg.toFixed(1));
    setText("ratingCount", `Based on ${reviews.length} reviews`);
    const stars = $("ratingStars");
    if (stars) stars.innerHTML = "★".repeat(Math.round(avg)) + `<span class="star-off">${"★".repeat(5 - Math.round(avg))}</span>`;
  }
  const preview = $("reviewPreview");
  if (preview) preview.innerHTML = reviews.slice(0, 3).map(r => reviewHTML(r)).join("");
}

/* ---------- Global click handling ---------- */
document.addEventListener("click", event => {
  const add = event.target.closest("[data-add]");
  if (add) {
    addToCart(Number(add.dataset.add));
    add.classList.add("added");
    add.textContent = "✓ Added";
    setTimeout(() => { add.classList.remove("added"); add.textContent = "+ Add to cart"; }, 1100);
    return;
  }
  const qty = event.target.closest("[data-qty]");
  if (qty) { changeQuantity(Number(qty.dataset.id), Number(qty.dataset.qty)); return; }
  const rem = event.target.closest("[data-remove]");
  if (rem) removeFromCart(Number(rem.dataset.remove), rem.closest(".cart-row"));
});

/* ---------- Menu page controls ---------- */
if (menuGrid) {
  $("filters").addEventListener("click", event => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;
    selectedCategory = button.dataset.category;
    syncFilterButtons();
    renderMenu();
  });
  searchInput.addEventListener("input", renderMenu);
  clearSearch.addEventListener("click", () => { searchInput.value = ""; renderMenu(); searchInput.focus(); });
  sortSelect.addEventListener("change", renderMenu);
}
function syncFilterButtons() {
  document.querySelectorAll(".filter-btn").forEach(btn => {
    const on = btn.dataset.category === selectedCategory;
    btn.classList.toggle("selected", on);
    btn.setAttribute("aria-pressed", on);
  });
}

/* ---------- Order page ---------- */
const orderNote = $("orderNote");
if ($("orderTypeGroup")) {
  $("orderTypeGroup").addEventListener("click", event => {
    const btn = event.target.closest(".order-type-btn");
    if (!btn) return;
    orderType = btn.dataset.orderType;
    syncOrderTypeButtons();
    renderCart();
    showToast(orderType === "takeaway" ? "Takeaway selected" : "Dine-in selected", orderType === "takeaway" ? "🛍️" : "🪑");
  });
}
function syncOrderTypeButtons() {
  document.querySelectorAll(".order-type-btn").forEach(btn => {
    const on = btn.dataset.orderType === orderType;
    btn.classList.toggle("selected", on);
    btn.setAttribute("aria-pressed", on);
  });
}
if (orderNote) {
  orderNote.addEventListener("input", () => { note = orderNote.value.trim(); saveState(); });
}

/* ---------- Cart page ---------- */
if ($("checkoutBtn")) {
  $("clearCartBtn").addEventListener("click", () => {
    cart = [];
    renderCart();
    showToast("Cart cleared", "🗑️");
  });

  $("checkoutBtn").addEventListener("click", () => {
    if (!cart.length) {
      showToast("Your cart is empty — add an item first", "⚠️");
      return;
    }
    const {packaging, total} = getTotals();
    orderCounter++;
    openModal({id: orderCounter, items: cart.map(i => ({...i})), type: orderType, packaging, total, note});
    launchConfetti();
    cart = [];
    note = "";
    renderCart();
  });

  $("closeModalBtn").addEventListener("click", closeModal);
  $("modalDoneBtn").addEventListener("click", () => { window.location.href = "index.html"; });
  $("orderModal").addEventListener("click", e => { if (e.target === $("orderModal")) closeModal(); });
  document.addEventListener("keydown", e => {
    const modal = $("orderModal");
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "Tab") {
      const f = modal.querySelectorAll("button");
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}

/* ---------- Feedback page ---------- */
if ($("feedbackForm")) {
  $("feedbackForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("customerName").value.trim();
    const email = $("customerEmail").value.trim();
    const rating = Number($("rating").value);
    const message = $("message").value.trim();
    const out = $("formMessage");
    out.classList.remove("error");

    if (!name || !email || !rating || !message) {
      out.textContent = "Please fill in all the fields before sending.";
      out.classList.add("error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      out.textContent = "That email address doesn't look right.";
      out.classList.add("error");
      return;
    }
    saveUserReview({name, rating, message});
    out.textContent = `Thank you, ${name}! Taking you to the reviews wall…`;
    showToast("Thanks for your feedback!", "💛");
    event.target.reset();
    setTimeout(() => { window.location.href = "reviews.html"; }, 1300);
  });
}

/* ---------- Home: signature banner ---------- */
if ($("signatureAdd")) $("signatureAdd").addEventListener("click", () => addToCart(1));

/* ---------- Navigation ---------- */
const menuToggle = $("menuToggle");
menuToggle.addEventListener("click", () => {
  const open = $("navLinks").classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", open);
  menuToggle.textContent = open ? "✕" : "☰";
});
(function markActiveLink() {
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach(a => {
    const on = a.getAttribute("href") === page;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
})();

/* ---------- Scroll effects ---------- */
const header = document.querySelector(".site-header");
const backToTop = $("backToTop");
const heroImg = document.querySelector(".hero-image-wrap > img");
const progressBar = $("scrollProgress");
const sigBg = $("signatureBg");
const pageBg = document.querySelector(".page-hero-bg");
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 10);
  backToTop.hidden = y < 600;
  backToTop.classList.toggle("show", y >= 600);
  if (heroImg && !prefersReducedMotion && y < 900) heroImg.style.transform = `translateY(${y * 0.06}px) scale(1.04)`;
  if (pageBg && !prefersReducedMotion && y < 700) pageBg.style.transform = `translateY(${y * 0.25}px) scale(1.15)`;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  if (sigBg && !prefersReducedMotion) {
    const r = sigBg.parentElement.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) sigBg.style.transform = `translateY(${(r.top - window.innerHeight / 2) * -0.12}px)`;
  }
  ticking = false;
}
window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, {passive: true});
backToTop.addEventListener("click", () => window.scrollTo({top: 0, behavior: scrollBehavior()}));

/* ---------- Reveal on scroll & count-up ---------- */
function setupReveal() {
  const targets = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window) || prefersReducedMotion) return;
  targets.forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, {threshold: 0.12, rootMargin: "0px 0px -40px 0px"});
  targets.forEach(el => io.observe(el));
}

function setupCountUp() {
  const els = document.querySelectorAll("[data-count]");
  const run = el => {
    const end = Number(el.dataset.count), suffix = el.dataset.suffix || "";
    if (prefersReducedMotion) { el.textContent = end + suffix; return; }
    const start = performance.now(), dur = 1400;
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!("IntersectionObserver" in window)) { els.forEach(el => el.textContent = el.dataset.count + (el.dataset.suffix || "")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, {threshold: 0.5});
  els.forEach(el => io.observe(el));
}

/* ---------- Preloader (first visit of a session only) ---------- */
(function () {
  const pre = $("preloader");
  if (!pre) return;
  let seen = false;
  try { seen = sessionStorage.getItem("bb-seen") === "1"; sessionStorage.setItem("bb-seen", "1"); } catch (e) {}
  if (seen || prefersReducedMotion) { pre.remove(); return; }
  const hide = () => pre.classList.add("done");
  const t0 = performance.now();
  const finish = () => setTimeout(hide, Math.max(0, 900 - (performance.now() - t0)));
  if (document.readyState === "complete") finish(); else window.addEventListener("load", finish);
  setTimeout(hide, 3000);
})();

/* ---------- 3D tilt on menu cards ---------- */
if (!prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
  document.addEventListener("pointermove", e => {
    const card = e.target.closest && e.target.closest(".menu-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + "deg");
    card.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 7).toFixed(2) + "deg");
  });
  document.addEventListener("pointerout", e => {
    const card = e.target.closest && e.target.closest(".menu-card");
    if (!card || card.contains(e.relatedTarget)) return;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
}

/* ---------- Gallery lightbox ---------- */
(function () {
  const box = $("lightbox");
  if (!box) return;
  const img = $("lightboxImg");
  const photos = [...document.querySelectorAll(".gallery-set:first-child img")].map(i => ({src: i.src.replace("w=600", "w=1400"), alt: i.alt}));
  let index = 0, opener = null;
  const show = i => {
    index = (i + photos.length) % photos.length;
    img.src = photos[index].src; img.alt = photos[index].alt;
    img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
  };
  const open = i => { opener = document.activeElement; show(i); box.hidden = false; document.body.classList.add("modal-open"); $("lightboxClose").focus(); };
  const close = () => { box.hidden = true; document.body.classList.remove("modal-open"); if (opener && opener.focus) opener.focus(); };
  document.querySelectorAll(".gallery-set figure").forEach((fig, n) => {
    fig.tabIndex = 0;
    fig.setAttribute("role", "button");
    fig.setAttribute("aria-label", "View photo larger");
    const go = () => open(n % photos.length);
    fig.addEventListener("click", go);
    fig.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  $("lightboxClose").addEventListener("click", close);
  $("lightboxPrev").addEventListener("click", () => show(index - 1));
  $("lightboxNext").addEventListener("click", () => show(index + 1));
  box.addEventListener("click", e => { if (e.target === box) close(); });
  document.addEventListener("keydown", e => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
})();

/* ---------- Button ripple ---------- */
document.addEventListener("click", e => {
  const btn = e.target.closest(".btn");
  if (!btn || prefersReducedMotion) return;
  const r = btn.getBoundingClientRect();
  const size = Math.max(r.width, r.height);
  const dot = document.createElement("span");
  dot.className = "ripple";
  dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
  btn.appendChild(dot);
  setTimeout(() => dot.remove(), 650);
});

/* ---------- Init ---------- */
loadState();
if (orderNote) orderNote.value = note;
// ?cat=Coffee deep-links from the home page tiles
const catParam = new URLSearchParams(location.search).get("cat");
if (catParam && ["Coffee", "Food", "Dessert"].includes(catParam)) selectedCategory = catParam;
syncFilterButtons();
syncOrderTypeButtons();
renderMenu();
renderFeatured();
renderReviews();
renderCart();
setupReveal();
setupCountUp();
onScroll();
