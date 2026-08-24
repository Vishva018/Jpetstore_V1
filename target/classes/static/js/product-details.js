/* =========================================================
   Product Details
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        await loadJPSData();

        const detail =
            document.getElementById(
                "detail"
            );


        const params =
            new URLSearchParams(
                window.location.search
            );

        const id =
            Number(
                params.get("id")
            );


        const pet =
            JPS_DATA.pets.find(
                item => item.id === id
            );


        if (!pet) {

            detail.innerHTML = `

                <div class="empty">

                    <h3>
                        Pet not found
                    </h3>

                    <p>
                        The pet you're looking for
                        does not exist.
                    </p>

                    <a
                        class="btn btn-primary"
                        href="products.html"
                    >
                        Back to Pets
                    </a>

                </div>

            `;

            return;
        }


        detail.innerHTML = `

            <div class="details-grid">

                <div>

                    <img
                        class="details-image"
                        src="${pet.image}"
                        alt="${pet.name}"
                    >

                </div>


                <div>

                    <span class="eyebrow">
                        ${pet.category}
                    </span>

                    <h1>
                        ${pet.name}
                    </h1>

                    <div class="detail-price">
                        ${formatMoney(pet.price)}
                    </div>

                    <p class="detail-description">
                        ${pet.description}
                    </p>


                    <div class="detail-table">

                        <div>
                            <strong>
                                Category
                            </strong>

                            <br>

                            ${pet.category}
                        </div>

                        <div>
                            <strong>
                                Gender
                            </strong>

                            <br>

                            ${pet.gender}
                        </div>

                        <div>
                            <strong>
                                Age
                            </strong>

                            <br>

                            ${pet.age}
                        </div>

                        <div>
                            <strong>
                                Availability
                            </strong>

                            <br>

                            Available
                        </div>

                    </div>


                    <div class="detail-actions">

                        <button
                            class="btn btn-primary"
                            id="addToCart"
                        >

                            <i
                                class="fa-solid fa-bag-shopping"
                            ></i>

                            Add to Cart

                        </button>

                        <a
                            class="btn btn-light"
                            href="products.html"
                        >
                            Back to Pets
                        </a>

                    </div>

                </div>

            </div>

        `;


        document
            .getElementById("addToCart")
            .addEventListener(
                "click",
                () => addToCart(pet.id)
            );

    }
);