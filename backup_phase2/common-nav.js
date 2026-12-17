/* ==========================================
   NearNest Common Navigation System
   Cart + My Account + Categories
========================================== */

(() => {
  "use strict";

  const CART_KEY = "nearnestCommonCart";
  const ADDRESS_KEY = "nearnestSavedAddresses";
  const LOCATION_KEY = "nearnestSelectedAddress";

  const nav = document.getElementById("nearnestCommonNav");
  const overlay = document.getElementById("commonNavOverlay");
  const panel = document.getElementById("commonNavPanelContent");
  const closeBtn = document.getElementById("closeCommonPanel");
  const countElement = document.getElementById("commonCartCount");

  if (!nav || !overlay || !panel) {
    console.error("NearNest navigation HTML not found.");
    return;
  }

  // ---------- Storage helpers ----------

  function readStorage(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  let cart = readStorage(CART_KEY, []);
  let addresses = readStorage(ADDRESS_KEY, []);
  let selectedAddress = readStorage(LOCATION_KEY, null);

  if (!Array.isArray(cart)) cart = [];
  if (!Array.isArray(addresses)) addresses = [];

  function money(value) {
    return "₹" + Number(value || 0).toLocaleString("en-IN");
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function saveCart() {
    saveStorage(CART_KEY, cart);
    updateCartCount();
    window.dispatchEvent(new CustomEvent("nearnest:cart-updated", {
      detail: { cart }
    }));
  }

  function updateCartCount() {
    const count = cart.reduce(
      (sum, item) => sum + Number(item.quantity || 1), 0
    );

    if (countElement) countElement.textContent = count;
  }

  // ---------- Common cart API ----------

  function addToCart(item) {
    if (!item || !item.id || !item.name) {
      console.error("Cart item needs an id and name.");
      return;
    }

    const existing = cart.find(
      product => String(product.id) === String(item.id)
    );

    if (existing) {
      existing.quantity = Number(existing.quantity || 1) + 1;
    } else {
      cart.push({
        id: String(item.id),
        name: String(item.name),
        category: item.category || "Service",
        price: Number(item.price) || 0,
        priceType: item.priceType || "starting",
        source: item.source || "",
        quantity: 1
      });
    }

    saveCart();
    showPanel("cart");
  }

  function removeFromCart(id) {
    cart = cart.filter(item => String(item.id) !== String(id));
    saveCart();
    renderCart();
  }

  function changeQuantity(id, change) {
    const item = cart.find(
      product => String(product.id) === String(id)
    );

    if (!item) return;

    item.quantity = Number(item.quantity || 1) + change;

    if (item.quantity <= 0) {
      removeFromCart(id);
      return;
    }

    saveCart();
    renderCart();
  }

  // Existing service pages can use this API.
  window.NearNestCart = {
    add: addToCart,
    remove: removeFromCart,
    getItems: () => [...cart],
    clear: () => {
      cart = [];
      saveCart();
    }
  };

  // ---------- Cart panel ----------

  function renderCart() {
    const total = cart.reduce(
      (sum, item) =>
        sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );

    panel.innerHTML = `
      <h2>🛒 My Cart</h2>

      ${cart.length === 0 ? `
        <p>Your cart is empty. Explore our services and add a service.</p>
      ` : cart.map(item => `
        <div class="common-nav-item">
          <div style="flex:1">
            <strong>${escapeHTML(item.name)}</strong>
            <p>${escapeHTML(item.category)}</p>
            <strong>${money(item.price)}</strong>
            <div style="margin-top:10px">
              <button type="button"
                data-action="decrease"
                data-id="${escapeHTML(item.id)}">−</button>

              <span style="padding:0 10px">
                ${Number(item.quantity || 1)}
              </span>

              <button type="button"
                data-action="increase"
                data-id="${escapeHTML(item.id)}">+</button>
            </div>
          </div>

          <button type="button"
            class="common-nav-remove"
            data-action="remove"
            data-id="${escapeHTML(item.id)}">
            Remove
          </button>
        </div>
      `).join("")}

      <div class="common-nav-total">
        <span>Estimated Total</span>
        <span>${money(total)}</span>
      </div>

      <button type="button"
        class="common-nav-action"
        data-action="checkout"
        ${cart.length === 0 ? "disabled" : ""}>
        Continue to Booking
      </button>
    `;
  }

  // ---------- My Account & Address management ----------

  function saveAddresses() {
    saveStorage(ADDRESS_KEY, addresses);
    saveStorage(LOCATION_KEY, selectedAddress);
    window.dispatchEvent(new CustomEvent("nearnest:location-updated", {
      detail: { address: selectedAddress, addresses }
    }));
  }

  function renderAccount() {
    panel.innerHTML = `
      <h2>👤 My Account</h2>
      <p>Manage your account profile and saved addresses.</p>

      <div class="common-nav-item" style="display:block">
        <strong style="display:block;margin-bottom:6px">Customer Profile</strong>
        <p style="margin:0 0 4px">Profile details will be linked to your bookings.</p>
        <small style="color:#6d786f">Save your details when booking a service to manage them here.</small>
      </div>

      <div style="margin-top:16px">
        <h3 style="color:#103828;margin-bottom:10px;font-size:16px">Saved Addresses</h3>

        ${addresses.length === 0 ? `
          <p style="color:#6d786f">No saved addresses yet. Add an address below.</p>
        ` : addresses.map(address => `
          <div class="common-nav-item">
            <label style="flex:1;cursor:pointer">
              <input type="radio" name="selectedAddress"
                value="${escapeHTML(address.id)}"
                ${selectedAddress?.id === address.id ? "checked" : ""}>
              <strong>${escapeHTML(address.label)}</strong>
              <p>${escapeHTML(address.fullAddress)}</p>
              <small>${escapeHTML(address.area)}, ${escapeHTML(address.city)}</small>
              ${selectedAddress?.id === address.id
                ? "<p style='color:#16834a;margin-top:4px;font-weight:bold'>✓ Selected address</p>" : ""}
            </label>

            <button type="button"
              class="common-nav-remove"
              data-action="delete-address"
              data-id="${escapeHTML(address.id)}">
              Delete
            </button>
          </div>
        `).join("")}

        <button type="button"
          class="common-nav-action"
          data-action="show-address-form">
          + Add New Address
        </button>

        <div id="newAddressForm" hidden>
          <h4 style="margin:14px 0 8px;color:#103828">Add a new address</h4>

          <form id="commonAddressForm">
            <input class="common-nav-input"
              name="label" placeholder="Address label (Home / Work)" required>

            <input class="common-nav-input"
              name="fullAddress" placeholder="House number, street, landmark" required>

            <input class="common-nav-input"
              name="area" placeholder="Area / Locality" required>

            <input class="common-nav-input"
              name="city" placeholder="City" value="Agra" required>

            <input class="common-nav-input"
              name="pincode" placeholder="PIN code" inputmode="numeric"
              pattern="[0-9]{6}" maxlength="6" required>

            <button class="common-nav-action" type="submit">
              Save Address
            </button>
          </form>
        </div>
      </div>
    `;
  }

  function renderLocation() {
    renderAccount();
  }

  // ---------- Categories ----------

  function renderCategories() {
    const categories = [
      {
        name: "Electrician Services",
        icon: "⚡",
        description: "Electrical repairs, wiring, fans and lights",
        url: "electrical.html"
      },
      {
        name: "Plumber Services",
        icon: "🔧",
        description: "Tap repair, pipes, leakage and plumbing",
        url: "plumbing.html"
      },
      {
        name: "Tech Repair Services",
        icon: "💻",
        description: "Computer, laptop and technical repairs",
        url: "tech-repiar.html"
      }
    ];

    panel.innerHTML = `
      <h2>☰ Explore Categories</h2>
      <p>Select a category to explore available services.</p>

      ${categories.map(category => `
        <a class="common-nav-item"
          href="${category.url}">
          <span>
            ${category.icon} ${escapeHTML(category.name)}
            <p>${escapeHTML(category.description)}</p>
          </span>
          <span>›</span>
        </a>
      `).join("")}
    `;
  }

  // ---------- Panel controls ----------

  function showPanel(type) {
    nav.querySelectorAll("button").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.panel === type
      );
    });

    if (type === "cart") renderCart();
    if (type === "account" || type === "location") renderAccount();
    if (type === "categories") renderCategories();

    overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closePanel() {
    overlay.hidden = true;
    document.body.style.overflow = "";

    nav.querySelectorAll("button").forEach(button => {
      button.classList.remove("active");
    });
  }

  nav.addEventListener("click", event => {
    const button = event.target.closest("[data-panel]");
    if (!button) return;
    showPanel(button.dataset.panel);
  });

  closeBtn.addEventListener("click", closePanel);

  overlay.addEventListener("click", event => {
    if (event.target === overlay) closePanel();
  });

  // ---------- Panel actions ----------

  panel.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "remove") removeFromCart(id);
    if (action === "increase") changeQuantity(id, 1);
    if (action === "decrease") changeQuantity(id, -1);

    if (action === "show-address-form") {
      const form = document.getElementById("newAddressForm");
      if (form) form.hidden = false;
    }

    if (action === "delete-address") {
      addresses = addresses.filter(address => address.id !== id);

      if (selectedAddress?.id === id) {
        selectedAddress = addresses[0] || null;
      }

      saveAddresses();
      renderAccount();
    }

    if (action === "checkout") {
      if (!cart.length) return;

      // Checkout destination will be connected to your
      // existing booking flow after page integration.
      window.dispatchEvent(new CustomEvent("nearnest:checkout", {
        detail: { cart }
      }));

      alert("Cart is ready. Next we will connect the common checkout to your booking pages.");
    }
  });

  // Address selection and form submission
  panel.addEventListener("change", event => {
    if (event.target.name !== "selectedAddress") return;

    selectedAddress = addresses.find(
      address => address.id === event.target.value
    ) || null;

    saveAddresses();
    renderAccount();
  });

  panel.addEventListener("submit", event => {
    if (event.target.id !== "commonAddressForm") return;

    event.preventDefault();

    const formData = new FormData(event.target);

    const address = {
      id: "address-" + Date.now(),
      label: formData.get("label").trim(),
      fullAddress: formData.get("fullAddress").trim(),
      area: formData.get("area").trim(),
      city: formData.get("city").trim(),
      pincode: formData.get("pincode").trim()
    };

    addresses.push(address);
    selectedAddress = address;

    saveAddresses();
    renderAccount();
  });

  // Keep the count and cart synchronized across tabs.
  window.addEventListener("storage", event => {
    if (event.key === CART_KEY) {
      cart = readStorage(CART_KEY, []);
      updateCartCount();
      if (!overlay.hidden &&
          nav.querySelector('[data-panel="cart"].active')) {
        renderCart();
      }
    }

    if (event.key === ADDRESS_KEY || event.key === LOCATION_KEY) {
      addresses = readStorage(ADDRESS_KEY, []);
      selectedAddress = readStorage(LOCATION_KEY, null);
    }
  });

  updateCartCount();

  console.log("NearNest common navigation loaded successfully.");
})();
