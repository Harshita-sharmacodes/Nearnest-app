(() => {
const categories = [
  { name: "All Electrical", icon: "⚡", banner: 0 },
  { name: "Switch & Socket", icon: "🔌", banner: 1 },
  { name: "Fan Installation", icon: "🌀", banner: 2 },
  { name: "Lights & LEDs", icon: "💡", banner: 3 },
  { name: "Wiring & Faults", icon: "🧰", banner: 4 },
  { name: "MCB & Inverter", icon: "🔋", banner: 5 },
  { name: "Home Inspection", icon: "🏠", banner: 6 }
];

const banners = [
  {
    kicker: "NEARNEST ELECTRICAL CARE",
    title: "Powering your home, safely.",
    description: "Get help with everyday electrical repairs and installations.",
    button: "Explore services",
    icon: "⚡"
  },
  {
    kicker: "SWITCHES & SOCKETS",
    title: "Small fixes. Safe connections.",
    description: "Help with faulty switches, loose sockets and replacements.",
    button: "Find a service",
    icon: "🔌"
  },
  {
    kicker: "FAN INSTALLATION",
    title: "Keep every room comfortable.",
    description: "Installation and repair assistance for home fans.",
    button: "Explore fan services",
    icon: "🌀"
  },
  {
    kicker: "LIGHTING SOLUTIONS",
    title: "Brighten up your space.",
    description: "LED, bulb and light fitting installation assistance.",
    button: "Explore lighting",
    icon: "💡"
  },
  {
    kicker: "WIRING & REPAIRS",
    title: "Electrical issues? Get help.",
    description: "Request assistance for wiring faults and troubleshooting.",
    button: "View repairs",
    icon: "🧰"
  },
  {
    kicker: "POWER BACKUP",
    title: "Keep power solutions ready.",
    description: "Get help with MCBs, circuit breakers and inverters.",
    button: "Explore services",
    icon: "🔋"
  },
  {
    kicker: "HOME ELECTRICAL CHECK",
    title: "Make safety a priority.",
    description: "Arrange a home electrical inspection.",
    button: "View inspection",
    icon: "🏠"
  }
];

// Visual details retained from your original services.
const serviceVisuals = {
  "Switch Repair": { icon: "🔌", badge: "QUICK FIX" },
  "Socket Installation": { icon: "🔋", badge: "" },
  "Fan Repair": { icon: "🌀", badge: "" },
  "Ceiling Fan Installation": { icon: "🌀", badge: "POPULAR" },
  "LED Light Installation": { icon: "💡", badge: "" },
  "Decorative Light Fitting": { icon: "✨", badge: "" },
  "Wiring Fault Inspection": { icon: "🧰", badge: "" },
  "Minor Wiring Repair": { icon: "🔧", badge: "" },
  "MCB / Circuit Breaker": { icon: "🔌", badge: "" },
  "Inverter Installation": { icon: "🔋", badge: "" },
  "Home Electrical Inspection": { icon: "🏠", badge: "" }
};

// DOM elements
const bannerTrack = document.getElementById("bannerTrack");
const bannerDots = document.getElementById("bannerDots");
const slideCount = document.getElementById("slideCount");
const categoryList = document.getElementById("categoryList");
const offersGrid = document.getElementById("offersGrid");
const offersTitle = document.getElementById("offersTitle");
const offersDescription = document.getElementById("offersDescription");
const offerCount = document.getElementById("offerCount");

const cartEmpty = document.getElementById("cartEmpty");
const cartItem = document.getElementById("cartItem");
const cartServiceName = document.getElementById("cartServiceName");
const cartCategory = document.getElementById("cartCategory");
const cartPrice = document.getElementById("cartPrice");
const cartTotal = document.getElementById("cartTotal");
const viewCart = document.getElementById("viewCart");
const toast = document.getElementById("toast");

// State
let currentSlide = 0;
let activeCategory = "All Electrical";
let services = [];
let selectedServices = [];

const ELECTRICAL_CART_KEY = "nearnestElectricalCart";

let autoSlideTimer = null;
let toastTimer = null;

// Helpers
const money = amount =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// Load actual electrical services from Supabase
async function loadElectricalServices() {
  if (!window.supabaseClient) {
    console.error("Supabase client not found. Check script order.");
    showToast("Database connection is not available.");
    return;
  }

  if (offersGrid) {
    offersGrid.innerHTML = "<p>Loading electrical services...</p>";
  }

  const { data, error } = await window.supabaseClient
    .from("services")
    .select(`
      id,
      name,
      description,
      price,
      category_id,
      categories (
        name,
        slug
      )
    `)
    .eq("is_active", true)
    .order("name");


if (error) {
  console.error("ELECTRICAL ERROR DETAILS:", {
    message: error.message,
    details: error.details,
    hint: error.hint,
    code: error.code
  });

  if (offersGrid) {
    offersGrid.innerHTML =
      "<p class='no-services'>Services could not be loaded. Please try again.</p>";
  }

  showToast("Could not load services from database.");
  return;
}


  services = (data || [])
    .filter(row => {
      const category = Array.isArray(row.categories)
        ? row.categories[0]
        : row.categories;

      return category && categories.some(
        item => item.name === category.name && item.name !== "All Electrical"
      );
    })
    .map(row => {
      const category = Array.isArray(row.categories)
        ? row.categories[0]
        : row.categories;

      const visual = serviceVisuals[row.name] || {};

      return {
        id: row.id,
        name: row.name,
        category: category.name,
        categoryId: row.category_id,
        description: row.description || "",
        startingPrice: Number(row.price || 0),
        icon: visual.icon || "⚡",
        badge: visual.badge || ""
      };
    });

  loadSavedServices();
  renderServices();
  updateCart();

  console.log("Electrical services loaded from Supabase:", services);
}

// Restore cart using Supabase service UUIDs
function loadSavedServices() {
  try {
    const savedIds = JSON.parse(
      sessionStorage.getItem(ELECTRICAL_CART_KEY) || "[]"
    );

    selectedServices = services.filter(
      service => savedIds.includes(service.id)
    );
  } catch (error) {
    console.error("Could not restore saved cart:", error);
    selectedServices = [];
  }
}

function saveSelectedServices() {
  try {
    sessionStorage.setItem(
      ELECTRICAL_CART_KEY,
      JSON.stringify(selectedServices.map(service => service.id))
    );
  } catch (error) {
    console.error("Could not save cart:", error);
    showToast("Could not save cart in this browser.");
  }
}

// Banner illustration
function createElectricianIllustration(icon) {
  return `
    <div class="banner-art" aria-hidden="true">
      <div class="electrician">
        <div class="electrician-hair"></div>
        <div class="electrician-head"></div>
        <div class="electrician-neck"></div>
        <div class="electrician-arm left"></div>
        <div class="electrician-arm right"></div>
        <div class="electrician-body">
          <div class="uniform-logo">Near<span>Nest</span></div>
        </div>
        <div class="electrician-tool">${icon}</div>
      </div>
    </div>
  `;
}

// Render banners
function renderBanners() {
  if (!bannerTrack || !bannerDots) return;

  bannerTrack.innerHTML = banners.map((banner, index) => `
    <article class="banner-slide" aria-label="${banner.title}">
      <div class="banner-copy">
        <p class="banner-kicker">${banner.kicker}</p>
        <h2>${banner.title}</h2>
        <p>${banner.description}</p>
        <a
          class="banner-cta"
          href="#offersGrid"
          data-banner-category="${index}"
        >
          ${banner.button} →
        </a>
      </div>
      ${createElectricianIllustration(banner.icon)}
    </article>
  `).join("");

  bannerDots.innerHTML = banners.map((banner, index) => `
    <button
      class="banner-dot ${index === 0 ? "active" : ""}"
      type="button"
      data-slide="${index}"
      aria-label="Go to banner ${index + 1}"
      aria-current="${index === 0 ? "true" : "false"}"
    ></button>
  `).join("");

  bannerTrack.querySelectorAll("[data-banner-category]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();

      const index = Number(link.dataset.bannerCategory);
      const category = categories[index];

      if (category) {
        selectCategory(category.name, true);
      }

      document.getElementById("offersGrid")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });

  bannerDots.querySelectorAll("[data-slide]").forEach(dot => {
    dot.addEventListener("click", () => {
      goToSlide(Number(dot.dataset.slide));
      restartAutoSlide();
    });
  });

  updateBanner();
}

function goToSlide(index) {
  currentSlide = (index + banners.length) % banners.length;
  updateBanner();
}

function updateBanner() {
  if (!bannerTrack || !bannerDots || !slideCount) return;

  bannerTrack.style.transform =
    `translateX(-${currentSlide * 100}%)`;

  bannerDots.querySelectorAll(".banner-dot").forEach((dot, index) => {
    const active = index === currentSlide;
    dot.classList.toggle("active", active);
    dot.setAttribute("aria-current", active ? "true" : "false");
  });

  slideCount.textContent =
    `${String(currentSlide + 1).padStart(2, "0")} / ${String(banners.length).padStart(2, "0")}`;
}

function startAutoSlide() {
  clearInterval(autoSlideTimer);

  autoSlideTimer = setInterval(() => {
    goToSlide(currentSlide + 1);
  }, 5000);
}

function restartAutoSlide() {
  startAutoSlide();
}

document.getElementById("prevBanner")?.addEventListener("click", () => {
  goToSlide(currentSlide - 1);
  restartAutoSlide();
});

document.getElementById("nextBanner")?.addEventListener("click", () => {
  goToSlide(currentSlide + 1);
  restartAutoSlide();
});

// Mobile banner swipe
let touchStartX = 0;
let touchStartY = 0;

const banner = document.querySelector(".banner");

banner?.addEventListener("touchstart", event => {
  touchStartX = event.changedTouches[0].clientX;
  touchStartY = event.changedTouches[0].clientY;
}, { passive: true });

banner?.addEventListener("touchend", event => {
  const diffX = event.changedTouches[0].clientX - touchStartX;
  const diffY = event.changedTouches[0].clientY - touchStartY;

  if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
    goToSlide(currentSlide + (diffX < 0 ? 1 : -1));
    restartAutoSlide();
  }
}, { passive: true });

// Categories
function renderCategories() {
  if (!categoryList) return;

  categoryList.innerHTML = categories.map(category => `
    <button
      type="button"
      class="category-chip ${category.name === activeCategory ? "active" : ""}"
      data-category="${category.name}"
    >
      <span class="chip-icon">${category.icon}</span>
      <span>${category.name}</span>
    </button>
  `).join("");

  categoryList.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      selectCategory(button.dataset.category, true);
    });
  });
}

function selectCategory(name, changeBanner = false) {
  const category = categories.find(item => item.name === name);
  if (!category) return;

  activeCategory = name;

  if (changeBanner) {
    goToSlide(category.banner);
    restartAutoSlide();
  }

  renderCategories();
  renderServices();
}

// Render services
function renderServices() {
  if (!offersGrid || !offersTitle || !offersDescription || !offerCount) {
    console.error("Electrical page: required service elements are missing.");
    return;
  }

  const visibleServices = activeCategory === "All Electrical"
    ? services
    : services.filter(service => service.category === activeCategory);

  offersTitle.textContent = activeCategory === "All Electrical"
    ? "All Electrical Services"
    : activeCategory;

  offersDescription.textContent = activeCategory === "All Electrical"
    ? "Choose one or more services for your home."
    : `Explore ${activeCategory.toLowerCase()} services for your home.`;

  offerCount.textContent =
    `${visibleServices.length} ${visibleServices.length === 1 ? "service" : "services"}`;

  if (visibleServices.length === 0) {
    offersGrid.innerHTML = `
      <p class="no-services">
        No services available in this category yet.
      </p>
    `;
    return;
  }

  offersGrid.innerHTML = visibleServices.map(service => {
    const isSelected = selectedServices.some(
      selected => selected.id === service.id
    );

    return `
      <article class="service-card ${isSelected ? "selected" : ""}">
        <div class="service-top">
          <span class="service-icon">${service.icon}</span>
          ${service.badge
            ? `<span class="service-badge">${service.badge}</span>`
            : ""}
        </div>

        <h3>${service.name}</h3>
        <p class="service-description">${service.description}</p>

        <div class="service-bottom">
          <div class="service-price">
            <span class="price-label">Starting from</span>
            <strong>${money(service.startingPrice)}</strong>
            <small>Indicative price · Final quote may vary</small>
          </div>

          <button
            class="add-service ${isSelected ? "is-selected" : ""}"
            type="button"
            data-service-id="${service.id}"
            aria-pressed="${isSelected}"
          >
            ${isSelected ? "− Remove" : "+ Add"}
          </button>
        </div>
      </article>
    `;
  }).join("");

  offersGrid.querySelectorAll("[data-service-id]").forEach(button => {
    button.addEventListener("click", () => {
      toggleService(button.dataset.serviceId);
    });
  });
}

// Add or remove a service
function toggleService(id) {
  const service = services.find(item => item.id === id);
  if (!service) return;

  const alreadySelected = selectedServices.some(item => item.id === id);

  if (alreadySelected) {
    selectedServices = selectedServices.filter(item => item.id !== id);
    showToast(`${service.name} removed from cart`);
  } else {
    selectedServices = [...selectedServices, service];
    showToast(`${service.name} added to cart`);
  }

  saveSelectedServices();
  updateCart();
  renderServices();
}

// Calculate cart total and update cart UI
function updateCart() {
  const totalStartingPrice = selectedServices.reduce(
    (total, service) => total + Number(service.startingPrice || 0),
    0
  );

  if (cartEmpty) {
    cartEmpty.hidden = selectedServices.length > 0;
  }

  if (cartItem) {
    cartItem.hidden = selectedServices.length === 0;
  }

  if (selectedServices.length === 0) {
    if (cartServiceName) cartServiceName.textContent = "";
    if (cartCategory) cartCategory.textContent = "";
    if (cartPrice) cartPrice.textContent = money(0);
    if (cartTotal) cartTotal.textContent = money(0);
    if (viewCart) viewCart.disabled = true;
    return;
  }

  if (cartServiceName) {
    cartServiceName.innerHTML = selectedServices
      .map(service => `<div class="cart-service-line">${service.name}</div>`)
      .join("");
  }

  if (cartCategory) {
    cartCategory.textContent = [
      ...new Set(selectedServices.map(service => service.category))
    ].join(", ");
  }

  if (cartPrice) {
    cartPrice.textContent = `From ${money(totalStartingPrice)}`;
  }

  if (cartTotal) {
    cartTotal.textContent = `From ${money(totalStartingPrice)}`;
  }

  if (viewCart) {
    viewCart.disabled = false;
  }
}

// Proceed to booking
viewCart?.addEventListener("click", () => {
  if (selectedServices.length === 0) {
    showToast("Please add at least one service.");
    return;
  }

  const totalStartingPrice = selectedServices.reduce(
    (total, service) => total + Number(service.startingPrice || 0),
    0
  );

  const bookingServices = selectedServices.map(service => ({
    serviceId: service.id,
    service: service.name,
    category: service.category,
    startingPrice: Number(service.startingPrice),
    pricingType: "starting"
  }));

  const booking = {
    services: bookingServices,
    service: selectedServices.map(service => service.name).join(", "),
    category: "Electrical",
    startingPrice: totalStartingPrice,
    pricingType: "starting",
    source: "electrical",
    createdAt: new Date().toISOString()
  };

  try {
    sessionStorage.setItem(
      "nearnestElectricalBooking",
      JSON.stringify(booking)
    );
  } catch (error) {
    console.error("Unable to save electrical booking:", error);
    showToast("Could not save booking details in this browser.");
    return;
  }

  const params = new URLSearchParams({
    service: booking.service,
    category: booking.category,
    price: String(booking.startingPrice),
    pricingType: booking.pricingType,
    source: booking.source,
    services: JSON.stringify(booking.services)
  });

  window.location.href =
    `booking-electrical.html?${params.toString()}`;
});

// Initialize page
renderBanners();
renderCategories();
startAutoSlide();
loadElectricalServices();
})();
