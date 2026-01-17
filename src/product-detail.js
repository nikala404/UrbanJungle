document.addEventListener('DOMContentLoaded', async function () {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('product') || 'snake-plant';

    let product = null;
    if (typeof fetchProductById === 'function') {
        product = await fetchProductById(productId);
    }

    if (!product) {
        product = {
            name: 'Snake Plant',
            price: 28.00,
            image: '../assets/2a433e90-51dd-48d6-a111-1df5b9c8c054.jpg',
            description: 'The Snake Plant is one of the most resilient houseplants available. Perfect for beginners and low-light spaces.',
            category: 'SUCCESS PLANT',
            scientificName: 'Sansevieria trifasciata',
            care: {
                light: 'Low to bright indirect light',
                water: 'Water every 2-3 weeks',
                humidity: 'Low humidity',
                temperature: '60-85°F'
            },
            sizes: ['small', 'medium', 'large']
        };
    }

    const titleEl = document.getElementById('productDetailTitle');
    const priceEl = document.getElementById('productDetailPrice');
    const imageEl = document.getElementById('productDetailImage');
    const descEl = document.getElementById('productDetailDescription');
    const scientificEl = document.getElementById('productDetailScientific');
    const categoryEl = document.getElementById('productDetailCategory');

    if (titleEl) titleEl.textContent = product.name;
    if (priceEl) priceEl.textContent = `$${product.price.toFixed(2)}`;
    if (imageEl) imageEl.src = product.image;
    if (descEl) descEl.textContent = product.description;
    if (scientificEl && product.scientificName) scientificEl.textContent = product.scientificName;
    if (categoryEl && product.category) categoryEl.textContent = product.category;

    if (product.care) {
        updateCareIcons(product.care);
    }

    if (product.sizes) {
        updateSizeButtons(product.sizes);
    }

    await loadReviews(productId);

    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }

    window.currentProduct = product;

    const decreaseQty = document.getElementById('decreaseQty');
    const increaseQty = document.getElementById('increaseQty');
    const quantityValue = document.getElementById('quantityValue');

    let quantity = 1;

    if (decreaseQty) {
        decreaseQty.addEventListener('click', function () {
            if (quantity > 1) {
                quantity--;
                if (quantityValue) quantityValue.textContent = quantity;
            }
        });
    }

    if (increaseQty) {
        increaseQty.addEventListener('click', function () {
            quantity++;
            if (quantityValue) quantityValue.textContent = quantity;
        });
    }

    const sizeButtons = document.querySelectorAll('.size-btn');

    sizeButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            sizeButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });

    function updateCareIcons(care) {
        const careIcons = document.querySelectorAll('.care-icon');
        careIcons.forEach(icon => {
            const type = icon.getAttribute('data-care-type');
            if (type && care[type]) {
                icon.setAttribute('title', care[type]);
            }
        });
    }

    function updateSizeButtons(availableSizes) {
        const sizeButtons = document.querySelectorAll('.size-btn');
        sizeButtons.forEach(btn => {
            const size = btn.getAttribute('data-size');
            if (availableSizes.includes(size)) {
                btn.style.display = 'flex';
            } else {
                btn.style.display = 'none';
            }
            btn.classList.remove('active');
        });
    }

    async function loadReviews(productId) {
        if (typeof fetchReviews === 'function') {
            const reviews = await fetchReviews(productId);
            renderReviews(reviews);
        }
    }

    function renderReviews(reviews) {
        const reviewsGrid = document.querySelector('.reviews-grid');
        if (!reviewsGrid || !reviews.length) return;

        reviewsGrid.innerHTML = reviews.map(review => `
            <div class="review-card">
                <div class="review-stars">${'★'.repeat(review.rating)}</div>
                <h3 class="review-title">${review.title}</h3>
                <p class="review-text">${review.text}</p>
                <div class="review-author">
                    <span>${review.author} • ${review.username}</span>
                    <span>${review.date}</span>
                </div>
            </div>
        `).join('');
    }

    const addToCartBtn = document.getElementById('addToCartBtn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function () {
            const selectedSizeBtn = document.querySelector('.size-btn.active');
            if (!selectedSizeBtn) {
                alert('Please select a size.');
                return;
            }

            const selectedSize = selectedSizeBtn.getAttribute('data-size');
            const productName = window.currentProduct?.name || 'item';

            if (typeof addToCart === 'function') {
                const success = addToCart(productId, quantity, selectedSize);
                if (success) {
                    alert(`Added ${quantity} ${productName} (${selectedSize}) to cart!`);
                    if (typeof updateCartBadge === 'function') {
                        updateCartBadge();
                    }
                } else {
                    alert('Failed to add to cart. Please try again.');
                }
            } else {
                alert(`Added ${quantity} ${productName} (${selectedSize}) to cart!`);
            }
        });
    }

    const burgerMenuBtn = document.getElementById('burgerMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileMenuClose = document.getElementById('mobileMenuClose');

    function openMobileMenu() {
        if (mobileMenu) {
            mobileMenu.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeMobileMenu() {
        if (mobileMenu) {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (burgerMenuBtn) {
        burgerMenuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            openMobileMenu();
        });
    }

    if (mobileMenuClose) {
        mobileMenuClose.addEventListener('click', function (e) {
            e.stopPropagation();
            closeMobileMenu();
        });
    }

    if (mobileMenu) {
        const overlay = mobileMenu.querySelector('.mobile-menu-overlay');
        if (overlay) {
            overlay.addEventListener('click', function (e) {
                e.stopPropagation();
                closeMobileMenu();
            });
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
                closeMobileMenu();
            }
        });
    }
});
