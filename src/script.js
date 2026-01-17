document.addEventListener('DOMContentLoaded', async function () {
    let allProducts = [];

    await loadProducts();

    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }
    async function loadProducts() {
        try {
            const products = await fetchProducts();
            if (products && products.length > 0) {
                allProducts = products;
                renderProducts(products, true);

                setupFilters();
            }
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    function setupFilters() {
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const priceFilter = document.getElementById('priceFilter');
        const sortFilter = document.getElementById('sortFilter');
        const clearFiltersBtn = document.getElementById('clearFilters');

        let searchTimeout;
        if (searchInput) {
            searchInput.addEventListener('input', function () {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(applyFilters, 300);
            });
        }
        if (categoryFilter) {
            categoryFilter.addEventListener('change', applyFilters);
        }
        if (priceFilter) {
            priceFilter.addEventListener('change', applyFilters);
        }
        if (sortFilter) {
            sortFilter.addEventListener('change', applyFilters);
        }
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', clearFilters);
        }
    }

    function renderProducts(products, filtered = false) {
        const productsGrid = document.getElementById('productsGrid') || document.querySelector('.products-grid');
        if (!productsGrid) return;

        if (filtered) {
            productsGrid.innerHTML = '';

            if (products.length === 0) {
                productsGrid.innerHTML = `
                    <div class="no-products-found">
                        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                        <h3>No plants found</h3>
                        <p>Try adjusting your search or filters</p>
                    </div>
                `;
                return;
            }

            products.forEach(product => {
                const productCard = createProductCard(product);
                productsGrid.appendChild(productCard);
            });
        } else {
            products.forEach(product => {
                const existingCard = productsGrid.querySelector(`[data-product-id="${product.id}"]`);
                if (existingCard) {
                    const nameEl = existingCard.querySelector('.product-name');
                    const scientificEl = existingCard.querySelector('.product-scientific');
                    const priceEl = existingCard.querySelector('.product-price');
                    const imageEl = existingCard.querySelector('.product-image');

                    if (nameEl) nameEl.textContent = product.name;
                    if (scientificEl) scientificEl.textContent = product.scientificName;
                    if (priceEl) priceEl.textContent = `$${product.price.toFixed(2)}`;
                    if (imageEl) imageEl.src = product.image;
                }
            });
        }
    }

    function createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-product-id', product.id);
        card.setAttribute('data-product-name', product.name);
        card.setAttribute('data-product-price', product.price.toFixed(2));
        card.setAttribute('data-product-image', product.image);

        const categoryBadge = product.category === 'BESTSELLER' ? '<div class="product-badge bestseller">BESTSELLER</div>' :
            product.category === 'LOW LIGHT' ? '<div class="product-badge low-light">LOW LIGHT</div>' : '';

        card.innerHTML = `
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" class="product-image" />
                ${categoryBadge}
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-scientific">${product.scientificName}</p>
                <p class="product-price">$${product.price.toFixed(2)}</p>
            </div>
        `;

        return card;
    }

    function filterProducts(products) {
        const searchQuery = document.getElementById('searchInput')?.value?.toLowerCase() || '';
        const categoryFilter = document.getElementById('categoryFilter')?.value || 'all';
        const priceFilter = document.getElementById('priceFilter')?.value || 'all';
        const sortFilter = document.getElementById('sortFilter')?.value || 'default';

        let filtered = [...products];

        if (searchQuery.trim() !== '') {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(searchQuery) ||
                product.scientificName?.toLowerCase().includes(searchQuery) ||
                product.description?.toLowerCase().includes(searchQuery) ||
                product.category?.toLowerCase().includes(searchQuery)
            );
        }

        if (categoryFilter !== 'all') {
            filtered = filtered.filter(product => product.category === categoryFilter);
        }

        if (priceFilter !== 'all') {
            if (priceFilter === '0-20') {
                filtered = filtered.filter(product => product.price >= 0 && product.price <= 20);
            } else if (priceFilter === '20-30') {
                filtered = filtered.filter(product => product.price > 20 && product.price <= 30);
            } else if (priceFilter === '30-40') {
                filtered = filtered.filter(product => product.price > 30 && product.price <= 40);
            } else if (priceFilter === '40+') {
                filtered = filtered.filter(product => product.price > 40);
            }
        }

        if (sortFilter === 'price-low') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (sortFilter === 'price-high') {
            filtered.sort((a, b) => b.price - a.price);
        } else if (sortFilter === 'name-asc') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortFilter === 'name-desc') {
            filtered.sort((a, b) => b.name.localeCompare(a.name));
        }

        return filtered;
    }

    function applyFilters() {
        if (allProducts.length === 0) return;
        const filtered = filterProducts(allProducts);
        renderProducts(filtered, true);
    }

    function clearFilters() {
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const priceFilter = document.getElementById('priceFilter');
        const sortFilter = document.getElementById('sortFilter');

        if (searchInput) searchInput.value = '';
        if (categoryFilter) categoryFilter.value = 'all';
        if (priceFilter) priceFilter.value = 'all';
        if (sortFilter) sortFilter.value = 'default';

        renderProducts(allProducts, true);
    }

    const newsletterForm = document.querySelector('.newsletter-form');
    const newsletterInput = document.querySelector('.newsletter-input');
    const newsletterButton = document.querySelector('.newsletter-button');

    if (newsletterButton) {
        newsletterButton.addEventListener('click', async function (e) {
            e.preventDefault();
            const email = newsletterInput.value;
            if (email && email.includes('@')) {
                if (typeof subscribeToNewsletter === 'function') {
                    const result = await subscribeToNewsletter(email);
                    alert(result.message || 'Thank you for subscribing! Check your email for 10% off your first order.');
                } else {
                    alert('Thank you for subscribing! Check your email for 10% off your first order.');
                }
                newsletterInput.value = '';
            } else {
                alert('Please enter a valid email address.');
            }
        });
    }

    const productsGrid = document.querySelector('.products-grid');
    if (productsGrid) {
        productsGrid.addEventListener('click', function (e) {
            const productCard = e.target.closest('.product-card');
            if (productCard) {
                const productId = productCard.getAttribute('data-product-id');
                if (productId) {
                    window.location.href = `product-detail.html?product=${productId}`;
                } else {
                    window.location.href = 'product-detail.html?product=snake-plant';
                }
            }
        });
    }

    const heroButton = document.querySelector('.hero-button');
    if (heroButton) {
        heroButton.addEventListener('click', function () {
            const featuredSection = document.querySelector('.featured-section');
            if (featuredSection) {
                featuredSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    const viewAllBtn = document.querySelector('.view-all-btn');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', function () {
            console.log('View All Collection clicked');
        });
    }

    const navSearchBtn = document.getElementById('navSearchBtn');
    if (navSearchBtn) {
        navSearchBtn.addEventListener('click', function () {
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                    searchInput.focus();
                }, 500);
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
