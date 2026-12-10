
const searchButton = document.getElementById("search-orders");
const emailInput = document.getElementById("order-email");
const message = document.getElementById("orders-message");
const ordersList = document.getElementById("orders-list");

searchButton.addEventListener("click", fetchMyOrders);

async function fetchMyOrders() {

    const email = emailInput.value.trim();

    ordersList.innerHTML = "";
    message.textContent = "";

    if (!email) {
        message.textContent = "Please enter your email address.";
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";

    try {

        const { data: orders, error } = await supabaseClient
            .from("orders")
            .select("*")
            .ilike("email", email)
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        if (!orders || orders.length === 0) {
            message.textContent = "No orders found for this email.";
            return;
        }

        const productIds = [
            ...new Set(orders.map(order => order.product_id))
        ];

        const { data: products, error: productError } =
            await supabaseClient
                .from("products")
                .select("id, name")
                .in("id", productIds);

        if (productError) {
            throw productError;
        }

        const productMap = {};

        products.forEach(product => {
            productMap[product.id] = product.name;
        });

        message.textContent =
            `Found ${orders.length} order(s)!`;

        orders.forEach(order => {

            const productName =
                productMap[order.product_id] || "Product unavailable";

            const orderDate = new Date(order.created_at)
                .toLocaleString("en-IN");

            const card = document.createElement("div");
            card.className = "order-card";

            const heading = document.createElement("h3");
            heading.textContent = `Order #${order.id}`;

            const details = [
                `Product: ${productName}`,
                `Quantity: ${order.quantity}`,
                `Total: ₹${Number(order.total_price).toLocaleString("en-IN")}`,
                `Order Date: ${orderDate}`
            ];

            card.appendChild(heading);

            details.forEach(detail => {
                const paragraph = document.createElement("p");
                paragraph.textContent = detail;
                card.appendChild(paragraph);
            });

            ordersList.appendChild(card);

        });

    } catch (error) {

        console.error("Error fetching orders:", error);

        message.textContent =
            "Unable to load orders. Please try again.";

    } finally {

        searchButton.disabled = false;
        searchButton.textContent = "Find My Orders";

    }
}