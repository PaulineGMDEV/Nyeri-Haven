// ============================================
// 1. SELECT HTML ELEMENTS
// ============================================

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

const productContainer = document.querySelector(".product-container");
const productCards = document.querySelectorAll(".product-card");

const cartButton = document.getElementById("cart-button");
const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

const clearCartButton = document.getElementById("clear-cart");

const checkoutForm = document.getElementById("checkout-form");
const contactForm = document.getElementById("contact-form");


// ============================================
// 2. CREATE PRODUCT DATA
// ============================================

const products = [];

productCards.forEach(function(card) {

    const product = {
        id: card.dataset.productId,
        name: card.querySelector("h3").textContent.trim(),
        price: Number(
            card.querySelector(".price").textContent
                .replace(/[^0-9.]/g, "")
        ),
        category: card.dataset.category
    };

    products.push(product);

});


// ============================================
// 3. INITIALIZE SHOPPING CART
// ============================================

let cart = [];

try {

    const savedCart = localStorage.getItem("buildMartCart");

    cart = savedCart ? JSON.parse(savedCart) : [];

    if (!Array.isArray(cart)) {
        cart = [];
    }

    cart = cart.filter(function(item) {

        return products.some(function(product) {
            return product.id === item.id;
        });

    }).map(function(item) {

        const product = products.find(function(product) {
            return product.id === item.id;
        });

        return {
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: Math.max(1, Number(item.quantity) || 1)
        };

    });

} catch (error) {

    cart = [];

    console.error("Could not load saved cart:", error);

}


// ============================================
// 4. SAVE CART TO LOCAL STORAGE
// ============================================

function saveCart() {

    localStorage.setItem("buildMartCart", JSON.stringify(cart));

}


// ============================================
// 5. ADD PRODUCTS TO CART
// ============================================

function addToCart(productId) {

    const product = products.find(function(item) {
        return item.id === productId;
    });

    if (!product) {
        alert("Product not found!");
        return;
    }

    const existingItem = cart.find(function(item) {
        return item.id === productId;
    });

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });

    }

    saveCart();

    displayCart();

    alert(product.name + " added to your cart!");

}


// ============================================
// 6. DISPLAY SHOPPING CART
// ============================================

function displayCart() {

    cartItemsContainer.innerHTML = "";

    let total = 0;
    let totalItems = 0;

    if (cart.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "Your shopping cart is empty.";

        cartItemsContainer.appendChild(emptyMessage);

    }

    cart.forEach(function(item) {

        const itemTotal = item.price * item.quantity;

        total += itemTotal;

        totalItems += item.quantity;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        const itemName = document.createElement("h3");

        itemName.textContent = item.name;

        const itemPrice = document.createElement("p");

        itemPrice.textContent =
            "KSh " + item.price.toLocaleString("en-KE") +
            " each";

        const quantity = document.createElement("p");

        quantity.textContent = "Quantity: " + item.quantity;

        const subtotal = document.createElement("p");

        subtotal.textContent =
            "Subtotal: KSh " +
            itemTotal.toLocaleString("en-KE");

        const decreaseButton = document.createElement("button");

        decreaseButton.type = "button";

        decreaseButton.textContent = "-";

        decreaseButton.addEventListener("click", function() {
            decreaseQuantity(item.id);
        });

        const increaseButton = document.createElement("button");

        increaseButton.type = "button";

        increaseButton.textContent = "+";

        increaseButton.addEventListener("click", function() {
            increaseQuantity(item.id);
        });

        const removeButton = document.createElement("button");

        removeButton.type = "button";

        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", function() {
            removeFromCart(item.id);
        });

        cartItem.appendChild(itemName);

        cartItem.appendChild(itemPrice);

        cartItem.appendChild(quantity);

        cartItem.appendChild(subtotal);

        cartItem.appendChild(decreaseButton);

        cartItem.appendChild(increaseButton);

        cartItem.appendChild(removeButton);

        cartItemsContainer.appendChild(cartItem);

    });

    cartTotal.textContent = total.toLocaleString("en-KE");

    cartCount.textContent = totalItems;

}


// ============================================
// 7. INCREASE PRODUCT QUANTITY
// ============================================

function increaseQuantity(productId) {

    const item = cart.find(function(product) {
        return product.id === productId;
    });

    if (item) {

        item.quantity++;

        saveCart();

        displayCart();

    }

}


// ============================================
// 8. DECREASE PRODUCT QUANTITY
// ============================================

function decreaseQuantity(productId) {

    const item = cart.find(function(product) {
        return product.id === productId;
    });

    if (item) {

        item.quantity--;

        if (item.quantity <= 0) {

            removeFromCart(productId);

        } else {

            saveCart();

            displayCart();

        }

    }

}


// ============================================
// 9. REMOVE PRODUCT FROM CART
// ============================================

function removeFromCart(productId) {

    cart = cart.filter(function(item) {
        return item.id !== productId;
    });

    saveCart();

    displayCart();

}


// ============================================
// 10. CLEAR THE ENTIRE CART
// ============================================

clearCartButton.addEventListener("click", function() {

    if (cart.length === 0) {

        alert("Your cart is already empty!");

        return;

    }

    const confirmClear = confirm(
        "Are you sure you want to clear your cart?"
    );

    if (confirmClear) {

        cart = [];

        saveCart();

        displayCart();

        alert("Your cart has been cleared!");

    }

});


// ============================================
// 11. ADD TO CART BUTTONS
// ============================================

document.querySelectorAll(".add-to-cart").forEach(function(button) {

    button.addEventListener("click", function() {

        const productId = this.dataset.id;

        addToCart(productId);

    });

});


// ============================================
// 12. SEARCH PRODUCTS
// ============================================

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const searchTerm = searchInput.value.toLowerCase().trim();

    let foundProducts = 0;

    productCards.forEach(function(card) {

        const productName =
            card.querySelector("h3").textContent.toLowerCase();

        const productCategory = card.dataset.category.toLowerCase();

        const productDescription =
            card.querySelector("p").textContent.toLowerCase();

        const matches =
            productName.includes(searchTerm) ||
            productCategory.includes(searchTerm) ||
            productDescription.includes(searchTerm);

        if (matches) {

            card.style.display = "block";

            foundProducts++;

        } else {

            card.style.display = "none";

        }

    });

    if (foundProducts === 0) {

        alert("Sorry! No products found.");

    }

});


// ============================================
// 13. FILTER PRODUCTS BY CATEGORY
// ============================================

document.querySelectorAll(".category-card a").forEach(function(link) {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const categoryName = this
            .closest(".category-card")
            .querySelector("h3")
            .textContent
            .toLowerCase();

        const categoryMap = {
            "cement": "cement",
            "steel & metal": "steel",
            "timber": "timber",
            "roofing": "roofing",
            "plumbing": "plumbing",
            "paints": "paint"
        };

        const selectedCategory = categoryMap[categoryName];

        productCards.forEach(function(card) {

            if (card.dataset.category === selectedCategory) {

                card.style.display = "block";

            } else {

                card.style.display = "none";

            }

        });

        document.getElementById("products").scrollIntoView({
            behavior: "smooth"
        });

    });

});


// ============================================
// 14. RESET SEARCH AND FILTERS
// ============================================

searchInput.addEventListener("input", function() {

    if (this.value.trim() === "") {

        productCards.forEach(function(card) {

            card.style.display = "block";

        });

    }

});


// ============================================
// 15. SHOPPING CART NAVIGATION
// ============================================

cartButton.addEventListener("click", function() {

    document.getElementById("cart").scrollIntoView({
        behavior: "smooth"
    });

});


// ============================================
// 16. CHECKOUT FORM
// ============================================

checkoutForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (cart.length === 0) {

        alert("Your cart is empty. Please add products first.");

        return;

    }

    const customerName =
        document.getElementById("customer-name").value.trim();

    const customerEmail =
        document.getElementById("customer-email").value.trim();

    const customerPhone =
        document.getElementById("customer-phone").value.trim();

    const deliveryLocation =
        document.getElementById("delivery-location").value.trim();

    const paymentMethod =
        document.getElementById("payment-method").value;

    if (
        !customerName ||
        !customerEmail ||
        !customerPhone ||
        !deliveryLocation ||
        !paymentMethod
    ) {

        alert("Please complete all checkout fields.");

        return;

    }

    const orderTotal = cart.reduce(function(total, item) {

        return total + (item.price * item.quantity);

    }, 0);

    const order = {

        orderNumber: "BM" + Date.now(),

        customer: {
            name: customerName,
            email: customerEmail,
            phone: customerPhone,
            location: deliveryLocation
        },

        paymentMethod: paymentMethod,

        products: [...cart],

        total: orderTotal,

        orderDate: new Date().toLocaleString()

    };

    try {

        const savedOrders = JSON.parse(
            localStorage.getItem("buildMartOrders") || "[]"
        );

        if (!Array.isArray(savedOrders)) {
            throw new Error("Invalid saved orders");
        }

        savedOrders.push(order);

        localStorage.setItem(
            "buildMartOrders",
            JSON.stringify(savedOrders)
        );

    } catch (error) {

        console.error("Could not save order:", error);

        alert("We could not save your order. Please try again.");

        return;

    }

    alert(
        "Order placed successfully!\n\n" +
        "Order Number: " + order.orderNumber + "\n" +
        "Customer: " + customerName + "\n" +
        "Total: KSh " + orderTotal.toLocaleString("en-KE") + "\n\n" +
        "Thank you for shopping with BuildMart!"
    );

    cart = [];

    saveCart();

    displayCart();

    checkoutForm.reset();

});


// ============================================
// 17. CONTACT FORM
// ============================================

contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const contactName =
        document.getElementById("contact-name").value.trim();

    const contactEmail =
        document.getElementById("contact-email").value.trim();

    const contactMessage =
        document.getElementById("contact-message").value.trim();

    if (!contactName || !contactEmail || !contactMessage) {

        alert("Please fill in all contact form fields.");

        return;

    }

    alert(
        "Thank you, " + contactName +
        "! Your message has been received."
    );

    contactForm.reset();

});


// ============================================
// 18. INITIALIZE WEBSITE
// ============================================

// Display saved shopping cart when the page loads.

displayCart();

console.log("Welcome to BuildMart!");

console.log("Products available:", products);