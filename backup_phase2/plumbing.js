
const categories = [
  { name: "All Plumbing", icon: "🔧", banner: 0 },
  { name: "Tap & Faucet", icon: "🚰", banner: 1 },
  { name: "Leakage Repair", icon: "💧", banner: 2 },
  { name: "Drain Cleaning", icon: "🪠", banner: 3 },
  { name: "Bathroom Fittings", icon: "🚿", banner: 4 },
  { name: "Pipe & Tank", icon: "🛠️", banner: 5 },
  { name: "Water Heater", icon: "♨️", banner: 6 }
];

const banners = [
  {
    kicker: "NEARNEST PLUMBING CARE",
    title: "Reliable help for every drop.",
    description: "Find plumbing assistance for everyday home repairs.",
    button: "Explore services",
    icon: "🔧"
  },
  {
    kicker: "TAP & FAUCET REPAIR",
    title: "Dripping tap? Get it fixed.",
    description: "Get help with leaking taps and faucet installation.",
    button: "Explore tap services",
    icon: "🚰"
  },
  {
    kicker: "LEAKAGE REPAIR",
    title: "Stop leaks before they spread.",
    description: "Request help to inspect and repair common water leaks.",
    button: "View leak repairs",
    icon: "💧"
  },
  {
    kicker: "DRAIN CLEANING",
    title: "Help keep drains flowing.",
    description: "Find assistance for slow or clogged household drains.",
    button: "Explore drain services",
    icon: "🪠"
  },
  {
    kicker: "BATHROOM FITTINGS",
    title: "Refresh your bathroom fittings.",
    description: "Installation help for showers and bathroom fixtures.",
    button: "View bathroom services",
    icon: "🚿"
  },
  {
    kicker: "PIPES & WATER TANKS",
    title: "Keep water moving smoothly.",
    description: "Get help with pipe repairs and water tank connections.",
    button: "Explore pipe services",
    icon: "🛠️"
  },
  {
    kicker: "WATER HEATER SERVICES",
    title: "Get help with your geyser.",
    description: "Find plumbing assistance for water heater connections.",
    button: "View geyser services",
    icon: "♨️"
  }
];

const services = [
  {
    id: "tap-repair",
    name: "Tap Repair",
    category: "Tap & Faucet",
    icon: "🚰",
    description: "Inspection and repair assistance for a dripping or faulty tap.",
    price: 149,
    badge: "QUICK FIX"
  },
  {
    id: "tap-installation",
    name: "Tap Installation",
    category: "Tap & Faucet",
    icon: "🔩",
    description: "Installation help for a replacement tap at an existing point.",
    price: 199,
    badge: ""
  },
  {
    id: "pipe-leak",
    name: "Pipe Leakage Repair",
    category: "Leakage Repair",
    icon: "💧",
    description: "Inspection and repair assistance for accessible leaking pipes.",
    price: 249,
    badge: "POPULAR"
  },
  {
    id: "toilet-leak",
    name: "Toilet Leakage Check",
    category: "Leakage Repair",
    icon: "🚽",
    description: "Check for common leaks around a toilet connection.",
    price: 199,
    badge: ""
  },
  {
    id: "drain-cleaning",
    name: "Drain Cleaning",
    category: "Drain Cleaning",
    icon: "🪠",
    description: "Help clearing common blockages in household drains.",
    price: 249,
    badge: "POPULAR"
  },
  {
    id: "kitchen-drain",
    name: "Kitchen Sink Blockage",
    category: "Drain Cleaning",
    icon: "🚿",
    description: "Inspection and cleaning assistance for a blocked kitchen sink.",
    price: 199,
    badge: ""
  },
  {
    id: "shower-install",
    name: "Shower Installation",
    category: "Bathroom Fittings",
    icon: "🚿",
    description: "Installation help at an existing shower connection.",
    price: 249,
    badge: ""
  },
  {
    id: "washbasin-install",
    name: "Washbasin Fitting",
    category: "Bathroom Fittings",
    icon: "🛁",
    description: "Fitting assistance for a washbasin at a prepared point.",
    price: 349,
    badge: ""
  },
  {
    id: "pipe-repair",
    name: "Pipe Repair",
    category: "Pipe & Tank",
    icon: "🛠️",
    description: "Inspection and minor repair assistance for accessible pipes.",
    price: 249,
    badge: ""
  },
  {
    id: "tank-connection",
    name: "Water Tank Connection Check",
    category: "Pipe & Tank",
    icon: "🚰",
    description: "Check accessible tank inlet and outlet connections.",
    price: 299,
    badge: ""
  },
  {
    id: "geyser-install",
    name: "Geyser Plumbing Connection",
    category: "Water Heater",
    icon: "♨️",
    description: "Plumbing connection assistance for a compatible water heater.",
    price: 399,
    badge: ""
  }
];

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

let currentSlide = 0;
let activeCategory = "All Plumbing";

const PLUMBING_CART_KEY = "nearnestPlumbingCart";

function loadSavedServices() {
  try {
    const savedIds = JSON.parse(
      sessionStorage.getItem(PLUMBING_CART_KEY) || "[]"
    );

    return services.filter(service =>
      savedIds.includes(service.id)
    );
  } catch (error) {
    return [];
  }
}

let selectedServices = loadSavedServices();

function saveSelectedServices() {
  sessionStorage.setItem(
    PLUMBING_CART_KEY,
    JSON.stringify(selectedServices.map(service => service.id))
  );
}

let autoSlideTimer;
let toastTimer;

const money = amount =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function createPlumberIllustration(icon) {
  return `
    <div class="banner-art" aria-hidden="true">
      <div class="plumber">
        <div class="plumber-hair"></div>
        <div class="plumber-head"></div>
        <div class="plumber-neck"></div>
        <div class="plumber-arm left"></div>
        <div class="plumber-arm right"></div>
        <div class="plumber-body">
          <div class="uniform-logo">Near<span>Nest</span></div>
        </div>
        <div class="plumber-tool">${icon}</div>
      </div>
    </div>
  `;
}

function renderBanners() {
  bannerTrack.innerHTML = banners.map((banner, index) => `
    <article class="banner-slide" aria-label="${banner.title}">
      <div class="banner-copy">
        <p class="banner-kicker">${banner.kicker}</p>
        <h2>${banner.title}</h2>
        <p>${banner.description}</p>
        <a class="banner-cta" href="#offersGrid"
           data-banner-category="${index}">
          ${banner.button} →
        </a>
      </div>
      ${createPlumberIllustration(banner.icon)}
    </article>
  `).join("");

  bannerDots.innerHTML = banners.map((banner, index) => `
    <button class="banner-dot ${index === 0 ? "active" : ""}"
      type="button"
      data-slide="${index}"
      aria-label="Go to banner ${index + 1}"
      aria-current="${index === 0 ? "true" : "false"}">
    </button>
  `).join("");

  bannerTrack.querySelectorAll("[data-banner-category]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();

      const index = Number(link.dataset.bannerCategory);
      selectCategory(categories[index].name, true);

      document.getElementById("offersGrid").scrollIntoView({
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

document.getElementById("prevBanner").addEventListener("click", () => {
  goToSlide(currentSlide - 1);
  restartAutoSlide();
});

document.getElementById("nextBanner").addEventListener("click", () => {
  goToSlide(currentSlide + 1);
  restartAutoSlide();
});

// Mobile swipe support
let touchStartX = 0;
let touchStartY = 0;

const banner = document.querySelector(".banner");

banner.addEventListener("touchstart", event => {
  touchStartX = event.changedTouches[0].clientX;
  touchStartY = event.changedTouches[0].clientY;
}, { passive: true });

banner.addEventListener("touchend", event => {
  const diffX = event.changedTouches[0].clientX - touchStartX;
  const diffY = event.changedTouches[0].clientY - touchStartY;

  if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
    goToSlide(currentSlide + (diffX < 0 ? 1 : -1));
    restartAutoSlide();
  }
}, { passive: true });

function renderCategories() {
  categoryList.innerHTML = categories.map(category => `
    <button type="button"
      class="category-chip ${category.name === activeCategory ? "active" : ""}"
      data-category="${category.name}">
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
  activeCategory = name;

  const category = categories.find(item => item.name === name);

  if (changeBanner && category) {
    goToSlide(category.banner);
    restartAutoSlide();
  }

  renderCategories();
  renderServices();
}

function renderServices() {
  const visibleServices = activeCategory === "All Plumbing"
    ? services
    : services.filter(service => service.category === activeCategory);

  offersTitle.textContent = activeCategory === "All Plumbing"
    ? "All Plumbing Services"
    : activeCategory;

  offersDescription.textContent = activeCategory === "All Plumbing"
    ? "Choose a service that suits your home."
    : `Explore ${activeCategory.toLowerCase()} services for your home.`;

  offerCount.textContent =
    `${visibleServices.length} ${visibleServices.length === 1 ? "service" : "services"}`;

  offersGrid.innerHTML = visibleServices.map(service => {
    const isSelected = selectedServices.some(
      item => item.id === service.id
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
            ${money(service.price)}
            <small>Sample estimate</small>
          </div>
          <button class="add-service" type="button"
            data-service-id="${service.id}">
            ${isSelected ? "− Remove" : "+ Add"}
          </button>
        </div>
      </article>
    `;
  }).join("");

  offersGrid.querySelectorAll("[data-service-id]").forEach(button => {
    button.addEventListener("click", () => {
      chooseService(button.dataset.serviceId);
    });
  });
}

function chooseService(id) {
  const service = services.find(item => item.id === id);

  if (!service) return;

  const alreadySelected = selectedServices.some(
    item => item.id === id
  );

  if (alreadySelected) {
    selectedServices = selectedServices.filter(
      item => item.id !== id
    );
  } else {
    selectedServices.push(service);
  }

  saveSelectedServices();
  updateCart();
  renderServices();
}

function updateCart() {
  if (selectedServices.length === 0) {
    cartEmpty.hidden = false;
    cartItem.hidden = true;

    cartPrice.textContent = money(0);
    cartTotal.textContent = money(0);
    cartServiceName.innerHTML = "";
    cartCategory.textContent = "";

    viewCart.disabled = true;
    return;
  }

  const total = selectedServices.reduce(
    (sum, service) => sum + Number(service.price || 0),
    0
  );

  cartEmpty.hidden = true;
  cartItem.hidden = false;

  cartServiceName.innerHTML = selectedServices
    .map(service =>
      `<div class="cart-service-line">${service.name}</div>`
    )
    .join("");

  cartCategory.textContent = [
    ...new Set(selectedServices.map(service => service.category))
  ].join(", ");

  cartPrice.textContent = `From ${money(total)}`;
  cartTotal.textContent = money(total);
  viewCart.disabled = false;
}

viewCart.addEventListener("click", () => {
  if (selectedServices.length === 0) {
    showToast("Please select a plumbing service first.");
    return;
  }

  const total = selectedServices.reduce(
    (sum, service) => sum + Number(service.price || 0),
    0
  );

  const bookingServices = selectedServices.map(service => ({
    id: service.id,
    service: service.name,
    category: service.category,
    startingPrice: Number(service.price || 0),
    pricingType: "starting"
  }));

  const booking = {
    services: bookingServices,
    service: selectedServices.map(service => service.name).join(", "),
    category: "Plumbing",
    startingPrice: total,
    pricingType: "starting",
    source: "plumbing",
    createdAt: new Date().toISOString()
  };

  try {
    sessionStorage.setItem(
      "nearnestPlumbingBooking",
      JSON.stringify(booking)
    );

    const params = new URLSearchParams({
      service: booking.service,
      category: booking.category,
      price: String(booking.startingPrice),
      pricingType: booking.pricingType,
      source: booking.source,
      services: JSON.stringify(booking.services)
    });

    window.location.href =
      `booking-plumbing.html?${params.toString()}`;
  } catch (error) {
    showToast("Could not save booking details in this browser.");
  }
});

// Initialize page
renderBanners();
renderCategories();
renderServices();
updateCart();
startAutoSlide();
