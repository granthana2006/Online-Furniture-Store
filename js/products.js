
let allProducts = [];

async function loadProducts() {

    const productList = document.getElementById("product-list");
    const message = document.getElementById("product-message");

    message.textContent = "Loading furniture...";

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error("Error loading products:", error);
        message.textContent = "Unable to load products. Please try again.";
        return;
    }

    allProducts = data || [];

    if (allProducts.length === 0) {
        message.textContent = "No furniture products available yet.";
        return;
    }

    message.textContent = "";

    loadCategories();
    displayProducts(allProducts);
}


// Load categories dynamically from Supabase
function loadCategories() {

    const categoryFilter = document.getElementById("category-filter");

    const categories = [
        ...new Set(allProducts.map(product => product.category))
    ];

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);

    });
}


// Display product cards
function displayProducts(products) {

    const productList = document.getElementById("product-list");

    productList.innerHTML = "";

    if (products.length === 0) {
        document.getElementById("product-message").textContent =
            "No products found in this category.";
        return;
    }

    document.getElementById("product-message").textContent = "";

    products.forEach(product => {

        const card = document.createElement("div");
        card.className = "catalogue-card";

        const image = document.createElement("img");
        image.src = product.image_url || "assets/images/placeholder.png";
        image.alt = product.name;

        image.onerror = () => {
            image.style.display = "none";
        };

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.className = "category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent =
            "₹" + Number(product.price).toLocaleString("en-IN");

        const stock = document.createElement("p");
        stock.className = "stock";
        stock.textContent =
            product.stock > 0
                ? "Available: " + product.stock
                : "Out of Stock";

        const button = document.createElement("a");
        button.className = "details-btn";
        button.href = `product-details.html?id=${encodeURIComponent(product.id)}`;
        button.textContent = "View Details";

        if (product.stock <= 0) {
            button.textContent = "Out of Stock";
            button.removeAttribute("href");
            button.style.background = "#999";
        }

        card.append(image, name, category, price, stock, button);

        productList.appendChild(card);

    });
}


// Filter products by category
document.getElementById("category-filter")
    .addEventListener("change", function() {

        const selectedCategory = this.value;

        if (selectedCategory === "all") {
            displayProducts(allProducts);
        } else {

            const filteredProducts = allProducts.filter(
                product => product.category === selectedCategory
            );

            displayProducts(filteredProducts);
        }

    });


// Load products when page opens
document.addEventListener("DOMContentLoaded", loadProducts);
