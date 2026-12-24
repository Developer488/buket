document.addEventListener("DOMContentLoaded", () => {
    let cart = JSON.parse(localStorage.getItem("floraCart")) || [];

    const catalogGrid = document.getElementById("flower-catalog-grid");
    const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
    const sortSelect = document.getElementById("sort-select");
    const cartSidebar = document.getElementById("cart-sidebar");
    const cartOverlay = document.getElementById("cart-overlay");
    const openCartBtn = document.getElementById("open-cart-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");
    const cartItemsContainer = document.getElementById("cart-items");
    const cartCountEl = document.getElementById("cart-count");
    const cartTotalPriceEl = document.getElementById("cart-total-price");
    const checkoutBtn = document.getElementById("checkout-btn");
    const toastEl = document.getElementById("toast");
    const orderModal = document.getElementById("order-modal");
    const closeModalBtn = document.getElementById("close-modal-btn");
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const navLinks = document.querySelector(".nav-links");

    const allCards = catalogGrid ? Array.from(catalogGrid.querySelectorAll(".flower-card")) : [];
    let activeCategory = "all";

    function normalizeCategory(value) {
        return (value || "")
            .trim()
            .toLowerCase()
            .replace(/ı/g, "i")
            .replace(/ş/g, "s")
            .replace(/ğ/g, "g")
            .replace(/ü/g, "u")
            .replace(/ö/g, "o")
            .replace(/ç/g, "c");
    }

    function updateCategoryCounts() {
        filterButtons.forEach(btn => {
            const btnCat = normalizeCategory(btn.dataset.category);
            const count = btnCat === "all"
                ? allCards.length
                : allCards.filter(card => normalizeCategory(card.dataset.category) === btnCat).length;

            let badge = btn.querySelector(".cat-count");
            if (!badge) {
                badge = document.createElement("span");
                badge.className = "cat-count";
                btn.appendChild(badge);
            }
            badge.textContent = count;
        });
    }

    function applyFilterAndSort() {
        if (!catalogGrid) return;

        const sortedCards = [...allCards];

        if (sortSelect && sortSelect.value === "price-asc") {
            sortedCards.sort((a, b) => Number(a.dataset.price || 0) - Number(b.dataset.price || 0));
        } else if (sortSelect && sortSelect.value === "price-desc") {
            sortedCards.sort((a, b) => Number(b.dataset.price || 0) - Number(a.dataset.price || 0));
        }

        const currentCat = normalizeCategory(activeCategory);
        let visibleCount = 0;

        sortedCards.forEach(card => {
            const cardCat = normalizeCategory(card.dataset.category);
            const isMatch = currentCat === "all" || cardCat === currentCat;

            if (isMatch) {
                card.style.setProperty("display", "flex", "important");
                card.classList.remove("card-reveal");
                void card.offsetWidth;
                card.classList.add("card-reveal");
                visibleCount++;
            } else {
                card.style.setProperty("display", "none", "important");
            }

            catalogGrid.appendChild(card);
        });

        let emptyMsg = catalogGrid.querySelector(".no-items-msg");
        if (visibleCount === 0) {
            if (!emptyMsg) {
                emptyMsg = document.createElement("p");
                emptyMsg.className = "no-items-msg";
                emptyMsg.textContent = "Bu kategoride henüz çiçek bulunmuyor.";
                catalogGrid.appendChild(emptyMsg);
            }
            emptyMsg.style.display = "block";
        } else if (emptyMsg) {
            emptyMsg.style.display = "none";
        }
    }

    function selectCategory(category, focusBtn = false) {
        activeCategory = category;

        filterButtons.forEach(btn => {
            const isSelected = btn.dataset.category === category;
            btn.classList.toggle("active", isSelected);
            btn.setAttribute("aria-pressed", String(isSelected));
            if (isSelected && focusBtn) {
                btn.focus();
            }
        });

        applyFilterAndSort();
    }

    filterButtons.forEach((btn, index) => {
        btn.setAttribute("type", "button");
        btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));

        btn.addEventListener("click", () => {
            selectCategory(btn.dataset.category, false);
        });

        btn.addEventListener("keydown", e => {
            if (e.key === "ArrowRight") {
                e.preventDefault();
                const nextBtn = filterButtons[(index + 1) % filterButtons.length];
                selectCategory(nextBtn.dataset.category, true);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                const prevBtn = filterButtons[(index - 1 + filterButtons.length) % filterButtons.length];
                selectCategory(prevBtn.dataset.category, true);
            }
        });
    });

    if (sortSelect) {
        sortSelect.addEventListener("change", applyFilterAndSort);
    }

    // Sepete Ekleme (Otomatik kart bilgisi okuma + global erişim)
    function addItemToCart(id, name, price, image) {
        const cleanPrice = Number(String(price).replace(/[^\d.]/g, "")) || 0;
        const itemKey = String(id || name);
        const existing = cart.find(item => String(item.id) === itemKey);

        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                id: itemKey,
                name: name,
                price: cleanPrice,
                image: image,
                quantity: 1
            });
        }

        saveAndUpdateCart();
        showToast(`"${name}" sepete eklendi!`);
    }

    window.addToCart = addItemToCart;

    // Kartlardaki tüm "Sepete Ekle" butonlarını otomatik yakala
    if (catalogGrid) {
        catalogGrid.addEventListener("click", e => {
            const btn = e.target.closest(".add-to-cart-btn");
            if (!btn) return;

            // Butonda zaten inline onclick varsa çift eklemeyi önle
            if (btn.hasAttribute("onclick")) return;

            const card = btn.closest(".flower-card");
            if (!card) return;

            const name = card.querySelector(".flower-name")?.textContent.trim() || "Çiçek";
            const rawPrice = card.dataset.price || card.querySelector(".flower-price")?.textContent || "0";
            const image = card.querySelector("img")?.getAttribute("src") || "";

            addItemToCart(name, name, rawPrice, image);
        });
    }

    // Sepet içi +, - ve Sil butonlarını olay delegasyonu ile yönet
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener("click", e => {
            const row = e.target.closest(".cart-item");
            if (!row) return;
            const itemId = row.dataset.id;

            if (e.target.closest(".qty-plus")) {
                updateQuantity(itemId, 1);
            } else if (e.target.closest(".qty-minus")) {
                updateQuantity(itemId, -1);
            } else if (e.target.closest(".remove-item-btn")) {
                removeFromCart(itemId);
            }
        });
    }

    function updateQuantity(flowerId, delta) {
        const item = cart.find(i => String(i.id) === String(flowerId));
        if (!item) return;

        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => String(i.id) !== String(flowerId));
        }
        saveAndUpdateCart();
    }

    function removeFromCart(flowerId) {
        cart = cart.filter(i => String(i.id) !== String(flowerId));
        saveAndUpdateCart();
    }

    function saveAndUpdateCart() {
        localStorage.setItem("floraCart", JSON.stringify(cart));
        renderCart();
    }

    function renderCart() {
        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = "";

        const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

        if (cartCountEl) cartCountEl.textContent = totalCount;
        if (cartTotalPriceEl) cartTotalPriceEl.textContent = `${totalPrice.toLocaleString("tr-TR")} ₺`;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Sepetiniz şu an boş.</p>`;
            return;
        }

        cart.forEach(item => {
            const row = document.createElement("div");
            row.className = "cart-item";
            row.dataset.id = item.id;
            row.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">${(item.price * item.quantity).toLocaleString("tr-TR")} ₺</div>
                    <div class="cart-item-controls">
                        <button type="button" class="qty-btn qty-minus">-</button>
                        <span>${item.quantity}</span>
                        <button type="button" class="qty-btn qty-plus">+</button>
                        <button type="button" class="remove-item-btn" aria-label="Ürünü Sil">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(row);
        });
    }

    function toggleCart(isOpen) {
        if (cartSidebar) cartSidebar.classList.toggle("active", isOpen);
        if (cartOverlay) cartOverlay.classList.toggle("active", isOpen);
    }

    if (openCartBtn) openCartBtn.addEventListener("click", () => toggleCart(true));
    if (closeCartBtn) closeCartBtn.addEventListener("click", () => toggleCart(false));
    if (cartOverlay) cartOverlay.addEventListener("click", () => toggleCart(false));

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add("show");
        setTimeout(() => toastEl.classList.remove("show"), 2500);
    }

 if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) {
            showToast("Lütfen önce sepetinize çiçek ekleyin.");
            return;
        }
        window.location.href = "ödeme.html";
    });
}

    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", () => {
            if (orderModal) orderModal.classList.remove("active");
        });
    }

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener("click", () => {
            navLinks.classList.toggle("active");
        });
    }

    updateCategoryCounts();
    renderCart();
});