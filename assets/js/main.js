/* FoodieHub main interactions and cart logic */
(function() {
  const STORAGE_KEY = 'foodiehub_cart';

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  function getCartCount(cart) {
    return cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
  }

  function updateCartBadge() {
    const cart = loadCart();
    const countEl = document.getElementById('cart-count');
    if (countEl) {
      countEl.textContent = getCartCount(cart);
    }
  }

  function addToCart(item) {
    const cart = loadCart();
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      cart.push(item);
    }
    saveCart(cart);
    updateCartBadge();
  }

  function removeFromCart(id) {
    const cart = loadCart().filter(i => i.id !== id);
    saveCart(cart);
    updateCartBadge();
  }

  function updateQuantity(id, quantity) {
    const cart = loadCart();
    const target = cart.find(i => i.id === id);
    if (target) {
      target.quantity = Math.max(1, quantity);
    }
    saveCart(cart);
    updateCartBadge();
  }

  function clearCart() {
    saveCart([]);
    updateCartBadge();
  }

  function formatCurrency(n) {
    return `$${Number(n).toFixed(2)}`;
  }

  function renderCartIfPresent() {
    const tableBody = document.querySelector('#cart-table-body');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    if (!tableBody) return; // Not on cart page

    const DELIVERY_FEE = 2.5;
    const cart = loadCart();
    tableBody.innerHTML = '';

    let subtotal = 0;
    cart.forEach(item => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><img class="item-thumb" src="${item.img}" alt="${item.name}"></td>
        <td>${item.name}</td>
        <td>${formatCurrency(item.price)}</td>
        <td>
          <input type="number" min="1" value="${item.quantity}" data-id="${item.id}" class="form-control form-control-sm cart-qty-input" style="width:90px">
        </td>
        <td class="font-weight-bold">${formatCurrency(itemTotal)}</td>
        <td>
          <button class="btn btn-sm btn-outline-danger remove-item" data-id="${item.id}"><i class="fas fa-trash"></i></button>
        </td>
      `;
      tableBody.appendChild(tr);
    });

    const total = subtotal + (cart.length ? DELIVERY_FEE : 0);
    if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
    if (totalEl) totalEl.textContent = formatCurrency(total);

    // Bind events
    tableBody.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        removeFromCart(id);
        renderCartIfPresent();
      });
    });
    tableBody.querySelectorAll('.cart-qty-input').forEach(input => {
      input.addEventListener('change', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const qty = parseInt(e.currentTarget.value, 10) || 1;
        updateQuantity(id, qty);
        renderCartIfPresent();
      });
    });
  }

  // Scroll reveal
  function initRevealAnimations() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('in-view'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => observer.observe(el));
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href && href.length > 1) {
          const target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  function bindAddToCartButtons() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', function() {
        const id = this.getAttribute('data-id');
        const name = this.getAttribute('data-name');
        const price = parseFloat(this.getAttribute('data-price'));
        const img = this.getAttribute('data-img') || '';
        addToCart({ id, name, price, img, quantity: 1 });
        // Micro interaction
        this.classList.add('animate__animated', 'animate__pulse');
        setTimeout(() => this.classList.remove('animate__animated', 'animate__pulse'), 600);
      });
    });
  }

  function initFooterYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function bindCartActions() {
    const clearBtn = document.getElementById('clear-cart');
    const checkoutBtn = document.getElementById('checkout');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        clearCart();
        renderCartIfPresent();
      });
    }
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        alert('Thank you! This is a demo checkout.');
        clearCart();
        renderCartIfPresent();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    updateCartBadge();
    initRevealAnimations();
    initSmoothAnchors();
    bindAddToCartButtons();
    initFooterYear();
    renderCartIfPresent();
    bindCartActions();
  });
})();

