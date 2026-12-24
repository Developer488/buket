// Çiçek Buketi Veri Seti
const products = [
    {
        id: 1,
        name: "Kızıl Tutku Gül Buketi",
        category: "gul",
        price: 1250,
        tag: "Çok Satan",
        desc: "21 adet kadife dokulu ithal kırmızı gül ve okaliptus yaprakları.",
        image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        name: "Pastel Bahar Rüyası",
        category: "mevsim",
        price: 980,
        tag: "Yeni",
        desc: "Şakayık, pembe lisyantus ve beyaz papatyaların romantik uyumu.",
        image: "https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        name: "Asil Beyaz Phalaenopsis",
        category: "orkide",
        price: 1650,
        tag: "Premium",
        desc: "Özel tasarım seramik saksısında çift dallı beyaz orkide.",
        image: "https://images.unsplash.com/photo-1566928401532-08a015e9f482?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        name: "Bohem Pampas & Kuru Çiçek",
        category: "kuru",
        price: 850,
        tag: "Kalıcı",
        desc: "Solmayan başak, lagurus ve doğal pampaslarla hazırlanan dekoratif buket.",
        image: "https://images.unsplash.com/photo-1596438459194-f275f413d6ff?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 5,
        name: "Pudra Zarafeti",
        category: "gul",
        price: 1150,
        tag: "Özel Tasarım",
        desc: "15 adet pudra pembesi çardak gülü ve cipsofilya dokunuşu.",
        image: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 6,
        name: "Güneş Işığı Ayçiçekleri",
        category: "mevsim",
        price: 890,
        tag: "Enerjik",
        desc: "Canlı sarı ayçiçekleri ve taze kır çiçekleriyle neşeli bir buket.",
        image: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 7,
        name: "Lavanta Esintisi",
        category: "kuru",
        price: 760,
        tag: "Mis Kokulu",
        desc: "Doğal kurutulmuş mor lavanta demetleri ve keten kurdele.",
        image: "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 8,
        name: "Mini Sukulent Bahçesi",
        category: "orkide",
        price: 920,
        tag: "Ofis Hediyesi",
        desc: "El yapımı beton saksıda 4 farklı türde bakımı kolay sukulent.",
        image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=600&q=80"
    }
];

// Sepet Verisi (LocalStorage'dan yükle)
let cart = JSON.parse(localStorage.getItem("floraCart")) || [];

// DOM Elementleri
const productsGrid = document.getElementById("products-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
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

// Ürünleri Ekrana Listele
function renderProducts(category = "all") {
    productsGrid.innerHTML = "";
    
    const filteredProducts = category === "all" 
        ? products 
        : products.filter(item => item.category === category);

    filteredProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <div class="product-img-wrapper">
                <span class="product-tag">${product.tag}</span>
                <img src="${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-desc">${product.desc}</p>
                <div class="product-bottom">
                    <span class="product-price">${product.price.toLocaleString("tr-TR")} ₺</span>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                        <i class="fa-solid fa-plus"></i> Sepete Ekle
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(card);
    });
}

// Kategori Filtreleme
filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderProducts(btn.dataset.category);
    });
});

// Sepete Ürün Ekle
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveAndUpdateCart();
    showToast(`"${product.name}" sepete eklendi!`);
}

// Ürün Adedini Güncelle
function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }

    saveAndUpdateCart();
}

// Ürünü Sepetten Sil
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveAndUpdateCart();
}

// Sepeti Kaydet ve Arayüzü Güncelle
function saveAndUpdateCart() {
    localStorage.setItem("floraCart", JSON.stringify(cart));
    renderCart();
}

// Sepet Arayüzünü Çiz
function renderCart() {
    cartItemsContainer.innerHTML = "";
    
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartCountEl.textContent = totalCount;
    cartTotalPriceEl.textContent = `${totalPrice.toLocaleString("tr-TR")} ₺`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Sepetiniz şu an boş. Koleksiyonumuzdan harika bir buket seçebilirsiniz.</p>`;
        return;
    }

    cart.forEach(item => {
        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <div class="cart-item-price">${(item.price * item.quantity).toLocaleString("tr-TR")} ₺</div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    <button class="remove-item-btn" onclick="removeFromCart(${item.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
}

// Sepet Aç / Kapat
function toggleCart(isOpen) {
    if (isOpen) {
        cartSidebar.classList.add("active");
        cartOverlay.classList.add("active");
    } else {
        cartSidebar.classList.remove("active");
        cartOverlay.classList.remove("active");
    }
}

openCartBtn.addEventListener("click", () => toggleCart(true));
closeCartBtn.addEventListener("click", () => toggleCart(false));
cartOverlay.addEventListener("click", () => toggleCart(false));

// Bildirim Göster
function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    setTimeout(() => {
        toastEl.classList.remove("show");
    }, 2500);
}

// Siparişi Tamamla
checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Lütfen önce sepetinize ürün ekleyin.");
        return;
    }

    toggleCart(false);
    orderModal.classList.add("active");
    
    // Sepeti ve notu temizle
    cart = [];
    document.getElementById("gift-note").value = "";
    saveAndUpdateCart();
});

closeModalBtn.addEventListener("click", () => {
    orderModal.classList.remove("active");
});

// Mobil Menü Aç/Kapat
mobileMenuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});

// Başlangıç Çalıştırması
renderProducts();
renderCart();