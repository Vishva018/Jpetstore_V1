/* =========================================================
   Home Page
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        await loadJPSData();

        const categories =
            document.getElementById(
                "home-categories"
            );

        const featured =
            document.getElementById(
                "featured-products"
            );


        /* Categories */

        if (categories) {

            categories.innerHTML =
                JPS_DATA.categories
                    .map(category => {

                        return `
                            <a
                                class="category-card"
                                href="pages/products.html?category=${encodeURIComponent(category.name)}"
                            >

                                <img
                                    src="${category.image}"
                                    alt="${category.name}"
                                    loading="lazy"
                                >

                                <div class="category-card-content">

                                    <h3>
                                        ${category.name}
                                    </h3>

                                    <span>
                                        ${category.sub}
                                    </span>

                                </div>

                            </a>
                        `;

                    })
                    .join("");
        }


        /* Featured pets */

        if (featured) {

            featured.innerHTML =
                JPS_DATA.pets
                    .slice(0, 4)
                    .map(createPetCard)
                    .join("");
        }

    }
);