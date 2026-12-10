const params = new URLSearchParams(window.location.search);

const productId = params.get("product_id");
const initialQuantity = Number(params.get("quantity")) || 1;

let selectedProduct = null;

async function loadOrderDetails() {

    const message = document.getElementById("order-message");

    if (!productId || !/^\d+$/.test(productId)) {
        message.textContent = "Invalid product. Please select a product first.";
        document.getElementById("order-form").style.display = "none";
        return;
    }

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

    if (error || !data) {
        message.textContent = "Unable to load product details.";
        document.getElementById("order-form").style.display = "none";
        return;
    }

    selectedProduct = data;

    document.getElementById("product-name").textContent =
        data.name;

    document.getElementById("product-price").textContent =
        "Price: ₹" + Number(data.price).toLocaleString("en-IN");

    const quantityInput = document.getElementById("quantity");

    quantityInput.max = data.stock;
    quantityInput.value = Math.min(
        Math.max(initialQuantity, 1),
        data.stock
    );

    if (data.stock < 1) {
        message.textContent = "Sorry, this product is out of stock.";
        document.getElementById("order-form").style.display = "none";
        return;
    }

    updateTotal();

}

function updateTotal() {

    if (!selectedProduct) return;

    const quantity = Number(
        document.getElementById("quantity").value
    );

    const total = selectedProduct.price * quantity;

    document.getElementById("total-price").textContent =
        "Total: ₹" + total.toLocaleString("en-IN");
}

document.getElementById("quantity").addEventListener(
    "input",
    updateTotal
);

document.getElementById("order-form").addEventListener(
    "submit",
    async function(event) {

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

        if (!customerName || !email || !address) {
            message.textContent = "Please fill in all details.";
            return;
        }

        if (!Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > selectedProduct.stock) {

            message.textContent = "Please enter a valid quantity.";
            return;
        }

        const totalPrice = selectedProduct.price * quantity;

        button.disabled = true;
        button.textContent = "Placing Order...";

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

            console.error(error);
            message.textContent = "Order failed. Please try again.";

            button.disabled = false;
            button.textContent = "Place Order";

            return;
        }

        message.textContent =
            "Your order has been placed successfully!";

        document.getElementById("order-form").reset();
        button.textContent = "Order Placed";

        document.getElementById("order-form").style.display = "none";

    }
);

document.addEventListener("DOMContentLoaded", loadOrderDetails);
