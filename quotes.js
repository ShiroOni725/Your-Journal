// QUOTES.JS - Quote Generator Functionality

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

// Quote database
const quotesDatabase = {
    motivation: [
        { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
        { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
        { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" }
    ],
    love: [
        { text: "Love is not about possession. Love is about appreciation.", author: "Osho" },
        { text: "The best thing to hold onto in life is each other.", author: "Audrey Hepburn" },
        { text: "Love yourself first and everything else falls into line.", author: "Lucille Ball" },
        { text: "Where there is love there is life.", author: "Mahatma Gandhi" },
        { text: "To love and be loved is to feel the sun from both sides.", author: "David Viscott" }
    ],
    life: [
        { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
        { text: "In the end, we only regret the chances we didn't take.", author: "Lewis Carroll" },
        { text: "Every moment is a fresh beginning.", author: "T.S. Eliot" },
        { text: "Life isn't about finding yourself. Life is about creating yourself.", author: "George Bernard Shaw" },
        { text: "The purpose of our lives is to be happy.", author: "Dalai Lama" }
    ],
    success: [
        { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
        { text: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela" },
        { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
        { text: "Don't be afraid to give up the good to go for the great.", author: "John D. Rockefeller" },
        { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" }
    ]
};

let currentQuote = null;

// Generate random quote
function generateQuote() {
    const category = document.getElementById('quote-category').value;
    let quotesArray = [];
    
    if (category === 'all') {
        // Combine all categories
        for (let cat in quotesDatabase) {
            quotesArray = quotesArray.concat(quotesDatabase[cat]);
        }
    } else {
        quotesArray = quotesDatabase[category];
    }
    
    // Get random quote
    currentQuote = quotesArray[Math.floor(Math.random() * quotesArray.length)];
    
    // Display quote
    document.getElementById('quote-text').textContent = `"${currentQuote.text}"`;
    document.getElementById('quote-author').textContent = `- ${currentQuote.author}`;
}

// Save quote to favorites
function saveQuote() {
    if (!currentQuote) {
        alert('Generate a quote first!');
        return;
    }
    
    let favorites = JSON.parse(localStorage.getItem(`favoriteQuotes_${userId}`)) || [];
    
    // Check if already saved
    const alreadySaved = favorites.find(q => q.text === currentQuote.text);
    if (alreadySaved) {
        alert('This quote is already in your favorites!');
        return;
    }
    
    // Add to favorites
    favorites.push({
        id: Date.now(),
        ...currentQuote,
        savedAt: new Date().toISOString()
    });
    
    localStorage.setItem(`favoriteQuotes_${userId}`, JSON.stringify(favorites));
    
    alert('Quote saved to favorites! 💖');
    loadFavorites();
}

// Copy quote to clipboard
function copyQuote() {
    if (!currentQuote) {
        alert('Generate a quote first!');
        return;
    }
    
    const quoteText = `"${currentQuote.text}" - ${currentQuote.author}`;
    navigator.clipboard.writeText(quoteText).then(() => {
        alert('Quote copied to clipboard! 📋');
    });
}

// Load favorite quotes
function loadFavorites() {
    const favorites = JSON.parse(localStorage.getItem(`favoriteQuotes_${userId}`)) || [];
    const favoritesContainer = document.getElementById('favorite-quotes');
    
    if (favorites.length === 0) {
        favoritesContainer.innerHTML = '<p class="empty-state">No favorites yet. Save some quotes! 💖</p>';
        return;
    }
    
    favoritesContainer.innerHTML = favorites.map(quote => `
        <div class="favorite-quote-card">
            <p class="favorite-quote-text">"${quote.text}"</p>
            <p class="favorite-quote-author">- ${quote.author}</p>
            <div class="favorite-actions">
                <button class="fav-action-btn" onclick="copyFavoriteQuote('${quote.text}', '${quote.author}')">📋</button>
                <button class="fav-action-btn" onclick="deleteFavorite(${quote.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Copy favorite quote
function copyFavoriteQuote(text, author) {
    const quoteText = `"${text}" - ${author}`;
    navigator.clipboard.writeText(quoteText).then(() => {
        alert('Quote copied! 📋');
    });
}

// Delete favorite quote
function deleteFavorite(id) {
    if (confirm('Remove from favorites?')) {
        let favorites = JSON.parse(localStorage.getItem(`favoriteQuotes_${userId}`)) || [];
        favorites = favorites.filter(q => q.id !== id);
        localStorage.setItem(`favoriteQuotes_${userId}`, JSON.stringify(favorites));
        loadFavorites();
    }
}

// Event listeners
document.getElementById('generate-btn').addEventListener('click', generateQuote);
document.getElementById('save-btn').addEventListener('click', saveQuote);
document.getElementById('copy-btn').addEventListener('click', copyQuote);

// Initialize
loadFavorites();