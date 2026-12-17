
const categories = [
  { name: "All Tech Repair", icon: "🛠️", banner: 0 },
  { name: "Laptop Repair", icon: "💻", banner: 1 },
  { name: "Mobile Repair", icon: "📱", banner: 2 },
  { name: "Wi-Fi & Router", icon: "📶", banner: 3 },
  { name: "TV Repair", icon: "📺", banner: 4 },
  { name: "Printer Repair", icon: "🖨️", banner: 5 },
  { name: "Software Support", icon: "🖥️", banner: 6 }
];

const banners = [
  {
    kicker: "NEARNEST TECH CARE",
    title: "Tech troubles? Get help.",
    description: "Find support for everyday devices and home technology.",
    icon: "🛠️"
  },
  {
    kicker: "LAPTOP REPAIR",
    title: "Get your laptop back on track.",
    description: "Help with slow laptops, setup issues and troubleshooting.",
    icon: "💻"
  },
  {
    kicker: "MOBILE DEVICE SUPPORT",
    title: "Help for the phone you rely on.",
    description: "Get help with common phone issues and device setup.",
    icon: "📱"
  },
  {
    kicker: "WI-FI & ROUTER SETUP",
    title: "Stay connected at home.",
    description: "Router setup and assistance with home Wi-Fi problems.",
    icon: "📶"
  },
  {
    kicker: "TV TROUBLESHOOTING",
    title: "Bring your screen back to life.",
    description: "Get help with TV setup, connectivity and common faults.",
    icon: "📺"
  },
  {
    kicker: "PRINTER SUPPORT",
    title: "Make printing simple again.",
    description: "Help with printer setup, connectivity and print issues.",
    icon: "🖨️"
  },
  {
    kicker: "SOFTWARE SUPPORT",
    title: "Get your devices working smoothly.",
    description: "Assistance with software installation and basic setup.",
    icon: "🖥️"
  }
];

const services = [
  {
    id: "laptop-diagnosis",
    name: "Laptop Diagnosis",
    category: "Laptop Repair",
    icon: "💻",
    description: "Initial checks to identify common laptop problems.",
    price: 299,
    badge: "POPULAR"
  },
  {
    id: "laptop-setup",
    name: "Laptop Setup & Optimisation",
    category: "Laptop Repair",
    icon: "⚙️",
    description: "Basic setup, updates and performance checks.",
    price: 399,
    badge: ""
  },
  {
    id: "mobile-diagnosis",
    name: "Mobile Troubleshooting",
    category: "Mobile Repair",
    icon: "📱",
    description: "Help identifying common mobile device issues.",
    price: 199,
    badge: "QUICK HELP"
  },
  {
    id: "mobile-setup",
    name: "Mobile Setup & Data Transfer",
    category: "Mobile Repair",
    icon: "🔄",
    description: "Assistance setting up a device and transferring data.",
    price: 299,
    badge: ""
  },
  {
    id: "wifi-setup",
    name: "Wi-Fi Router Setup",
    category: "Wi-Fi & Router",
    icon: "📶",
    description: "Router configuration and home network setup.",
    price: 249,
    badge: "POPULAR"
  },
  {
    id: "wifi-troubleshooting",
    name: "Wi-Fi Connectivity Check",
    category: "Wi-Fi & Router",
    icon: "🌐",
    description: "Troubleshooting common connection and coverage issues.",
    price: 199,
    badge: ""
  },
  {
    id: "tv-setup",
    name: "TV Installation & Setup",
    category: "TV Repair",
    icon: "📺",
    description: "Basic TV setup and device connectivity assistance.",
    price: 349,
    badge: ""
  },
  {
    id: "tv-diagnosis",
    name: "TV Troubleshooting",
    category: "TV Repair",
    icon: "🔌",
    description: "Initial checks for common TV and connection problems.",
    price: 299,
    badge: ""
  },
  {
    id: "printer-setup",
    name: "Printer Setup",
    category: "Printer Repair",
    icon: "🖨️",
    description: "Help connecting a printer to your computer or network.",
    price: 249,
    badge: ""
  },
  {
    id: "printer-troubleshooting",
    name: "Printer Troubleshooting",
    category: "Printer Repair",
    icon: "📄",
    description: "Assistance with common printing and connection issues.",
    price: 199,
    badge: ""
  },
  {
    id: "software-install",
    name: "Software Installation",
    category: "Software Support",
    icon: "🖥️",
    description: "Installation assistance for compatible software.",
    price: 249,
    badge: ""
  },
  {
    id: "computer-support",
    name: "Computer Basic Support",
    category: "Software Support",
    icon: "⚙️",
    description: "Help with basic settings, updates and troubleshooting.",
    price: 299,
    badge: ""
  }
];

const $ = id => document.getElementById(id);

const bannerTrack = $("bannerTrack");
const bannerDots = $("bannerDots");
const slideCount = $("slideCount");
const categoryList = $("categoryList");
const offersGrid = $("offersGrid");
const offersTitle = $("offersTitle");
const offersDescription = $("offersDescription");
const offerCount = $("offerCount");
const cartEmpty = $("cartEmpty");
const cartServices = $("cartServices");
const cartTotal = $("cartTotal");
const viewCart = $("viewCart");
const toast = $("toast");

let currentSlide = 0;
let activeCategory = "All Tech Repair";
let selectedServices = [];
let autoSlideTimer;
let toastTimer;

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

function createTechnician(icon) {
  return `
    <div class="banner-art" aria-hidden="true">
      <div class="technician">
        <div class="tech-hair"></div>
        <div class="tech-head"></div>
        <div class="tech-neck"></div>
        <div class="tech-arm left"></div>
        <div class="tech-arm right"></div>
        <div class="tech-body">
          <div class="uniform-logo">Near<span>Nest</span></div>
        </div>
        <div class="tech-tool">${icon}</div>
      </div>
    </div>`;
}

function renderBanners() {
  if (!bannerTrack || !bannerDots) return;

  bannerTrack.innerHTML = banners.map((banner, index) => `
    <article class="banner-slide">
      <div class="banner-copy">
        <p class="banner-kicker">${banner.kicker}</p>
        <h2>${banner.title}</h2>
        <p>${banner.description}</p>
        <a class="banner-cta" href="#offersGrid"
          data-banner-category="${index}">
          Explore services →
        </a>
      </div>
      ${createTechnician(banner.icon)}
    </article>
  `).join("");

  bannerDots.innerHTML = banners.map((banner, index) => `
    <button class="banner-dot ${index === 0 ? "active" : ""}"
      type="button"
      data-slide="${index}"
      aria-label="Go to banner ${index + 1}">
    </button>
  `).join("");

  bannerTrack.querySelectorAll("[data-banner-category]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();

      selectCategory(
        categories[Number(link.dataset.bannerCategory)].name,
        true
      );

      offersGrid?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });

  bannerDots.querySelectorAll("[data-slide]").forEach(dot => {
    dot.addEventListener("click", () => {
      goToSlide(Number(dot.dataset.slide));
      startAutoSlide();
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
    dot.classList.toggle("active", index === currentSlide);

    dot.setAttribute(
      "aria-current",
      index === currentSlide ? "true" : "false"
    );
  });

  slideCount.textContent =
    `${String(currentSlide + 1).padStart(2, "0")} / ` +
    `${String(banners.length).padStart(2, "0")}`;
}

function startAutoSlide() {
  clearInterval(autoSlideTimer);

  autoSlideTimer = setInterval(() => {
    goToSlide(currentSlide + 1);
  }, 5000);
}

$("prevBanner")?.addEventListener("click", () => {
  goToSlide(currentSlide - 1);
  startAutoSlide();
});

$("nextBanner")?.addEventListener("click", () => {
  goToSlide(currentSlide + 1);
  startAutoSlide();
});

// Mobile banner swipe support
let touchStartX = 0;
let touchStartY = 0;

const banner = document.querySelector(".banner");

banner?.addEventListener("touchstart", event => {
  touchStartX = event.changedTouches[0].clientX;
  touchStartY = event.changedTouches[0].clientY;
}, { passive: true });

banner?.addEventListener("touchend", event => {
  const dx = event.changedTouches[0].clientX - touchStartX;
  const dy = event.changedTouches[0].clientY - touchStartY;

  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    goToSlide(currentSlide + (dx < 0 ? 1 : -1));
    startAutoSlide();
  }
}, { passive: true });

function renderCategories() {
  if (!categoryList) return;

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
    startAutoSlide();
  }

  renderCategories();
  renderServices();
}

function renderServices() {
  if (!offersGrid || !offersTitle || !offersDescription || !offerCount) {
    return;
  }

  const visible = activeCategory === "All Tech Repair"
    ? services
    : services.filter(service => service.category === activeCategory);

  offersTitle.textContent = activeCategory === "All Tech Repair"
    ? "All Tech Repair Services"
    : activeCategory;

  offersDescription.textContent = activeCategory === "All Tech Repair"
    ? "Choose a service for your device."
    : `Explore ${activeCategory.toLowerCase()} options.`;

  offerCount.textContent =
    `${visible.length} ${visible.length === 1 ? "service" : "services"}`;

  offersGrid.innerHTML = visible.map(service => {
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

          <button class="add-service"
            type="button"
            data-service-id="${service.id}">
            ${isSelected ? "Remove −" : "Add +"}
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
    selectedServices = selectedServices.filter(item => item.id !== id);
    showToast(`${service.name} removed`);

    if (window.NearNestCart) {
      window.NearNestCart.removeBySourceAndId("tech-repair", id);
    }
  } else {
    selectedServices.push(service);
    showToast(`${service.name} added`);

    if (window.NearNestCart) {
      window.NearNestCart.add({
        id: service.id,
        name: service.name,
        category: service.category || "Tech Repair",
        price: Number(service.price || 0),
        source: "tech-repair"
      });
    }
  }

  updateCart();
  renderServices();
}

// UPDATE TECH REPAIR CART
function updateCart() {
  if (!cartEmpty || !cartServices || !cartTotal || !viewCart) return;

  if (selectedServices.length === 0) {
    cartEmpty.hidden = false;
    cartServices.hidden = true;
    cartServices.innerHTML = "";
    cartTotal.textContent = money(0);
    viewCart.disabled = true;
    return;
  }

  cartEmpty.hidden = true;
  cartServices.hidden = false;
  viewCart.disabled = false;

  cartServices.innerHTML = selectedServices.map(service => `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${service.name}</strong>
        <span>${service.category}</span>
      </div>

      <div class="cart-item-actions">
        <strong class="cart-price">${money(service.price)}</strong>
        <button
          class="remove-cart-service"
          type="button"
          data-remove-id="${service.id}"
          aria-label="Remove ${service.name}">
          Remove
        </button>
      </div>
    </div>
  `).join("");

  const total = selectedServices.reduce(
    (sum, service) => sum + Number(service.price || 0),
    0
  );

  cartTotal.textContent = money(total);

  cartServices.querySelectorAll("[data-remove-id]").forEach(button => {
    button.addEventListener("click", () => {
      chooseService(button.dataset.removeId);
    });
  });
}

// Continue to tech booking
viewCart?.addEventListener("click", (e) => {
  e.preventDefault();
  if (selectedServices.length === 0) {
    showToast("Please add at least one tech service.");
    return;
  }

  window.NearNestCart.addMany(selectedServices.map(service => ({
    id: service.id, name: service.name, category: service.category || "Tech Repair",
    price: service.price, source: "tech-repair"
  })));
  window.location.href = "./booking.html";
});

// INITIALIZE TECH REPAIR PAGE
function initializeTechRepairPage() {
  console.log("Initializing Tech Repair page...");

  renderBanners();
  renderCategories();
  renderServices();
  updateCart();
  startAutoSlide();

  console.log("Tech Repair page initialized successfully.");
}

initializeTechRepairPage();
