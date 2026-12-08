(function() {
    const form = document.getElementById("designer-form");
    if (!form) {
        return;
    }

    const description = document.getElementById("house-description");
    const results = document.getElementById("designer-results");
    const errorMessage = document.getElementById("designer-error");
    const exampleButton = document.getElementById("example-description");
    const editButton = document.getElementById("edit-design");
    const catalog = [
        { id: "1", name: "Simba Cement 50kg", price: 850, unit: "bag", stage: "Foundation" },
        { id: "2", name: "Steel Bar 12mm", price: 1200, unit: "bar", stage: "Foundation" },
        { id: "3", name: "Construction Timber", price: 650, unit: "piece", stage: "Roofing" },
        { id: "4", name: "Roofing Sheets", price: 1500, unit: "sheet", stage: "Roofing" },
        { id: "5", name: "PVC Water Pipes", price: 450, unit: "length", stage: "Plumbing" },
        { id: "6", name: "Wall Paint 4 Litres", price: 1800, unit: "tin", stage: "Painting" }
    ];
    const allStages = ["Foundation", "Walling", "Roofing", "Flooring", "Plumbing", "Electrical", "Painting", "Finishing"];
    const unavailableMaterials = [
        "Sand, ballast, blocks/bricks, damp-proofing, and reinforcement accessories",
        "Electrical cable, conduits, switches, and fittings",
        "Tiles, doors, windows, ceiling, and other finish materials",
        "Labour, delivery, permits, and professional fees"
    ];

    function numberFromText(text, expression, fallback) {
        const match = text.match(expression);
        if (!match) {
            return fallback;
        }
        const words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
        const value = Number(match[1]) || words[match[1].toLowerCase()];
        return Number.isFinite(value) ? value : fallback;
    }

    function readDescription() {
        const text = description.value.toLowerCase();
        const bedrooms = numberFromText(text, /\b(one|two|three|four|five|six|seven|eight|\d+)[\s-]*(?:bed(?:room)?s?)\b/i, 3);
        const bathrooms = numberFromText(text, /\b(one|two|three|four|five|six|seven|eight|\d+)\s*(?:bath(?:room)?s?|bathrooms?)\b/i, 2);
        const areaMatch = text.match(/\b(\d{2,3}(?:\.\d+)?)\s*(?:square\s*met(?:er|re)s?|sqm|m2|m²)\b/i);
        const area = areaMatch ? Number(areaMatch[1]) : 150;
        const houseType = /\bmaisonette\b/i.test(text) ? "Maisonette" :
            /\bvilla\b/i.test(text) ? "Villa" :
            /\b(apartment|other)\b/i.test(text) ? "Other" : "Bungalow";
        const style = /\bminimalist\b/i.test(text) ? "Minimalist" :
            /\btraditional\b/i.test(text) ? "Traditional" :
            /\bcontemporary\b/i.test(text) ? "Contemporary" : "Modern";
        const roof = /\b(tile|tiled)\s+roof\b/i.test(text) ? "Tile roof" :
            /\bflat\s+roof\b/i.test(text) ? "Flat roof" :
            "Standard roofing sheets";

        document.getElementById("bedrooms").value = bedrooms;
        document.getElementById("bathrooms").value = bathrooms;
        document.getElementById("floor-area").value = area;
        document.getElementById("house-type").value = houseType;
        document.getElementById("design-style").value = style;
        document.getElementById("roof-type").value = roof;
        document.getElementById("master-ensuite").checked = /\bensuite\b/i.test(text);
        document.getElementById("veranda").checked = /\bveranda\b/i.test(text);
    }

    function getRequirements() {
        return {
            bedrooms: Number(document.getElementById("bedrooms").value),
            bathrooms: Number(document.getElementById("bathrooms").value),
            area: Number(document.getElementById("floor-area").value),
            houseType: document.getElementById("house-type").value,
            style: document.getElementById("design-style").value,
            roof: document.getElementById("roof-type").value,
            masterEnsuite: document.getElementById("master-ensuite").checked,
            veranda: document.getElementById("veranda").checked
        };
    }

    function getRoomList(requirements) {
        const bedrooms = Array.from({ length: requirements.bedrooms }, function(_, index) {
            return index === 0 ? "Master bedroom" : "Bedroom " + (index + 1);
        });
        const bathrooms = Array.from({ length: requirements.bathrooms }, function(_, index) {
            if (requirements.masterEnsuite && index === 0) {
                return "Master ensuite";
            }
            return "Bathroom " + (index + 1);
        });
        return ["Living room", "Kitchen", "Dining", ...bedrooms, ...bathrooms]
            .concat(requirements.veranda ? ["Veranda"] : []);
    }

    function renderFloorplan(requirements) {
        const container = document.getElementById("floorplan");
        const rooms = getRoomList(requirements);
        const columns = 3;
        const rows = Math.ceil(rooms.length / columns);
        const svgNamespace = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNamespace, "svg");
        svg.setAttribute("viewBox", "0 0 600 " + (rows * 112 + 24));
        svg.setAttribute("aria-label", "Conceptual room-block layout with " + rooms.join(", "));
        svg.setAttribute("role", "img");

        rooms.forEach(function(room, index) {
            const column = index % columns;
            const row = Math.floor(index / columns);
            const rect = document.createElementNS(svgNamespace, "rect");
            rect.setAttribute("x", 8 + column * 196);
            rect.setAttribute("y", 8 + row * 112);
            rect.setAttribute("width", 188);
            rect.setAttribute("height", 104);
            rect.setAttribute("rx", 4);
            rect.setAttribute("class", index % 2 === 0 ? "room-block room-block-alt" : "room-block");

            const label = document.createElementNS(svgNamespace, "text");
            label.setAttribute("x", 102 + column * 196);
            label.setAttribute("y", 64 + row * 112);
            label.setAttribute("text-anchor", "middle");
            label.textContent = room;
            svg.appendChild(rect);
            svg.appendChild(label);
        });

        container.replaceChildren(svg);
    }

    function estimateItems(area, roof) {
        const items = [
            { product: catalog[0], quantity: Math.ceil(area * 0.32), stage: "Foundation" },
            { product: catalog[1], quantity: Math.ceil(area * 0.18), stage: "Foundation" },
            { product: catalog[0], quantity: Math.ceil(area * 0.2), stage: "Flooring" }
        ];
        if (roof === "Standard roofing sheets" || roof === "Tile roof") {
            items.push({ product: catalog[2], quantity: Math.ceil(area * 0.24), stage: "Roofing" });
        }
        if (roof === "Standard roofing sheets") {
            items.push({ product: catalog[3], quantity: Math.ceil(area * 0.12), stage: "Roofing" });
        }
        items.push(
            { product: catalog[4], quantity: Math.ceil(area * 0.1), stage: "Plumbing" },
            { product: catalog[5], quantity: Math.ceil(area * 0.08), stage: "Painting" }
        );
        return items;
    }

    function formatCurrency(amount) {
        return "KSh " + amount.toLocaleString("en-KE");
    }

    function renderEstimate(requirements) {
        const items = estimateItems(requirements.area, requirements.roof);
        const tableBody = document.getElementById("boq-items");
        const stagesElement = document.getElementById("stage-summary");
        const stageTotals = {};
        let total = 0;
        tableBody.replaceChildren();

        items.forEach(function(item, index) {
            const lineTotal = item.quantity * item.product.price;
            total += lineTotal;
            stageTotals[item.stage] = (stageTotals[item.stage] || 0) + lineTotal;
            const row = document.createElement("tr");
            const values = [
                item.stage,
                item.product.name,
                item.quantity + " " + item.product.unit + (item.quantity === 1 ? "" : "s"),
                formatCurrency(item.product.price),
                formatCurrency(lineTotal)
            ];
            values.forEach(function(value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });
            const actionCell = document.createElement("td");
            const addButton = document.createElement("button");
            addButton.type = "button";
            addButton.className = "table-add-button";
            addButton.textContent = "Add";
            addButton.setAttribute("aria-label", "Add " + item.product.name + " to cart");
            addButton.addEventListener("click", function() {
                addItemsToCart([{ product: item.product, quantity: item.quantity }]);
            });
            actionCell.appendChild(addButton);
            row.appendChild(actionCell);
            row.dataset.lineIndex = String(index);
            tableBody.appendChild(row);
        });

        stagesElement.replaceChildren();
        allStages.forEach(function(stage) {
            const stageRow = document.createElement("div");
            stageRow.className = "stage-total";
            const label = document.createElement("span");
            label.textContent = stage;
            const value = document.createElement("strong");
            value.textContent = formatCurrency(stageTotals[stage] || 0);
            stageRow.appendChild(label);
            stageRow.appendChild(value);
            stagesElement.appendChild(stageRow);
        });
        document.getElementById("estimate-total").textContent = formatCurrency(total);
        const unpriced = unavailableMaterials.slice();
        if (requirements.roof === "Tile roof") {
            unpriced.push("Tile roof covering");
        } else if (requirements.roof === "Flat roof") {
            unpriced.push("Flat-roof membrane and waterproofing");
        } else if (requirements.roof === "Not specified") {
            unpriced.push("Roofing materials (roof preference not specified)");
        }
        document.getElementById("unpriced-materials").textContent = unpriced.join(". ") + ".";
        document.getElementById("requirements-summary").textContent =
            requirements.style + " " + requirements.houseType.toLowerCase() + " · " +
            requirements.bedrooms + " bedroom" + (requirements.bedrooms === 1 ? "" : "s") + " · " +
            requirements.bathrooms + " bathroom" + (requirements.bathrooms === 1 ? "" : "s") + " · " +
            requirements.area + " m²" + (requirements.masterEnsuite ? " · master ensuite" : "") +
            (requirements.veranda ? " · veranda" : "") +
            " · " + requirements.roof.toLowerCase();
        document.getElementById("cart-feedback").textContent = "";
    }

    function addItemsToCart(items) {
        const feedback = document.getElementById("cart-feedback");
        try {
            const savedCart = JSON.parse(localStorage.getItem("buildMartCart") || "[]");
            if (!Array.isArray(savedCart)) {
                throw new Error("The saved cart is not a list.");
            }
            items.forEach(function(item) {
                const existing = savedCart.find(function(cartItem) {
                    return cartItem && String(cartItem.id) === item.product.id;
                });
                if (existing) {
                    existing.quantity = Math.max(1, Number(existing.quantity) || 1) + item.quantity;
                } else {
                    savedCart.push({
                        id: item.product.id,
                        name: item.product.name,
                        price: item.product.price,
                        quantity: item.quantity
                    });
                }
            });
            localStorage.setItem("buildMartCart", JSON.stringify(savedCart));
            const count = savedCart.reduce(function(sum, item) {
                return sum + Math.max(1, Number(item.quantity) || 1);
            }, 0);
            document.querySelectorAll("#cart-count").forEach(function(element) {
                element.textContent = count;
            });
            feedback.textContent = "Materials added to your cart. Review quantities and prices at checkout.";
        } catch (error) {
            console.error("Could not update the shopping cart:", error);
            feedback.textContent = "We could not update your cart. Please enable local storage and try again.";
        }
    }

    form.addEventListener("submit", function(event) {
        event.preventDefault();
        errorMessage.hidden = true;

        if (!form.reportValidity()) {
            return;
        }

        const requirements = getRequirements();
        if (
            !Number.isInteger(requirements.bedrooms) || requirements.bedrooms < 1 || requirements.bedrooms > 8 ||
            !Number.isInteger(requirements.bathrooms) || requirements.bathrooms < 1 || requirements.bathrooms > 8 ||
            !Number.isFinite(requirements.area) || requirements.area < 30 || requirements.area > 500
        ) {
            errorMessage.textContent = "Enter 1–8 bedrooms and bathrooms, and a floor area from 30 to 500 m².";
            errorMessage.hidden = false;
            return;
        }

        renderFloorplan(requirements);
        renderEstimate(requirements);
        results.hidden = false;
        results.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    exampleButton.addEventListener("click", function() {
        description.value = "I want a modern three-bedroom bungalow with a master ensuite, two additional bedrooms, a kitchen, a living room, two bathrooms, a dining area, and a small veranda. I want it to be approximately 150 square metres.";
        readDescription();
        description.focus();
    });

    description.addEventListener("change", readDescription);
    editButton.addEventListener("click", function() {
        document.getElementById("designer-form").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    try {
        const savedCart = JSON.parse(localStorage.getItem("buildMartCart") || "[]");
        const count = Array.isArray(savedCart) ? savedCart.reduce(function(sum, item) {
            return sum + Math.max(1, Number(item.quantity) || 1);
        }, 0) : 0;
        document.querySelectorAll("#cart-count").forEach(function(element) {
            element.textContent = count;
        });
    } catch (error) {
        console.error("Could not read the shopping cart:", error);
    }

    document.getElementById("add-all-to-cart").addEventListener("click", function() {
        if (!results.hidden) {
            const requirements = getRequirements();
            addItemsToCart(estimateItems(requirements.area, requirements.roof));
        }
    });
})();
