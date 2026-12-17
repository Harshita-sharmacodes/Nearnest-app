
const categories = [
  {
    name: "All Housekeeping",
    icon: "¦",
    title: "Popular housekeeping services",
    desc: "A range of cleaning services for your home.",
    banner: 0
  },
  {
    name: "Full Home Cleaning",
    icon: "?",
    title: "Full home cleaning",
    desc: "Refresh the rooms you use every day.",
    banner: 1
  },
  {
    name: "Bathroom Cleaning",
    icon: "?",
    title: "Bathroom cleaning",
    desc: "Give bathroom surfaces a thorough clean.",
    banner: 2
  },
  {
    name: "Kitchen Cleaning",
    icon: "?",
    title: "Kitchen cleaning",
    desc: "Tackle everyday kitchen grease and mess.",
    banner: 3
  },
  {
    name: "Deep Cleaning",
    icon: "?",
    title: "Deep cleaning",
    desc: "Detailed care for hard-to-reach areas.",
    banner: 4
  },
  {
    name: "Dusting & Mopping",
    icon: "?",
    title: "Dusting & mopping",
    desc: "Keep floors and surfaces looking fresh.",
    banner: 5
  },
  {
    name: "Move-in / Move-out",
    icon: "¦",
    title: "Move-in / move-out cleaning",
    desc: "Prepare a home for its next chapter.",
    banner: 6
  }
];

const banners = [
  {
    kick: "NEARNEST HOUSEKEEPING",
    title: "A fresher home starts here.",
    desc: "Thoughtful cleaning for the spaces that matter most.",
    emoji: "??"
  },
  {
    kick: "FULL HOME CLEANING",
    title: "Make every corner feel fresh.",
    desc: "A cleaner, more comfortable home for everyday living.",
    emoji: "???"
  },
  {
    kick: "BATHROOM CLEANING",
    title: "Bring back the sparkle.",
    desc: "Give your bathroom the care it deserves.",
    emoji: "??"
  },
  {
    kick: "KITCHEN CLEANING",
    title: "Fresh kitchen, happy home.",
    desc: "Make room for cleaner counters and calmer cooking.",
    emoji: "???"
  },
  {
    kick: "DEEP CLEANING",
    title: "A deeper kind of clean.",
    desc: "Detailed care for the places routine cleaning can miss.",
    emoji: "?"
  },
  {
    kick: "DUSTING & MOPPING",
    title: "Fresh floors. Clear surfaces.",
    desc: "Everyday upkeep for a home that feels refreshed.",
    emoji: "??"
  },
  {
    kick: "MOVE-IN / MOVE-OUT",
    title: "A clean start, made simple.",
    desc: "Get your space ready for the next chapter.",
    emoji: "??"
  }
];

const services = [
  {
    id: "full-home",
    name: "Full Home Cleaning",
    category: "Full Home Cleaning",
    price: 1499,
    unit: "per visit",
    icon: "??",
    tag: "POPULAR",
    desc: "General cleaning for common areas, bedrooms and surfaces."
  },
  {
    id: "bathroom",
    name: "Bathroom Cleaning",
    category: "Bathroom Cleaning",
    price: 399,
    unit: "per bathroom",
    icon: "??",
    tag: "BATHROOM",
    desc: "Cleaning for tiles, sink, fittings and bathroom surfaces."
  },
  {
    id: "kitchen",
    name: "Kitchen Cleaning",
    category: "Kitchen Cleaning",
    price: 599,
    unit: "per kitchen",
    icon: "???",
    tag: "KITCHEN",
    desc: "Cleaning for counters, exterior cabinets and accessible surfaces."
  },
  {
    id: "deep-clean",
    name: "Deep Cleaning",
    category: "Deep Cleaning",
    price: 2499,
    unit: "per visit",
    icon: "?",
    tag: "DETAILED",
    desc: "A more detailed clean for selected areas of your home."
  },
  {
    id: "dust-mop",
    name: "Dusting & Mopping",
    category: "Dusting & Mopping",
    price: 499,
    unit: "per visit",
    icon: "??",
    tag: "ESSENTIAL",
    desc: "Dusting and floor mopping for everyday upkeep."
  },
  {
    id: "move-clean",
    name: "Move-in / Move-out",
    category: "Move-in / Move-out",
    price: 1999,
    unit: "per visit",
    icon: "??",
    tag: "MOVING",
    desc: "Cleaning support when preparing to move."
  },
  {
    id: "sofa",
    name: "Sofa & Upholstery Care",
    category: "Full Home Cleaning",
    price: 799,
    unit: "starting price",
    icon: "???",
    tag: "UPHOLSTERY",
    desc: "Surface care for sofas and upholstered furniture."
  },
  {
    id: "balcony",
    name: "Balcony Cleaning",
    category: "Dusting & Mopping",
    price: 349,
    unit: "per balcony",
    icon: "??",
    tag: "EXTRA CARE",
    desc: "Cleaning for accessible balcony surfaces."
  }
];

let activeCategory = "All Housekeeping";
let activeBanner = 0;
let selected = null;
let timer = null;
let touchX = 0;
let toastTimer;

const $ = id => document.getElementById(id);

const money = amount =>
  "?" + amount.toLocaleString("en-IN");

function renderCategories() {
  $("categoryList").innerHTML = categories.map(category => `
    <button
      class="category ${category.name === activeCategory ? "active" : ""}"
      data-cat="${category.name}">
      <span>${category.icon}</span>
      ${category.name}
    </button>
  `).join("");

  document.querySelectorAll(".category").forEach(button => {
    button.addEventListener("click", () => {
      selectCategory(button.dataset.cat);
    });
  });
}

function renderBanners() {
  $("bannerTrack").innerHTML = banners.map(banner => `
    <article class="slide">
      <div class="copy">
        <div class="kicker">${banner.kick}</div>
        <h2>${banner.title}</h2>
        <p>${banner.desc}</p>
      </div>

      <div class="visual" aria-hidden="true">
        <div class="person">
          <div class="head"></div>
          <div class="arm"></div>
          <div class="bodyperson"></div>
        </div>
        <div class="prop">${banner.emoji}</div>
      </div>
    </article>
  `).join("");

  $("bannerDots").innerHTML = banners.map((banner, index) => `
    <button
      class="dot ${index === activeBanner ? "active" : ""}"
      data-index="${index}"
      aria-label="Show banner ${index + 1}">
    </button>
  `).join("");

  document.querySelectorAll(".dot").forEach(button => {
    button.addEventListener("click", () => {
      goBanner(Number(button.dataset.index), true);
    });
  });

  updateBanner();
}

function updateBanner() {
  $("bannerTrack").style.transform =
    `translateX(-${activeBanner * 100}%)`;

  $("slideCount").textContent =
    `${String(activeBanner + 1).padStart(2, "0")} / ` +
    `${String(banners.length).padStart(2, "0")}`;

  document.querySelectorAll(".dot").forEach((dot, index) => {
    dot.classList.toggle("active", index === activeBanner);
  });
}

function goBanner(index, resetTimer = false) {
  activeBanner = (index + banners.length) % banners.length;
  updateBanner();

  if (resetTimer) {
    restartTimer();
  }
}

function restartTimer() {
  clearInterval(timer);

  timer = setInterval(() => {
    goBanner(activeBanner + 1);
  }, 5000);
}

function selectCategory(name) {
  activeCategory = name;

  const category = categories.find(item => item.name === name);

  renderCategories();
  goBanner(category.banner, true);

  $("offersTitle").textContent = category.title;
  $("offersDescription").textContent = category.desc;

  renderServices();

  $("services").scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}

function renderServices() {
  const visibleServices =
    activeCategory === "All Housekeeping"
      ? services
      : services.filter(
          service => service.category === activeCategory
        );

  $("offerCount").textContent =
    `${visibleServices.length} service` +
    `${visibleServices.length === 1 ? "" : "s"}`;

  $("offersGrid").innerHTML = visibleServices.map(service => `
    <article class="service">
      <div class="servicetop">
        <div class="serviceicon">${service.icon}</div>
        <span class="tag">${service.tag}</span>
      </div>

      <h3>${service.name}</h3>
      <p>${service.desc}</p>

      <div class="servicebottom">
        <div class="price">
          ${money(service.price)}
          <small>${service.unit}</small>
        </div>

        <button
          class="add ${selected?.id === service.id ? "selected" : ""}"
          data-id="${service.id}">
          ${selected?.id === service.id ? "Selected ?" : "Select +"}
        </button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll(".add").forEach(button => {
    button.addEventListener("click", () => {
      chooseService(button.dataset.id);
    });
  });
}

function chooseService(id) {
  const previous = selected;
  selected = services.find(service => service.id === id);

  if (window.NearNestCart) {
    if (previous && previous.id !== id) {
      window.NearNestCart.removeBySourceAndId("housekeeping", previous.id);
    }
    if (selected) {
      window.NearNestCart.add({
        id: selected.id,
        name: selected.name,
        category: selected.category || "Housekeeping",
        price: Number(selected.price || 0),
        source: "housekeeping"
      });
    }
  }

  updateCart();
  renderServices();
  showToast(selected.name + " selected");
}

function updateCart() {
  $("cartBadge").textContent = selected ? "1" : "0";

  $("cartItem").className = selected
    ? "cartitem"
    : "empty";

  $("cartItem").innerHTML = selected
    ? `<span>${selected.name}</span>
       <b>${money(selected.price)}</b>`
    : "No service selected yet.";

  $("cartPrice").textContent =
    selected ? money(selected.price) : "?0";

  $("viewCart").disabled = !selected;
}

function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    $("toast").classList.remove("show");
  }, 2200);
}

$("prevBanner").addEventListener("click", () => {
  goBanner(activeBanner - 1, true);
});

$("nextBanner").addEventListener("click", () => {
  goBanner(activeBanner + 1, true);
});

$("viewCart").addEventListener("click", (e) => {
  e.preventDefault();
  if (!selected) return;
  window.NearNestCart.addMany([{
    id: selected.id, name: selected.name, category: "Housekeeping",
    price: selected.price, source: "housekeeping"
  }]);
  window.location.href = "./booking.html";
});

const banner = document.querySelector(".banner");

banner.addEventListener("mouseenter", () => {
  clearInterval(timer);
});

banner.addEventListener("mouseleave", restartTimer);

banner.addEventListener("touchstart", event => {
  touchX = event.changedTouches[0].screenX;
  clearInterval(timer);
}, { passive: true });

banner.addEventListener("touchend", event => {
  const difference =
    event.changedTouches[0].screenX - touchX;

  if (Math.abs(difference) > 45) {
    goBanner(activeBanner + (difference < 0 ? 1 : -1));
  }

  restartTimer();
}, { passive: true });

renderCategories();
renderBanners();
renderServices();
updateCart();
restartTimer();

