
// const categories = [
//   { id: "all", name: "All Tutoring", icon: "📚" },
//   { id: "school", name: "School Subjects", icon: "🎒" },
//   { id: "maths", name: "Maths & Science", icon: "🔬" },
//   { id: "languages", name: "Languages", icon: "🗣️" },
//   { id: "online", name: "Online Tutoring", icon: "💻" },
//   { id: "exam", name: "Exam Preparation", icon: "🎯" },
//   { id: "skills", name: "Skills & Hobbies", icon: "🎨" }
// ];

// const services = [
//   {
//     id: 1,
//     category: "school",
//     title: "Primary School Tutor",
//     description: "Support with homework, foundational concepts and school subjects.",
//     icon: "🎒",
//     price: 400,
//     unit: "per hour",
//     level: "Classes 1–5"
//   },
//   {
//     id: 2,
//     category: "maths",
//     title: "Maths & Science Tutor",
//     description: "Concept-focused learning, practice questions and revision.",
//     icon: "🧮",
//     price: 500,
//     unit: "per hour",
//     level: "Classes 6–10"
//   },
//   {
//     id: 3,
//     category: "languages",
//     title: "English Language Tutor",
//     description: "Grammar, reading, writing and spoken English practice.",
//     icon: "📖",
//     price: 350,
//     unit: "per hour",
//     level: "All levels"
//   },
//   {
//     id: 4,
//     category: "online",
//     title: "Online Personal Tutoring",
//     description: "One-to-one learning sessions from the comfort of home.",
//     icon: "💻",
//     price: 300,
//     unit: "per hour",
//     level: "Flexible levels"
//   },
//   {
//     id: 5,
//     category: "exam",
//     title: "Exam Preparation",
//     description: "Revision plans, mock questions and exam practice sessions.",
//     icon: "🎯",
//     price: 600,
//     unit: "per hour",
//     level: "Classes 9–12"
//   },
//   {
//     id: 6,
//     category: "skills",
//     title: "Art & Creative Classes",
//     description: "Explore drawing, painting and beginner creative skills.",
//     icon: "🎨",
//     price: 350,
//     unit: "per hour",
//     level: "Beginners"
//   },
//   {
//     id: 7,
//     category: "school",
//     title: "Middle School Tutor",
//     description: "Guided practice and subject support for everyday schoolwork.",
//     icon: "✏️",
//     price: 450,
//     unit: "per hour",
//     level: "Classes 6–8"
//   },
//   {
//     id: 8,
//     category: "maths",
//     title: "Advanced Maths Coaching",
//     description: "Practice-based support for algebra and problem solving.",
//     icon: "📐",
//     price: 550,
//     unit: "per hour",
//     level: "Classes 9–12"
//   }
// ];

// const packageImages = {
//   1: "/images/packages/primary-school-tutor.png",
//   2: "/images/packages/maths-science.png",
//   3: "/images/packages/language-learning.png",
//   4: "/images/packages/online-coaching.png",
//   5: "/images/packages/exam-preparation.png",
//   6: "/images/packages/art-creative%20class.png",
//   7: "/images/packages/middle-school-tutor.png",
//   8: "/images/packages/advanced-math.png"
// };


// // Banner images
// const banners = [
//   {
//     image: "public/images/education-tutoring.png",
//     title: "Education & Tutoring"
//   },
//   {
//     image: "public/images/skills-hobbies.png",
//     title: "Skills & Hobbies"
//   },
//   {
//     image: "public/images/exam-paper.png",
//     title: "Exam Preparation"
//   },
//   {
//     image: "public/images/online-tutoring.png",
//     title: "Online Tutoring"
//   },
//   {
//     image: "public/images/language-learning.png",
//     title: "Language Learning"
//   },
//   {
//     image: "public/images/math-science.png",
//     title: "Maths & Science"
//   }
// ];

// // HTML elements
// const categoryList = document.getElementById("categoryList");
// const offersGrid = document.getElementById("offersGrid");
// const offersTitle = document.getElementById("offersTitle");
// const offersDescription = document.getElementById("offersDescription");
// const offerCount = document.getElementById("offerCount");
// const cartItem = document.getElementById("cartItem");
// const cartPrice = document.getElementById("cartPrice");
// const toast = document.getElementById("toast");

// let activeCategory = "all";
// let selectedServices = [];
// let activeBanner = 0;
// let toastTimer;

// // Show notification
// function showToast(message) {
//   if (!toast) return;

//   toast.textContent = message;
//   toast.classList.add("show");

//   clearTimeout(toastTimer);

//   toastTimer = setTimeout(() => {
//     toast.classList.remove("show");
//   }, 2800);
// }

// // Calculate total price
// function getTotalPrice() {
//   return selectedServices.reduce(
//     (total, service) => total + service.price,
//     0
//   );
// }

// // Update selected packages summary
// function updateCart() {
//   if (cartItem) {
//     if (selectedServices.length === 0) {
//       cartItem.textContent = "No packages selected";
//     } else {
//       cartItem.textContent = selectedServices
//         .map(service => service.title)
//         .join(", ");
//     }
//   }

//   if (cartPrice) {
//     cartPrice.textContent = `₹${getTotalPrice()}`;
//   }

//   const viewCart = document.getElementById("viewCart");

//   if (viewCart) {
//     viewCart.setAttribute(
//       "aria-label",
//       `Continue with ${selectedServices.length} selected packages`
//     );
//   }
// }

// // Render category buttons
// function renderCategories() {
//   if (!categoryList) return;

//   categoryList.innerHTML = categories.map(category => `
//     <button
//       type="button"
//       class="category-item ${
//         category.id === activeCategory ? "active" : ""
//       }"
//       data-category="${category.id}"
//       aria-pressed="${category.id === activeCategory}"
//     >
//       <span class="category-icon" aria-hidden="true">
//         ${category.icon}
//       </span>
//       <span class="category-name">${category.name}</span>
//     </button>
//   `).join("");

//   categoryList.querySelectorAll("[data-category]").forEach(button => {
//     button.addEventListener("click", () => {
//       activeCategory = button.dataset.category;

//       renderCategories();
//       renderServices();
//     });
//   });
// }

// // Render service cards
// function renderServices() {
//   if (!offersGrid) return;

//   const visibleServices = activeCategory === "all"
//     ? services
//     : services.filter(
//         service => service.category === activeCategory
//       );

//   const category = categories.find(
//     item => item.id === activeCategory
//   );

//   if (offersTitle) {
//     offersTitle.textContent = activeCategory === "all"
//       ? "Popular tutoring options"
//       : category.name;
//   }

//   if (offersDescription) {
//     offersDescription.textContent =
//       "Explore tutoring options and indicative prices.";
//   }

//   if (offerCount) {
//     offerCount.textContent = `${visibleServices.length} OPTIONS`;
//   }

//   if (visibleServices.length === 0) {
//     offersGrid.innerHTML = "<p>No services found in this category.</p>";
//     return;
//   }

//   offersGrid.innerHTML = visibleServices.map(service => {
//     const isSelected = selectedServices.some(
//       item => item.id === service.id
//     );

//     return `
//       <article class="offer-card ${
//         isSelected ? "selected" : ""
//       }">
//         <div class="offer-visual">
//           <span class="offer-emoji" aria-hidden="true">
//             ${service.icon}
//           </span>
//         </div>

        
// <div class="offer-visual">
//   <img
//     class="offer-image"
//     src="${packageImages[service.id] || '/images/education-tutoring.png'}"
//     alt="${service.title}"
//     loading="lazy"
//   >
// </div>


//           <div class="offer-bottom">
//             <span class="offer-price">₹${service.price}</span>

//             <button
//               type="button"
//               class="book-button ${
//                 isSelected ? "selected" : ""
//               }"
//               data-service-id="${service.id}"
//               aria-pressed="${isSelected}"
//             >
//               ${isSelected ? "Added ✓ (Remove)" : "Add package +"}
//             </button>
//           </div>
//         </div>
//       </article>
//     `;
//   }).join("");

//   // Package selection
//   offersGrid.querySelectorAll("[data-service-id]").forEach(button => {
//     button.addEventListener("click", () => {
//       const serviceId = Number(button.dataset.serviceId);

//       const service = services.find(
//         item => item.id === serviceId
//       );

//       if (service) {
//         selectService(service);
//       }
//     });
//   });
// }

// // Select or remove multiple packages
// function selectService(service) {
//   const alreadySelected = selectedServices.some(
//     item => item.id === service.id
//   );

//   if (alreadySelected) {
//     selectedServices = selectedServices.filter(
//       item => item.id !== service.id
//     );

//     showToast(`${service.title} removed.`);
//   } else {
//     selectedServices.push(service);

//     showToast(`${service.title} added.`);
//   }

//   updateCart();
//   renderServices();
// }

// // Render banner image
// function renderBanner() {
//   const banner = banners[activeBanner];
//   const slider = document.getElementById("bannerSlider");

//   if (!slider || !banner) return;

//   slider.style.backgroundImage = `url("${banner.image}")`;
//   slider.style.backgroundSize = "cover";
//   slider.style.backgroundPosition = "center center";
//   slider.style.backgroundRepeat = "no-repeat";

//   slider.classList.add("image-banner");

//   // Hide overlay text because the images contain text already
//   const kicker = document.getElementById("bannerKicker");
//   const title = document.getElementById("bannerTitle");
//   const description = document.getElementById("bannerDescription");

//   if (kicker) kicker.textContent = "";
//   if (title) title.textContent = "";
//   if (description) description.textContent = "";

//   const slideCount = document.getElementById("slideCount");

//   if (slideCount) {
//     slideCount.textContent =
//       `${String(activeBanner + 1).padStart(2, "0")} / ${
//         String(banners.length).padStart(2, "0")
//       }`;
//   }
// }

// // Change banner
// function changeBanner(direction) {
//   activeBanner =
//     (activeBanner + direction + banners.length) % banners.length;

//   renderBanner();
// }

// const prevBanner = document.getElementById("prevBanner");
// const nextBanner = document.getElementById("nextBanner");

// if (prevBanner) {
//   prevBanner.addEventListener("click", () => changeBanner(-1));
// }

// if (nextBanner) {
//   nextBanner.addEventListener("click", () => changeBanner(1));
// }

// // Explore classes button
// const exploreOffer = document.getElementById("exploreOffer");

// if (exploreOffer) {
//   exploreOffer.addEventListener("click", () => {
//     const offersSection = document.getElementById("offersSection");

//     if (offersSection) {
//       offersSection.scrollIntoView({
//         behavior: "smooth",
//         block: "start"
//       });
//     }
//   });
// }

// // Continue to booking with all selected packages
// const viewCart = document.getElementById("viewCart");

// if (viewCart) {
//   viewCart.addEventListener("click", () => {
//     if (selectedServices.length === 0) {
//       showToast("Please select at least one package.");
//       return;
//     }

//     const bookingData = {
//       category: "Education & Tutoring",
//       services: selectedServices.map(service => ({
//         id: service.id,
//         name: service.title,
//         category: service.category,
//         price: service.price,
//         unit: service.unit,
//         level: service.level
//       })),
//       totalPrice: getTotalPrice(),
//       providerStatus: "sample",
//       bookingStatus: "not_confirmed"
//     };

//     try {
//       sessionStorage.setItem(
//         "nearnestEducationBooking",
//         JSON.stringify(bookingData)
//       );

//       window.location.href = "booking.html";
//     } catch (error) {
//       showToast("Unable to continue. Please try again.");
//     }
//   });
// }

// // Initial page setup
// renderCategories();
// renderServices();
// updateCart();
// renderBanner();

