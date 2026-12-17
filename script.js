
// ========================================
// NEARNEST SERVICE CATEGORIES
// ========================================

const categories = [
    {
        name: "Beauty & Spa",
        keywords: ["beauty", "spa", "facial", "salon", "massage"]
    },
    {
        name: "Education & Tutoring",
        keywords: ["education", "tutor", "teacher", "tuition", "study"]
    },
    {
        name: "Housekeeping",
        keywords: ["housekeeping", "cleaning", "cleaner", "home cleaning"]
    },
    {
        name: "Electrical Services",
        keywords: ["electrician", "electrical", "wiring", "fan", "light"]
    },
    {
        name: "Plumbing",
        keywords: ["plumber", "plumbing", "tap", "pipe", "leakage"]
    },
    {
        name: "Tech Repair Services",
        keywords: ["tech", "repair", "computer", "laptop", "mobile"]
    }
];

// ========================================
// HTML ELEMENTS
// ========================================

const serviceCards = document.querySelectorAll(".service-card");
const serviceMessage = document.getElementById("serviceMessage");

const headerLocation = document.getElementById("headerLocation");
const mainLocation = document.getElementById("mainLocation");

const headerSearch = document.getElementById("headerSearch");
const mainSearch = document.getElementById("mainSearch");

const headerSearchForm = document.getElementById("headerSearchForm");
const mainSearchForm = document.getElementById("mainSearchForm");

const searchResult = document.getElementById("searchResult");
const resultHeading = document.getElementById("resultHeading");
const resultDescription = document.getElementById("resultDescription");

const closeResult = document.getElementById("closeResult");
const menuButton = document.getElementById("menuButton");
const profileButton = document.getElementById("profileButton");


// ========================================
// LOAD CATEGORIES FROM SUPABASE
// ========================================

async function loadCategoriesFromSupabase() {

    if (typeof supabaseClient === "undefined") {
        console.warn("Supabase client is not available.");
        return;
    }

    try {

        const { data, error } = await supabaseClient
            .from("categories")
            .select("id, name, slug")
            .eq("is_active", true);

        if (error) {
            console.error("Category loading error:", error.message);
            return;
        }

        if (!data || data.length === 0) {
            console.log("No active categories found in database.");
            return;
        }

        data.forEach((dbCategory) => {

            const alreadyExists = categories.some((category) =>
                category.name.toLowerCase() === dbCategory.name.toLowerCase()
            );

            if (!alreadyExists) {
                categories.push({
                    id: dbCategory.id,
                    name: dbCategory.name,
                    slug: dbCategory.slug,
                    keywords: [
                        dbCategory.name.toLowerCase(),
                        dbCategory.slug ? dbCategory.slug.replace(/-/g, " ") : ""
                    ]
                });
            }

        });

        console.log("Homepage categories loaded from Supabase:", data);

    } catch (error) {
        console.error("Unable to load categories:", error);
    }
}

loadCategoriesFromSupabase();


// ========================================
// LOCATION SELECTORS
// ========================================

if (headerLocation && mainLocation) {

    headerLocation.addEventListener("change", () => {
        mainLocation.value = headerLocation.value;
    });

    mainLocation.addEventListener("change", () => {
        headerLocation.value = mainLocation.value;
    });

}


// ========================================
// CATEGORY CARD CLICK INTERACTION
// ========================================

serviceCards.forEach((card) => {

    card.addEventListener("click", () => {

        const service = card.dataset.service;

        serviceCards.forEach((item) => {
            item.classList.toggle("active", item === card);
        });

        if (serviceMessage) {
            serviceMessage.textContent =
                `${service} selected. Detailed listings will be added in Part 2.`;
        }

        if (searchResult) {
            searchResult.hidden = true;
        }

    });

});


// ========================================
// SEARCH FUNCTION
// ========================================

function searchService(query) {

    const searchTerm = query.trim().toLowerCase();

    const locationName =
        (mainLocation && mainLocation.value) ||
        (headerLocation && headerLocation.value) ||
        "your selected location";

    if (!searchTerm) {

        if (resultHeading && resultDescription && searchResult) {

            resultHeading.textContent = "Search for a service";

            resultDescription.textContent =
                "Try electrician, plumbing, tutor, beauty, cleaning or laptop repair.";

            searchResult.hidden = false;

        } else if (serviceMessage) {

            serviceMessage.textContent =
                "Please enter a service to search.";

        }

        return;
    }

    const matches = categories.filter((category) => {

        return category.name.toLowerCase().includes(searchTerm) ||

            category.keywords.some((keyword) =>
                keyword &&
                (
                    keyword.includes(searchTerm) ||
                    searchTerm.includes(keyword)
                )
            );

    });

    if (searchResult) {
        searchResult.hidden = false;
    }

    if (matches.length > 0) {

        const matchedNames = matches.map((item) => item.name);

        if (resultHeading) {
            resultHeading.textContent = matches.length === 1
                ? matches[0].name
                : "Matching services";
        }

        if (resultDescription) {

            resultDescription.textContent =
                `${matchedNames.join(", ")} · Location: ${locationName}. ` +
                "Provider listings will be added in Part 2.";

        }

        serviceCards.forEach((card) => {

            card.classList.toggle(
                "active",
                matchedNames.includes(card.dataset.service)
            );

        });

        if (serviceMessage) {
            serviceMessage.textContent =
                `Matching services: ${matchedNames.join(", ")}`;
        }

    } else {

        if (resultHeading) {
            resultHeading.textContent = "No matching category found";
        }

        if (resultDescription) {

            resultDescription.textContent =
                "Try beauty, tutor, electrician, plumber, cleaning, computer or mobile repair.";

        }

        if (serviceMessage) {
            serviceMessage.textContent = "No matching category found. Try another search.";
        }

    }

    if (searchResult) {

        searchResult.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    }

}


// ========================================
// HEADER SEARCH
// ========================================


// ========================================
// HEADER SEARCH
// ========================================

if (headerSearchForm && headerSearch) {

    // Search when Enter is pressed
    headerSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (mainSearch) {
            mainSearch.value = headerSearch.value;
        }

        searchService(headerSearch.value);
    });

    // Search while typing
    headerSearch.addEventListener("input", () => {
        searchService(headerSearch.value);
    });
}



// ========================================
// MAIN SEARCH
// ========================================

if (mainSearchForm) {

    mainSearchForm.addEventListener("submit", (event) => {

        event.preventDefault();

        if (headerSearch) {
            headerSearch.value = mainSearch.value;
        }

        searchService(mainSearch.value);

    });

}


// ========================================
// BACK TO HOMEPAGE
// ========================================

if (closeResult) {

    closeResult.addEventListener("click", () => {

        if (searchResult) {
            searchResult.hidden = true;
        }

        serviceCards.forEach((card) => {
            card.classList.remove("active");
        });

        if (serviceMessage) {

            serviceMessage.textContent =
                "Select a category to explore services.";

        }

        if (headerSearch) {
            headerSearch.value = "";
        }

        if (mainSearch) {
            mainSearch.value = "";
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}


// ========================================
// MENU BUTTON
// ========================================

if (menuButton) {

    menuButton.addEventListener("click", () => {

        const servicesSection = document.getElementById("services");

        if (servicesSection) {

            servicesSection.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }

    });

}


// ========================================
// PROFILE BUTTON
// ========================================

if (profileButton) {

    profileButton.addEventListener("click", () => {

        if (resultHeading) {
            resultHeading.textContent = "NearNest Profile";
        }

        if (resultDescription) {

            resultDescription.textContent =
                "Customer and provider accounts will be added in a later phase.";

        }

        if (searchResult) {

            searchResult.hidden = false;

            searchResult.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });

        } else if (serviceMessage) {

            serviceMessage.textContent =
                "Customer and provider accounts will be added in a later phase.";

        }

    });

}
