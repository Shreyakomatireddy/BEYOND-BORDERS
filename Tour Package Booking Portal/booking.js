// ==========================================
// BEYOND BORDERS - BOOKING JAVASCRIPT
// ==========================================


// ==========================================
// 1. JAVA BACKEND URLS
// ==========================================

// Different variable names to avoid conflict with script.js

const BB_SESSION_URL =
    "http://127.0.0.1:8081/BeyondBorders/SessionServlet";

const BB_BOOKING_URL =
    "http://127.0.0.1:8081/BeyondBorders/BookingServlet";

const BB_MY_BOOKINGS_URL =
    "http://127.0.0.1:8081/BeyondBorders/MyBookingsServlet";

const BB_ADMIN_LOGIN_URL =
    "http://127.0.0.1:8081/BeyondBorders/AdminLoginServlet";

const BB_ADMIN_DASHBOARD_URL =
    "http://127.0.0.1:8081/BeyondBorders/AdminDashboardServlet";

const BB_ADMIN_BOOKINGS_URL =
    "http://127.0.0.1:8081/BeyondBorders/AdminBookingsServlet";


// ==========================================
// 2. GET CUSTOMER SESSION FROM JAVA
// ==========================================

async function getCustomerSession() {

    try {

        const response = await fetch(BB_SESSION_URL, {

            method: "GET",

            credentials: "include"

        });

        if (!response.ok) {

            throw new Error("Session request failed");

        }

        const user = await response.json();

        return user.loggedIn ? user : null;

    } catch (error) {

        console.error("Session error:", error);

        return null;

    }

}


// ==========================================
// 3. PACKAGE PRICES
// ==========================================

const bookingPackagePrices = {

    "Goa": 7999,
    "Kerala": 11999,
    "Manali": 14999,
    "Dubai": 39999,
    "Bali": 34999

};


// ==========================================
// 4. PACKAGE NAMES
// ==========================================

const bookingPackageNames = {

    goa: "Goa",
    kerala: "Kerala",
    manali: "Manali",
    dubai: "Dubai",
    bali: "Bali"

};


// ==========================================
// 5. MAIN DOCUMENT LOADED
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {


    // ==========================================
    // 5.1 CHECK CUSTOMER LOGIN
    // ==========================================

    const currentPage = window.location.pathname;

    const isBookingPage =
        currentPage.endsWith("/booking.html");

    const isMyBookingsPage =
        currentPage.endsWith("/my-bookings.html");

    let currentUser = null;

    if (isBookingPage || isMyBookingsPage) {

        currentUser = await getCustomerSession();

        if (!currentUser) {

            alert("Please login first to continue.");

            window.location.href = "login.html";

            return;

        }

    }


    // ==========================================
    // 6. BOOKING FORM
    // ==========================================

    const bookingForm = document.getElementById("bookingForm");

    if (bookingForm) {


        // --------------------------------------
        // PREFILL CUSTOMER DETAILS
        // --------------------------------------

        const nameInput =
            document.getElementById("fullName");

        const emailInput =
            document.getElementById("email");

        if (nameInput && currentUser) {

            nameInput.value = currentUser.name;

        }

        if (emailInput && currentUser) {

            emailInput.value = currentUser.email;

        }


        // --------------------------------------
        // SELECT PACKAGE FROM PREVIOUS PAGE
        // --------------------------------------

        const selectedPackage =
            localStorage.getItem("selectedPackage");

        const destinationSelect =
            document.getElementById("destination");

        if (selectedPackage && destinationSelect) {

            const packageValue =
                bookingPackageNames[selectedPackage.toLowerCase()];

            if (packageValue) {

                destinationSelect.value = packageValue;

            }

        }


        // --------------------------------------
        // SET MINIMUM TRAVEL DATE
        // --------------------------------------

        const travelDateInput =
            document.getElementById("travelDate");

        if (travelDateInput) {

            const today = new Date();

            const year = today.getFullYear();

            const month =
                String(today.getMonth() + 1).padStart(2, "0");

            const day =
                String(today.getDate()).padStart(2, "0");

            travelDateInput.min =
                year + "-" + month + "-" + day;

        }


        // ==========================================
        // 6.1 SUBMIT BOOKING TO JAVA BACKEND
        // ==========================================

        bookingForm.addEventListener("submit", async function (event) {

            event.preventDefault();


            // VERIFY CUSTOMER SESSION

            const user = await getCustomerSession();

            if (!user) {

                alert("Your session has expired. Please login again.");

                window.location.href = "login.html";

                return;

            }


            // GET FORM VALUES

            const name =
                document.getElementById("fullName").value.trim();

            const email =
                document.getElementById("email").value.trim();

            const phone =
                document.getElementById("phone").value.trim();

            const destination =
                document.getElementById("destination").value;

            const travelDate =
                document.getElementById("travelDate").value;

            const travellers =
                document.getElementById("travellers").value;

            const requests =
                document.getElementById("requests").value.trim();


            // VALIDATION

            if (
                name === "" ||
                email === "" ||
                phone === "" ||
                destination === "" ||
                travelDate === "" ||
                travellers === ""
            ) {

                alert("Please fill in all required fields.");

                return;

            }


            // EMAIL VALIDATION

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

                alert("Please enter a valid email address.");

                return;

            }


            // PHONE VALIDATION

            if (!/^[0-9]{10}$/.test(phone)) {

                alert("Please enter a valid 10-digit phone number.");

                return;

            }


            // TRAVELLER VALIDATION

            if (
                Number(travellers) < 1 ||
                Number(travellers) > 20
            ) {

                alert("Please select between 1 and 20 travellers.");

                return;

            }


            // CHECK TRAVEL DATE

            const selectedDate =
                new Date(travelDate + "T00:00:00");

            const today = new Date();

            today.setHours(0, 0, 0, 0);

            if (selectedDate < today) {

                alert("Please select a future travel date.");

                return;

            }


            // CHECK DESTINATION

            const price = bookingPackagePrices[destination];

            if (!price) {

                alert("Please select a valid destination.");

                return;

            }


            // ==========================================
            // 6.2 SEND BOOKING TO JAVA SERVLET
            // ==========================================

            try {

                const bookingData = new URLSearchParams();

                bookingData.append("destination", destination);

                bookingData.append("travelDate", travelDate);

                bookingData.append("travellers", travellers);


                const response = await fetch(BB_BOOKING_URL, {

                    method: "POST",

                    credentials: "include",

                    headers: {

                        "Content-Type":
                            "application/x-www-form-urlencoded"

                    },

                    body: bookingData.toString()

                });


                const result = await response.json();


                if (!response.ok || !result.success) {

                    alert(
                        result.message ||
                        "Booking failed. Please try again."
                    );

                    return;

                }


                // ==========================================
                // 6.3 SAVE MYSQL BOOKING DETAILS
                // ==========================================

                const booking = {

                    bookingId: "BB" + result.bookingId,

                    userId: user.userId,

                    name: user.name,

                    email: user.email,

                    phone: phone,

                    destination: result.destination,

                    travelDate: travelDate,

                    travellers: Number(travellers),

                    requests: requests,

                    amount: result.amount,

                    status: result.status,

                    bookingDate: new Date().toISOString()

                };


                localStorage.setItem(
                    "bbLatestBooking",
                    JSON.stringify(booking)
                );


                localStorage.removeItem("selectedPackage");


                alert("Your booking has been confirmed!");

                window.location.href = "booking-success.html";


            } catch (error) {

                console.error("Booking error:", error);

                alert(
                    "Unable to connect to the booking server. Please try again."
                );

            }

        });

    }


    // ==========================================
    // 7. BOOKING SUCCESS PAGE
    // ==========================================

    const bookingReference =
        document.getElementById("bookingReference");

    if (bookingReference) {

        let latestBooking = null;

        try {

            latestBooking = JSON.parse(
                localStorage.getItem("bbLatestBooking")
            );

        } catch (error) {

            latestBooking = null;

        }


        if (latestBooking) {

            bookingReference.textContent =
                latestBooking.bookingId;

        } else {

            bookingReference.textContent =
                "No booking found";

        }

    }


    // ==========================================
    // 8. MY BOOKINGS - FETCH FROM MYSQL
    // ==========================================

    const bookingList =
        document.getElementById("bookingList");

    if (bookingList) {

        async function loadMyBookings() {

            const emptyMessage =
                document.querySelector(".empty-bookings");

            try {

                bookingList.innerHTML =
                    "<p>Loading your bookings...</p>";


                // CHECK CUSTOMER SESSION

                const currentUser = await getCustomerSession();

                if (!currentUser) {

                    alert("Please login to view your bookings.");

                    window.location.href = "login.html";

                    return;

                }


                // FETCH BOOKINGS FROM JAVA BACKEND

                const response = await fetch(BB_MY_BOOKINGS_URL, {

                    method: "GET",

                    credentials: "include"

                });


                if (response.status === 401) {

                    alert("Please login first.");

                    window.location.href = "login.html";

                    return;

                }


                if (!response.ok) {

                    throw new Error(
                        "Server error: " + response.status
                    );

                }


                const result = await response.json();

                console.log("My Bookings Response:", result);


                // CHECK RESPONSE

                if (!result.success) {

                    throw new Error(
                        result.message || "Unable to load bookings."
                    );

                }


                const bookings = result.bookings;


                // CHECK WHETHER BOOKINGS EXIST

                if (!bookings || bookings.length === 0) {

                    bookingList.innerHTML = "";

                    if (emptyMessage) {

                        emptyMessage.style.display = "block";

                    } else {

                        bookingList.innerHTML =
                            "<p>You haven't made any bookings yet.</p>";

                    }

                    return;

                }


                // HIDE EMPTY MESSAGE

                if (emptyMessage) {

                    emptyMessage.style.display = "none";

                }


                // DISPLAY BOOKINGS

                bookingList.innerHTML = bookings.map(function (booking) {

                    const bookingId =
                        booking.bookingId ?? booking.booking_id;

                    const destination =
                        booking.destination || "Not available";

                    const travelDate =
                        booking.travelDate || booking.travel_date;

                    const travellers =
                        booking.travellers ?? booking.travellerCount ?? booking.traveller_count;

                    const amount =
                        booking.amount ?? 0;

                    const status =
                        booking.status || "Confirmed";


                    return `

                        <div class="booking-card">

                            <h3>${destination}</h3>

                            <p>
                                <strong>Booking ID:</strong>
                                BB${bookingId}
                            </p>

                            <p>
                                <strong>Travel Date:</strong>
                                ${travelDate}
                            </p>

                            <p>
                                <strong>Travellers:</strong>
                                ${travellers ?? "Not available"}
                            </p>

                            <p>
                                <strong>Amount:</strong>
                                ₹${Number(amount).toLocaleString("en-IN")}
                            </p>

                            <p>
                                <strong>Status:</strong>
                                ${status}
                            </p>

                        </div>

                    `;

                }).join("");


            } catch (error) {

                console.error("My Bookings Error:", error);

                bookingList.innerHTML =
                    "<p>Something went wrong while loading your bookings.</p>";

                if (emptyMessage) {

                    emptyMessage.style.display = "none";

                }

            }

        }


        loadMyBookings();

    }


    // ==========================================
    // 9. ADMIN LOGIN - JAVA BACKEND
    // ==========================================

    const adminLoginForm =
        document.getElementById("adminLoginForm");

    if (adminLoginForm) {

        adminLoginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const email =
                document.getElementById("adminEmail").value;

            const password =
                document.getElementById("adminPassword").value;

            const message =
                document.getElementById("adminLoginMessage");


            try {

                const response = await fetch(BB_ADMIN_LOGIN_URL, {

                    method: "POST",

                    credentials: "include",

                    headers: {

                        "Content-Type":
                            "application/x-www-form-urlencoded"

                    },

                    body: new URLSearchParams({

                        email: email,

                        password: password

                    })

                });


                const result = await response.json();


                if (result.success) {

                    message.textContent = "Login successful!";

                    window.location.href = "admin-dashboard.html";

                } else {

                    message.textContent = result.message;

                }

            } catch (error) {

                console.error("Admin Login Error:", error);

                message.textContent =
                    "Unable to connect to the server.";

            }

        });

    }


    // ==========================================
    // 10. ADMIN DASHBOARD LOGOUT
    // ==========================================

    const adminLogout =
        document.getElementById("adminLogout");

    if (adminLogout) {

        adminLogout.addEventListener("click", function (event) {

            event.preventDefault();

            localStorage.removeItem("bbAdminLoggedIn");

            alert("Admin logged out successfully.");

            window.location.href = "admin-login.html";

        });

    }


    // ==========================================
    // 11. LOAD ADMIN DASHBOARD BOOKINGS
    // ==========================================

    if (window.location.pathname.endsWith("admin-dashboard.html")) {

        loadAdminDashboard();

        loadAdminBookings();

    }

});


// ==========================================
// 12. ADMIN DASHBOARD - JAVA BACKEND
// ==========================================

async function loadAdminDashboard() {

    try {

        const response = await fetch(BB_ADMIN_DASHBOARD_URL, {

            method: "GET",

            credentials: "include"

        });


        if (response.status === 401) {

            alert("Please login as admin first.");

            window.location.href = "admin-login.html";

            return;

        }


        const data = await response.json();


        if (!data.success) {

            alert(data.message);

            return;

        }


        document.getElementById("totalBookings").textContent =
            data.totalBookings;

        document.getElementById("totalCustomers").textContent =
            data.totalCustomers;

        document.getElementById("totalPackages").textContent =
            data.totalPackages;

        document.getElementById("totalRevenue").textContent =
            "₹" + Number(data.totalRevenue).toLocaleString("en-IN");


    } catch (error) {

        console.error("Dashboard Error:", error);

        alert("Unable to load admin dashboard.");

    }

}


// ==========================================
// 13. LOAD ACTUAL BOOKINGS IN ADMIN DASHBOARD
// ==========================================

async function loadAdminBookings() {

    const tableBody =
        document.getElementById("adminBookingsTableBody");

    if (!tableBody) return;


    tableBody.innerHTML = `

        <tr>
            <td colspan="6" style="text-align:center;">
                Loading bookings...
            </td>
        </tr>

    `;


    try {

        const response = await fetch(BB_ADMIN_BOOKINGS_URL, {

            method: "GET",

            credentials: "include"

        });


        if (response.status === 401) {

            alert("Please login as admin first.");

            window.location.href = "admin-login.html";

            return;

        }


        const data = await response.json();


        if (!data.success) {

            throw new Error(
                data.message || "Unable to fetch bookings"
            );

        }


        if (!data.bookings || data.bookings.length === 0) {

            tableBody.innerHTML = `

                <tr>
                    <td colspan="6" style="text-align:center;">
                        No bookings available yet.
                    </td>
                </tr>

            `;

            return;

        }


        tableBody.innerHTML = "";


        data.bookings.forEach(function (booking) {

            const row = document.createElement("tr");


            const values = [

                "BB" + booking.bookingId,

                booking.customerName,

                booking.destination,

                new Date(booking.travelDate + "T00:00:00")
                    .toLocaleDateString("en-IN"),

                "₹" + Number(booking.amount).toLocaleString("en-IN"),

                booking.status

            ];


            values.forEach(function (value, index) {

                const cell = document.createElement("td");

                cell.textContent = value;


                if (index === 5) {

                    cell.classList.add(
                        "status-" + String(value).toLowerCase()
                    );

                }


                row.appendChild(cell);

            });


            tableBody.appendChild(row);

        });


    } catch (error) {

        console.error("Admin Bookings Error:", error);

        tableBody.innerHTML = `

            <tr>
                <td colspan="6" style="text-align:center;">
                    Unable to load bookings.
                </td>
            </tr>

        `;

    }

}