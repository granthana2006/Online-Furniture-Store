
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

async function loadProductDetails() {
    const container = document.getElementById("product-details");

    if (!container) return;

    // Validate product ID
    if (!productId || !/^\d+$/.test(productId)) {
        container.innerHTML = "<p>Invalid product ID.</p>";
        return;
    }

    // Check Supabase connection
    if (typeof supabaseClient === "undefined") {
        container.innerHTML =
            "<p>Database connection is not initialized.</p>";
        console.error("Check js/supabase.js");
        return;
    }

    try {
        // Fetch selected product
        const { data, error } = await supabaseClient
            .from("products")
            .select("*")
            .eq("id", Number(productId))
            .single();

        if (error || !data) {
            container.innerHTML = "<p>Product not found.</p>";
            console.error("Product fetch error:", error);
            return;
        }

        const stock = Math.max(0, Number(data.stock) || 0);
        const price = Number(data.price) || 0;

        // Display product details
        container.innerHTML = `
            <img alt="Furniture">

            <div class="details-info">
                <h2></h2>
                <p class="category"></p>
                <p class="description"></p>
                <h3 class="price"></h3>
                <p class="stock"></p>

                <label for="quantity">Quantity:</label>
                <input
                    type="number"
                    id="quantity"
                    value="1"
                    min="1"
                    max="${stock}"
                    step="1"
                >

                <br><br>

                <button type="button" id="buy-button">
                    Buy Now
                </button>
            </div>
        `;

        // Set product image
        const imgEl = container.querySelector("img");

        if (data.image_url) {
            imgEl.src = data.image_url;
            imgEl.alt = data.name || "Furniture";
        } else {
            imgEl.style.display = "none";
        }

        // Display product information
        container.querySelector("h2").textContent =
            data.name || "Unnamed Product";

        container.querySelector(".category").textContent =
            "Category: " + (data.category || "General");

        container.querySelector(".description").textContent =
            data.description || "No description available.";

        container.querySelector(".price").textContent =
            "₹" + price.toLocaleString("en-IN");

        container.querySelector(".stock").textContent =
            "Available stock: " + stock;

        const quantityInput =
            document.getElementById("quantity");

        const buyButton =
            document.getElementById("buy-button");

        // Check stock availability
        if (stock < 1) {
            quantityInput.value = "0";
            quantityInput.disabled = true;
            buyButton.disabled = true;
            buyButton.textContent = "Out of Stock";
            return;
        }

        // Buy Now button
        buyButton.addEventListener("click", () => {
            const quantity = Number(quantityInput.value);

            if (
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > stock
            ) {
                alert(
                    `Please enter a quantity between 1 and ${stock}.`
                );
                return;
            }

            // Pass product ID and quantity to orders page
            const query = new URLSearchParams({
                product_id: String(data.id),
                quantity: String(quantity)
            });

            window.location.href =
                `orders.html?${query.toString()}`;
        });

    } catch (err) {
        container.innerHTML =
            "<p>Failed to load product details. Please try again.</p>";

        console.error("Unexpected error:", err);
    }
}

document.addEventListener("DOMContentLoaded", loadProductDetails);
