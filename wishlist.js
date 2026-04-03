// WISHLIST.JS - Wishlist Functionality

// Check authentication
const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) {
    window.location.href = '../index.html';
}

const userId = currentUser.id;

// Logout functionality
document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = '../index.html';
    }
});

// Modal controls
const modal = document.getElementById('wish-modal');
const newWishBtn = document.getElementById('new-wish-btn');
const closeModal = document.getElementById('close-modal');

newWishBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
    document.getElementById('wish-form').reset();
});

closeModal.addEventListener('click', () => {
    modal.classList.add('hidden');
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

// Handle wish form submission
document.getElementById('wish-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const category = document.getElementById('wish-category').value;
    const title = document.getElementById('wish-title').value;
    const details = document.getElementById('wish-details').value;
    
    const wish = {
        id: Date.now(),
        category: category,
        title: title,
        details: details,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // Get existing wishlist
    let wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    
    // Add new wish
    wishlist.push(wish);
    
    // Save to local storage
    localStorage.setItem(`wishlist_${userId}`, JSON.stringify(wishlist));
    
    // Close modal and refresh list
    modal.classList.add('hidden');
    loadWishlist();
    updateProgress();
    
    alert('Wish added! ⭐');
});

// Load and display wishlist
function loadWishlist() {
    const wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    const wishlistContainer = document.getElementById('wishlist-container');
    
    if (wishlist.length === 0) {
        wishlistContainer.innerHTML = '<p class="empty-state">Add your first wish! ⭐</p>';
        return;
    }
    
    const categoryEmojis = {
        travel: '✈️',
        shopping: '🛍️',
        goals: '🎯',
        food: '🍕',
        other: '💫'
    };
    
    const categoryNames = {
        travel: 'Travel',
        shopping: 'Shopping',
        goals: 'Goals',
        food: 'Food',
        other: 'Other'
    };
    
    wishlistContainer.innerHTML = wishlist.map(wish => `
        <div class="wish-card ${wish.completed ? 'completed' : ''}" data-category="${wish.category}">
            <div class="wish-header">
                <span class="wish-category-badge">${categoryEmojis[wish.category]} ${categoryNames[wish.category]}</span>
            </div>
            <h3 class="wish-title">${wish.title}</h3>
            ${wish.details ? `<p class="wish-details">${wish.details}</p>` : ''}
            <div class="wish-footer">
                <button class="complete-btn ${wish.completed ? 'completed' : ''}" onclick="toggleWish(${wish.id})">
                    ${wish.completed ? '✓ Completed' : 'Mark Complete'}
                </button>
                <button class="delete-btn" onclick="deleteWish(${wish.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Toggle wish completion
function toggleWish(id) {
    let wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    const wish = wishlist.find(w => w.id === id);
    
    if (wish) {
        wish.completed = !wish.completed;
        localStorage.setItem(`wishlist_${userId}`, JSON.stringify(wishlist));
        loadWishlist();
        updateProgress();
    }
}

// Delete wish
function deleteWish(id) {
    if (confirm('Are you sure you want to delete this wish?')) {
        let wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
        wishlist = wishlist.filter(w => w.id !== id);
        localStorage.setItem(`wishlist_${userId}`, JSON.stringify(wishlist));
        loadWishlist();
        updateProgress();
    }
}

// Update progress bar
function updateProgress() {
    const wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    const total = wishlist.length;
    const completed = wishlist.filter(w => w.completed).length;
    
    document.getElementById('total-count').textContent = total;
    document.getElementById('completed-count').textContent = completed;
    
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    document.getElementById('wishlist-progress').style.width = percentage + '%';
}

// Initialize
loadWishlist();
updateProgress();