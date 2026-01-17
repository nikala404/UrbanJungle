const API_BASE_URL = '../api';

async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products.json`);
        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }
        const data = await response.json();
        return data.products;
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

async function fetchProductById(productId) {
    try {
        const products = await fetchProducts();
        return products.find(product => product.id === productId) || null;
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

async function fetchReviews(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/reviews.json`);
        if (!response.ok) {
            throw new Error('Failed to fetch reviews');
        }
        const data = await response.json();
        return data.reviews.filter(review => review.productId === productId);
    } catch (error) {
        console.error('Error fetching reviews:', error);
        return [];
    }
}

function addToCart(productId, quantity = 1, size = 'medium') {
    try {
        const cart = getCart();
        const existingItem = cart.find(item => item.productId === productId && item.size === size);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({ productId, quantity, size });
        }

        localStorage.setItem('urbanJungleCart', JSON.stringify(cart));
        updateCartBadge();
        return true;
    } catch (error) {
        console.error('Error adding to cart:', error);
        return false;
    }
}

function getCart() {
    try {
        const cart = localStorage.getItem('urbanJungleCart');
        return cart ? JSON.parse(cart) : [];
    } catch (error) {
        console.error('Error getting cart:', error);
        return [];
    }
}

function getCartItemCount() {
    const cart = getCart();
    return cart.reduce((total, item) => total + item.quantity, 0);
}

function updateCartBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const count = getCartItemCount();
    badges.forEach(badge => {
        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    });
}

async function subscribeToNewsletter(email) {
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        return { success: true, message: 'Thank you for subscribing!' };
    } catch (error) {
        console.error('Error subscribing to newsletter:', error);
        return { success: false, message: 'Failed to subscribe. Please try again.' };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        fetchProducts,
        fetchProductById,
        fetchReviews,
        addToCart,
        getCart,
        getCartItemCount,
        updateCartBadge,
        subscribeToNewsletter
    };
}
