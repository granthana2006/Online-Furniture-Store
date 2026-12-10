
document.addEventListener("DOMContentLoaded", loadOrders);

async function loadOrders() {

    const message = document.getElementById("orders-message");
    const ordersList = document.getElementById("orders-list");

    try {

        // Check Supabase connection
        if (typeof supabaseClient === "undefined") {
            throw new Error("Supabase connection not initialized.");
        }

        // Fetch all existing orders
        const { data: orders, error } = await supabaseClient
            .from("orders")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        // Check whether orders exist
        if (!orders || orders.length === 0) {
            message.textContent = "No orders found.";
            return;
        }

        // Get all product IDs from orders
        const productIds = [
            ...new Set(orders.map(order => order.product_id))
        ];

        // Fetch corresponding products
        const { data: products, error: productError } =
            await supabaseClient
                .from("products")
                .select("id, name")
                .in("id", productIds);

        if (productError) {
            throw productError;
        }

        // Create product lookup
        const productMap = new Map(
            products.map(product => [
                String(product.id),
                product.name
            ])
        );

        message.textContent = "";

        // Display every order
        orders.forEach(order => {

            const card = document.createElement("div");
            card.className = "order-card";

            const heading = document.createElement("h3");
            heading.textContent = `Order #${order.id}`;

            const product = document.createElement("p");
            product.textContent =
                "Product: " +
                (productMap.get(String(order.product_id)) ||
                "Product information unavailable");

            const quantity = document.createElement("p");
            quantity.textContent =
                "Quantity: " + order.quantity;

            const total = document.createElement("p");
            total.textContent =
                "Total: ₹" +
                Number(order.total_price).toLocaleString("en-IN");

            const date = document.createElement("p");
            date.textContent =
                "Order Date: " +
                new Date(order.created_at).toLocaleString("en-IN");

            card.appendChild(heading);
            card.appendChild(product);
            card.appendChild(quantity);
            card.appendChild(total);
            card.appendChild(date);

            ordersList.appendChild(card);

        });

    } catch (error) {

        console.error("Error loading orders:", error);

        message.textContent =
            "Unable to load orders. Please check database permissions.";

    }
}

