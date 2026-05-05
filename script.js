document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    mobileMenuBtn.addEventListener('click', function() {
        this.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function() {
            mobileMenuBtn.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    let cart = {};

    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.parentElement.querySelector('.qty-input');
            let value = parseInt(input.value);
            
            if (this.dataset.action === 'increase') {
                value = Math.min(value + 1, 99);
            } else if (this.dataset.action === 'decrease') {
                value = Math.max(value - 1, 1);
            }
            
            input.value = value;
        });
    });

    document.querySelectorAll('.qty-input').forEach(input => {
        input.addEventListener('change', function() {
            let value = parseInt(this.value);
            if (isNaN(value) || value < 1) value = 1;
            if (value > 99) value = 99;
            this.value = value;
        });
    });

    const notification = document.getElementById('cartNotification');
    const notificationMessage = document.getElementById('notificationMessage');

    document.querySelectorAll('.order-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const product = this.dataset.product;
            const price = parseInt(this.dataset.price);
            const quantity = parseInt(productCard.querySelector('.qty-input').value);
            
            const flavorSelect = productCard.querySelector('.flavor-choice');
            let flavor = '';
            let displayName = product;
            
            if (flavorSelect) {
                flavor = flavorSelect.value;
                if (flavor !== 'original') {
                    const flavorDisplay = flavor.charAt(0).toUpperCase() + flavor.slice(1).replace('-', ' ');
                    displayName = `${product} - ${flavorDisplay}`;
                }
            }
            
            if (cart[displayName]) {
                cart[displayName].quantity += quantity;
            } else {
                cart[displayName] = { price, quantity };
            }
            
            const total = price * quantity;
            const flavorText = flavor !== 'original' && flavor ? ` (${flavor})` : '';
            notificationMessage.textContent = `${quantity}x ${product}${flavorText} added • ₱${total}.00`;
            notification.classList.add('show');
            
            updateCartButton();
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        });
    });

    function updateCartButton() {
        const totalItems = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
        const cartBtn = document.querySelector('.cart-view-btn');
        if (cartBtn) {
            cartBtn.textContent = totalItems > 0 ? `View Your Order (${totalItems})` : 'View Your Order';
        }
    }

    function openCart() {
        const modal = document.getElementById('cartModal');
        modal.style.display = 'flex';
        updateCartDisplay();
    }

    function closeCart() {
        const modal = document.getElementById('cartModal');
        modal.style.display = 'none';
    }

    function updateCartDisplay() {
        const cartItemsContainer = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');
        const cartSummary = document.getElementById('cartSummary');

        if (Object.keys(cart).length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty. Browse our products above.</p>';
            cartTotal.textContent = '₱0.00';
            cartSummary.style.display = 'none';
            return;
        }

        cartSummary.style.display = 'block';
        let total = 0;
        let html = '';

        Object.entries(cart).forEach(([product, {price, quantity}]) => {
            const itemTotal = price * quantity;
            total += itemTotal;
            html += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${product}</h4>
                        <p class="cart-item-details">₱${price} × ${quantity} = ₱${itemTotal}</p>
                    </div>
                    <div class="cart-item-actions">
                        <button class="cart-qty-btn" onclick="window.changeCartQty('${product}', -1)">−</button>
                        <span class="cart-qty">${quantity}</span>
                        <button class="cart-qty-btn" onclick="window.changeCartQty('${product}', 1)">+</button>
                        <button class="cart-remove-btn" onclick="window.removeFromCart('${product}')">🗑️</button>
                    </div>
                </div>
            `;
        });

        cartItemsContainer.innerHTML = html;
        cartTotal.textContent = `₱${total}.00`;
    }

    window.changeCartQty = function(product, delta) {
        if (cart[product]) {
            cart[product].quantity += delta;
            if (cart[product].quantity <= 0) {
                delete cart[product];
            }
            updateCartDisplay();
            updateCartButton();
        }
    };

    window.removeFromCart = function(product) {
        delete cart[product];
        updateCartDisplay();
        updateCartButton();
    };

    window.clearCart = function() {
        if (confirm('Clear your entire cart?')) {
            cart = {};
            updateCartDisplay();
            updateCartButton();
        }
    };

    window.checkout = function() {
        if (Object.keys(cart).length === 0) {
            alert('Your cart is empty!');
            return;
        }

        let orderSummary = 'Order Summary:\n\n';
        let total = 0;

        Object.entries(cart).forEach(([product, {price, quantity}]) => {
            const itemTotal = price * quantity;
            total += itemTotal;
            orderSummary += `${product}\n₱${price} × ${quantity} = ₱${itemTotal}\n\n`;
        });

        orderSummary += `────────────────────\nTotal: ₱${total}.00\n\nThank you for your order!`;
        alert(orderSummary);

        cart = {};
        updateCartDisplay();
        updateCartButton();
        closeCart();
    };

    document.getElementById('contactForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        
        notificationMessage.textContent = `Thanks ${name}! We'll be in touch soon.`;
        notification.classList.add('show');
        
        this.reset();
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    });

    let lastScroll = 0;
    const nav = document.querySelector('nav');

    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            nav.style.background = 'rgba(255, 255, 255, 0.98)';
            nav.style.backdropFilter = 'blur(10px)';
        } else {
            nav.style.background = 'var(--white)';
            nav.style.backdropFilter = 'none';
        }
        
        lastScroll = currentScroll;
    });

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.product-card, .about-card, .contact-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    document.querySelector('.cart-view-btn').addEventListener('click', openCart);
    document.querySelector('.cart-close-btn').addEventListener('click', closeCart);
    document.getElementById('cartModal').addEventListener('click', function(e) {
        if (e.target === this) closeCart();
    });
});