(function () {
  var CART_KEY = "sanrio_cart";
  var VISIT_KEY = "sanrio_first_visit_done";

  function getJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function setJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function sanitizeCart(items) {
    if (!Array.isArray(items)) return [];
    return items
      .filter(function (item) { return item && item.id; })
      .map(function (item) {
        return {
          id: item.id,
          name: item.name,
          image: item.image,
          character: item.character,
          price: Number(item.price) || 0,
          qty: Math.max(1, Number(item.qty) || 1)
        };
      });
  }

  var StorageUtil = {
    getJSON: getJSON,
    setJSON: setJSON,
    getCart: function () {
      return sanitizeCart(getJSON(CART_KEY, []));
    },
    setCart: function (items) {
      setJSON(CART_KEY, sanitizeCart(items));
    },
    addToCart: function (product, qty) {
      var cart = this.getCart();
      var count = Math.max(1, Number(qty) || 1);
      var index = cart.findIndex(function (item) { return item.id === product.id; });
      if (index > -1) {
        cart[index].qty += count;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          image: product.image,
          character: product.character,
          price: Number(product.price) || 0,
          qty: count
        });
      }
      this.setCart(cart);
      return cart;
    },
    updateQty: function (id, qty) {
      var cart = this.getCart().map(function (item) {
        if (item.id === id) {
          return Object.assign({}, item, { qty: Math.max(1, Number(qty) || 1) });
        }
        return item;
      });
      this.setCart(cart);
      return cart;
    },
    removeFromCart: function (id) {
      var cart = this.getCart().filter(function (item) { return item.id !== id; });
      this.setCart(cart);
      return cart;
    },
    clearCart: function () {
      this.setCart([]);
      return [];
    },
    isFirstVisitDone: function () {
      return !!localStorage.getItem(VISIT_KEY);
    },
    setFirstVisitDone: function () {
      localStorage.setItem(VISIT_KEY, "1");
    }
  };

  window.StorageUtil = StorageUtil;
})();
