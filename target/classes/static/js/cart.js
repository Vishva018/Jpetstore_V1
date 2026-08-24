/* =========================================================
   Cart Page
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const list =
            document.getElementById(
                "cart-list"
            );

        const summary =
            document.getElementById(
                "cart-summary"
            );


        function renderCart() {

            const cart =
                getCart();


            /* Empty */

            if (!cart.length) {

                list.innerHTML = `

                    <div class="empty">

                        <h3>
                            Your cart is empty
                        </h3>

                        <p>
                            Find a pet you love
                            and add it here.
                        </p>

                        <a
                            class="btn btn-primary"
                            href="products.html"
                        >
                            Continue Shopping
                        </a>

                    </div>

                `;

                summary.innerHTML = "";

                return;
            }


            /* Cart items */

            list.innerHTML =
                cart.map(
                    pet => `

                        <div class="cart-item">

                            <img
                                src="${pet.image}"
                                alt="${pet.name}"
                            >

                            <div>

                                <span class="eyebrow">
                                    ${pet.category}
                                </span>

                                <h3>
                                    ${pet.name}
                                </h3>

                                <span class="muted">
                                    ${pet.gender}
                                    ·
                                    ${pet.age}
                                </span>

                            </div>

                            <div>

                                <strong class="cart-price">
                                    ${formatMoney(pet.price)}
                                </strong>

                                <button
                                    class="remove"
                                    data-id="${pet.id}"
                                >
                                    Remove
                                </button>

                            </div>

                        </div>

                    `
                ).join("");


            /* Total */

            const total =
                cart.reduce(
                    (sum, pet) =>
                        sum + pet.price,
                    0
                );


            summary.innerHTML = `

                <div class="summary">

                    <h3>
                        Order summary
                    </h3>

                    <div class="summary-row">

                        <span>
                            Pets (${cart.length})
                        </span>

                        <strong>
                            ${formatMoney(total)}
                        </strong>

                    </div>

                    <div class="summary-row">

                        <span>
                            Service fee
                        </span>

                        <strong>
                            ${formatMoney(0)}
                        </strong>

                    </div>

                    <div class="summary-row summary-total">

                        <span>
                            Total
                        </span>

                        <strong>
                            ${formatMoney(total)}
                        </strong>

                    </div>

                    <a
                        class="btn btn-primary"
                        href="checkout.html"
                        style="
                            width:100%;
                            margin-top:15px;
                        "
                    >
                        Proceed to Checkout
                    </a>

                </div>

            `;


            /* Remove buttons */

            list
                .querySelectorAll(".remove")
                .forEach(
                    button => {

                        button.addEventListener(
                            "click",
                            () => {

                                removeFromCart(
                                    button.dataset.id
                                );

                                renderCart();

                            }
                        );

                    }
                );
        }


        renderCart();

    }
);