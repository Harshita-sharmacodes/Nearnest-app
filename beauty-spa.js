
/* =========================================
   NEARNEST — BEAUTY & SPA
========================================= */

// IMAGE FOLDERS
const baseFolder = "spa%20images/";
const packageFolder = baseFolder + "packages/";

// BANNER IMAGES
const bannerImages = {
  waxing: baseFolder + "beauty%20spa/roll%20on%20waxing.png",
  facial: baseFolder + "beauty%20spa/facial%20.png",
  hair: baseFolder + "beauty%20spa/hairspa%20(2).png",
  makeup: baseFolder + "beauty%20spa/makeup%20hairstyling.png",
  nails: baseFolder + "beauty%20spa/manicure%20(2).png",
  bridal: baseFolder + "beauty%20spa/bridal.png",
  detan: baseFolder + "beauty%20spa/detan.png",
  massage: baseFolder + "beauty%20spa/body-massage.png"
};

// CATEGORY ICON IMAGES
const iconImages = {
  waxing: "rollon wxing.png",
  facial: "facial.png",
  hair: "hair spa.png",
  makeup: "makeup and hairstyling.png",
  nails: "manicure.png",
  bridal: "bridal packages.png",
  detan: "de -tan.png",
  massage: "massage and relaxiation.png"
};

// CATEGORIES
const categories = [
  { id: "waxing", name: "Waxing & Threading", icon: "🌿" },
  { id: "facial", name: "Facial & Skin Care", icon: "✨" },
  { id: "hair", name: "Hair Spa & Repair", icon: "💆" },
  { id: "makeup", name: "Makeup & Hairstyling", icon: "💄" },
  { id: "nails", name: "Manicure & Pedicure", icon: "💅" },
  { id: "bridal", name: "Bridal & Party Packages", icon: "🌸" },
  { id: "detan", name: "Bleach & De-Tan", icon: "☀️" },
  { id: "massage", name: "Massage & Relaxation", icon: "🧖" }
];

// PACKAGE IMAGE FILENAMES
const packageImages = {
  "Basic Cleanup": "basic%20-cleanup.png",
  "Glow Facial": "glow-facial.png",
  "Hydra Facial": "hydra-facial.png",
  "Face & Neck Cleanup": "face-neck-cleanup.png",
  "De-Tan": "de-tan.png",
  "Basic Hair Spa": "basic%20hair-spa.png",
  "Deep Hair Nourishment": "deep-hair-%20nourishment.png",
  "Colour Highlight": "colour-highlight.png",
  "Full Leg Waxing": "full%20leg%20waxing.png",
  "Eyebrow Threading": "eyebrow-threading.png",
  "Basic Pedicure": "basic-%20pedicure.png",
  "Manicure Care": "mainicure-%20care.png",
  "Relaxation Manicure": "relaxation%20manicure.png",
  "Party Makeup": "party-makeup.png",
  "Party Hairstyling": "party-hair%20styling.png",
  "Bridal Package": "bridal-packages.png",
  "Engagement Makeup": "engagement.png",
  "Head Massage": "head-massage.png"
};

// BANNER TEXT
const banners = {
  waxing: {
    kicker: "SMOOTH SKIN, LESS FUSS",
    title: "Feel smooth, feel confident",
    description: "Explore waxing and threading services."
  },
  facial: {
    kicker: "A FRESH GLOW AWAITS",
    title: "Make time for your skin",
    description: "Discover facials and refreshing skin care."
  },
  hair: {
    kicker: "GOOD HAIR DAYS START HERE",
    title: "Give your hair some love",
    description: "Explore nourishing hair spa services."
  },
  makeup: {
    kicker: "YOUR MOMENT TO SHINE",
    title: "Get celebration-ready",
    description: "Discover makeup and hairstyling services."
  },
  nails: {
    kicker: "A LITTLE CARE GOES A LONG WAY",
    title: "Treat your hands and feet",
    description: "Explore manicure and pedicure services."
  },
  bridal: {
    kicker: "YOUR DAY, YOUR BEAUTIFUL LOOK",
    title: "Celebrate in your own style",
    description: "Discover bridal and party packages."
  },
  detan: {
    kicker: "REFRESH YOUR SKIN",
    title: "A little extra skin care",
    description: "Explore bleach and de-tan services."
  },
  massage: {
    kicker: "TAKE A MOMENT FOR YOURSELF",
    title: "Slow down and unwind",
    description: "Discover relaxing massage services."
  }
};

// SERVICE PACKAGES AND PRICES
const offers = {
  waxing: [
    ["Eyebrow Threading", "Neat eyebrow shaping.", 49],
    ["Full Leg Waxing", "Full-leg waxing service.", 399]
  ],
  facial: [
    ["Basic Cleanup", "A refreshing cleanse and skin care session.", 399],
    ["Glow Facial", "A relaxing facial for a fresh-looking glow.", 749],
    ["Hydra Facial", "A moisture-focused facial care session.", 899],
    ["Face & Neck Cleanup", "Cleansing care for the face and neck.", 499]
  ],
  hair: [
    ["Basic Hair Spa", "Hair spa with a relaxing scalp massage.", 699],
    ["Deep Hair Nourishment", "Deep-conditioning care for dry hair.", 999],
    ["Colour Highlight", "Add dimension with colour highlights.", 1199]
  ],
  makeup: [
    ["Party Makeup", "A polished look for your special event.", 1499],
    ["Party Hairstyling", "Beautiful curls or an elegant hairstyle.", 799]
  ],
  nails: [
    ["Manicure Care", "Hand and nail grooming.", 399],
    ["Basic Pedicure", "Foot soak, grooming and care.", 499],
    ["Relaxation Manicure", "A relaxing manicure care session.", 599]
  ],
  bridal: [
    ["Engagement Makeup", "A special makeup look for your engagement.", 2499],
    ["Bridal Package", "A bridal beauty service package.", 4999]
  ],
  detan: [
    ["De-Tan", "A face-focused de-tan service.", 299]
  ],
  massage: [
    ["Head Massage", "A relaxing head massage session.", 299]
  ]
};

// PAGE STATE
let activeCategory = "waxing";
let activeBannerIndex = 0;
let cart = [];
let sliderTimer = null;
let toastTimer = null;

// HTML ELEMENT SHORTCUT
const $ = id => document.getElementById(id);

// PACKAGE IMAGE PATH
function getImagePath(filename) {
  return packageFolder + filename;
}

// SHOW TOAST MESSAGE
function showToast(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// RENDER SERVICE CATEGORIES
function renderCategories() {
  const list = $("categoryList");
  if (!list) return;

  list.innerHTML = categories.map(category => {
    const iconFile = iconImages[category.id];

    const iconPath = iconFile
      ? baseFolder + "beauty%20icons/" +
        encodeURIComponent(iconFile)
      : "";

    return `
      <button
        type="button"
        class="category-item ${
          category.id === activeCategory ? "active" : ""
        }"
        data-category="${category.id}"
        aria-pressed="${category.id === activeCategory}"
      >
        <span class="category-icon">
          ${
            iconPath
              ? `<img
                   src="${iconPath}"
                   alt=""
                   onerror="
                     this.style.display='none';
                     this.parentElement.textContent='${category.icon}'
                   "
                 >`
              : category.icon
          }
        </span>
        <span class="category-name">${category.name}</span>
      </button>
    `;
  }).join("");

  list.querySelectorAll(".category-item").forEach(button => {
    button.addEventListener("click", () => {
      selectCategory(button.dataset.category);
    });
  });
}

// RENDER BANNER
function renderBanner() {
  const category = categories[activeBannerIndex];
  if (!category) return;

  const banner = banners[category.id];
  if (!banner) return;

  if ($("bannerKicker")) {
    $("bannerKicker").textContent = banner.kicker;
  }

  if ($("bannerTitle")) {
    $("bannerTitle").textContent = banner.title;
  }

  if ($("bannerDescription")) {
    $("bannerDescription").textContent = banner.description;
  }

  const slider = $("bannerSlider");

  if (slider && bannerImages[category.id]) {
    slider.style.backgroundImage =
      `url("${bannerImages[category.id]}")`;
  }

  if ($("slideCount")) {
    $("slideCount").textContent =
      `${String(activeBannerIndex + 1).padStart(2, "0")} / 08`;
  }
}

// RENDER SERVICE PACKAGES
function renderOffers() {
  const category = categories.find(
    item => item.id === activeCategory
  );

  const categoryOffers = offers[activeCategory];
  const grid = $("offersGrid");

  if (!category || !categoryOffers || !grid) return;

  if ($("offersTitle")) {
    $("offersTitle").textContent =
      `${category.name} packages`;
  }

  if ($("offersDescription")) {
    $("offersDescription").textContent =
      `Explore ${category.name.toLowerCase()} services.`;
  }

  if ($("offerCount")) {
    $("offerCount").textContent =
      `${String(categoryOffers.length).padStart(2, "0")} SERVICES`;
  }

  grid.innerHTML = categoryOffers.map((offer, index) => {
    const [name, description, price] = offer;
    const packageFile = packageImages[name];
    const imagePath = packageFile ? getImagePath(packageFile) : "";

    return `
      <article class="offer-card">
        <div class="offer-visual">
          ${
            imagePath
              ? `<img
                   src="${imagePath}"
                   alt="${name}"
                   loading="lazy"
                   onerror="
                     this.style.display='none';
                     this.parentElement.classList.add('image-missing');
                     const fallback = document.createElement('div');
                     fallback.className = 'image-fallback';
                     fallback.textContent = '${name}';
                     this.parentElement.prepend(fallback);
                   "
                 >`
              : `<div class="image-missing">Image not found: ${name}</div>`
          }
          <span class="offer-badge">POPULAR</span>
        </div>

        <div class="offer-info">
          <h3>${name}</h3>
          <p>${description}</p>

          <div class="offer-bottom">
            <span class="offer-price">
              ₹${price.toLocaleString("en-IN")}
            </span>
            <button
              type="button"
              class="book-button"
              data-index="${index}"
            >Add to Cart</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll(".book-button").forEach(button => {
    button.addEventListener("click", () => {
      const offer = categoryOffers[Number(button.dataset.index)];

      const existingItem = cart.find(item =>
        item.category === activeCategory &&
        item.name === offer[0]
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({
          category: activeCategory,
          name: offer[0],
          price: offer[2],
          quantity: 1
        });
      }

      updateCart();
      if (window.NearNestCart) {
        window.NearNestCart.add({
          id: offer[0].toLowerCase().replace(/[^a-z0-9]/g, "-"),
          name: offer[0],
          category: activeCategory || "Beauty & Spa",
          price: Number(offer[2]) || 0,
          source: "beauty-spa"
        });
      }
      showToast(`${offer[0]} added to cart.`);
    });
  });
}

// UPDATE CART SUMMARY
function updateCart() {
  const itemCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  if ($("cartItem")) {
    $("cartItem").textContent = itemCount
      ? `${itemCount} service(s) in cart`
      : "No service selected";
  }

  if ($("cartPrice")) {
    $("cartPrice").textContent =
      `₹${totalPrice.toLocaleString("en-IN")}`;
  }

  if ($("viewCart")) {
    $("viewCart").textContent = "Proceed to Booking";
  }
}

// SELECT CATEGORY
function selectCategory(id) {
  const index = categories.findIndex(item => item.id === id);
  if (index < 0) return;

  activeCategory = id;
  activeBannerIndex = index;

  renderCategories();
  renderBanner();
  renderOffers();
  startSlider();
}

// MOVE BANNER
function moveBanner(direction) {
  activeBannerIndex =
    (activeBannerIndex + direction + categories.length) %
    categories.length;

  activeCategory = categories[activeBannerIndex].id;

  renderCategories();
  renderBanner();
  renderOffers();
  startSlider();
}

// AUTO SLIDER
function startSlider() {
  clearInterval(sliderTimer);

  sliderTimer = setInterval(() => {
    moveBanner(1);
  }, 6000);
}

// EXPLORE OFFERS BUTTON
if ($("exploreOffer")) {
  $("exploreOffer").addEventListener("click", () => {
    $("offersSection")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
}

// PREVIOUS BANNER
if ($("prevBanner")) {
  $("prevBanner").addEventListener("click", () => {
    moveBanner(-1);
  });
}

// NEXT BANNER
if ($("nextBanner")) {
  $("nextBanner").addEventListener("click", () => {
    moveBanner(1);
  });
}

// PROCEED TO BOOKING
if ($("viewCart")) {
  $("viewCart").textContent = "Proceed to Booking";

  $("viewCart").addEventListener("click", (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast("Please add a service to your cart first.");
      return;
    }

    window.NearNestCart.addMany(cart.map((item, index) => ({
      id: item.id || item.serviceId || item.name || `beauty-${index}`,
      name: item.name || item.service,
      category: item.category || "Beauty & Spa",
      price: item.price || item.startingPrice,
      quantity: item.quantity || 1,
      source: "beauty-spa"
    })));
    window.location.href = "./booking.html";
  });
}

// PAUSE SLIDER ON HOVER
if ($("bannerSlider")) {
  $("bannerSlider").addEventListener("mouseenter", () => {
    clearInterval(sliderTimer);
  });

  $("bannerSlider").addEventListener("mouseleave", startSlider);
}

// MOBILE SWIPE
let touchStartX = 0;

if ($("bannerSlider")) {
  $("bannerSlider").addEventListener(
    "touchstart",
    event => {
      touchStartX = event.changedTouches[0].clientX;
      clearInterval(sliderTimer);
    },
    { passive: true }
  );

  $("bannerSlider").addEventListener(
    "touchend",
    event => {
      const distance =
        event.changedTouches[0].clientX - touchStartX;

      if (Math.abs(distance) > 45) {
        moveBanner(distance < 0 ? 1 : -1);
      } else {
        startSlider();
      }
    },
    { passive: true }
  );
}

// INITIAL PAGE LOAD
renderCategories();
renderBanner();
renderOffers();
updateCart();
startSlider();

