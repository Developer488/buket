document.addEventListener("DOMContentLoaded", () => {
    let cart = JSON.parse(localStorage.getItem("floraCart")) || [];

    const summaryItemsEl = document.getElementById("summary-items");
    const subtotalEl = document.getElementById("summary-subtotal");
    const totalEl = document.getElementById("summary-total");
    const checkoutForm = document.getElementById("checkout-form");
    const formError = document.getElementById("form-error");
    const successModal = document.getElementById("success-modal");
    const orderCodeEl = document.getElementById("order-code");

    const cardNumberInput = document.getElementById("card-number");
    const cardExpiryInput = document.getElementById("card-expiry");
    const cardCvvInput = document.getElementById("card-cvv");
    const deliveryDateInput = document.getElementById("delivery-date");

    // Teslimat tarihi için minimum bugünü ayarla
    const today = new Date().toISOString().split("T")[0];
    deliveryDateInput.min = today;
    deliveryDateInput.value = today;

    // Sepet özetini çiz
    function renderSummary() {
        summaryItemsEl.innerHTML = "";

        if (cart.length === 0) {
            summaryItemsEl.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem;">Sepetiniz boş. Ödeme yapmadan önce çiçek ekleyin.</p>`;
            subtotalEl.textContent = "0 ₺";
            totalEl.textContent = "0 ₺";
            return;
        }

        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

        cart.forEach(item => {
            const row = document.createElement("div");
            row.className = "summary-item";
            row.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="summary-item-info">
                    <h4>${item.name}</h4>
                    <span>${item.quantity} adet</span>
                </div>
                <div class="summary-item-price">${(item.price * item.quantity).toLocaleString("tr-TR")} ₺</div>
            `;
            summaryItemsEl.appendChild(row);
        });

        subtotalEl.textContent = `${total.toLocaleString("tr-TR")} ₺`;
        totalEl.textContent = `${total.toLocaleString("tr-TR")} ₺`;
    }

    // Kart numarası otomatik boşluk formatı (1234 5678 9012 3456)
    cardNumberInput.addEventListener("input", e => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
        e.target.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    });

    // Son kullanma tarihi otomatik formatı (AA/YY)
    cardExpiryInput.addEventListener("input", e => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
        if (digits.length >= 3) {
            e.target.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        } else {
            e.target.value = digits;
        }
    });

    // CVV sadece rakam
    cardCvvInput.addEventListener("input", e => {
        e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3);
    });

    // Form gönderimi ve basit doğrulama
    checkoutForm.addEventListener("submit", e => {
        e.preventDefault();
        formError.textContent = "";

        if (cart.length === 0) {
            formError.textContent = "Sepetiniz boş. Lütfen önce çiçek ekleyin.";
            return;
        }

        const fullName = document.getElementById("full-name").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const email = document.getElementById("email").value.trim();
        const address = document.getElementById("address").value.trim();
        const cardName = document.getElementById("card-name").value.trim();
        const cardDigits = cardNumberInput.value.replace(/\D/g, "");
        const expiry = cardExpiryInput.value.trim();
        const cvv = cardCvvInput.value.trim();

        if (!fullName || !phone || !email || !address || !cardName) {
            formError.textContent = "Lütfen yıldızlı (*) zorunlu alanların tamamını doldurun.";
            return;
        }

        if (cardDigits.length !== 16) {
            formError.textContent = "Lütfen 16 haneli geçerli bir kart numarası girin.";
            return;
        }

        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
            formError.textContent = "Son kullanma tarihini AA/YY formatında girin (ör. 08/28).";
            return;
        }

        if (cvv.length !== 3) {
            formError.textContent = "Lütfen 3 haneli CVV kodunu girin.";
            return;
        }

        // Sipariş kodu oluştur ve sepeti temizle
        const orderCode = `#FB-${Math.floor(10000 + Math.random() * 90000)}`;
        orderCodeEl.textContent = orderCode;
        cart = [];
        localStorage.setItem("floraCart", JSON.stringify(cart));
        renderSummary();
        successModal.classList.add("active");
    });

    renderSummary();
});