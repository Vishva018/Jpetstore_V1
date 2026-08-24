/* =========================================================
   Products Page
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        await loadJPSData();

        const grid =
            document.getElementById(
                "products-grid"
            );

        const search =
            document.getElementById(
                "search"
            );

        const category =
            document.getElementById(
                "category"
            );

        const price =
            document.getElementById(
                "price"
            );

        const sort =
            document.getElementById(
                "sort"
            );


        /* Populate category dropdown */

        JPS_DATA.categories.forEach(
            item => {

                const option =
                    document.createElement(
                        "option"
                    );

                option.value =
                    item.name;

                option.textContent =
                    item.name;

                category.appendChild(option);
            }
        );


        /* Read URL category */

        const params =
            new URLSearchParams(
                window.location.search
            );

        const selectedCategory =
            params.get("category");

        if (selectedCategory) {

            category.value =
                selectedCategory;
        }


        function renderProducts() {

            let products =
                [...JPS_DATA.pets];


            /* Search */

            const query =
                search.value
                    .trim()
                    .toLowerCase();

            if (query) {

                products =
                    products.filter(
                        pet =>

                            pet.name
                                .toLowerCase()
                                .includes(query)

                            ||

                            pet.category
                                .toLowerCase()
                                .includes(query)
                    );
            }


            /* Category */

            if (category.value) {

                products =
                    products.filter(
                        pet =>
                            pet.category ===
                            category.value
                    );
            }


            /* Price */

            if (price.value === "low") {

                products =
                    products.filter(
                        pet => pet.price < 250
                    );
            }

            if (price.value === "mid") {

                products =
                    products.filter(
                        pet =>
                            pet.price >= 250 &&
                            pet.price < 700
                    );
            }

            if (price.value === "high") {

                products =
                    products.filter(
                        pet =>
                            pet.price >= 700
                    );
            }


            /* Sorting */

            if (sort.value === "price-asc") {

                products.sort(
                    (a, b) =>
                        a.price - b.price
                );
            }

            if (sort.value === "price-desc") {

                products.sort(
                    (a, b) =>
                        b.price - a.price
                );
            }

            if (sort.value === "name") {

                products.sort(
                    (a, b) =>
                        a.name.localeCompare(
                            b.name
                        )
                );
            }


            /* Render */

            if (!products.length) {

                grid.innerHTML = `

                    <div
                        class="empty"
                        style="grid-column: 1 / -1;"
                    >

                        <h3>
                            No pets found
                        </h3>

                        <p>
                            Try changing your
                            search or filters.
                        </p>

                    </div>

                `;

                return;
            }


            grid.innerHTML =
                products
                    .map(createPetCard)
                    .join("");
        }


        search.addEventListener(
            "input",
            renderProducts
        );

        category.addEventListener(
            "change",
            renderProducts
        );

        price.addEventListener(
            "change",
            renderProducts
        );

        sort.addEventListener(
            "change",
            renderProducts
        );


        renderProducts();

    }
);