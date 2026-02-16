(function () {
  function getCurrentPage() {
    var path = window.location.pathname.split("/").pop();
    return path || "index.html";
  }

  function updateCartBadge() {
    var total = StorageUtil.getCart().reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    document.querySelectorAll(".js-cart-count").forEach(function (el) {
      el.textContent = total;
    });
  }

  function highlightActiveRoute() {
    var current = getCurrentPage();
    document.querySelectorAll("[data-route]").forEach(function (link) {
      if (link.getAttribute("data-route") === current) {
        link.classList.add("active");
      }
    });
  }

  function setupGlobalSearch() {
    document.querySelectorAll(".js-global-search").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var q = (new FormData(form).get("q") || "").toString().trim();
        var target = "products.html" + (q ? "?q=" + encodeURIComponent(q) : "");
        window.location.href = target;
      });
    });
  }

  function setupNavBehavior() {
    var toggle = document.getElementById("menuToggle");
    var navLinks = document.getElementById("navLinks");
    if (toggle && navLinks) {
      toggle.addEventListener("click", function () {
        navLinks.classList.toggle("open");
      });

      navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          navLinks.classList.remove("open");
        });
      });
    }
  }

  function setupTopActions() {
    document.querySelectorAll(".js-account-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        UI.toast("เข้าสู่บัญชีผู้ใช้");
      });
    });

    document.querySelectorAll(".js-cart-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        var isProducts = document.body.dataset.page === "products";
        if (isProducts) {
          document.dispatchEvent(new CustomEvent("open-cart"));
        } else {
          window.location.href = "products.html?openCart=1";
        }
      });
    });

    var contactSend = document.querySelector(".js-contact-send");
    if (contactSend) {
      contactSend.addEventListener("click", function () {
        UI.toast("ส่งข้อความเรียบร้อย");
      });
    }
  }

  function setupRevealAnimations() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    nodes.forEach(function (node) {
      observer.observe(node);
    });
  }

  window.AppUI = {
    refreshReveals: setupRevealAnimations
  };

  function setupFirstVisitAnimation() {
    if (StorageUtil.isFirstVisitDone()) return;
    var overlay = document.createElement("div");
    overlay.className = "intro-overlay";
    overlay.innerHTML = '<div class="intro-card">Welcome to Sanrio Pre-Order</div>';
    document.body.appendChild(overlay);

    setTimeout(function () {
      overlay.remove();
    }, 2400);

    StorageUtil.setFirstVisitDone();
  }

  document.addEventListener("DOMContentLoaded", function () {
    highlightActiveRoute();
    setupGlobalSearch();
    setupNavBehavior();
    setupTopActions();
    setupRevealAnimations();
    setupFirstVisitAnimation();
    updateCartBadge();

    document.addEventListener("cart:updated", updateCartBadge);
    window.addEventListener("storage", updateCartBadge);
  });
})();
