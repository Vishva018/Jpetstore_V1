/* =========================================================
   Checkout Page
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        /* =========================================================
           Require login before checking out.
           If there's no stored JWT at all, send the user straight to
           the login page — no point calling the backend first.
           ========================================================= */

        if (!isLoggedIn()) {

            showToast(
                "Please sign in to continue to checkout."
            );

            setTimeout(
                () => {
                    window.location.href = "login.html";
                },
                800
            );

            return;
        }


        const cart =
            getCart();

        const summary =
            document.getElementById(
                "checkout-summary"
            );

        const form =
            document.getElementById(
                "checkout-form"
            );

        const message =
            document.getElementById(
                "order-message"
            );


        /* Empty cart */

        if (!cart.length) {

            summary.innerHTML = `

                <div class="empty">

                    <h3>
                        Your cart is empty
                    </h3>

                    <p>
                        Add a pet before
                        proceeding to checkout.
                    </p>

                    <a
                        class="btn btn-primary"
                        href="products.html"
                    >
                        Browse Pets
                    </a>

                </div>

            `;

            form.style.display = "none";

            return;
        }


        /* Calculate total */

        const total =
            cart.reduce(
                (sum, pet) =>
                    sum + pet.price,
                0
            );


        /* Summary */

        summary.innerHTML = `

            <div class="summary">

                <h3>
                    Order summary
                </h3>

                ${cart.map(
                    pet => `

                        <div class="summary-row">

                            <span>
                                ${pet.name}
                            </span>

                            <strong>
                                ${formatMoney(pet.price)}
                            </strong>

                        </div>

                    `
                ).join("")}


                <div
                    class="summary-row summary-total"
                >

                    <span>
                        Total
                    </span>

                    <strong>
                        ${formatMoney(total)}
                    </strong>

                </div>

            </div>

        `;


        /* Submit */

        form.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const submitButton =
                    form.querySelector("button[type=submit]");

                if (submitButton) {
                    submitButton.disabled = true;
                }


                /*
                 * Build the order payload from the cart and POST it to
                 * the backend. Each pet in the cart becomes one order
                 * item with quantity 1 (pets aren't stackable the way a
                 * quantity-based product would be).
                 */

                const orderPayload = {
                    items: cart.map(pet => ({
                        productId: pet.id,
                        quantity: 1
                    }))
                };

                let createdOrder;

                try {

                    const response = await authFetch(
                        "/api/orders",
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(orderPayload)
                        }
                    );

                    if (response.status === 401 || response.status === 403) {
                        throw new Error("SESSION_EXPIRED");
                    }

                    if (!response.ok) {
                        const errorText = await response.text();
                        throw new Error(errorText || "Failed to place order");
                    }

                    createdOrder = await response.json();

                } catch (error) {

                    if (error.message === "SESSION_EXPIRED") {

                        showToast(
                            "Your session has expired. Please sign in again."
                        );

                        logout();

                        setTimeout(
                            () => {
                                window.location.href = "login.html";
                            },
                            800
                        );

                    } else {

                        showToast(
                            error.message || "Could not place your order. Please try again."
                        );
                    }

                    if (submitButton) {
                        submitButton.disabled = false;
                    }

                    return;
                }


                localStorage.removeItem(
                    "jpetstore_cart"
                );


                form.style.display =
                    "none";

                summary.style.display =
                    "none";


                message.innerHTML = `

                    <div class="order-success">

                        <i
                            class="fa-solid fa-circle-check"
                        ></i>

                        <h2>
                            Order confirmed
                        </h2>

                        <p>
                            Thank you.
                            Your JPetStore order
                            #${createdOrder.id} has been placed successfully.
                        </p>

                        <a
                            class="btn btn-primary"
                            href="orders.html"
                        >
                            View My Orders
                        </a>

                        <a
                            class="btn"
                            href="../index.html"
                            style="margin-top: 10px;"
                        >
                            Back to Home
                        </a>

                    </div>

                `;


                updateCartCount();

            }
        );

    }
);