
let selectedProduct = null;

let productId = null;
let initialQuantity = 1;

document.addEventListener("DOMContentLoaded", () => {

    const params = new URLSearchParams(window.location.search);

    productId = params.get("product_id");
    initialQuantity = Number(params.get("quantity")) || 1;

    const message = document.getElementById("order-message");
    const orderForm = document.getElementById("order-form");
    const quantityInput = document.getElementById("quantity");
    const placeOrderButton = document.getElementById("place-order");

    // Check required HTML elements
    if (!message || !orderForm || !quantityInput || !placeOrderButton) {
        console.error("Required order page elements are missing.");
        return;
    }

    // Check product ID
    if (!productId || !/^\d+$/.test(productId)) {
        message.textContent =
            "Invalid product. Please select a product first.";

        orderForm.style.display = "none";
        return;
    }

    // Check Supabase connection
    if (typeof supabaseClient === "undefined") {
        message.textContent = "Database connection is unavailable.";
        orderForm.style.display = "none";
        console.error("Check js/supabase.js");
        return;
    }

    loadOrderDetails();

    // Update total when quantity changes
    quantityInput.addEventListener("input", updateTotal);

    // Handle order submission
    orderForm.addEventListener("submit", handleOrderSubmission);

});


// LOAD PRODUCT DETAILS
async function loadOrderDetails() {

    const message = document.getElementById("order-message");
    const orderForm = document.getElementById("order-form");

    try {

        const { data, error } = await supabaseClient
            .from("products")
            .select("*")
            .eq("id", Number(productId))
            .single();

        if (error || !data) {

            message.textContent =
                "Unable to load product details.";

            orderForm.style.display = "none";

            console.error("Product loading error:", error);
            return;
        }

        selectedProduct = data;

        const stock = Number(data.stock);
        const price = Number(data.price);

        document.getElementById("product-name").textContent =
            data.name;

        document.getElementById("product-price").textContent =
            "Price: ₹" + price.toLocaleString("en-IN");

        const quantityInput =
            document.getElementById("quantity");

        if (!Number.isInteger(stock) || stock < 1) {

            message.textContent =
                "Sorry, this product is out of stock.";

            orderForm.style.display = "none";
            return;
        }

        quantityInput.min = 1;
        quantityInput.max = stock;

        quantityInput.value = Math.min(
            Math.max(initialQuantity, 1),
            stock
        );

        updateTotal();

    } catch (error) {

        console.error("Unexpected error:", error);

        message.textContent =
            "Failed to load order details. Please try again.";

        orderForm.style.display = "none";
    }
}


// UPDATE TOTAL PRICE
function updateTotal() {

    if (!selectedProduct) return;

    const quantity = Number(
        document.getElementById("quantity").value
    );

    const totalElement =
        document.getElementById("total-price");

    if (!Number.isInteger(quantity) || quantity < 1) {
        totalElement.textContent = "Total: ₹0";
        return;
    }

    const total = Number(selectedProduct.price) * quantity;

    totalElement.textContent =
        "Total: ₹" + total.toLocaleString("en-IN");
}


// PLACE ORDER
async function handleOrderSubmission(event) {

    event.preventDefault();

    if (!selectedProduct) return;

    const customerName =
        document.getElementById("customer-name").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const address =
        document.getElementById("address").value.trim();

    const quantity =
        Number(document.getElementById("quantity").value);

    const message =
        document.getElementById("order-message");

    const button =
        document.getElementById("place-order");

    const stock = Number(selectedProduct.stock);

    // Validate customer details
    if (!customerName || !email || !address) {

        message.textContent =
            "Please fill in all details.";

        return;
    }

    // Validate quantity
    if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > stock
    ) {

        message.textContent =
            "Please enter a valid quantity.";

        return;
    }

    const totalPrice =
        Number(selectedProduct.price) * quantity;

    button.disabled = true;
    button.textContent = "Placing Order...";

    try {

        const { error } = await supabaseClient
            .from("orders")
            .insert([
                {
                    customer_name: customerName,
                    email: email,
                    address: address,
                    product_id: selectedProduct.id,
                    quantity: quantity,
                    total_price: totalPrice
                }
            ]);

        if (error) {

            console.error("Order insertion error:", error);

            message.textContent =
                "Order failed. Please try again.";

            button.disabled = false;
            button.textContent = "Place Order";

            return;
        }

        // Successful order
        message.textContent =
            "Your order has been placed successfully!";

        document.getElementById("order-form").reset();

        document.getElementById("order-form").style.display =
            "none";

        button.textContent = "Order Placed";

    } catch (error) {

        console.error("Unexpected order error:", error);

        message.textContent =
            "Something went wrong. Please try again.";

        button.disabled = false;
        button.textContent = "Place Order";
    }
}
