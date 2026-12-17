(() => {
  "use strict";

  const CART_KEY = "nearnestCart";
  const PROFILE_KEY = "nearnestUserProfile";
  const ADDRESSES_KEY = "nearnestSavedAddresses";
  const HISTORY_KEY = "nearnestBookingHistory";

  const CATEGORIES = [
    { name: "Beauty & Salon", url: "beauty-salon.html", desc: "Facials, waxing, hair & bridal care", icon: "✨" },
    { name: "Electrical", url: "electrical.html", desc: "Wiring, switches, fans & inverters", icon: "⚡" },
    { name: "Plumbing", url: "plumbing.html", desc: "Taps, pipes, leaks & bathroom fittings", icon: "🔧" },
    { name: "Housekeeping", url: "housekeeping.html", desc: "Deep home, kitchen & sofa cleaning", icon: "🧹" },
    { name: "Tech Repair", url: "tech-repiar.html", desc: "Laptop, PC, Wi-Fi & smart device fixes", icon: "💻" },
    { name: "Tutoring", url: "tutoring.html", desc: "Home tutors for school & skill subjects", icon: "📚" }
  ];

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("Storage write failed:", e);
    }
  }

  // --- Shared Cart API ---
  function getCart() {
    const data = safeParse(CART_KEY, []);
    return Array.isArray(data) ? data : [];
  }

  function saveCart(cart) {
    safeSave(CART_KEY, cart);
    updateCartBadges();
    window.dispatchEvent(new CustomEvent("nearnest:cart-updated", { detail: { cart } }));
  }

  function addItemToCart(item) {
    if (!item || !item.name) return;
    const cart = getCart();
    const id = item.id || item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const price = Number(item.price) || 0;
    const idx = cart.findIndex((x) => x.id === id || x.name === item.name);

    if (idx > -1) {
      cart[idx].qty = (Number(cart[idx].qty) || 1) + (Number(item.qty) || 1);
    } else {
      cart.push({
        id,
        service_id: item.service_id || null,
        name: item.name,
        category: item.category || "Home Service",
        price,
        qty: Number(item.qty) || 1
      });
    }
    saveCart(cart);
  }

  function updateCartQty(index, delta) {
    const cart = getCart();
    if (!cart[index]) return;
    const nextQty = (Number(cart[index].qty) || 1) + delta;
    if (nextQty <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].qty = nextQty;
    }
    saveCart(cart);
  }

  function removeCartItem(index) {
    const cart = getCart();
    if (!cart[index]) return;
    cart.splice(index, 1);
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
  }

  function getCartTotal() {
    return getCart().reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
  }

  function updateCartBadges() {
    const count = getCartCount();
    document.querySelectorAll("[data-cart-badge]").forEach((badge) => {
      badge.textContent = count > 99 ? "99+" : String(count);
      badge.style.display = count > 0 ? "inline-flex" : "none";
    });
  }

  // --- Customer Account & Local Sync ---
  function getProfile() {
    return safeParse(PROFILE_KEY, { fullName: "", mobile: "", city: "Agra" });
  }

  function saveProfile(profile) {
    const merged = { ...getProfile(), ...profile, city: profile.city || "Agra" };
    safeSave(PROFILE_KEY, merged);
    return merged;
  }

  function getAddresses() {
    const list = safeParse(ADDRESSES_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveAddress(addr) {
    if (!addr || !addr.fullAddress) return getAddresses();
    const list = getAddresses();
    const normalized = addr.fullAddress.trim().toLowerCase();
    const existingIdx = list.findIndex((a) => (a.fullAddress || "").trim().toLowerCase() === normalized);

    const record = {
      id: existingIdx > -1 ? list[existingIdx].id : "addr-" + Date.now(),
      label: addr.label || "Home",
      fullAddress: addr.fullAddress.trim(),
      area: (addr.area || "").trim(),
      pincode: (addr.pincode || "282001").trim(),
      city: "Agra",
      isDefault: existingIdx > -1 ? list[existingIdx].isDefault : list.length === 0
    };

    if (existingIdx > -1) {
      list[existingIdx] = record;
    } else {
      list.unshift(record);
    }

    safeSave(ADDRESSES_KEY, list);
    return list;
  }

  function getBookingHistory() {
    const list = safeParse(HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveLocalBooking(order) {
    const list = getBookingHistory();
    list.unshift(order);
    safeSave(HISTORY_KEY, list.slice(0, 30));
  }

  // --- Supabase RPC Checkout with Verified Provider ID ---
  async function submitBookingToSupabase(details) {
    const cart = getCart();
    if (cart.length === 0) {
      return { success: false, message: "Your cart is empty." };
    }

    const sb = window.supabaseClient || window._supabase || window.supabase;
    if (!sb || typeof sb.rpc !== "function") {
      return { success: false, message: "Database connection unavailable. Please refresh and try again." };
    }

    const itemsPayload = cart.map((item) => ({
      service_id: item.service_id || "",
      provider_id: details.providerId || "",
      name: item.name,
      price: Number(item.price) || 0,
      quantity: Number(item.qty) || 1
    }));

    const { data, error } = await sb.rpc("create_booking_with_items", {
      p_customer_name: details.fullName,
      p_customer_phone: details.mobile,
      p_full_address: details.fullAddress,
      p_city: details.city || "Agra",
      p_state: "Uttar Pradesh",
      p_pincode: details.pincode || "282001",
      p_landmark: details.landmark || "",
      p_booking_date: details.bookingDate,
      p_booking_time: details.bookingTime,
      p_notes: details.notes || "Payment Mode: Cash on Delivery",
      p_items: itemsPayload,
      p_provider_id: details.providerId || null
    });

    if (error) {
      return { success: false, message: error.message || "Booking failed." };
    }

    const bookingNumber = (data && data.booking_number) || "NN-" + Date.now();
    const totalAmount = (data && data.total_amount) || getCartTotal();

    saveProfile({ fullName: details.fullName, mobile: details.mobile, city: "Agra" });
    saveAddress({
      label: "Home",
      fullAddress: details.fullAddress,
      area: details.landmark || "",
      pincode: details.pincode || "282001"
    });

    saveLocalBooking({
      booking_id: data?.booking_id || bookingNumber,
      booking_number: bookingNumber,
      booking_date: details.bookingDate,
      booking_time: details.bookingTime,
      total_amount: totalAmount,
      status: details.providerId ? "confirmed" : "pending",
      provider_name: details.providerName || "NearNest Verified Pro",
      items: cart,
      created_at: new Date().toISOString()
    });

    clearCart();

    return {
      success: true,
      booking_number: bookingNumber,
      total_amount: totalAmount,
      provider_name: details.providerName || "NearNest Verified Pro",
      data
    };
  }

  // --- Shared Bottom Navigation & Category Drawer ---
  function initBottomNav() {
    const nav = document.getElementById("nearnestCommonNav");
    if (!nav) return;

    const currentFile = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

    nav.innerHTML = `
      <div class="nn-bottom-nav">
        <a href="index.html" class="nn-nav-item ${currentFile === "index.html" || currentFile === "" ? "active" : ""}">
          <span class="nn-nav-icon">🏠</span>
          <span class="nn-nav-label">Home</span>
        </a>
        <button type="button" id="nnOpenCatDrawer" class="nn-nav-item">
          <span class="nn-nav-icon">☰</span>
          <span class="nn-nav-label">Categories</span>
        </button>
        <a href="cart.html" class="nn-nav-item ${currentFile === "cart.html" || currentFile === "booking.html" ? "active" : ""}">
          <span class="nn-nav-icon" style="position:relative;">
            🛒
            <span data-cart-badge class="nn-cart-badge" style="display:none;">0</span>
          </span>
          <span class="nn-nav-label">Cart</span>
        </a>
        <a href="account.html" class="nn-nav-item ${currentFile === "account.html" ? "active" : ""}">
          <span class="nn-nav-icon">👤</span>
          <span class="nn-nav-label">Account</span>
        </a>
      </div>

      <div id="nnCatOverlay" class="nn-drawer-overlay" style="display:none;">
        <div class="nn-drawer-sheet">
          <div class="nn-drawer-head">
            <h3>Explore Services in Agra</h3>
            <button type="button" id="nnCloseCatDrawer" class="nn-drawer-close" aria-label="Close">✕</button>
          </div>
          <div class="nn-cat-grid">
            ${CATEGORIES.map((c) => `
              <a href="${c.url}" class="nn-cat-tile">
                <span class="nn-cat-emoji">${c.icon}</span>
                <div>
                  <strong>${c.name}</strong>
                  <small>${c.desc}</small>
                </div>
              </a>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    const overlay = document.getElementById("nnCatOverlay");
    document.getElementById("nnOpenCatDrawer")?.addEventListener("click", () => {
      overlay.style.display = "flex";
    });
    document.getElementById("nnCloseCatDrawer")?.addEventListener("click", () => {
      overlay.style.display = "none";
    });
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.style.display = "none";
    });

    updateCartBadges();
  }

  window.NearNestCart = {
    getCart,
    saveCart,
    addItemToCart,
    updateCartQty,
    removeCartItem,
    clearCart,
    getCartCount,
    getCartTotal,
    updateCartBadges
  };

  window.NearNestAccount = {
    getProfile,
    saveProfile,
    getAddresses,
    saveAddress,
    getBookingHistory,
    submitBookingToSupabase
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBottomNav);
  } else {
    initBottomNav();
  }
})();