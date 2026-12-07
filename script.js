// ============================================
// 1. SELECT HTML ELEMENTS
// ============================================

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

const productContainer = document.querySelector(".product-container");
const productCards = document.querySelectorAll(".product-card");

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

    const savedItems = savedCart ? JSON.parse(savedCart) : [];

    if (!Array.isArray(savedItems)) {
        cart = [];
    } else {
        cart = savedItems.reduce(function(items, item) {

            if (!item || typeof item !== "object") {
                return items;
            }

            const product = products.find(function(candidate) {
                return candidate.id === String(item.id);
            });
            const id = product ? product.id : String(item.id || "");
            const name = product ? product.name : String(item.name || "");
            const price = product ? product.price : Number(item.price);

            if (
                !id ||
                !name ||
                !Number.isFinite(price) ||
                price < 0 ||
                (productCards.length > 0 && !product)
            ) {
                return items;
            }

            items.push({
                id: id,
                name: name,
                price: price,
                quantity: Math.max(1, Number(item.quantity) || 1)
            });

            return items;

        }, []);
    }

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

    let total = 0;
    let totalItems = 0;

    cart.forEach(function(item) {
        total += item.price * item.quantity;
        totalItems += item.quantity;
    });

    if (cartCount) {
        cartCount.textContent = totalItems;
    }

    if (cartTotal) {
        cartTotal.textContent = total.toLocaleString("en-KE");
    }

    if (!cartItemsContainer) {
        return;
    }

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "Your shopping cart is empty.";

        cartItemsContainer.appendChild(emptyMessage);

    }

    cart.forEach(function(item) {

        const itemTotal = item.price * item.quantity;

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

if (clearCartButton) {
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
}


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

if (searchForm && searchInput) {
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
}

const selectedCategory = new URLSearchParams(window.location.search).get("category");

if (selectedCategory) {
    productCards.forEach(function(card) {
        card.style.display =
            card.dataset.category === selectedCategory ? "block" : "none";
    });
}


// ============================================
// 14. RESET SEARCH AND FILTERS
// ============================================

if (searchInput) {
    searchInput.addEventListener("input", function() {

        if (this.value.trim() === "") {

            productCards.forEach(function(card) {

                card.style.display = "block";

            });
        }
    });
}

// ============================================
// 16. CHECKOUT FORM
// ============================================

if (checkoutForm) {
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
}


// ============================================
// 17. CONTACT FORM
// ============================================

if (contactForm) {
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
}



// Display the saved shopping cart when the page loads.

displayCart();

console.log("Welcome to BuildMart!");

console.log("Products available:", products);