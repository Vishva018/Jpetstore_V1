/* =========================================================
   Categories Page
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        const grid =
            document.getElementById(
                "all-categories"
            );

        if (!grid) {
            return;
        }

        await loadJPSData();

        grid.innerHTML =
            JPS_DATA.categories
                .map(category => {

                    return `
                        <a
                            class="category-card"
                            href="products.html?category=${encodeURIComponent(category.name)}"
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
);