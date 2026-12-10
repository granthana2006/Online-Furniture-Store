async function loadFeaturedProducts() {

    const container = document.getElementById("featured-products");

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .limit(3);

    if (error) {
        container.innerHTML = "<p>Unable to load products.</p>";
        console.error(error);
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = "<p>No products available yet.</p>";
        return;
    }

    container.innerHTML = "";

    data.forEach(product => {

        const card = document.createElement("div");
        card.className = "featured-card";

        const image = document.createElement("img");
        image.src = product.image_url || "";
        image.alt = product.name;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = "₹" + Number(product.price).toLocaleString("en-IN");

        const link = document.createElement("a");
        link.href = `product-details.html?id=${product.id}`;
        link.textContent = "View Details";

        card.append(image, name, price, link);
        container.appendChild(card);

    });
}