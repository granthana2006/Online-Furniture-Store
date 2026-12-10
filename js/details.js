const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

async function loadProductDetails() {
    const container = document.getElementById("product-details");
    if (!container) return;

    if (!productId || !/^\d+$/.test(productId)) {
        container.innerHTML = "<p>Invalid product ID.</p>";
        return;
    }

    if (typeof supabaseClient === "undefined") {
        container.innerHTML = "<p>Database connection is not initialized.</p>";
        console.error("supabaseClient is undefined. Check js/supabase.js.");
        return;
    }

    let data = null;

    try {
        const response = await supabaseClient
            .from("products")
            .select("*")
            .eq("id", Number(productId))
            .single();

        if (response.error || !response.data) {
            container.innerHTML = "<p>Product not found.</p>";
            console.error("Error fetching product:", response.error);
            return;
        }

        data = response.data;
    } catch (err) {
        container.innerHTML = "<p>Failed to load product details. Please try again later.</p>";
        console.error("Unexpected error fetching product:", err);
        return;
    }

    const stock = Number.isFinite(Number(data.stock))
        ? Math.max(0, Math.floor(Number(data.stock)))
        : 0;
    const price = Number.isFinite(Number(data.price))
        ? Number(data.price)
        : 0;

    container.innerHTML = `
        <img alt="Furniture">

        <div class="details-info">
            <h2></h2>
            <p class="category"></p>
            <p class="description"></p>
            <h3 class="price"></h3>
            <p class="stock"></p>

            <label for="quantity">Quantity:</label>
            <input type="number" id="quantity" inputmode="numeric" step="1" value="1" min="1" max="${stock}">

            <br><br>

            <button type="button" id="buy-button">Buy Now</button>
        </div>
    `;

    const imgEl = container.querySelector("img");
    if (data.image_url) {
        imgEl.src = data.image_url;
        imgEl.alt = data.name ? `${data.name} - Furniture` : "Furniture";
    } else {
        imgEl.style.display = "none";
    }

    container.querySelector("h2").textContent = data.name || "Unnamed Product";
    container.querySelector(".category").textContent =
        "Category: " + (data.category || "General");
    container.querySelector(".description").textContent =
        data.description || "No description available.";
    container.querySelector(".price").textContent =
        "₹" + price.toLocaleString("en-IN");
    container.querySelector(".stock").textContent =
        "Available stock: " + stock;

    const quantityInput = document.getElementById("quantity");
    const buyButton = document.getElementById("buy-button");

    if (stock < 1) {
        quantityInput.value = "0";
        quantityInput.disabled = true;
        buyButton.disabled = true;
        buyButton.textContent = "Out of Stock";
        return;
    }

    buyButton.addEventListener("click", () => {
        const quantity = Number(quantityInput.value);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > stock) {
            alert(`Please enter a valid quantity between 1 and ${stock}.`);
            return;
        }

        const query = new URLSearchParams({
            product_id: String(data.id),
            quantity: String(quantity)
        });

        window.location.href = `orders.html?${query.toString()}`;
    });
}

document.addEventListener("DOMContentLoaded", loadProductDetails);