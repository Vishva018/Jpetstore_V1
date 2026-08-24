/* =========================================================
   JPetStore - Common JavaScript
   ========================================================= */

/*
 * Live data, loaded from the Spring Boot backend via the Fetch API.
 * Populated by loadJPSData() below. Starts empty; pages that need it
 * must `await loadJPSData()` before reading JPS_DATA.categories / .pets.
 */

const JPS_DATA = {
    categories: [],
    pets: []
};


/* =========================================================
   IMAGE FALLBACKS
   =========================================================
   Our backend does not (yet) store category images, and older
   test products may not have an imageUrl set. These fallbacks
   keep the existing visual design working while the data itself
   comes from the real API.
   ========================================================= */

const CATEGORY_IMAGE_FALLBACKS = {
    "Fish": "https://images.unsplash.com/photo-1560275619-4662e36fa65c?auto=format&fit=crop&w=800&q=85",
    "Dogs": "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80",
    "Cats": "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=800&q=80",
    "Reptiles": "https://images.unsplash.com/photo-1531386151447-fd76ad50012f?auto=format&fit=crop&w=800&q=85",
    "Birds": "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=800&q=80"
};

const DEFAULT_CATEGORY_IMAGE =
    "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=800&q=80";

const DEFAULT_PET_IMAGE =
    "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=900&q=85";


/* =========================================================
   LOAD DATA FROM BACKEND
   ========================================================= */

let jpsDataPromise = null;

/**
 * Fetches categories and products from the Spring Boot REST API
 * (GET /api/categories, GET /api/products) and normalizes them into
 * the shape the existing page scripts expect (JPS_DATA.categories,
 * JPS_DATA.pets). Safe to call multiple times — the underlying fetch
 * only runs once; subsequent calls reuse the same promise.
 */
function loadJPSData() {

    if (jpsDataPromise) {
        return jpsDataPromise;
    }

    jpsDataPromise = (async () => {

        try {

            const [categoriesResponse, productsResponse] = await Promise.all([
                fetch("/api/categories"),
                fetch("/api/products")
            ]);

            if (!categoriesResponse.ok || !productsResponse.ok) {
                throw new Error("Backend API returned an error response");
            }

            const categories = await categoriesResponse.json();
            const products = await productsResponse.json();

            JPS_DATA.categories = categories.map(category => ({
                id: category.id,
                name: category.name,
                sub: category.description || "",
                image: CATEGORY_IMAGE_FALLBACKS[category.name] || DEFAULT_CATEGORY_IMAGE
            }));

            JPS_DATA.pets = products.map(product => ({
                id: product.id,
                name: product.name,
                category: product.category ? product.category.name : "",
                categoryId: product.category ? product.category.id : null,
                gender: product.gender || "—",
                age: product.age || "—",
                price: product.price,
                image: product.imageUrl || DEFAULT_PET_IMAGE,
                description: product.description || ""
            }));

        } catch (error) {

            console.error("Failed to load data from backend API:", error);

            JPS_DATA.categories = [];
            JPS_DATA.pets = [];
        }

    })();

    return jpsDataPromise;
}


/* Kick off the fetch immediately so it's already in flight by the
   time individual page scripts await it. */
loadJPSData();


/* =========================================================
   PATH HELPER
   ========================================================= */

/*
 * index.html is in:
 *
 * JPetStore/index.html
 *
 * Other pages are in:
 *
 * JPetStore/pages/
 *
 * Therefore we need different relative paths.
 */

function getBasePath() {

    const currentPath =
        window.location.pathname;

    const isInsidePages =
        currentPath.includes("/pages/");

    return isInsidePages ? "../" : "";
}


function getPagesPath() {

    const currentPath =
        window.location.pathname;

    const isInsidePages =
        currentPath.includes("/pages/");

    return isInsidePages ? "" : "pages/";
}


/* =========================================================
   URLS USED BY NAVIGATION
   ========================================================= */

function getHomeUrl() {

    return `${getBasePath()}index.html`;
}


function getCategoriesUrl() {

    return `${getPagesPath()}categories.html`;
}


function getProductsUrl() {

    return `${getPagesPath()}products.html`;
}


function getCartUrl() {

    return `${getPagesPath()}cart.html`;
}


function getCheckoutUrl() {

    return `${getPagesPath()}checkout.html`;
}


function getLoginUrl() {

    return `${getPagesPath()}login.html`;
}


function getRegisterUrl() {

    return `${getPagesPath()}register.html`;
}


function getOrdersUrl() {

    return `${getPagesPath()}orders.html`;
}


/* =========================================================
   PET DETAILS URL
   ========================================================= */

function getProductDetailsUrl(id) {

    return `${getPagesPath()}product-details.html?id=${id}`;
}


/* =========================================================
   CURRENCY
   ========================================================= */

function formatMoney(value) {

    return new Intl.NumberFormat(
        "en-US",
        {
            style: "currency",
            currency: "USD"
        }
    ).format(value);
}


/* =========================================================
   CART
   ========================================================= */

function getCart() {

    return JSON.parse(
        localStorage.getItem("jpetstore_cart") || "[]"
    );
}


function setCart(cart) {

    localStorage.setItem(
        "jpetstore_cart",
        JSON.stringify(cart)
    );

    updateCartCount();
}


function addToCart(id) {

    const pet =
        JPS_DATA.pets.find(
            item => item.id === Number(id)
        );

    if (!pet) {

        return;
    }


    const cart =
        getCart();


    const exists =
        cart.some(
            item => item.id === pet.id
        );


    if (!exists) {

        cart.push(pet);

        setCart(cart);

        showToast(
            `${pet.name} added to your cart.`
        );

    } else {

        showToast(
            `${pet.name} is already in your cart.`
        );
    }
}


function removeFromCart(id) {

    const updatedCart =
        getCart().filter(
            item => item.id !== Number(id)
        );

    setCart(updatedCart);
}


function updateCartCount() {

    /*
     * Your HTML currently uses:
     *
     * <span class="cart-badge">0</span>
     *
     * so we keep using .cart-badge.
     */

    const badges =
        document.querySelectorAll(
            ".cart-badge"
        );

    const cart =
        getCart();


    badges.forEach(
        badge => {

            badge.textContent =
                cart.length;

        }
    );
}


/* =========================================================
   TOAST
   ========================================================= */

function showToast(message) {

    const toast =
        document.createElement("div");

    toast.className =
        "toast";

    toast.textContent =
        message;

    document.body.appendChild(toast);


    setTimeout(
        () => {

            toast.remove();

        },
        2200
    );
}


/* =========================================================
   PET CARD
   ========================================================= */

function createPetCard(pet) {

    return `

        <article class="pet-card">

            <div class="pet-card-image">

                <img
                    src="${pet.image}"
                    alt="${pet.name}"
                    loading="lazy"
                >

            </div>


            <div class="pet-card-body">

                <span class="eyebrow">
                    ${pet.category}
                </span>

                <h3>
                    ${pet.name}
                </h3>


                <div class="pet-meta">

                    <span>
                        ${pet.gender}
                    </span>

                    <span>
                        •
                    </span>

                    <span>
                        ${pet.age}
                    </span>

                </div>


                <div class="pet-price">
                    ${formatMoney(pet.price)}
                </div>


                <a
                    class="card-link"
                    href="${getProductDetailsUrl(pet.id)}"
                >
                    View pet
                    <i class="fa-solid fa-arrow-right"></i>
                </a>

            </div>

        </article>

    `;
}


/* =========================================================
   HEADER / NAVIGATION
   ========================================================= */

function renderSiteShell() {

    const header =
        document.getElementById(
            "site-header"
        );


    if (header) {

        header.innerHTML = `

            <div class="site-header">

                <div class="container nav">

                    <!-- LOGO -->

                    <a
                        class="brand"
                        href="${getHomeUrl()}"
                    >
                        JPetStore
                    </a>


                    <!-- NAV -->

                    <nav
                        class="nav-links"
                        id="navLinks"
                    >

                        <a
                            href="${getHomeUrl()}"
                        >
                            Home
                        </a>


                        <a
                            href="${getCategoriesUrl()}"
                        >
                            Categories
                        </a>


                        <a
                            href="${getProductsUrl()}"
                        >
                            Pets
                        </a>


                        <a
                            href="${getCheckoutUrl()}"
                        >
                            Checkout
                        </a>


                        ${isLoggedIn() ? `
                            <a
                                href="${getOrdersUrl()}"
                            >
                                My Orders
                            </a>
                        ` : ""}


                        ${isLoggedIn() ? `
                            <a
                                href="#"
                                id="logoutLink"
                            >
                                Logout
                            </a>
                        ` : `
                            <a
                                href="${getLoginUrl()}"
                            >
                                Login
                            </a>
                        `}

                    </nav>


                    <!-- NAV ACTIONS -->

                    <div class="nav-actions">

                        <a
                            class="icon-btn"
                            href="${getCartUrl()}"
                            aria-label="Shopping Cart"
                        >

                            <i
                                class="fa-solid fa-bag-shopping"
                            ></i>

                            <span
                                class="cart-badge"
                            >
                                0
                            </span>

                        </a>


                        <button
                            class="mobile-toggle"
                            id="mobileToggle"
                            aria-label="Open navigation"
                        >

                            <i
                                class="fa-solid fa-bars"
                            ></i>

                        </button>

                    </div>

                </div>

            </div>

        `;
    }


    /* =====================================================
       FOOTER
       ===================================================== */

    const footer =
        document.getElementById(
            "site-footer"
        );


    if (footer) {

        footer.innerHTML = `

            <div class="site-footer">

                <div class="container">

                    <div class="footer-grid">

                        <div>

                            <div class="brand">

                                <a
                                    href="${getHomeUrl()}"
                                >
                                    JPetStore
                                </a>

                            </div>


                            <p>
                                A modern marketplace for
                                finding your next animal
                                companion.
                            </p>

                        </div>


                        <div>

                            <h3>
                                Explore
                            </h3>


                            <a
                                href="${getCategoriesUrl()}"
                            >
                                Categories
                            </a>


                            <a
                                href="${getProductsUrl()}"
                            >
                                Pets
                            </a>


                            <a
                                href="${getCartUrl()}"
                            >
                                Cart
                            </a>

                        </div>


                        <div>

                            <h3>
                                Account
                            </h3>


                            <a
                                href="${getLoginUrl()}"
                            >
                                Login
                            </a>


                            <a
                                href="${getRegisterUrl()}"
                            >
                                Register
                            </a>

                        </div>

                    </div>


                    <div class="footer-bottom">

                        © 2026 JPetStore.

                        Frontend demo prepared for
                        future Spring Boot integration.

                    </div>

                </div>

            </div>

        `;
    }


    /* Update cart */

    updateCartCount();


    /* Logout link, if present (only rendered when logged in) */

    const logoutLink =
        document.getElementById("logoutLink");

    if (logoutLink) {

        logoutLink.addEventListener(
            "click",
            event => {

                event.preventDefault();

                logout();

                showToast("You have been signed out.");

                setTimeout(
                    () => {
                        window.location.href = getHomeUrl();
                    },
                    600
                );
            }
        );
    }


    /* =====================================================
       MOBILE MENU
       ===================================================== */

    const mobileToggle =
        document.getElementById(
            "mobileToggle"
        );

    const navLinks =
        document.getElementById(
            "navLinks"
        );


    if (
        mobileToggle &&
        navLinks
    ) {

        mobileToggle.addEventListener(
            "click",
            function () {

                navLinks.classList.toggle(
                    "open"
                );

            }
        );


        /*
         * Close mobile menu after
         * clicking a navigation link.
         */

        const links =
            navLinks.querySelectorAll(
                "a"
            );


        links.forEach(
            link => {

                link.addEventListener(
                    "click",
                    function () {

                        navLinks.classList.remove(
                            "open"
                        );

                    }
                );

            }
        );
    }
}


/* =========================================================
   AUTHENTICATION (JWT stored in localStorage)
   =========================================================
   After a successful login/register, the backend returns a JWT plus
   basic customer info. We store it in localStorage as "jps_auth" so it
   survives page navigation. Every page that needs to know "is someone
   logged in?" or needs to call a protected endpoint reads it back out
   with the helpers below.
   ========================================================= */

const AUTH_STORAGE_KEY = "jps_auth";

/**
 * Saves the auth response (token + customer info) returned by
 * /api/auth/login or /api/auth/register.
 */
function saveAuthSession(authData) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
}

/**
 * Returns the stored auth session ({ token, customerId, fullName, email }),
 * or null if no one is logged in.
 */
function getAuthSession() {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
        return null;
    }
    try {
        return JSON.parse(raw);
    } catch (error) {
        return null;
    }
}

/**
 * Returns just the JWT string, or null if not logged in.
 */
function getAuthToken() {
    const session = getAuthSession();
    return session ? session.token : null;
}

/**
 * Returns true if a token is currently stored. Note: this does not
 * verify the token is still valid/unexpired — callers that need to be
 * sure (e.g. before checkout) should call a protected endpoint like
 * GET /api/customers/me and handle a 401/403 response.
 */
function isLoggedIn() {
    return getAuthToken() !== null;
}

/**
 * Clears the stored session, logging the user out on this device.
 */
function logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
}

/**
 * Convenience wrapper around fetch() that automatically attaches the
 * "Authorization: Bearer {token}" header for calling protected endpoints.
 */
function authFetch(url, options = {}) {
    const token = getAuthToken();
    const headers = Object.assign({}, options.headers, {
        Authorization: token ? `Bearer ${token}` : ""
    });
    return fetch(url, Object.assign({}, options, { headers }));
}


/* =========================================================
   INITIALIZE
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        renderSiteShell();

    }
);