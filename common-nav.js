(() => {
  "use strict";

  const STORAGE_KEYS = ["nearnest_cart_v1", "nearnestCart", "nearnest_cart"];
  const PRIMARY_CART_KEY = "nearnest_cart_v1";
  const PROFILE_KEY = "nearnestUserProfile";
  const ADDRESSES_KEY = "nearnestSavedAddresses";
  const HISTORY_KEY = "nearnestBookingHistory";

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

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(amount) {
    return "₹" + (Number(amount) || 0).toLocaleString("en-IN");
  }

  function normalizeItem(raw) {
    if (!raw || !raw.name) return null;
    const qty = Number(raw.quantity ?? raw.qty) || 1;
    const source = raw.source || (raw.category || "general").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const slug = (raw.id || raw.name).toString().toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const cartItemId = raw.cartItemId || `${source}::${slug}`;
    return {
      cartItemId,
      id: raw.id || slug,
      service_id: raw.service_id || raw.serviceId || null,
      name: raw.name,
      category: raw.category || "Home Service",
      source,
      price: Number(raw.price) || 0,
      ...(raw.duration ? { duration: raw.duration } : {}),
      quantity: qty,
      qty
    };
  }

  function getItems() {
    for (const key of STORAGE_KEYS) {
      const list = safeParse(key, null);
      if (Array.isArray(list) && list.length > 0) {
        return list.map(normalizeItem).filter(Boolean);
      }
    }
    return [];
  }

  function saveItems(items) {
    const clean = (Array.isArray(items) ? items : []).map(normalizeItem).filter(Boolean);
    STORAGE_KEYS.forEach((k) => safeSave(k, clean));
    updateCartBadges();
    window.dispatchEvent(new CustomEvent("nearnest:cart-updated", { detail: { cart: clean } }));
    window.dispatchEvent(new CustomEvent("cartUpdated", { detail: { cart: clean } }));
  }

  function add(itemOrName, maybePrice, maybeCategory, maybeSource) {
    let raw = itemOrName;
    if (typeof itemOrName === "string") {
      raw = {
        name: itemOrName,
        price: Number(maybePrice) || 0,
        category: maybeCategory || "Home Service",
        source: maybeSource || "general",
        quantity: 1
      };
    }
    const incoming = normalizeItem(raw);
    if (!incoming) return;

    const items = getItems();
    const idx = items.findIndex(
      (x) => x.cartItemId === incoming.cartItemId || (x.name === incoming.name && x.source === incoming.source)
    );

    if (idx > -1) {
      const next = (Number(items[idx].quantity) || 1) + (Number(incoming.quantity) || 1);
      items[idx].quantity = next;
      items[idx].qty = next;
    } else {
      items.push(incoming);
    }
    saveItems(items);
  }

  function addMany(list) {
    if (!Array.isArray(list) || list.length === 0) return;
    const items = getItems();
    list.forEach((raw) => {
      const incoming = normalizeItem(raw);
      if (!incoming) return;
      const baseSource = String(incoming.source || "").split("-")[0];
      const idx = items.findIndex(
        (x) =>
          x.cartItemId === incoming.cartItemId ||
          (x.name === incoming.name && x.source === incoming.source) ||
          (x.name === incoming.name && baseSource && String(x.source || "").startsWith(baseSource))
      );
      if (idx > -1) {
        const qty = Number(raw.quantity ?? raw.qty ?? items[idx].quantity) || 1;
        items[idx] = {
          ...items[idx],
          ...incoming,
          quantity: qty,
          qty
        };
      } else {
        items.push(incoming);
      }
    });
    saveItems(items);
  }

  function removeBySourceAndId(source, id) {
    const src = String(source || "").toLowerCase();
    const rawId = String(id || "");
    const slug = rawId.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const items = getItems().filter((item) => {
      const itemSrc = String(item.source || "").toLowerCase();
      const itemId = String(item.id || "");
      const itemSlug = itemId.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const sameSource = !src || itemSrc === src;
      const sameId = itemId === rawId || itemSlug === slug || item.cartItemId === `${src}::${slug}`;
      return !(sameSource && sameId);
    });
    saveItems(items);
  }

  function changeQuantity(cartItemIdOrIndex, delta) {
    const items = getItems();
    const idx = typeof cartItemIdOrIndex === "number"
      ? cartItemIdOrIndex
      : items.findIndex((x) => x.cartItemId === cartItemIdOrIndex || x.id === cartItemIdOrIndex);

    if (idx < 0 || !items[idx]) return;
    const next = (Number(items[idx].quantity) || 1) + Number(delta || 0);
    if (next <= 0) {
      items.splice(idx, 1);
    } else {
      items[idx].quantity = next;
      items[idx].qty = next;
    }
    saveItems(items);
  }

  function remove(cartItemIdOrIndex) {
    const items = getItems();
    const idx = typeof cartItemIdOrIndex === "number"
      ? cartItemIdOrIndex
      : items.findIndex((x) => x.cartItemId === cartItemIdOrIndex || x.id === cartItemIdOrIndex);

    if (idx < 0 || !items[idx]) return;
    items.splice(idx, 1);
    saveItems(items);
  }

  function clear() {
    saveItems([]);
  }

  function getCount() {
    return getItems().reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  }

  function getTotal() {
    return getItems().reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  }

  function updateCartBadges() {
    const count = getCount();
    const countEl = document.getElementById("commonCartCount");
    if (countEl) {
      countEl.textContent = String(count);
      countEl.style.display = count > 0 ? "inline-flex" : "none";
    }
    document.querySelectorAll("[data-cart-badge], .nn-cart-badge, .cart-badge").forEach((badge) => {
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

  // --- Supabase RPC Checkout ---
  async function submitBookingToSupabase(details) {
    const cart = getItems();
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
      quantity: Number(item.quantity) || 1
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
    const totalAmount = (data && data.total_amount) || getTotal();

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

    clear();
    try { sessionStorage.removeItem("nearNestCart"); } catch {}

    return {
      success: true,
      booking_number: bookingNumber,
      total_amount: totalAmount,
      provider_name: details.providerName || "NearNest Verified Pro",
      data
    };
  }

  function injectNavStyles() {
    if (document.getElementById("nn-injected-nav-css")) return;
    const style = document.createElement("style");
    style.id = "nn-injected-nav-css";
    style.textContent = `
      #nearnestCommonNav {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        height: 66px;
        background: #F5EFE5;
        border-top: 1px solid #DDD3C2;
        display: flex;
        justify-content: space-around;
        align-items: center;
        z-index: 9999;
        box-shadow: 0 -4px 16px rgba(64, 87, 71, 0.08);
        padding: 0 8px;
      }
      #nearnestCommonNav .nav-btn {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        text-decoration: none;
        color: #405747;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 600;
        padding: 6px 4px;
        position: relative;
      }
      #nearnestCommonNav .nav-btn.active {
        color: #C77951;
        font-weight: 800;
      }
      #nearnestCommonNav .nav-icon-wrap {
        position: relative;
        font-size: 20px;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      #commonCartCount, .nn-cart-badge {
        position: absolute;
        top: -6px;
        right: -12px;
        background: #C77951;
        color: #ffffff;
        font-size: 10px;
        font-weight: 800;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
    `;
    document.head.appendChild(style);
  }

  // --- Exact Bottom Nav Order: Home -> Categories -> My Account -> Cart ---
  function initBottomNav() {
    const nav = document.getElementById("nearnestCommonNav");
    if (!nav) return;

    injectNavStyles();

    const currentFile = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

    nav.innerHTML = `
      <a href="index.html" class="nav-btn ${currentFile === "index.html" || currentFile === "" ? "active" : ""}" data-nav="home">
        <span class="nav-icon-wrap">🏠</span>
        <span>Home</span>
      </a>
      <a href="categories.html" class="nav-btn ${currentFile === "categories.html" ? "active" : ""}" data-nav="categories">
        <span class="nav-icon-wrap">☰</span>
        <span>Categories</span>
      </a>
      <a href="account.html" class="nav-btn ${currentFile === "account.html" ? "active" : ""}" data-nav="account">
        <span class="nav-icon-wrap">👤</span>
        <span>My Account</span>
      </a>
      <a href="cart.html" class="nav-btn ${currentFile === "cart.html" || currentFile === "booking.html" ? "active" : ""}" data-nav="cart">
        <span class="nav-icon-wrap">
          🛒
          <small id="commonCartCount" style="display:none;">0</small>
        </span>
        <span>Cart</span>
      </a>
    `;

    updateCartBadges();
  }

  window.NearNestCart = {
    getItems,
    getCart: getItems,
    saveItems,
    saveCart: saveItems,
    add,
    addMany,
    addItemToCart: add,
    addToCart: add,
    removeBySourceAndId,
    changeQuantity,
    updateCartQty: changeQuantity,
    remove,
    removeCartItem: remove,
    clear,
    clearCart: clear,
    getCount,
    getCartCount: getCount,
    getTotal,
    getCartTotal: getTotal,
    money,
    escapeHTML,
    updateCartBadges
  };

  window.addToCart = add;
  window.addItemToCart = add;

  window.NearNestAccount = {
    getProfile,
    saveProfile,
    getAddresses,
    saveAddress,
    getBookingHistory,
    submitBookingToSupabase
  };

  function initSwipeNavigation() {
    const TAB_ORDER = ["index.html", "categories.html", "account.html", "cart.html"];
    const currentRaw = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    const currentFile = currentRaw === "" ? "index.html" : currentRaw;
    const currentIndex = TAB_ORDER.indexOf(currentFile);
    if (currentIndex === -1) return;

    const IGNORE_SELECTOR = [
      "input",
      "textarea",
      "select",
      "option",
      "button",
      "[contenteditable='true']",
      "#bannerSlider",
      ".banner-slider",
      ".banner",
      "#categoryList",
      ".category-list",
      ".banner-strip",
      ".services-strip",
      ".horizontal-scroll",
      ".carousel",
      ".slider",
      ".modal",
      "[role='dialog']"
    ].join(", ");

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let tracking = false;

    function hasScrollableHorizontalParent(el) {
      let node = el;
      while (node && node !== document.body && node !== document.documentElement) {
        if (node.scrollWidth > node.clientWidth + 2) {
          const overflowX = window.getComputedStyle(node).overflowX;
          if (overflowX === "auto" || overflowX === "scroll") return true;
        }
        node = node.parentElement;
      }
      return false;
    }

    document.addEventListener(
      "touchstart",
      (e) => {
        tracking = false;
        if (!e.touches || e.touches.length !== 1) return;
        const target = e.target;
        if (!target || typeof target.closest !== "function") return;
        if (target.closest(IGNORE_SELECTOR)) return;
        if (hasScrollableHorizontalParent(target)) return;

        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = Date.now();
        tracking = true;
      },
      { passive: true }
    );

    document.addEventListener(
      "touchend",
      (e) => {
        if (!tracking || !e.changedTouches || e.changedTouches.length === 0) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        const elapsed = Date.now() - startTime;

        if (elapsed > 500) return;
        if (Math.abs(dx) < 75) return;
        if (Math.abs(dx) < Math.abs(dy) * 1.6) return;

        const nextIndex = dx < 0 ? currentIndex + 1 : currentIndex - 1;
        if (nextIndex >= 0 && nextIndex < TAB_ORDER.length) {
          window.location.href = "./" + TAB_ORDER[nextIndex];
        }
      },
      { passive: true }
    );
  }

  function initCommonUI() {
    initBottomNav();
    initSwipeNavigation();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCommonUI);
  } else {
    initCommonUI();
  }
})();