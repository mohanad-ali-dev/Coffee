/* =========================================================
   HARLY — User interface logic
   Products, filters, cart rendering, mobile navigation,
   cart drawer, customer form, and WhatsApp ordering.
   ========================================================= */

const productGrid = document.getElementById("productGrid");
const filtersEl = document.getElementById("filters");
const searchInput = document.getElementById("searchInput");

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

const cartToggle = document.getElementById("cartToggle");
const cartCount = document.getElementById("cartCount");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalLabel = document.getElementById("cartTotalLabel");

const cartDrawer = document.getElementById("cartDrawer");
const cartClose = document.getElementById("cartClose");
const drawerItems = document.getElementById("drawerItems");
const drawerCount = document.getElementById("drawerCount");
const drawerTotal = document.getElementById("drawerTotal");
const drawerCheckout = document.getElementById("drawerCheckout");

const cartBar = document.getElementById("cartBar");
const cartBarCount = document.getElementById("cartBarCount");
const cartBarTotal = document.getElementById("cartBarTotal");

const fulfillmentEl = document.getElementById("fulfillment");
const customerName = document.getElementById("customerName");
const customerPhone = document.getElementById("customerPhone");
const customerAddress = document.getElementById("customerAddress");
const sendOrder = document.getElementById("sendOrder");

let activeCategory = "all";
let lastFocusedElement = null;
let orderInView = false;

const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: CONFIG.currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
const orderTotal = () => Cart.total() + CONFIG.deliveryFee;
const imagePath = (id) => `images/products/product-${String(id).padStart(2, "0")}.webp`;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

/* ---- Products ---- */
function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = PRODUCTS.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const searchable = `${product.name} ${product.english} ${product.description}`.toLowerCase();
    return matchesCategory && searchable.includes(query);
  });

  productGrid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-image">
        <img src="${imagePath(product.id)}" alt="${escapeHtml(product.name)}" width="400" height="300" loading="lazy">
        <i class="fa-solid fa-mug-hot" aria-hidden="true"></i>
      </div>
      <div class="product-info">
        <h3>${escapeHtml(product.name)}</h3>
        <p>${escapeHtml(product.description)}</p>
        <div class="product-bottom">
          <span class="price">${money(product.price)}</span>
          <button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${escapeHtml(product.name)}">
            <i class="fa-solid fa-plus" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </article>`).join("") || '<p class="grid-empty">No matching products found.</p>';
}

/* ---- Cart rendering (inline panel + drawer + header + bar) ---- */
function updateCartBar() {
  const count = Cart.count();
  cartBarCount.textContent = count === 1 ? "1 item" : `${count} items`;
  cartBarTotal.textContent = money(orderTotal());
  cartBar.hidden = count === 0 || orderInView;
}

function renderCart() {
  const count = Cart.count();
  const total = orderTotal();

  cartCount.textContent = count;
  cartTotalLabel.textContent = money(total);
  drawerTotal.textContent = money(total);
  drawerCount.textContent = count === 0 ? "Your cart is empty" : `Items in cart: ${count}`;
  drawerCheckout.disabled = count === 0;
  document.body.classList.toggle("has-cart", count > 0);
  updateCartBar();

  if (Cart.items.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-cart">Your cart is currently empty</p>';
    drawerItems.innerHTML = '<p class="empty-cart">Add an item from the menu to see your order here.</p>';
    return;
  }

  cartItemsEl.innerHTML = Cart.items.map((item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    if (!product) return "";

    return `
      <div class="cart-row">
        <div class="cart-row-main">
          <strong>${escapeHtml(product.name)}</strong>
          <span>${money(product.price)} per item</span>
        </div>
        <div class="cart-row-controls">
          <div class="qty-stepper qty-stepper--small">
            <button type="button" data-decrease="${product.id}" aria-label="Decrease ${escapeHtml(product.name)}">
              <i class="fa-solid fa-minus" aria-hidden="true"></i>
            </button>
            <b>${item.quantity}</b>
            <button type="button" data-increase="${product.id}" aria-label="Increase ${escapeHtml(product.name)}">
              <i class="fa-solid fa-plus" aria-hidden="true"></i>
            </button>
          </div>
          <strong class="cart-row-total">${money(product.price * item.quantity)}</strong>
          <button class="cart-remove" type="button" data-remove="${product.id}" aria-label="Remove ${escapeHtml(product.name)}">
            <i class="fa-solid fa-trash" aria-hidden="true"></i>
          </button>
        </div>
      </div>`;
  }).join("");

  drawerItems.innerHTML = Cart.items.map((item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    if (!product) return "";

    return `
      <div class="drawer-item">
        <div class="drawer-item-main">
          <div class="drawer-item-info">
            <strong>${escapeHtml(product.name)}</strong>
            <small>${money(product.price)} per item</small>
          </div>
          <button class="drawer-remove" type="button" data-remove="${product.id}" aria-label="Remove ${escapeHtml(product.name)}">
            <i class="fa-solid fa-trash" aria-hidden="true"></i>
          </button>
        </div>
        <div class="drawer-item-bottom">
          <div class="qty-stepper">
            <button type="button" data-decrease="${product.id}" aria-label="Decrease ${escapeHtml(product.name)}">
              <i class="fa-solid fa-minus" aria-hidden="true"></i>
            </button>
            <b>${item.quantity}</b>
            <button type="button" data-increase="${product.id}" aria-label="Increase ${escapeHtml(product.name)}">
              <i class="fa-solid fa-plus" aria-hidden="true"></i>
            </button>
          </div>
          <strong class="drawer-line-total">${money(product.price * item.quantity)}</strong>
        </div>
      </div>`;
  }).join("");
}

/* ---- Mobile navigation ---- */
function setNav(open) {
  mainNav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  const icon = menuToggle.querySelector("i");
  if (icon) icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
}

menuToggle.addEventListener("click", () => {
  const opening = !mainNav.classList.contains("open");
  setNav(opening);
  if (opening) closeCartDrawer();
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setNav(false);
});

/* ---- Side cart drawer ---- */
function openCartDrawer() {
  if (!cartDrawer.hidden) return;

  lastFocusedElement = document.activeElement;
  cartDrawer.hidden = false;
  document.body.classList.add("locked");
  cartToggle.setAttribute("aria-expanded", "true");
  cartBar.setAttribute("aria-expanded", "true");
  setNav(false);
  cartClose.focus();
}

function closeCartDrawer() {
  if (cartDrawer.hidden) return;

  cartDrawer.hidden = true;
  document.body.classList.remove("locked");
  cartToggle.setAttribute("aria-expanded", "false");
  cartBar.setAttribute("aria-expanded", "false");

  if (lastFocusedElement && lastFocusedElement.isConnected && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

cartToggle.addEventListener("click", openCartDrawer);
cartBar.addEventListener("click", openCartDrawer);
cartDrawer.addEventListener("click", (event) => {
  if (event.target.closest("[data-cart-close]")) closeCartDrawer();
});

drawerCheckout.addEventListener("click", () => {
  closeCartDrawer();
  const orderSection = document.getElementById("order");
  if (orderSection && typeof orderSection.scrollIntoView === "function") {
    orderSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  try {
    customerName.focus({ preventScroll: true });
  } catch (error) {
    customerName.focus();
  }
});

/* ---- Global interactions ---- */
document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    Cart.add(Number(addButton.dataset.add));
    return;
  }

  const increaseButton = event.target.closest("[data-increase]");
  if (increaseButton) {
    Cart.increase(Number(increaseButton.dataset.increase));
    return;
  }

  const decreaseButton = event.target.closest("[data-decrease]");
  if (decreaseButton) {
    Cart.decrease(Number(decreaseButton.dataset.decrease));
    return;
  }

  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    Cart.remove(Number(removeButton.dataset.remove));
  }
});

document.addEventListener("click", (event) => {
  if (!mainNav.classList.contains("open")) return;
  if (event.target.closest("#mainNav") || event.target.closest("#menuToggle")) return;
  setNav(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeCartDrawer();
  setNav(false);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 650) setNav(false);
});

/* ---- Filters and search ---- */
filtersEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter").forEach((filterButton) => {
    filterButton.classList.toggle("active", filterButton === button);
  });
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);

/* ---- Image fallback (no missing placeholder file needed) ---- */
productGrid.addEventListener("error", (event) => {
  const image = event.target;
  if (!image || image.tagName !== "IMG") return;

  image.hidden = true;
  const wrapper = image.closest(".product-image");
  if (wrapper) wrapper.classList.add("is-placeholder");
}, true);

/* ---- WhatsApp order ---- */
sendOrder.addEventListener("click", () => {
  if (!Cart.items.length) {
    alert("Please add an item to your cart first.");
    return;
  }

  const name = customerName.value.trim();
  const phone = customerPhone.value.trim();
  const address = customerAddress.value.trim();

  if (!name || !phone) {
    alert("Please enter your name and phone number.");
    return;
  }

  const lines = Cart.items.map((item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    if (!product) return "";
    return `• ${product.name} × ${item.quantity} = ${money(product.price * item.quantity)}`;
  }).filter(Boolean);

  const parts = [
    "New order from HARLY",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Fulfillment: ${fulfillmentEl.value}`
  ];

  if (address) parts.push(`Address or order notes: ${address}`);
  parts.push("", ...lines, "", `Total: ${money(orderTotal())}`);

  const message = encodeURIComponent(parts.join("\n"));
  window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${message}`, "_blank", "noopener");
});

/* ---- Start ---- */
Cart.subscribe(renderCart);
renderProducts();
renderCart();

// The floating mobile cart bar steps aside while the order form is visible.
if ("IntersectionObserver" in window) {
  const orderSection = document.getElementById("order");
  new IntersectionObserver((entries) => {
    orderInView = entries.some((entry) => entry.isIntersecting);
    updateCartBar();
  }, { threshold: 0.05 }).observe(orderSection);
}
