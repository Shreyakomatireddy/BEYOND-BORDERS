// ==========================================
// BEYOND BORDERS - MAIN JAVASCRIPT
// ==========================================


// ==========================================
// 1. JAVA BACKEND URLS
// ==========================================

const SESSION_URL =
    "http://127.0.0.1:8081/BeyondBorders/SessionServlet";

const LOGOUT_URL =
    "http://127.0.0.1:8081/BeyondBorders/LogoutServlet";


// ==========================================
// 2. CHECK LOGIN SESSION
// ==========================================

async function checkLoginSession() {

    try {

        const response = await fetch(SESSION_URL, {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Session request failed");
        }

        return await response.json();

    } catch (error) {

        console.error("Session check failed:", error);

        return {
            loggedIn: false
        };

    }

}


// ==========================================
// 3. UPDATE NAVIGATION BASED ON LOGIN
// ==========================================

async function updateNavigation() {

    const loginLink = document.getElementById("loginLink");

    const joinUsButton = document.getElementById("joinUsButton");

    const welcomeUser = document.getElementById("welcomeUser");

    const welcomeUserName = document.getElementById("welcomeUserName");

    const myBookingsLink = document.getElementById("myBookingsLink");

    const logoutLink = document.getElementById("logoutLink");


    const data = await checkLoginSession();


    if (data.loggedIn) {

        // Hide Login and Join Us

        if (loginLink) {
            loginLink.style.display = "none";
        }

        if (joinUsButton) {
            joinUsButton.style.display = "none";
        }


        // Display customer name

        if (welcomeUser) {
            welcomeUser.style.display = "block";
        }

        if (welcomeUserName) {

            welcomeUserName.textContent =
                "Welcome, " + (data.name || "Customer") + "!";

            welcomeUserName.href = "#";

        }


        // Display My Bookings

        if (myBookingsLink) {
            myBookingsLink.style.display = "block";
        }


        // Display Logout

        if (logoutLink) {
            logoutLink.style.display = "block";
        }

    } else {

        // Show Login and Join Us

        if (loginLink) {
            loginLink.style.display = "block";
        }

        if (joinUsButton) {
            joinUsButton.style.display = "inline-block";
        }


        // Hide customer information

        if (welcomeUser) {
            welcomeUser.style.display = "none";
        }

        if (myBookingsLink) {
            myBookingsLink.style.display = "none";
        }

        if (logoutLink) {
            logoutLink.style.display = "none";
        }

    }

}


// ==========================================
// 4. DOM CONTENT LOADED
// ==========================================

document.addEventListener("DOMContentLoaded", function () {


    // ==========================================
    // 4.1 NAVIGATION ACTIVE PAGE
    // ==========================================

    const currentPage =
        window.location.pathname.split("/").pop() || "index.html";

    const navLinks = document.querySelectorAll(".nav-links a");

    navLinks.forEach(function (link) {

        const linkPage = link.getAttribute("href");

        if (linkPage === currentPage) {
            link.classList.add("active");
        }

    });


    // ==========================================
    // 4.2 UPDATE CUSTOMER NAVBAR
    // ==========================================

    updateNavigation();


    // ==========================================
    // 5. MOBILE NAVIGATION
    // ==========================================

    const navbar = document.querySelector(".navbar");

    const navMenu = document.querySelector(".nav-links");

    if (navbar && navMenu) {

        const menuButton = document.createElement("button");

        menuButton.type = "button";

        menuButton.className = "menu-toggle";

        menuButton.innerHTML = "☰";

        menuButton.setAttribute("aria-label", "Toggle navigation");

        navbar.insertBefore(menuButton, navMenu);

        menuButton.addEventListener("click", function () {

            navMenu.classList.toggle("show-menu");

            menuButton.innerHTML =
                navMenu.classList.contains("show-menu") ? "✕" : "☰";

        });


        navMenu.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                navMenu.classList.remove("show-menu");

                menuButton.innerHTML = "☰";

            });

        });

    }


    // ==========================================
    // 6. PACKAGE SEARCH FROM HOMEPAGE
    // ==========================================

    const searchForm = document.querySelector(".search-form");

    if (searchForm) {

        searchForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const searchInput =
                searchForm.querySelector('input[name="destination"]');

            if (!searchInput || searchInput.value.trim() === "") {

                alert("Please enter a destination.");

                return;

            }

            const searchValue = searchInput.value.trim();

            window.location.href =
                "packages.html?search=" + encodeURIComponent(searchValue);

        });

    }


    // ==========================================
    // 7. PACKAGE FILTER
    // ==========================================

    const packageCards = document.querySelectorAll(".package-card");

    const packageSearch = document.querySelector("#packageSearch");

    const params = new URLSearchParams(window.location.search);

    const searchValue = params.get("search");


    if (packageSearch && searchValue) {

        packageSearch.value = searchValue;

    }


    function filterPackages(searchText) {

        let found = false;

        packageCards.forEach(function (card) {

            const packageName = card.textContent.toLowerCase();

            if (packageName.includes(searchText.toLowerCase())) {

                card.style.display = "";

                found = true;

            } else {

                card.style.display = "none";

            }

        });

        if (!found && searchText !== "") {

            console.log("No matching package found.");

        }

    }


    if (packageSearch && packageCards.length > 0) {

        if (searchValue) {

            filterPackages(searchValue);

        }

        packageSearch.addEventListener("input", function () {

            filterPackages(packageSearch.value.trim());

        });

    }


    // ==========================================
    // 8. CONTACT FORM
    // ==========================================

    const contactForm = document.querySelector(".contact-form");

    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const name = contactForm.querySelector('[name="name"]');

            const email = contactForm.querySelector('[name="email"]');

            const message = contactForm.querySelector('[name="message"]');


            if (!name || !email || !message) {

                alert("Please check your contact form fields.");

                return;

            }


            if (
                name.value.trim() === "" ||
                email.value.trim() === "" ||
                message.value.trim() === ""
            ) {

                alert("Please fill in all required fields.");

                return;

            }


            alert(
                "Thank you, " + name.value.trim() +
                "! Your message has been received."
            );

            contactForm.reset();

        });

    }


    // ==========================================
    // 9. BOOKING BUTTONS
    // ==========================================

    const bookingButtons = document.querySelectorAll(".package-btn");

    bookingButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const packageCard = button.closest(".package-card");

            if (packageCard) {

                const packageName = packageCard.querySelector("h3");

                if (packageName) {

                    localStorage.setItem(
                        "selectedPackage",
                        packageName.textContent.trim()
                    );

                }

            }

        });

    });


    // ==========================================
    // 10. CUSTOMER LOGOUT
    // ==========================================

    const logoutButton = document.getElementById("customerLogout");

    if (logoutButton) {

        logoutButton.addEventListener("click", async function (event) {

            event.preventDefault();

            try {

                const response = await fetch(LOGOUT_URL, {
                    method: "POST",
                    credentials: "include"
                });

                if (!response.ok) {

                    throw new Error("Logout request failed");

                }

                const result = await response.json();

                if (result.success) {

                    alert("You have logged out successfully.");

                    window.location.href = "index.html";

                } else {

                    alert("Unable to logout. Please try again.");

                }

            } catch (error) {

                console.error("Logout failed:", error);

                alert("Unable to logout. Please try again.");

            }

        });

    }


    // ==========================================
    // 11. LOGIN CHECK FOR BOOKING AND MY BOOKINGS
    // ==========================================

    const bookingLinks = document.querySelectorAll(
        'a[href="booking.html"], a[href="my-bookings.html"]'
    );

    bookingLinks.forEach(function (link) {

        link.addEventListener("click", async function (event) {

            event.preventDefault();

            const data = await checkLoginSession();

            if (data.loggedIn) {

                window.location.href = link.href;

            } else {

                alert("Please login first to continue.");

                window.location.href = "login.html";

            }

        });

    });


    // ==========================================
    // 12. JAVA REGISTRATION FORM
    // ==========================================

    // Registration form submits directly to RegisterServlet.
    // Do not prevent its default form submission.

});


// ==========================================
// 13. PACKAGE DETAILS
// ==========================================

const packageData = {

    goa: {

        name: "Goa Beach Escape",

        image: "images/goa.jpg",

        description: "Experience the beautiful beaches, exciting nightlife and relaxing atmosphere of Goa.",

        duration: "3 Days / 2 Nights",

        price: "₹7,999",

        highlights: [

            "Explore famous Goa beaches",
            "Enjoy beautiful sunset views",
            "Visit popular tourist attractions",
            "Experience local shopping"

        ],

        includes: [

            "Hotel accommodation",
            "Daily breakfast",
            "Sightseeing",
            "Local transportation"

        ]

    },


    kerala: {

        name: "Kerala Nature Retreat",

        image: "images/kerala.jpg",

        description: "Discover the beauty of Kerala with its green landscapes, peaceful backwaters and beautiful nature.",

        duration: "4 Days / 3 Nights",

        price: "₹11,999",

        highlights: [

            "Explore Munnar tea gardens",
            "Enjoy Kerala backwaters",
            "Visit beautiful waterfalls",
            "Experience Kerala culture"

        ],

        includes: [

            "Hotel accommodation",
            "Daily breakfast",
            "Sightseeing",
            "Transportation"

        ]

    },


    manali: {

        name: "Manali Mountain Adventure",

        image: "images/manali.jpg",

        description: "Enjoy the mountains, snow-covered landscapes and peaceful valleys of beautiful Manali.",

        duration: "5 Days / 4 Nights",

        price: "₹14,999",

        highlights: [

            "Explore Solang Valley",
            "Visit beautiful mountain locations",
            "Enjoy scenic viewpoints",
            "Experience local markets"

        ],

        includes: [

            "Hotel accommodation",
            "Daily breakfast",
            "Sightseeing",
            "Local transportation"

        ]

    },


    dubai: {

        name: "Dubai Luxury Experience",

        image: "images/dubai.jpg",

        description: "Explore the modern attractions, shopping destinations and iconic architecture of Dubai.",

        duration: "5 Days / 4 Nights",

        price: "₹39,999",

        highlights: [

            "Visit Burj Khalifa",
            "Explore Dubai Mall",
            "Enjoy desert safari",
            "Experience Dubai city tour"

        ],

        includes: [

            "Hotel accommodation",
            "Daily breakfast",
            "Sightseeing",
            "Airport transfers"

        ]

    },


    bali: {

        name: "Bali Tropical Paradise",

        image: "images/bali.jpg",

        description: "Relax in Bali's tropical paradise with beautiful beaches, temples and stunning landscapes.",

        duration: "5 Days / 4 Nights",

        price: "₹34,999",

        highlights: [

            "Explore Bali beaches",
            "Visit beautiful temples",
            "Enjoy scenic waterfalls",
            "Experience local culture"

        ],

        includes: [

            "Hotel accommodation",
            "Daily breakfast",
            "Sightseeing",
            "Local transportation"

        ]

    }

};


// ==========================================
// 14. DISPLAY SELECTED PACKAGE
// ==========================================

const detailName = document.getElementById("detailName");

if (detailName) {

    const params = new URLSearchParams(window.location.search);

    const selectedPackage = params.get("package");

    const selectedData = packageData[selectedPackage];


    if (selectedData) {

        document.title = selectedData.name + " | Beyond Borders";

        document.getElementById("detailName").textContent =
            selectedData.name;

        document.getElementById("detailImage").src =
            selectedData.image;

        document.getElementById("detailDescription").textContent =
            selectedData.description;

        document.getElementById("detailDuration").textContent =
            selectedData.duration;

        document.getElementById("detailPrice").textContent =
            selectedData.price;


        // DISPLAY HIGHLIGHTS

        const highlights = document.getElementById("detailHighlights");

        if (highlights) {

            highlights.innerHTML = "";

            selectedData.highlights.forEach(function (item) {

                const li = document.createElement("li");

                li.textContent = item;

                highlights.appendChild(li);

            });

        }


        // DISPLAY INCLUDED FACILITIES

        const includes = document.getElementById("detailIncludes");

        if (includes) {

            includes.innerHTML = "";

            selectedData.includes.forEach(function (item) {

                const li = document.createElement("li");

                li.textContent = item;

                includes.appendChild(li);

            });

        }


        // BOOK PACKAGE BUTTON

        const bookButton = document.getElementById("bookPackage");

        if (bookButton) {

            bookButton.addEventListener("click", function () {

                localStorage.setItem(
                    "selectedPackage",
                    selectedPackage
                );

            });

        }

    } else {

        detailName.textContent = "Package Not Found";

        document.getElementById("detailDescription").textContent =
            "Please return to our packages page and select a valid package.";

    }

}