// Sample product data (would normally come from a server)
const products = [
  {id:1,title:'Classic White T‑Shirt',price:499.00,category:'Clothing',desc:'Comfortable cotton tee',img:'https://images.unsplash.com/photo-1551854838-1b0b8f7d7b7b?auto=format&fit=crop&w=800&q=60'},
  {id:2,title:'Wireless Headphones',price:2299.00,category:'Electronics',desc:'Over-ear Bluetooth with good bass',img:'https://images.unsplash.com/photo-1518444027082-22a5b8b7f6d5?auto=format&fit=crop&w=800&q=60'},
  {id:3,title:'Running Shoes',price:3499.00,category:'Footwear',desc:'Lightweight running shoes',img:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=60'},
  {id:4,title:'Ceramic Coffee Mug',price:349.00,category:'Home',desc:'350ml mug, dishwasher-safe',img:'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=60'},
  {id:5,title:'Minimal Backpack',price:1999.00,category:'Accessories',desc:'15L everyday backpack',img:'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=60'},
  {id:6,title:'Scented Candle',price:399.00,category:'Home',desc:'Soy wax candle — lavender',img:'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=60'}
];

// App state
let cart = {};
let filtered = [...products];

// DOM elements
const catFilter = document.getElementById('categoryFilter');
const grid = document.getElementById('productsGrid');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const subtotalEl = document.getElementById('subtotal');
const resultCount = document.getElementById('resultCount');

// Initialize the application
function init() {
  // Populate categories
  const categories = ['all', ...new Set(products.map(p => p.category))];
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category === 'all' ? 'All categories' : category;
    catFilter.appendChild(option);
  });
  
  // Render initial products
  renderProducts();
  
  // Set up event listeners
  document.getElementById('openCart').addEventListener('click', () => toggleCart(true));
  document.getElementById('openCartMobile').addEventListener('click', () => toggleCart(true));
  document.getElementById('closeCart').addEventListener('click', () => toggleCart(false));
  
  // Keyboard search
  document.getElementById('searchInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') applySearch();
  });
}

// Render products based on current filters
function renderProducts() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  const category = catFilter.value;
  
  // Filter products
  let productList = products.filter(p => (category === 'all' || p.category === category));
  if (query) {
    productList = productList.filter(p => 
      (p.title + ' ' + p.desc + ' ' + p.category).toLowerCase().includes(query)
    );
  }
  
  // Sort products
  const sortBy = document.getElementById('sortBy').value;
  if (sortBy === 'price-asc') productList.sort((a, b) => a.price - b.price);
  if (sortBy === 'price-desc') productList.sort((a, b) => b.price - a.price);
  
  // Update filtered list
  filtered = productList;
  
  // Update result count
  resultCount.textContent = `${productList.length} item${productList.length !== 1 ? 's' : ''}`;
  
  // Render products
  grid.innerHTML = '';
  productList.forEach(product => {
    const productElement = document.createElement('article');
    productElement.className = 'card';
    productElement.innerHTML = `
      <div class="thumb" style="background-image:url('${product.img}')" aria-hidden="true"></div>
      <div class="title">${product.title}</div>
      <div class="muted">${product.category}</div>
      <div class="product-info">
        <div class="price">₹ ${product.price.toFixed(2)}</div>
        <div class="pill">${product.desc}</div>
      </div>
      <div class="card-actions">
        <button class="btn" onclick="addToCart(${product.id})">Add to cart</button>
        <button class="btn" onclick="quickView(${product.id})">Quick view</button>
      </div>
    `;
    grid.appendChild(productElement);
  });
}

// Apply search filter
function applySearch() {
  renderProducts();
}

// Reset all filters
function resetFilters() {
  document.getElementById('searchInput').value = '';
  document.getElementById('categoryFilter').value = 'all';
  document.getElementById('sortBy').value = 'default';
  renderProducts();
}

// Add product to cart
function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  if (!cart[id]) {
    cart[id] = {...product, qty: 0};
  }
  
  cart[id].qty += 1;
  updateCartUI();
  animateAdd();
}

// Animate cart button when adding items
function animateAdd() {
  const button = document.querySelector('.cart-button');
  button.animate([
    {transform: 'scale(1)'},
    {transform: 'scale(1.08)'},
    {transform: 'scale(1)'}
  ], {duration: 300});
}

// Update cart UI
function updateCartUI() {
  const cartItems = Object.keys(cart);
  const totalItems = cartItems.reduce((sum, key) => sum + cart[key].qty, 0);
  const totalAmount = cartItems.reduce((sum, key) => sum + cart[key].qty * cart[key].price, 0);
  
  // Update cart count and totals
  cartCount.textContent = totalItems;
  cartTotal.textContent = totalAmount.toFixed(2);
  subtotalEl.textContent = totalAmount.toFixed(2);
  
  // Update cart list
  const cartList = document.getElementById('cartList');
  cartList.innerHTML = '';
  
  if (cartItems.length === 0) {
    cartList.innerHTML = '<div class="muted">No items yet — add something!</div>';
    return;
  }
  
  cartItems.forEach(key => {
    const item = cart[key];
    const cartItemElement = document.createElement('div');
    cartItemElement.className = 'cart-item';
    cartItemElement.innerHTML = `
      <img src="${item.img}" alt="${item.title}" />
      <div class="cart-item-details">
        <div class="cart-item-title">${item.title}</div>
        <div class="muted">₹ ${item.price.toFixed(2)}</div>
        <div class="cart-item-controls">
          <div class="qty-controls">
            <button class="btn" onclick="changeQty(${item.id}, -1)">-</button>
            <div class="qty-display">${item.qty}</div>
            <button class="btn" onclick="changeQty(${item.id}, 1)">+</button>
          </div>
          <button class="btn" onclick="removeItem(${item.id})">Remove</button>
        </div>
      </div>
    `;
    cartList.appendChild(cartItemElement);
  });
}

// Change item quantity in cart
function changeQty(id, delta) {
  if (!cart[id]) return;
  
  cart[id].qty += delta;
  if (cart[id].qty <= 0) {
    delete cart[id];
  }
  
  updateCartUI();
}

// Remove item from cart
function removeItem(id) {
  delete cart[id];
  updateCartUI();
}

// Toggle cart drawer
function toggleCart(open) {
  const drawer = document.getElementById('cartDrawer');
  if (open) {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  } else {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }
}

// Show product quick view
function quickView(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  alert(`${product.title}\n\n${product.desc}\n\nPrice: ₹ ${product.price.toFixed(2)}`);
}

// Checkout (demo)
function checkout() {
  if (Object.keys(cart).length === 0) {
    alert('Cart is empty! Add items first.');
    return;
  }
  
  const summary = Object.values(cart)
    .map(item => `${item.qty}× ${item.title} — ₹ ${(item.qty * item.price).toFixed(2)}`)
    .join('\n');
  
  alert(`Checkout (demo)\n\n${summary}\n\nSubtotal: ₹ ${subtotalEl.textContent}\n\nThank you — this is a demo.`);
  
  // Reset cart for demo
  cart = {};
  updateCartUI();
  toggleCart(false);
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', init);