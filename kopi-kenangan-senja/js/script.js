//Toggle class active untuk hamburger menu
const navbarNav = document.querySelector(".navbar-nav");
//ketika hamburger menu di klik
document.querySelector("#hamburger-menu").onclick = (e) => {
  e.preventDefault();
  navbarNav.classList.toggle("active");
};

// Toggle class active untuk search form
const searchForm = document.querySelector(".search-form");
const searchBox = document.querySelector("#search-box");

document.querySelector("#search-button").onclick = (e) => {
  searchForm.classList.toggle("active");
  searchBox.focus();
  e.preventDefault();
};

// Toggle class active untuk shopping cart
const shoppingCart = document.querySelector(".shopping-cart");
document.querySelector("#shopping-cart-button").onclick = (e) => {
  shoppingCart.classList.toggle("active");
  e.preventDefault();
};

//klik di luar elemen
const hm = document.querySelector("#hamburger-menu");
const sb = document.querySelector("#search-button");
const sc = document.querySelector("#shopping-cart-button");

document.addEventListener("click", function (e) {
  if (!hm.contains(e.target) && !navbarNav.contains(e.target)) {
    navbarNav.classList.remove("active");
  }

  if (!sb.contains(e.target) && !searchForm.contains(e.target)) {
    searchForm.classList.remove("active");
  }
  if (!sc.contains(e.target) && !shoppingCart.contains(e.target)) {
    shoppingCart.classList.remove("active");
  }
});

// Modal Box
const itemDetailModal = document.querySelector("#item-detail-modal");
const itemDetailButtons = document.querySelectorAll(".item-detail-button");

itemDetailButtons.forEach((btn) => {
  btn.onclick = (e) => {
    itemDetailModal.style.display = "flex";
    e.preventDefault();
  };
});

// klik tombol close modal
document.querySelector(".modal .close-icon").onclick = (e) => {
  itemDetailModal.style.display = "none";
  e.preventDefault();
};

// klik di luar modal
window.onclick = (e) => {
  if (e.target === itemDetailModal) {
    itemDetailModal.style.display = "none";
  }
};

// ===== SEARCH FUNCTIONALITY =====
class SearchFeature {
  constructor() {
    this.searchBox = document.querySelector("#search-box");
    this.searchForm = document.querySelector(".search-form");
    this.menuSection = document.querySelector(".menu");
    this.productsSection = document.querySelector(".products");
    this.menuCards = document.querySelectorAll(".menu-card");
    this.productCards = document.querySelectorAll(".product-card");
    this.createSearchDropdown();
    this.attachSearchListener();
    this.attachOutsideClickListener();
  }

  createSearchDropdown() {
    // Cek apakah dropdown sudah ada
    if (document.querySelector(".search-results-dropdown")) {
      return;
    }

    const dropdown = document.createElement("div");
    dropdown.className = "search-results-dropdown";
    this.searchForm.appendChild(dropdown);
    this.searchDropdown = dropdown;
  }

  // Hitung similarity antara dua string
  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.getEditDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  // Levenshtein distance untuk fuzzy matching
  getEditDistance(str1, str2) {
    const track = Array(str2.length + 1).fill(null).map(() =>
      Array(str1.length + 1).fill(null)
    );
    
    for (let i = 0; i <= str1.length; i += 1) {
      track[0][i] = i;
    }
    for (let j = 0; j <= str2.length; j += 1) {
      track[j][0] = j;
    }
    
    for (let j = 1; j <= str2.length; j += 1) {
      for (let i = 1; i <= str1.length; i += 1) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        track[j][i] = Math.min(
          track[j][i - 1] + 1,
          track[j - 1][i] + 1,
          track[j - 1][i - 1] + indicator
        );
      }
    }
    
    return track[str2.length][str1.length];
  }

  attachSearchListener() {
    this.searchBox.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase().trim();
      
      if (query === "") {
        this.searchDropdown.style.display = "none";
        this.showAllCards();
      } else {
        this.filterAndDisplayResults(query);
        this.displaySearchDropdown(query);
      }
    });
  }

  filterAndDisplayResults(query) {
    let menuVisibleCount = 0;
    let productVisibleCount = 0;

    // Filter menu cards
    this.menuCards.forEach((card) => {
      const title = card.querySelector(".menu-card-title").textContent.toLowerCase();
      const price = card.querySelector(".menu-card-price").textContent.toLowerCase();
      
      const titleSimilarity = this.calculateSimilarity(title, query);
      const priceSimilarity = this.calculateSimilarity(price, query);
      const isMatch = title.includes(query) || price.includes(query) || titleSimilarity > 0.6 || priceSimilarity > 0.6;
      
      if (isMatch) {
        card.style.display = "block";
        card.style.animation = "fadeIn 0.3s ease";
        menuVisibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    // Filter product cards
    this.productCards.forEach((card) => {
      const title = card.querySelector(".product-content h3").textContent.toLowerCase();
      const price = card.querySelector(".product-price").textContent.toLowerCase();
      
      const titleSimilarity = this.calculateSimilarity(title, query);
      const priceSimilarity = this.calculateSimilarity(price, query);
      const isMatch = title.includes(query) || price.includes(query) || titleSimilarity > 0.6 || priceSimilarity > 0.6;
      
      if (isMatch) {
        card.style.display = "block";
        card.style.animation = "fadeIn 0.3s ease";
        productVisibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    // Tampilkan pesan jika tidak ada hasil
    if (menuVisibleCount === 0 && productVisibleCount === 0) {
      this.showNoResultsOnPage(query);
    } else {
      this.removeNoResultsMessage();
    }
  }

  displaySearchDropdown(query) {
    const results = [];

    // Cari di menu cards dengan fuzzy matching
    this.menuCards.forEach((card) => {
      const title = card.querySelector(".menu-card-title").textContent.toLowerCase();
      const price = card.querySelector(".menu-card-price").textContent.toLowerCase();
      
      const titleSimilarity = this.calculateSimilarity(title, query);
      const priceMatch = price.includes(query);
      
      if (title.includes(query) || priceMatch || titleSimilarity > 0.6) {
        results.push({
          type: "menu",
          title: card.querySelector(".menu-card-title").textContent,
          price: card.querySelector(".menu-card-price").textContent,
          image: card.querySelector(".menu-card-img").src,
          similarity: titleSimilarity
        });
      }
    });

    // Cari di product cards dengan fuzzy matching
    this.productCards.forEach((card) => {
      const title = card.querySelector(".product-content h3").textContent.toLowerCase();
      const priceElement = card.querySelector(".product-price");
      const price = priceElement.textContent.toLowerCase();
      
      const titleSimilarity = this.calculateSimilarity(title, query);
      const priceMatch = price.includes(query);
      
      if (title.includes(query) || priceMatch || titleSimilarity > 0.6) {
        results.push({
          type: "product",
          title: card.querySelector(".product-content h3").textContent,
          price: priceElement.textContent.trim(),
          image: card.querySelector(".product-image img").src,
          similarity: titleSimilarity
        });
      }
    });

    // Sort results berdasarkan similarity
    results.sort((a, b) => b.similarity - a.similarity);

    // Tampilkan hasil
    if (results.length > 0) {
      this.renderSearchResults(results, query);
    } else {
      this.showNoResultsDropdown(query);
    }
  }

  renderSearchResults(results, query) {
    let html = `<div class="search-results-header">Hasil Pencarian untuk "${query}"</div>`;
    
    results.slice(0, 6).forEach((result) => {
      html += `
        <div class="search-result-item">
          <img src="${result.image}" alt="${result.title}">
          <div class="search-result-info">
            <div class="search-result-title">${result.title}</div>
            <div class="search-result-price">${result.price}</div>
          </div>
        </div>
      `;
    });

    if (results.length > 6) {
      html += `<div class="search-results-footer">Menampilkan ${6} dari ${results.length} hasil</div>`;
    }

    this.searchDropdown.innerHTML = html;
    this.searchDropdown.style.display = "block";
  }

  showNoResultsDropdown(query) {
    const html = `
      <div class="search-results-header">Hasil Pencarian</div>
      <div class="search-no-results">Tidak ditemukan hasil untuk "${query}"</div>
    `;
    this.searchDropdown.innerHTML = html;
    this.searchDropdown.style.display = "block";
  }

  showNoResultsOnPage(query) {
    this.removeNoResultsMessage();
    
    const menuRow = this.menuSection.querySelector(".row");
    if (menuRow) {
      const message = document.createElement("div");
      message.className = "no-results-message";
      message.textContent = `Tidak ditemukan hasil untuk "${query}"`;
      message.style.cssText = `
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem 1rem;
        color: #999;
        font-size: 1.1rem;
      `;
      menuRow.appendChild(message);
    }
  }

  removeNoResultsMessage() {
    const existingMessage = document.querySelector(".no-results-message");
    if (existingMessage) {
      existingMessage.remove();
    }
  }

  showAllCards() {
    this.menuCards.forEach((card) => {
      card.style.display = "block";
    });
    this.productCards.forEach((card) => {
      card.style.display = "block";
    });
    this.removeNoResultsMessage();
  }

  attachOutsideClickListener() {
    document.addEventListener("click", (e) => {
      const searchButton = document.querySelector("#search-button");
      if (!this.searchForm.contains(e.target) && e.target !== searchButton) {
        this.searchDropdown.style.display = "none";
      }
    });
  }
}

// Inisialisasi search feature
const search = new SearchFeature();

// ===== SHOPPING CART FUNCTIONALITY =====
class ShoppingCart {
  constructor() {
    this.items = this.loadCart();
    this.renderCart();
    this.attachEventListeners();
  }

  // Muat keranjang dari localStorage
  loadCart() {
    const saved = localStorage.getItem('cartItems');
    return saved ? JSON.parse(saved) : [];
  }

  // Simpan keranjang ke localStorage
  saveCart() {
    localStorage.setItem('cartItems', JSON.stringify(this.items));
  }

  // Tambah item ke keranjang
  addItem(product) {
    const existingItem = this.items.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1
      });
    }
    
    this.saveCart();
    this.renderCart();
    this.showNotification('Produk ditambahkan ke keranjang!');
  }

  // Hapus item dari keranjang
  removeItem(itemId) {
    this.items = this.items.filter(item => item.id !== itemId);
    this.saveCart();
    this.renderCart();
  }

  // Update jumlah item
  updateQuantity(itemId, quantity) {
    const item = this.items.find(item => item.id === itemId);
    if (item) {
      item.quantity = Math.max(1, quantity);
      this.saveCart();
      this.renderCart();
    }
  }

  // Hitung total harga
  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  // Format harga ke IDR
  formatPrice(price) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }

  // Render keranjang
  renderCart() {
    const cartContainer = shoppingCart;
    
    // Hapus konten lama
    const oldItems = cartContainer.querySelectorAll('.cart-item');
    oldItems.forEach(item => item.remove());

    if (this.items.length === 0) {
      cartContainer.innerHTML = '<div class="empty-cart-message">Keranjang kosong</div>';
      return;
    }

    // Render setiap item
    this.items.forEach(item => {
      const cartItemElement = document.createElement('div');
      cartItemElement.className = 'cart-item';
      cartItemElement.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div class="item-detail">
          <h3>${item.name}</h3>
          <div class="item-price">${this.formatPrice(item.price)}</div>
          <div class="item-quantity">
            <button class="qty-decrease" data-id="${item.id}">-</button>
            <input type="number" value="${item.quantity}" min="1" class="qty-input" data-id="${item.id}">
            <button class="qty-increase" data-id="${item.id}">+</button>
          </div>
        </div>
        <i data-feather="trash-2" class="remove-item" data-id="${item.id}"></i>
      `;
      cartContainer.appendChild(cartItemElement);
    });

    // Render total dan tombol
    this.renderCartFooter();
    
    // Update feather icons
    feather.replace();

    // Attach event listeners untuk kontrol quantity dan delete
    this.attachItemControls();
  }

  // Render footer keranjang (total dan tombol)
  renderCartFooter() {
    const cartContainer = shoppingCart;
    const total = this.getTotal();

    // Cek apakah footer sudah ada
    let footer = cartContainer.querySelector('.cart-footer');
    if (footer) {
      footer.remove();
    }

    const footerElement = document.createElement('div');
    footerElement.className = 'cart-footer';
    footerElement.innerHTML = `
      <div class="cart-total">
        Total: <span>${this.formatPrice(total)}</span>
      </div>
      <div class="cart-actions">
        <button class="checkout-btn" id="checkout-btn">Checkout</button>
        <button class="clear-cart-btn" id="clear-cart-btn">Kosongkan</button>
      </div>
    `;
    cartContainer.appendChild(footerElement);

    // Event listeners untuk tombol
    document.getElementById('checkout-btn').onclick = () => this.checkout();
    document.getElementById('clear-cart-btn').onclick = () => this.clearCart();
  }

  // Event listeners untuk kontrol quantity dan delete
  attachItemControls() {
    // Tombol kurang
    document.querySelectorAll('.qty-decrease').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const itemId = btn.dataset.id;
        const item = this.items.find(item => item.id === itemId);
        if (item && item.quantity > 1) {
          this.updateQuantity(itemId, item.quantity - 1);
        }
      };
    });

    // Tombol tambah
    document.querySelectorAll('.qty-increase').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const itemId = btn.dataset.id;
        const item = this.items.find(item => item.id === itemId);
        if (item) {
          this.updateQuantity(itemId, item.quantity + 1);
        }
      };
    });

    // Input quantity
    document.querySelectorAll('.qty-input').forEach(input => {
      input.onchange = (e) => {
        const itemId = input.dataset.id;
        const quantity = parseInt(input.value) || 1;
        this.updateQuantity(itemId, quantity);
      };
    });

    // Tombol delete
    document.querySelectorAll('.remove-item').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const itemId = btn.dataset.id;
        this.removeItem(itemId);
      };
    });
  }

  // Kosongkan keranjang
  clearCart() {
    if (confirm('Apakah Anda yakin ingin mengosongkan keranjang?')) {
      this.items = [];
      this.saveCart();
      this.renderCart();
      this.showNotification('Keranjang telah dikosongkan');
    }
  }

  // Checkout
  checkout() {
    if (this.items.length === 0) {
      alert('Keranjang Anda kosong!');
      return;
    }

    const total = this.getTotal();
    const itemsList = this.items.map(item => 
      `${item.name} x${item.quantity} = ${this.formatPrice(item.price * item.quantity)}`
    ).join('\n');

    const message = `Saya ingin memesan:\n\n${itemsList}\n\nTotal: ${this.formatPrice(total)}\n\nTerima kasih!`;
    
    const whatsappUrl = `https://wa.me/6282132977445?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  }

  // Notifikasi
  showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background-color: #4CAF50;
      color: white;
      padding: 15px 20px;
      border-radius: 5px;
      z-index: 10000;
      animation: slideIn 0.3s ease-in;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Attach event listeners awal
  attachEventListeners() {
    // Tombol tambah ke keranjang di halaman produk
    document.querySelectorAll('.products .product-icons a:first-child').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const productCard = btn.closest('.product-card');
        const product = {
          id: productCard.dataset.productId || `product-${Date.now()}`,
          name: productCard.querySelector('.product-content h3').textContent,
          price: this.extractPrice(productCard.querySelector('.product-price').textContent),
          image: productCard.querySelector('.product-image img').src
        };
        this.addItem(product);
      };
    });
  }

  // Ekstrak harga dari string
  extractPrice(priceString) {
    const match = priceString.match(/[\d.]+/);
    return match ? parseInt(match[0].replace(/\./g, '')) : 0;
  }
}

// Inisialisasi shopping cart
const cart = new ShoppingCart();

// CSS Animasi untuk notifikasi
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  .cart-footer {
    padding: 0;
    border-top: 2px solid #eee;
  }

  .cart-actions {
    display: flex;
    gap: 0.5rem;
    padding: 0.5rem;
  }

  .checkout-btn,
  .clear-cart-btn {
    flex: 1;
  }

  .item-quantity {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    margin-top: 0.5rem;
  }

  .item-quantity button {
    padding: 0.2rem 0.5rem;
    background-color: #f0f0f0;
    border: 1px solid #ddd;
    border-radius: 0.2rem;
    cursor: pointer;
    font-size: 0.9rem;
    color: var(--bg);
  }

  .item-quantity button:hover {
    background-color: var(--primary);
    color: white;
  }

  .item-quantity input {
    width: 2rem;
    text-align: center;
    border: 1px solid #ddd;
    border-radius: 0.2rem;
    padding: 0.2rem;
    color: var(--bg);
  }
`;
document.head.appendChild(style);
