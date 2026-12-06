const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const filterChips = document.querySelectorAll(".filter-chip");
const sortSelect = document.getElementById("sort-select");

const cartCountEl = document.getElementById("cart-count");
const cartDrawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");
const openCartBtn = document.getElementById("open-cart-btn");
const closeCartBtn = document.getElementById("close-cart-btn");
const cartItemsEl = document.getElementById("cart-items");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const proceedCheckoutBtn = document.getElementById("proceed-checkout-btn");

const catalogView = document.getElementById("catalog-view");
const checkoutView = document.getElementById("checkout-view");
const viewCatalogBtn = document.getElementById("view-catalog-btn");
const navHome = document.getElementById("nav-home");
const backToShopBtn = document.getElementById("back-to-shop");
const checkoutItemsEl = document.getElementById("checkout-items");
const checkoutTotalEl = document.getElementById("checkout-total");
const checkoutForm = document.getElementById("checkout-form");

let activeCategory = "all";
let searchQuery = "";
let sortBy = "featured";
let cart = JSON.parse(localStorage.getItem("shopsphere-cart")) || [];

function formatINR(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function saveCart() {
  localStorage.setItem("shopsphere-cart", JSON.stringify(cart));
  updateCartUI();
}

function renderProducts() {
  let filtered = PRODUCTS.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery) ||
      product.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (sortBy === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  productGrid.innerHTML = "";

  if (filtered.length === 0) {
    productGrid.innerHTML = "<p>No matching products found.</p>";
    return;
  }

  filtered.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-thumb" style="background-color: ${product.color};">
        <span>${product.name}</span>
      </div>
      <div class="product-body">
        <div class="product-meta">
          <span>${product.category}</span>
          <span>★ ${product.rating}</span>
        </div>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">${formatINR(product.price)}</span>
          <button type="button" class="btn-primary add-cart-btn" data-id="${product.id}">Add to Cart</button>
        </div>
      </div>
    `;
    productGrid.appendChild(card);
  });

  document.querySelectorAll(".add-cart-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart(Number(btn.dataset.id));
    });
  });
}

function addToCart(productId) {
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (product) {
      cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    }
  }
  saveCart();
  openCart();
}

function updateQuantity(productId, delta) {
  cart = cart
    .map((item) => (item.id === productId ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
  saveCart();
}

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalCount;
  cartSubtotalEl.textContent = formatINR(subtotal);

  cartItemsEl.innerHTML = "";

  if (cart.length === 0) {
    cartItemsEl.innerHTML = "<p>Your shopping cart is empty.</p>";
    proceedCheckoutBtn.disabled = true;
    return;
  }

  proceedCheckoutBtn.disabled = false;

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>${formatINR(item.price)} x ${item.qty}</p>
      </div>
      <div class="qty-controls">
        <button type="button" class="qty-btn" data-id="${item.id}" data-delta="-1">-</button>
        <span>${item.qty}</span>
        <button type="button" class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });

  document.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      updateQuantity(Number(btn.dataset.id), Number(btn.dataset.delta));
    });
  });
}

function openCart() {
  cartDrawer.classList.remove("hidden");
  overlay.classList.remove("hidden");
}

function closeCart() {
  cartDrawer.classList.add("hidden");
  overlay.classList.add("hidden");
}

function switchView(view) {
  if (view === "checkout") {
    catalogView.classList.add("hidden");
    checkoutView.classList.remove("hidden");
    viewCatalogBtn.classList.remove("active");
    renderCheckout();
  } else {
    checkoutView.classList.add("hidden");
    catalogView.classList.remove("hidden");
    viewCatalogBtn.classList.add("active");
  }
}

function renderCheckout() {
  checkoutItemsEl.innerHTML = "";
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cart.forEach((item) => {
    const div = document.createElement("div");
    div.className = "checkout-item-row";
    div.innerHTML = `
      <span>${item.name} (x${item.qty})</span>
      <strong>${formatINR(item.price * item.qty)}</strong>
    `;
    checkoutItemsEl.appendChild(div);
  });

  checkoutTotalEl.textContent = formatINR(total);
}

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderProducts();
});

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    filterChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeCategory = chip.dataset.category;
    renderProducts();
  });
});

sortSelect.addEventListener("change", (e) => {
  sortBy = e.target.value;
  renderProducts();
});

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

proceedCheckoutBtn.addEventListener("click", () => {
  closeCart();
  switchView("checkout");
});

viewCatalogBtn.addEventListener("click", () => switchView("catalog"));
navHome.addEventListener("click", (e) => {
  e.preventDefault();
  switchView("catalog");
});
backToShopBtn.addEventListener("click", () => switchView("catalog"));

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const customer = document.getElementById("customer-name").value.trim();
  alert(`Thank you, ${customer}! Your order has been placed successfully.`);
  cart = [];
  saveCart();
  checkoutForm.reset();
  switchView("catalog");
});

renderProducts();
updateCartUI();