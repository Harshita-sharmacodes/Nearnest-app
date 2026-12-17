/* ========================================================
   NearNest Common Navigation & Shared Cart Engine
   Composite Keys (source_id) + Full-Page Navigation + Supabase Integration
======================================================== */

(() => {
  "use strict";

  const CART_KEY = "nearnestCommonCart";
  const PROFILE_KEY = "nearnestCustomerProfile";
  const ADDRESS_KEY = "nearnestSavedAddresses";

  // ---------- Storage Helpers ----------

  function readStorage(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Storage error:", e);
    }
  }

  let cart = readStorage(CART_KEY, []);
  if (!Array.isArray(cart)) cart = [];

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

  // ---------- Live Badge Updater ----------

  function updateCartBadge() {
    const totalCount = cart.reduce(
      (sum, item) => sum + Number(item.quantity || 1), 0
    );

    const badges = document.querySelectorAll("#commonCartCount, .cart-count");
    badges.forEach(badge => {
      badge.textContent = totalCount;
    });
  }

  function saveCart() {
    saveStorage(CART_KEY, cart);
    updateCartBadge();
    window.dispatchEvent(new CustomEvent("nearnest:cart-updated", {
      detail: { cart, totalCount: NearNestCart.getCount(), total: NearNestCart.getTotal() }
    }));
  }

  // ---------- Composite-Key Shared Cart API ----------

  const NearNestCart = {
    // Generate deterministic composite key: source_id
    makeKey: (source, id) => `${source || "gen"}_${id}`,

    add: (item) => {
      if (!item || !item.id || !item.name) {
        console.error("NearNestCart.add requires an item with id and name:", item);
        return;
      }

      const source = item.source || "gen";
      const cartItemId = item.cartItemId || NearNestCart.makeKey(source, item.id);
      const addQty = Number(item.quantity) || 1;

      const existing = cart.find(product => product.cartItemId === cartItemId);

      if (existing) {
        existing.quantity = (Number(existing.quantity) || 1) + addQty;
      } else {
        cart.push({
          cartItemId,
          id: String(item.id),
          name: String(item.name),
          category: item.category || "Service",
          price: Number(item.price || item.startingPrice || 0),
          quantity: addQty,
          source: source
        });
      }

      saveCart();
    },

    addMany: (items) => {
      (Array.isArray(items) ? items : []).forEach(item => {
        if (!item || !item.id || !item.name) return;
        const source = item.source || "gen";
        const cartItemId = NearNestCart.makeKey(source, item.id);
        const existing = cart.find(product => product.cartItemId === cartItemId);
        if (existing) return;
        cart.push({
          cartItemId,
          id: String(item.id),
          name: String(item.name),
          category: item.category || "Service",
          price: Number(item.price || item.startingPrice || 0),
          quantity: Number(item.quantity) || 1,
          source
        });
      });
      saveCart();
    },

    remove: (cartItemId) => {
      cart = cart.filter(product => product.cartItemId !== cartItemId);
      saveCart();
    },

    removeBySourceAndId: (source, id) => {
      const key = NearNestCart.makeKey(source, id);
      cart = cart.filter(product => product.cartItemId !== key && !(product.source === source && String(product.id) === String(id)));
      saveCart();
    },

    changeQuantity: (cartItemId, change) => {
      const item = cart.find(product => product.cartItemId === cartItemId);
      if (!item) return;

      item.quantity = (Number(item.quantity) || 1) + change;

      if (item.quantity <= 0) {
        NearNestCart.remove(cartItemId);
        return;
      }

      saveCart();
    },

    getItems: () => [...cart],

    getCount: () => cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0),

    getTotal: () => cart.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0),

    clear: () => {
      cart = [];
      saveCart();
    },

    // ---------- Supabase Real Booking Checkout Integration ----------

    submitCartBooking: async function(formData) {
      if (typeof supabase === "undefined" || !supabase) {
        console.error("Supabase client is not initialized.");
        alert("Database connection error. Please refresh the page.");
        return { success: false, message: "Supabase client missing" };
      }

      const items = cart.map(item => ({
        service_id: item.id,
        quantity: Number(item.quantity) || 1,
        provider_id: item.provider_id || null
      }));

      if (items.length === 0) {
        alert("Aapka cart khaali hai. Kripya pehle service select karein.");
        return { success: false, message: "Cart is empty" };
      }

      const payload = {
        p_customer_name: formData.fullName || "",
        p_customer_phone: formData.phone || "",
        p_full_address: formData.address || "",
        p_city: formData.city || "Agra",
        p_state: formData.state || "Uttar Pradesh",
        p_pincode: formData.pincode || "282001",
        p_landmark: formData.landmark || "",
        p_booking_date: formData.bookingDate,
        p_booking_time: formData.bookingTime || "10:00 AM",
        p_notes: formData.notes || "",
        p_items: items
      };

      try {
        const { data, error } = await supabase.rpc("create_booking_with_items", payload);

        if (error) {
          console.error("Supabase Booking Error:", error.message);
          alert("Booking fail ho gayi: " + error.message);
          return { success: false, error };
        }

        if (data && data.success) {
          // Local storage cart clear
          NearNestCart.clear();

          // Profile aur Address My Account ke liye sync
          NearNestAccount.saveProfile({
            fullName: formData.fullName,
            mobile: formData.phone,
            city: formData.city || "Agra"
          });

          NearNestAccount.saveAddress({
            fullAddress: formData.address,
            city: formData.city,
            pincode: formData.pincode,
            landmark: formData.landmark
          });

          return {
            success: true,
            bookingId: data.booking_id,
            bookingNumber: data.booking_number,
            totalAmount: data.total_amount
          };
        }
      } catch (err) {
        console.error("Unexpected Checkout Error:", err);
        alert("Error processing booking request.");
        return { success: false, error: err };
      }
    },

    updateBadge: updateCartBadge,
    money: money,
    escapeHTML: escapeHTML
  };

  window.NearNestCart = NearNestCart;

  // ---------- Customer Profile & Address API ----------

  const NearNestAccount = {
    getProfile: () => readStorage(PROFILE_KEY, {
      fullName: "",
      mobile: "",
      email: "",
      city: "Agra"
    }),

    saveProfile: (profile) => {
      saveStorage(PROFILE_KEY, profile);
      window.dispatchEvent(new CustomEvent("nearnest:profile-updated", { detail: { profile } }));
    },

    getAddresses: () => {
      const addrs = readStorage(ADDRESS_KEY, []);
      return Array.isArray(addrs) ? addrs : [];
    },

    saveAddress: (address) => {
      const addrs = NearNestAccount.getAddresses();
      if (!address.id) {
        address.id = "addr_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7);
      }
      const existingIdx = addrs.findIndex(a => a.id === address.id);
      if (existingIdx >= 0) {
        addrs[existingIdx] = address;
      } else {
        if (addrs.length === 0) address.isDefault = true;
        addrs.push(address);
      }
      saveStorage(ADDRESS_KEY, addrs);
      window.dispatchEvent(new CustomEvent("nearnest:addresses-updated", { detail: { addresses: addrs } }));
      return address;
    },

    deleteAddress: (id) => {
      let addrs = NearNestAccount.getAddresses().filter(a => a.id !== id);
      if (addrs.length > 0 && !addrs.some(a => a.isDefault)) {
        addrs[0].isDefault = true;
      }
      saveStorage(ADDRESS_KEY, addrs);
      window.dispatchEvent(new CustomEvent("nearnest:addresses-updated", { detail: { addresses: addrs } }));
    },

    setDefaultAddress: (id) => {
      const addrs = NearNestAccount.getAddresses().map(a => ({
        ...a,
        isDefault: a.id === id
      }));
      saveStorage(ADDRESS_KEY, addrs);
      window.dispatchEvent(new CustomEvent("nearnest:addresses-updated", { detail: { addresses: addrs } }));
    }
  };

  window.NearNestAccount = NearNestAccount;

  // ---------- Sync Across Browser Tabs ----------

  window.addEventListener("storage", (event) => {
    if (event.key === CART_KEY) {
      cart = readStorage(CART_KEY, []);
      updateCartBadge();
    }
  });

  // ---------- Highlight Active Navigation Tab ----------
  function highlightActiveNav() {
    const nav = document.getElementById("nearnestCommonNav");
    if (!nav) return;

    const currentPath = window.location.pathname.toLowerCase();

    nav.querySelectorAll("a.nav-btn, button").forEach(btn => {
      btn.classList.remove("active");
    });

    if (currentPath.endsWith("cart.html")) {
      const cartLink = nav.querySelector('[data-panel="cart"]');
      if (cartLink) cartLink.classList.add("active");

    } else if (currentPath.endsWith("account.html")) {
      const accountLink = nav.querySelector('[data-panel="account"]');
      if (accountLink) accountLink.classList.add("active");

    } else if (currentPath.endsWith("categories.html")) {
      const catLink = nav.querySelector('[data-panel="categories"]');
      if (catLink) catLink.classList.add("active");
    }
  }

  // ---------- Bottom Navigation Click Handler ----------

  const commonNav = document.getElementById("nearnestCommonNav");

  if (commonNav) {
    commonNav.addEventListener("click", (event) => {
      const button = event.target.closest("[data-panel]");

      if (!button) return;

      const panel = button.dataset.panel;

      const pages = {
        cart: "cart.html",
        account: "account.html",
        categories: "categories.html"
      };

      if (pages[panel]) {
        window.location.href = pages[panel];
      }
    });
  }

  // Initialize on load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      updateCartBadge();
      highlightActiveNav();
    });
  } else {
    updateCartBadge();
    highlightActiveNav();
  }

  console.log("NearNest shared cart and navigation engine loaded successfully.");
})();