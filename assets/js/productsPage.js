(function () {
  if (document.body.dataset.page !== "products") return;
  var FALLBACK_IMAGE = "assets/images/products/placeholder.svg";

  var products = (window.productsData || []).slice();

  var grid = document.getElementById("productGrid");
  var chipsWrap = document.getElementById("characterChips");
  var searchInput = document.getElementById("searchInput");
  var minPriceInput = document.getElementById("minPrice");
  var maxPriceInput = document.getElementById("maxPrice");
  var sortSelect = document.getElementById("sortSelect");
  var limitedOnly = document.getElementById("limitedOnly");
  var productCount = document.getElementById("productCount");

  var productModal = document.getElementById("productModal");
  var productModalContent = document.getElementById("productModalContent");
  var cartDrawer = document.getElementById("cartDrawer");
  var drawerBackdrop = document.getElementById("drawerBackdrop");
  var closeCartBtn = document.getElementById("closeCartBtn");
  var cartItems = document.getElementById("cartItems");
  var cartTotal = document.getElementById("cartTotal");
  var checkoutBtn = document.getElementById("checkoutBtn");
  var checkoutModal = document.getElementById("checkoutModal");
  var checkoutContent = document.getElementById("checkoutContent");

  var state = {
    query: "",
    character: "all",
    minPrice: 0,
    maxPrice: 99999,
    sort: "recommended",
    limitedOnly: false
  };

  function parseQueryParams() {
    var params = new URLSearchParams(window.location.search);
    var q = params.get("q");
    if (q) {
      state.query = q;
      searchInput.value = q;
    }
    if (params.get("openCart") === "1") {
      setTimeout(openCartDrawer, 120);
    }
  }

  function currency(value) {
    return "฿" + Number(value).toLocaleString("th-TH");
  }

  function getCharacters(items) {
    var all = items.map(function (p) { return p.character; });
    return Array.from(new Set(all));
  }

  function resetPriceRangeByData() {
    var prices = products.map(function (p) { return p.priceFrom; });
    var max = prices.length ? Math.max.apply(null, prices) : 500;
    if (state.maxPrice === 99999) {
      state.maxPrice = max;
      maxPriceInput.value = max;
    }
  }

  function renderChips() {
    var characters = getCharacters(products);
    var chips = ['<button class="chip ' + (state.character === "all" ? "active" : "") + '" data-character="all">All</button>'];
    characters.forEach(function (name) {
      var active = state.character === name ? "active" : "";
      chips.push('<button class="chip ' + active + '" data-character="' + name + '">' + name + '</button>');
    });
    chipsWrap.innerHTML = chips.join("");
  }

  function applyFilters() {
    var items = products.filter(function (item) {
      var byQuery = !state.query || item.name.toLowerCase().includes(state.query.toLowerCase());
      var byCharacter = state.character === "all" || item.character === state.character;
      var byRange = item.priceFrom >= state.minPrice && item.priceFrom <= state.maxPrice;
      var byLimited = !state.limitedOnly || item.badges.includes("limited");
      return byQuery && byCharacter && byRange && byLimited;
    });

    if (state.sort === "price-asc") items.sort(function (a, b) { return a.priceFrom - b.priceFrom; });
    if (state.sort === "price-desc") items.sort(function (a, b) { return b.priceFrom - a.priceFrom; });
    if (state.sort === "name-asc") items.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (state.sort === "ship-asc") items.sort(function (a, b) { return a.shippingDays - b.shippingDays; });

    return items;
  }

  function renderGrid() {
    var items = applyFilters();
    if (productCount) productCount.textContent = String(products.length);

    if (!items.length) {
      grid.innerHTML = '<p class="muted">ไม่พบสินค้าที่ตรงเงื่อนไข</p>';
      return;
    }

    grid.innerHTML = items.map(function (item) {
      var badges = item.badges.map(function (b) {
        return '<span class="badge">' + String(b).toUpperCase() + '</span>';
      }).join("");

      return [
        '<article class="product-card reveal">',
        '  <div class="product-media"><img src="' + item.images[0] + '" alt="' + item.name + '" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMAGE + '\';"></div>',
        '  <div class="product-content">',
        '    <div class="badges">' + badges + '</div>',
        '    <strong>' + item.name + '</strong>',
        '    <small class="muted">Character: ' + item.character + '</small>',
        '    <small>From ' + currency(item.priceFrom) + ' | Deposit ' + currency(item.deposit) + '</small>',
        '    <small class="muted">Shipping ~ ' + item.shippingDays + ' days</small>',
        '    <div class="product-actions">',
        '      <button class="btn btn-soft" data-view="' + item.id + '">Details</button>',
        '      <button class="btn btn-primary" data-add="' + item.id + '">Add to Cart</button>',
        '    </div>',
        '  </div>',
        '</article>'
      ].join("");
    }).join("");

    if (window.AppUI && typeof window.AppUI.refreshReveals === "function") {
      window.AppUI.refreshReveals();
    }
  }

  function findItemById(id) {
    return products.find(function (p) { return p.id === id; });
  }

  function renderModalContent(item, imageIndex) {
    var index = Number(imageIndex) || 0;
    var activeImage = item.images[index] || item.images[0];
    var badges = item.badges.map(function (b) { return '<span class="badge">' + String(b).toUpperCase() + '</span>'; }).join(" ");

    var thumbs = item.images.map(function (src, idx) {
      return '<button type="button" data-modal-thumb="' + idx + '"><img src="' + src + '" alt="thumb" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMAGE + '\';"></button>';
    }).join("");

    productModalContent.innerHTML = [
      '<div class="modal-gallery">',
      '  <div class="modal-gallery-main"><img src="' + activeImage + '" alt="' + item.name + '" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMAGE + '\';"></div>',
      '  <div class="modal-thumbs">' + thumbs + '</div>',
      '</div>',
      '<h3 style="margin-top:0.8rem;">' + item.name + '</h3>',
      '<div class="badges">' + badges + '</div>',
      '<p>Character: <strong>' + item.character + '</strong></p>',
      '<p>ราคาเริ่มต้น <strong>' + currency(item.priceFrom) + '</strong></p>',
      '<p>มัดจำ <strong>' + currency(item.deposit) + '</strong></p>',
      '<p>ระยะเวลาจัดส่งประมาณ ' + item.shippingDays + ' วัน</p>',
      '<button class="btn btn-primary" id="modalAddBtn">Add to Cart</button>'
    ].join("");

    productModalContent.querySelectorAll("[data-modal-thumb]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderModalContent(item, Number(btn.getAttribute("data-modal-thumb")));
      });
    });

    var modalAddBtn = document.getElementById("modalAddBtn");
    if (modalAddBtn) {
      modalAddBtn.addEventListener("click", function () {
        addToCart(item.id);
        UI.closeModal(productModal);
      });
    }
  }

  function openProductModal(id) {
    var item = findItemById(id);
    if (!item) return;
    renderModalContent(item, 0);
    UI.openModal(productModal);
  }

  function addToCart(id) {
    var item = findItemById(id);
    if (!item) return;

    StorageUtil.addToCart({
      id: item.id,
      name: item.name,
      image: item.images[0],
      character: item.character,
      price: item.priceFrom
    }, 1);

    document.dispatchEvent(new CustomEvent("cart:updated"));
    renderCart();
    UI.toast("เพิ่มสินค้าในตะกร้าแล้ว");
  }

  function renderCart() {
    var cart = StorageUtil.getCart();
    if (!cart.length) {
      cartItems.innerHTML = '<p class="muted">ยังไม่มีสินค้าในตะกร้า</p>';
      cartTotal.textContent = currency(0);
      return;
    }

    cartItems.innerHTML = cart.map(function (item) {
      return [
        '<div class="cart-item">',
        '  <img src="' + item.image + '" alt="' + item.name + '" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMAGE + '\';">',
        '  <div>',
        '    <strong>' + item.name + '</strong>',
        '    <div class="muted">' + currency(item.price) + '</div>',
        '    <div class="qty-controls">',
        '      <button data-qty-down="' + item.id + '">-</button>',
        '      <span>' + item.qty + '</span>',
        '      <button data-qty-up="' + item.id + '">+</button>',
        '    </div>',
        '  </div>',
        '  <button class="icon-btn" data-remove="' + item.id + '">✕</button>',
        '</div>'
      ].join("");
    }).join("");

    var total = cart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    cartTotal.textContent = currency(total);
  }

  function openCartDrawer() {
    renderCart();
    UI.openDrawer(cartDrawer, drawerBackdrop);
  }

  function closeCartDrawer() {
    UI.closeDrawer(cartDrawer, drawerBackdrop);
  }

  function openCheckout() {
    var cart = StorageUtil.getCart();
    if (!cart.length) {
      UI.toast("ตะกร้าว่างอยู่");
      return;
    }

    var total = cart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);

    checkoutContent.innerHTML = [
      '<h3>Checkout</h3>',
      '<p class="muted">จำนวนสินค้า: ' + cart.length + ' รายการ</p>',
      '<p>Total: <strong>' + currency(total) + '</strong></p>',
      '<div class="contact-form" style="box-shadow:none;border-style:dashed;padding:0.8rem;">',
      '  <label>ชื่อผู้รับ<input id="ckName" type="text" placeholder="Full name"></label>',
      '  <label>ที่อยู่จัดส่ง<textarea id="ckAddress" rows="3" placeholder="Address"></textarea></label>',
      '  <label>วิธีชำระมัดจำ<select id="ckPay"><option>โอนธนาคาร</option><option>PromptPay</option></select></label>',
      '  <button class="btn btn-primary" id="placeOrderBtn">ยืนยันคำสั่งซื้อ</button>',
      '</div>'
    ].join("");

    UI.openModal(checkoutModal);

    var placeOrderBtn = document.getElementById("placeOrderBtn");
    if (placeOrderBtn) {
      placeOrderBtn.addEventListener("click", function () {
        StorageUtil.clearCart();
        document.dispatchEvent(new CustomEvent("cart:updated"));
        renderCart();
        UI.closeModal(checkoutModal);
        closeCartDrawer();
        UI.toast("สั่งซื้อสำเร็จ");
      });
    }
  }

  function bindEvents() {
    chipsWrap.addEventListener("click", function (event) {
      var chip = event.target.closest(".chip");
      if (!chip) return;
      state.character = chip.dataset.character;
      chipsWrap.querySelectorAll(".chip").forEach(function (el) { el.classList.remove("active"); });
      chip.classList.add("active");
      renderGrid();
    });

    searchInput.addEventListener("input", function (event) {
      state.query = event.target.value.trim();
      renderGrid();
    });

    minPriceInput.addEventListener("input", function (event) {
      state.minPrice = Math.max(0, Number(event.target.value) || 0);
      renderGrid();
    });

    maxPriceInput.addEventListener("input", function (event) {
      state.maxPrice = Math.max(0, Number(event.target.value) || 0);
      renderGrid();
    });

    sortSelect.addEventListener("change", function (event) {
      state.sort = event.target.value;
      renderGrid();
    });

    limitedOnly.addEventListener("change", function (event) {
      state.limitedOnly = event.target.checked;
      renderGrid();
    });

    grid.addEventListener("click", function (event) {
      var viewBtn = event.target.closest("[data-view]");
      if (viewBtn) {
        openProductModal(viewBtn.dataset.view);
        return;
      }

      var addBtn = event.target.closest("[data-add]");
      if (addBtn) addToCart(addBtn.dataset.add);
    });

    closeCartBtn.addEventListener("click", closeCartDrawer);
    drawerBackdrop.addEventListener("click", closeCartDrawer);
    checkoutBtn.addEventListener("click", openCheckout);

    document.getElementById("closeProductModal").addEventListener("click", function () { UI.closeModal(productModal); });
    document.getElementById("closeCheckoutModal").addEventListener("click", function () { UI.closeModal(checkoutModal); });

    cartItems.addEventListener("click", function (event) {
      var id;
      var target = event.target;

      if (target.matches("[data-remove]")) {
        id = target.getAttribute("data-remove");
        StorageUtil.removeFromCart(id);
      }
      if (target.matches("[data-qty-up]")) {
        id = target.getAttribute("data-qty-up");
        var current = StorageUtil.getCart().find(function (i) { return i.id === id; });
        if (current) StorageUtil.updateQty(id, current.qty + 1);
      }
      if (target.matches("[data-qty-down]")) {
        id = target.getAttribute("data-qty-down");
        var item = StorageUtil.getCart().find(function (i) { return i.id === id; });
        if (item) {
          if (item.qty <= 1) StorageUtil.removeFromCart(id);
          else StorageUtil.updateQty(id, item.qty - 1);
        }
      }

      document.dispatchEvent(new CustomEvent("cart:updated"));
      renderCart();
    });

    document.addEventListener("open-cart", openCartDrawer);
    document.addEventListener("cart:updated", renderCart);
  }

  document.addEventListener("DOMContentLoaded", function () {
    parseQueryParams();
    resetPriceRangeByData();
    renderChips();
    renderGrid();
    renderCart();
    bindEvents();
  });
})();
