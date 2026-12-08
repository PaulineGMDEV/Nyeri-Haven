(function() {
    const storageKey = "buildMartProductReviews";
    const ownerKey = "buildMartReviewOwner";
    const maxImageBytes = 500 * 1024;
    const imageTypes = ["image/jpeg", "image/png", "image/webp"];
    const samples = [
        {
            id: "sample-cement-1",
            productId: "1",
            name: "Mary W.",
            rating: 5,
            comment: "Consistent quality and easy to work with for a small home project.",
            date: "2026-01-18T10:00:00.000Z"
        },
        {
            id: "sample-steel-1",
            productId: "2",
            name: "Peter K.",
            rating: 4,
            comment: "Good, sturdy bars. They arrived in good condition.",
            date: "2026-02-04T10:00:00.000Z"
        },
        {
            id: "sample-timber-1",
            productId: "3",
            name: "Anne N.",
            rating: 5,
            comment: "Useful timber for framing and general construction work.",
            date: "2026-02-22T10:00:00.000Z"
        },
        {
            id: "sample-roofing-1",
            productId: "4",
            name: "David M.",
            rating: 4,
            comment: "The sheets look good and were straightforward to install.",
            date: "2026-03-11T10:00:00.000Z"
        }
    ];
    const reviewContainers = Array.from(document.querySelectorAll("[data-reviews-for]"));
    if (reviewContainers.length === 0) {
        return;
    }

    let reviews = samples.slice();
    let storageAvailable = true;
    let ownerId = "";

    function isValidReview(review) {
        return review &&
            typeof review.id === "string" &&
            typeof review.productId === "string" &&
            typeof review.name === "string" &&
            Number.isInteger(review.rating) &&
            review.rating >= 1 && review.rating <= 5 &&
            typeof review.comment === "string" &&
            typeof review.date === "string" &&
            !Number.isNaN(Date.parse(review.date)) &&
            (review.photo === undefined || (
                typeof review.photo === "string" &&
                /^data:image\/(?:jpeg|png|webp);base64,/i.test(review.photo)
            )) &&
            (review.ownerId === undefined || typeof review.ownerId === "string");
    }

    function loadReviews() {
        try {
            const stored = localStorage.getItem(storageKey);
            if (stored === null) {
                return;
            }
            const parsed = JSON.parse(stored);
            if (!Array.isArray(parsed) || !parsed.every(isValidReview)) {
                throw new Error("Saved review data has an invalid format.");
            }
            reviews = parsed;
        } catch (error) {
            storageAvailable = false;
            console.error("Could not load product reviews:", error);
            showStorageError("Saved reviews could not be loaded. Reviews are temporarily read-only.");
        }
    }

    function getOwnerId() {
        try {
            let id = localStorage.getItem(ownerKey);
            if (!id) {
                id = "reviewer-" + Date.now().toString(36) + "-" +
                    Math.random().toString(36).slice(2);
                localStorage.setItem(ownerKey, id);
            }
            return id;
        } catch (error) {
            storageAvailable = false;
            console.error("Could not initialize review ownership:", error);
            showStorageError("Your browser cannot save reviews, so editing and submitting are unavailable.");
            return "";
        }
    }

    function showStorageError(message) {
        reviewContainers.forEach(function(container) {
            let status = container.querySelector(".review-storage-error");
            if (!status) {
                status = document.createElement("p");
                status.className = "review-storage-error";
                status.setAttribute("role", "alert");
                container.prepend(status);
            }
            status.textContent = message;
        });
    }

    function makeElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) {
            element.className = className;
        }
        if (text !== undefined) {
            element.textContent = text;
        }
        return element;
    }

    function renderStars(rating, className) {
        const stars = makeElement("span", className || "review-stars");
        stars.setAttribute("aria-label", rating + " out of 5 stars");
        for (let value = 1; value <= 5; value++) {
            const star = makeElement("span", "star-shape " + (value <= rating ? "star-filled" : "star-empty"));
            star.setAttribute("aria-hidden", "true");
            stars.appendChild(star);
        }
        return stars;
    }

    function averageFor(productId) {
        const matching = reviews.filter(function(review) {
            return review.productId === productId;
        });
        const average = matching.length
            ? matching.reduce(function(total, review) { return total + review.rating; }, 0) / matching.length
            : 0;
        return { count: matching.length, average: average };
    }

    function sortedReviews(productId, sortBy) {
        return reviews.filter(function(review) {
            return review.productId === productId;
        }).sort(function(first, second) {
            if (sortBy === "oldest") {
                return Date.parse(first.date) - Date.parse(second.date);
            }
            if (sortBy === "highest") {
                return second.rating - first.rating || Date.parse(second.date) - Date.parse(first.date);
            }
            if (sortBy === "lowest") {
                return first.rating - second.rating || Date.parse(second.date) - Date.parse(first.date);
            }
            return Date.parse(second.date) - Date.parse(first.date);
        });
    }

    function createReviewForm(productId, formState) {
        const form = makeElement("form", "review-form");
        form.noValidate = false;
        form.dataset.productId = productId;

        const nameGroup = makeElement("div", "review-form-group");
        const nameLabel = makeElement("label", "", "Your name");
        nameLabel.htmlFor = "review-name-" + productId;
        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.id = nameLabel.htmlFor;
        nameInput.name = "reviewName";
        nameInput.maxLength = 60;
        nameInput.required = true;
        nameInput.autocomplete = "name";
        nameInput.value = formState.name || "";
        nameGroup.append(nameLabel, nameInput);
        form.appendChild(nameGroup);

        const ratingGroup = makeElement("fieldset", "review-rating-field");
        ratingGroup.appendChild(makeElement("legend", "", "Your rating"));
        const ratingOptions = makeElement("div", "rating-options");
        for (let value = 1; value <= 5; value++) {
            const label = makeElement("label", "rating-option");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = "reviewRating";
            input.value = String(value);
            input.required = true;
            input.checked = Number(formState.rating) === value;
            input.setAttribute("aria-label", value + (value === 1 ? " star" : " stars"));
            const stars = makeElement("span", "rating-stars");
            for (let starIndex = 0; starIndex < value; starIndex++) {
                const star = makeElement("span", "star-shape star-filled");
                star.setAttribute("aria-hidden", "true");
                stars.appendChild(star);
            }
            input.addEventListener("change", function() {
                ratingOptions.querySelectorAll(".rating-option").forEach(function(option) {
                    option.classList.toggle("is-selected", option.querySelector("input").checked);
                });
            });
            label.append(input, stars);
            ratingOptions.appendChild(label);
        }
        ratingGroup.appendChild(ratingOptions);
        form.appendChild(ratingGroup);

        const commentGroup = makeElement("div", "review-form-group");
        const commentLabel = makeElement("label", "", "Your review");
        commentLabel.htmlFor = "review-comment-" + productId;
        const commentInput = document.createElement("textarea");
        commentInput.id = commentLabel.htmlFor;
        commentInput.name = "reviewComment";
        commentInput.rows = 4;
        commentInput.minLength = 10;
        commentInput.maxLength = 1000;
        commentInput.required = true;
        commentInput.placeholder = "What did you think about this product?";
        commentInput.value = formState.comment || "";
        commentGroup.append(commentLabel, commentInput);
        form.appendChild(commentGroup);

        const photoGroup = makeElement("div", "review-form-group");
        const photoLabel = makeElement("label", "", "Add a photo (optional)");
        photoLabel.htmlFor = "review-photo-" + productId;
        const photoInput = document.createElement("input");
        photoInput.type = "file";
        photoInput.id = photoLabel.htmlFor;
        photoInput.name = "reviewPhoto";
        photoInput.accept = imageTypes.join(",");
        const photoHelp = makeElement("small", "review-photo-help", "JPEG, PNG or WebP, up to 500 KB.");
        photoInput.addEventListener("change", function() {
            const file = photoInput.files && photoInput.files[0];
            const invalidFile = file && (
                imageTypes.indexOf(file.type) === -1 ||
                file.size > maxImageBytes
            );
            photoInput.setCustomValidity(invalidFile ? "Choose a supported image no larger than 500 KB." : "");
            photoHelp.textContent = invalidFile
                ? "Choose a JPEG, PNG or WebP image no larger than 500 KB."
                : "JPEG, PNG or WebP, up to 500 KB.";
        });
        photoGroup.append(photoLabel, photoInput, photoHelp);
        if (formState.photo) {
            const currentPhoto = document.createElement("img");
            currentPhoto.className = "review-edit-photo";
            currentPhoto.src = formState.photo;
            currentPhoto.alt = "Current photo attached to your review";
            photoGroup.appendChild(currentPhoto);
        }
        form.appendChild(photoGroup);

        const actions = makeElement("div", "review-form-actions");
        const submit = document.createElement("button");
        submit.type = "submit";
        submit.className = "review-submit";
        submit.textContent = formState.id ? "Save changes" : "Submit review";
        actions.appendChild(submit);
        if (formState.id) {
            const cancel = document.createElement("button");
            cancel.type = "button";
            cancel.className = "review-cancel";
            cancel.textContent = "Cancel";
            cancel.addEventListener("click", function() {
                formState.resetEditing();
            });
            actions.appendChild(cancel);
        }
        form.appendChild(actions);

        const status = makeElement("p", "review-form-status");
        status.setAttribute("role", "status");
        form.appendChild(status);
        nameInput.addEventListener("input", function() {
            nameInput.setCustomValidity(nameInput.value.trim() ? "" : "Enter your name.");
        });
        commentInput.addEventListener("input", function() {
            commentInput.setCustomValidity(
                commentInput.value.trim().length >= 10 ? "" : "Write at least 10 non-space characters."
            );
        });

        form.addEventListener("submit", function(event) {
            event.preventDefault();
            if (!storageAvailable || !ownerId) {
                status.textContent = "Reviews cannot be saved in this browser right now.";
                return;
            }
            if (!form.reportValidity()) {
                return;
            }
            if (!nameInput.value.trim()) {
                nameInput.setCustomValidity("Enter your name.");
                nameInput.reportValidity();
                return;
            }
            if (commentInput.value.trim().length < 10) {
                commentInput.setCustomValidity("Write at least 10 non-space characters.");
                commentInput.reportValidity();
                return;
            }

            const selectedRating = form.querySelector('input[name="reviewRating"]:checked');
            const selectedPhoto = photoInput.files && photoInput.files[0];
            if (selectedPhoto && (
                imageTypes.indexOf(selectedPhoto.type) === -1 ||
                selectedPhoto.size > maxImageBytes
            )) {
                photoHelp.textContent = "Choose a JPEG, PNG or WebP image no larger than 500 KB.";
                photoInput.setCustomValidity("Choose a supported image no larger than 500 KB.");
                photoInput.reportValidity();
                return;
            }
            photoInput.setCustomValidity("");

            const saveReview = function(photo) {
                const review = {
                    id: formState.id || createId(),
                    productId: productId,
                    name: nameInput.value.trim(),
                    rating: Number(selectedRating.value),
                    comment: commentInput.value.trim(),
                    date: new Date().toISOString(),
                    ownerId: ownerId
                };
                const existing = formState.id ? reviews.find(function(item) {
                    return item.id === formState.id && item.ownerId === ownerId;
                }) : null;
                if (existing && existing.photo && !photo) {
                    review.photo = existing.photo;
                } else if (photo) {
                    review.photo = photo;
                }

                if (formState.id && !existing) {
                    status.textContent = "This review is no longer available to edit.";
                    return;
                }

                const updated = existing
                    ? reviews.map(function(item) { return item.id === existing.id ? review : item; })
                    : reviews.concat(review);
                if (!saveReviews(updated)) {
                    status.textContent = "Could not save your review. Your browser storage may be full.";
                    return;
                }
                reviews = updated;
                formState.resetEditing();
            };

            if (selectedPhoto) {
                const reader = new FileReader();
                reader.addEventListener("load", function() {
                    if (typeof reader.result !== "string" ||
                        !/^data:image\/(?:jpeg|png|webp);base64,/i.test(reader.result)) {
                        status.textContent = "The selected photo could not be read. Please choose another image.";
                        return;
                    }
                    saveReview(reader.result);
                });
                reader.addEventListener("error", function() {
                    status.textContent = "The selected photo could not be read. Please choose another image.";
                });
                reader.readAsDataURL(selectedPhoto);
            } else {
                saveReview("");
            }
        });

        return form;
    }

    function createId() {
        if (window.crypto && typeof window.crypto.randomUUID === "function") {
            return window.crypto.randomUUID();
        }
        return "review-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
    }

    function saveReviews(nextReviews) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(nextReviews));
            return true;
        } catch (error) {
            console.error("Could not save product reviews:", error);
            return false;
        }
    }

    function renderReviewList(container, productId, sortBy, formState, productName) {
        const summary = averageFor(productId);
        const reviewList = container.querySelector(".review-list");
        const averageValue = container.querySelector(".review-average");
        const countValue = container.querySelector(".review-count");
        const totalStars = container.querySelector(".review-average-stars");
        averageValue.textContent = summary.average.toFixed(1);
        countValue.textContent = summary.count + (summary.count === 1 ? " review" : " reviews");
        totalStars.replaceChildren();
        if (summary.count) {
            totalStars.appendChild(renderStars(Math.round(summary.average), "review-stars"));
        }

        reviewList.replaceChildren();
        const matching = sortedReviews(productId, sortBy);
        if (matching.length === 0) {
            reviewList.appendChild(makeElement("p", "no-reviews", "No reviews yet. Be the first to review this product."));
        }

        matching.forEach(function(review) {
            const article = makeElement("article", "review-item");
            const heading = makeElement("div", "review-item-heading");
            const author = makeElement("strong", "review-author", review.name);
            const rating = renderStars(review.rating, "review-stars");
            const date = document.createElement("time");
            date.className = "review-date";
            date.dateTime = review.date;
            date.textContent = new Date(review.date).toLocaleDateString("en-KE", {
                year: "numeric", month: "short", day: "numeric"
            });
            const authorDetails = makeElement("div", "review-author-details");
            authorDetails.append(author, date);
            heading.append(authorDetails, rating);
            article.appendChild(heading);
            article.appendChild(makeElement("p", "review-comment", review.comment));

            if (review.photo) {
                const photo = document.createElement("img");
                photo.className = "review-photo";
                photo.src = review.photo;
                photo.alt = "Photo attached to review of " + productName;
                photo.loading = "lazy";
                article.appendChild(photo);
            }

            if (review.ownerId && review.ownerId === ownerId) {
                const actions = makeElement("div", "review-actions");
                const edit = document.createElement("button");
                edit.type = "button";
                edit.className = "review-edit";
                edit.textContent = "Edit";
                edit.addEventListener("click", function() {
                    formState.beginEditing(review);
                });
                const remove = document.createElement("button");
                remove.type = "button";
                remove.className = "review-delete";
                remove.textContent = "Delete";
                remove.addEventListener("click", function() {
                    if (!window.confirm("Delete your review of " + productName + "?")) {
                        return;
                    }
                    const updated = reviews.filter(function(item) {
                        return item.id !== review.id;
                    });
                    if (!saveReviews(updated)) {
                        showStorageError("Could not delete the review. Please check your browser storage and try again.");
                        return;
                    }
                    reviews = updated;
                    renderAll();
                });
                actions.append(edit, remove);
                article.appendChild(actions);
            }
            reviewList.appendChild(article);
        });
    }

    function renderAll() {
        reviewContainers.forEach(function(container) {
            const productId = container.dataset.reviewsFor;
            const card = container.closest(".product-card");
            const productName = card.querySelector("h3").textContent.trim();
            const sortBy = container.querySelector(".review-sort").value;
            const formState = container.reviewFormState;
            renderReviewList(container, productId, sortBy, formState, productName);
            const formSlot = container.querySelector(".review-form-slot");
            formSlot.replaceChildren(createReviewForm(productId, formState));
        });
    }

    function initializeContainer(container) {
        const productId = container.dataset.reviewsFor;
        const card = container.closest(".product-card");
        if (!productId || !card || card.dataset.productId !== productId) {
            console.error("Product review section has no matching product card.", container);
            return;
        }

        const titleId = "reviews-title-" + productId;
        const section = makeElement("section", "product-review-section");
        section.setAttribute("aria-labelledby", titleId);
        const heading = makeElement("div", "product-review-heading");
        const headingTitle = makeElement("h4", "", "Customer reviews");
        headingTitle.id = titleId;
        const summary = makeElement("div", "review-summary");
        const average = makeElement("strong", "review-average", "New");
        average.setAttribute("aria-label", "Average product rating");
        const stars = makeElement("span", "review-average-stars");
        const count = makeElement("span", "review-count", "0 reviews");
        summary.append(average, stars, count);
        heading.append(headingTitle, summary);
        section.appendChild(heading);
        section.appendChild(makeElement("p", "review-demo-note", "Demo reviews are saved in this browser only. You can edit or delete reviews you submit here."));

        const toolbar = makeElement("div", "review-toolbar");
        const sortLabel = document.createElement("label");
        sortLabel.htmlFor = "review-sort-" + productId;
        sortLabel.textContent = "Sort by";
        const sort = document.createElement("select");
        sort.id = sortLabel.htmlFor;
        sort.className = "review-sort";
        [
            ["newest", "Newest"],
            ["oldest", "Oldest"],
            ["highest", "Highest rated"],
            ["lowest", "Lowest rated"]
        ].forEach(function(optionData) {
            const option = document.createElement("option");
            option.value = optionData[0];
            option.textContent = optionData[1];
            sort.appendChild(option);
        });
        toolbar.append(sortLabel, sort);
        section.appendChild(toolbar);

        const list = makeElement("div", "review-list");
        section.appendChild(list);
        section.appendChild(makeElement("h5", "review-form-title", "Write a review"));
        const formSlot = makeElement("div", "review-form-slot");
        section.appendChild(formSlot);
        container.replaceChildren(section);

        const formState = {
            id: "",
            name: "",
            rating: 0,
            comment: "",
            photo: "",
            beginEditing: function(review) {
                formState.id = review.id;
                formState.name = review.name;
                formState.rating = review.rating;
                formState.comment = review.comment;
                formState.photo = review.photo || "";
                renderAll();
                formSlot.scrollIntoView({ behavior: "smooth", block: "nearest" });
            },
            resetEditing: function() {
                formState.id = "";
                formState.name = "";
                formState.rating = 0;
                formState.comment = "";
                formState.photo = "";
                renderAll();
            }
        };
        container.reviewFormState = formState;
        sort.addEventListener("change", function() {
            renderReviewList(container, productId, sort.value, formState, card.querySelector("h3").textContent.trim());
        });
    }

    reviewContainers.forEach(initializeContainer);
    loadReviews();
    ownerId = getOwnerId();
    renderAll();
})();
