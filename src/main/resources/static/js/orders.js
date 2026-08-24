/* =========================================================
   My Orders Page
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        /* Require login, same guard pattern as checkout.js */

        if (!isLoggedIn()) {

            showToast(
                "Please sign in to view your orders."
            );

            setTimeout(
                () => {
                    window.location.href = "login.html";
                },
                800
            );

            return;
        }


        const ordersList =
            document.getElementById(
                "orders-list"
            );


        try {

            const response = await authFetch(
                "/api/orders/my"
            );

            if (response.status === 401 || response.status === 403) {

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

                return;
            }

            if (!response.ok) {
                throw new Error("Failed to load orders");
            }

            const orders = await response.json();

            renderOrders(orders);

        } catch (error) {

            console.error(error);

            ordersList.innerHTML = `
                <p class="empty-message">
                    Could not load your orders. Please try again later.
                </p>
            `;
        }


        function renderOrders(orders) {

            if (!orders.length) {

                ordersList.innerHTML = `

                    <div class="empty">

                        <h3>
                            No orders yet
                        </h3>

                        <p>
                            When you complete a purchase,
                            it will show up here.
                        </p>

                        <a
                            class="btn btn-primary"
                            href="products.html"
                        >
                            Browse Pets
                        </a>

                    </div>

                `;

                return;
            }

            ordersList.innerHTML =
                orders.map(
                    order => `

                        <div class="order-card">

                            <div class="order-header">

                                <div>
                                    <h3>
                                        Order #${order.id}
                                    </h3>

                                    <span class="order-date">
                                        ${formatOrderDate(order.orderDate)}
                                    </span>
                                </div>

                                <div style="text-align:right;">

                                    <div class="order-status">
                                        ${order.status}
                                    </div>

                                    <div
                                        class="order-total"
                                        style="margin-top:6px;"
                                    >
                                        ${formatMoney(order.totalAmount)}
                                    </div>

                                </div>

                            </div>

                            <div class="order-items">

                                ${order.items.map(
                                    item => `

                                        <div class="order-item-row">

                                            <span class="order-item-name">
                                                ${item.productName}
                                                <span class="order-item-qty">
                                                    × ${item.quantity}
                                                </span>
                                            </span>

                                            <strong>
                                                ${formatMoney(item.priceAtPurchase * item.quantity)}
                                            </strong>

                                        </div>

                                    `
                                ).join("")}

                            </div>

                        </div>

                    `
                ).join("");
        }


        function formatOrderDate(isoString) {

            try {
                const date = new Date(isoString);
                return date.toLocaleString(
                    undefined,
                    {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );
            } catch (error) {
                return isoString;
            }
        }

    }
);
