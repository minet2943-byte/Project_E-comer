
const openShoppingBtn = document.getElementById("openShoppingBtn");
const shoppingContainer = document.getElementById("shoppingContainer");
const closeShoppingBtn = document.getElementById("closeShoppingBtn");
const shoppingBody = document.getElementById("shoppingBody");
const allProducts = document.getElementById("allProducts");
const btnShopNow = document.getElementById("shopNowBtn");


openShoppingBtn.addEventListener("click", () => {
    shoppingContainer.classList.remove("right-[-100%]");
    shoppingContainer.classList.add("right-0");
});

closeShoppingBtn.addEventListener("click", () => {
    shoppingContainer.classList.remove("right-0");
    shoppingContainer.classList.add("right-[-100%]");
});


let products = [];
async function fetchProducts() {
    try {
        const response = await fetch('/src/data/product.json');
        products = await response.json();
        renderProducts();
    } catch (error) {
        console.error("Error fetching products:", error);
    }
}

function generateStarRating(starCount) {
    let starsHTML = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(starCount)) {
            starsHTML += `<i data-lucide="star" class="fill-yellow-400 text-yellow-400 w-4 h-4"></i>`;
        } else {
            starsHTML += `<i data-lucide="star" class="text-gray-300 w-4 h-4"></i>`;
        }
    }
    return starsHTML;
}

function updateSummary() {
    let countProducts = document.getElementById("cartCount");
    const totalItems = AllShoppingCart.reduce((sum, product) => sum + product.quantity, 0);
    if (totalItems > 0) {
        countProducts.classList.remove("hidden");
        countProducts.textContent = totalItems;
    } else {
        countProducts.classList.add("hidden");
    }

    const totalPrice = AllShoppingCart.reduce((sum, product) => sum + (product.quantity * product.price), 0);
    document.querySelector("#totalPrice").textContent = "$" + totalPrice.toFixed(2);
}


function renderProducts(allPro = products) {
    allProducts.innerHTML = "";
    allPro.forEach(product => {
        const productDiv = document.createElement("div");
        productDiv.className = "product-card shadow-lg relative rounded-xl p-4";
        productDiv.innerHTML = `
            <button
                class="favorithBtn absolute top-5 right-5 bg-secondary rounded-full p-2 cursor-pointer text-background text-3xl "
                type="button"><i data-lucide="heart"></i></button>
            <img class="rounded-2xl w-full h-48 object-cover"
                src="${product.image}" alt="${product.name}">
            <div class="product-info py-3">
                <div class="flex items-center gap-1 mb-2">
                    ${generateStarRating(product.star)}
                    <span class="text-xs text-secondary/70 ml-1">(${product.star})</span>
                </div>
                <h2 class="text-2xl font-bold text-secondary">${product.name}</h2>
                <p class="text-xl pb-3 font-bold text-secondary">$${product.price.toFixed(2)}</p>
                <button
                    onclick="addTocart(${product.id})"
                    class="bg-secondary w-full rounded-xl p-2 cursor-pointer font-bold text-background text-xl">
                    Shop Now
                </button>
            </div>
        `;
        allProducts.appendChild(productDiv);
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

fetchProducts();
let AllShoppingCart = JSON.parse(localStorage.getItem("ShoppingCart")) || [];

function addTocart(id) {
    const existingProduct = AllShoppingCart.find((item) => item.id === id);
    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        const product = products.find((product) => product.id == id);
        AllShoppingCart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem("ShoppingCart", JSON.stringify(AllShoppingCart));
    renderShoppingCart();
    updateSummary();
}

function renderShoppingCart() {
    let itemsHTML = "";
    AllShoppingCart.forEach(product => {
        itemsHTML += `
           <div class="cart h-25 relative flex items-center justify-between gap-2 text-secondary bg-background rounded-2xl p-2 mb-2">
                <img class="h-full object-cover object-top w-25 rounded-xl" src="${product.image}" alt="${product.name}">
                <div class="info grow ml-2">
                    <h2 class="text-xl font-bold truncate max-w-37.5">${product.name}</h2>
                    <p class="text-xl font-bold text-secondary/80">$${product.price.toFixed(2)}</p>
                </div>
                <div class="quantity flex items-center gap-3 mr-10">
                    <button onclick="changeQuantity(${product.id}, 'minus')"
                        class="bg-secondary/10 hover:bg-secondary/20 rounded-lg px-3 py-1 cursor-pointer text-secondary font-bold text-xl transition-colors">-</button>
                    <span class="font-bold text-lg min-w-5 text-center">${product.quantity}</span>
                    <button onclick="changeQuantity(${product.id}, 'plus')"
                        class="bg-secondary/10 hover:bg-secondary/20 rounded-lg px-3 py-1 cursor-pointer text-secondary font-bold text-xl transition-colors">+</button>
                </div>
                <button onclick="removeProcuct(${product.id})"
                    class="close cursor-pointer absolute top-3 right-3 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg p-1 transition-colors">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div> 
        `;
    });

    shoppingBody.innerHTML = itemsHTML;

    if (window.lucide) {
        window.lucide.createIcons();
    }
}
window.addEventListener("DOMContentLoaded", () => {
    renderShoppingCart();
    updateSummary();
    renderProducts(products);
});



function changeQuantity(id, action) {
    const product = AllShoppingCart.find((item) => item.id === id);
    if (action === "plus") {
        product.quantity += 1;
    } else if (action === "minus" && product.quantity > 1) {
        product.quantity -= 1;
    } else {
        removeProcuct(id);
    }

    localStorage.setItem("ShoppingCart", JSON.stringify(AllShoppingCart));
    renderShoppingCart();
    updateSummary();
}


function removeProcuct(id) {
    AllShoppingCart = AllShoppingCart.filter((item) => item.id !== id);
    localStorage.setItem("ShoppingCart", JSON.stringify(AllShoppingCart));
    renderShoppingCart();
    updateSummary();
}


const FieldSearch = document.querySelector("#searchproduct");
const notFound = document.querySelector("#notFound");

FieldSearch.addEventListener("input", (e) => {
    let Typing = e.target.value.toLowerCase();
    const result = products.filter((product) =>
        product.name.toLowerCase().trim().includes(Typing) ||
        product.price.toString().trim().includes(Typing));


    if (result.length > 0) {
        renderProducts(result);
        notFound.classList.add("hidden");
    } else {
        renderProducts([]);
        notFound.classList.remove("hidden");
    }
});
