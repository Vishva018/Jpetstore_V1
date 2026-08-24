// Base URL for the backend API. Since the frontend is served by the same
// Spring Boot app (from src/main/resources/static), relative paths work fine.
const API_BASE_URL = '/api';

const categoriesListEl = document.getElementById('categories-list');
const productsListEl = document.getElementById('products-list');
const productsHeadingEl = document.getElementById('products-heading');

/**
 * Fetches all categories from the backend and renders them as clickable cards.
 */
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`);
        if (!response.ok) {
            throw new Error(`Failed to load categories: ${response.status}`);
        }
        const categories = await response.json();
        renderCategories(categories);

        // Automatically load products for the first category, if any exist.
        if (categories.length > 0) {
            selectCategory(categories[0].id, categories[0].name);
        }
    } catch (error) {
        categoriesListEl.innerHTML =
            `<p class="empty-message">Could not load categories. Is the backend running?</p>`;
        console.error(error);
    }
}

/**
 * Renders the list of category cards into the categories section.
 */
function renderCategories(categories) {
    if (categories.length === 0) {
        categoriesListEl.innerHTML = `<p class="empty-message">No categories yet.</p>`;
        return;
    }

    categoriesListEl.innerHTML = '';
    categories.forEach(category => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.textContent = category.name;
        card.dataset.categoryId = category.id;
        card.addEventListener('click', () => selectCategory(category.id, category.name, card));
        categoriesListEl.appendChild(card);
    });
}

/**
 * Marks the clicked category card as active and loads its products.
 */
function selectCategory(categoryId, categoryName, clickedCard) {
    // Highlight the active category card.
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.toggle('active', card.dataset.categoryId == categoryId);
    });

    productsHeadingEl.textContent = `Products in "${categoryName}"`;
    loadProductsByCategory(categoryId);
}

/**
 * Fetches products for a given category id and renders them.
 */
async function loadProductsByCategory(categoryId) {
    try {
        const response = await fetch(`${API_BASE_URL}/products?categoryId=${categoryId}`);
        if (!response.ok) {
            throw new Error(`Failed to load products: ${response.status}`);
        }
        const products = await response.json();
        renderProducts(products);
    } catch (error) {
        productsListEl.innerHTML =
            `<p class="empty-message">Could not load products.</p>`;
        console.error(error);
    }
}

/**
 * Renders the list of product cards into the products section.
 */
function renderProducts(products) {
    if (products.length === 0) {
        productsListEl.innerHTML = `<p class="empty-message">No products in this category yet.</p>`;
        return;
    }

    productsListEl.innerHTML = '';
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <h3>${escapeHtml(product.name)}</h3>
            <p>${escapeHtml(product.description || '')}</p>
            <div class="product-price">$${Number(product.price).toFixed(2)}</div>
            <div class="product-stock">In stock: ${product.stockQuantity}</div>
        `;
        productsListEl.appendChild(card);
    });
}

/**
 * Minimal HTML escaping to avoid rendering raw HTML from data as markup.
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Kick things off once the page has loaded.
document.addEventListener('DOMContentLoaded', loadCategories);