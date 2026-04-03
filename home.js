// HOME.JS - Dashboard Logic

// Check authentication
const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) {
    window.location.href = 'index.html';
}

const userId = currentUser.id;

// Display user name
document.getElementById('user-name').textContent = currentUser.name;

// Display current date
const currentDate = new Date();
const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
document.getElementById('current-date').textContent = currentDate.toLocaleDateString('en-US', options);

// Logout functionality
document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
});

// Load Quote of the Day
const quotes = [
    { text: "The best way to predict the future is to create it.", author: "Peter Drucker", category: "motivation" },
    { text: "Love is not about possession. Love is about appreciation.", author: "Osho", category: "love" },
    { text: "Life is what happens when you're busy making other plans.", author: "John Lennon", category: "life" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", category: "success" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs", category: "motivation" },
    { text: "In the end, we only regret the chances we didn't take.", author: "Lewis Carroll", category: "life" },
    { text: "Love yourself first and everything else falls into line.", author: "Lucille Ball", category: "love" },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan", category: "motivation" },
    { text: "Every moment is a fresh beginning.", author: "T.S. Eliot", category: "life" },
    { text: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela", category: "success" }
];

function getQuoteOfTheDay() {
    const today = new Date().toDateString();
    let savedQuote = localStorage.getItem('quoteOfTheDay');
    let savedDate = localStorage.getItem('quoteDate');
    
    if (savedDate !== today) {
        // New day, get random quote
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        localStorage.setItem('quoteOfTheDay', JSON.stringify(randomQuote));
        localStorage.setItem('quoteDate', today);
        return randomQuote;
    } else {
        return JSON.parse(savedQuote);
    }
}

const todayQuote = getQuoteOfTheDay();
document.getElementById('home-quote').textContent = `"${todayQuote.text}"`;
document.getElementById('home-quote-author').textContent = `- ${todayQuote.author}`;

// Load and display stats
function loadStats() {
    // Get journals
    const journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    document.getElementById('total-journals').textContent = journals.length;
    
    // Calculate streak
    const stats = JSON.parse(localStorage.getItem(`stats_${userId}`)) || { journalStreak: 0 };
    document.getElementById('journal-streak').textContent = stats.journalStreak || 0;
    
    // Get wishlist
    const wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    document.getElementById('total-wishes').textContent = wishlist.length;
    
    // Count completed wishes
    const completedWishes = wishlist.filter(wish => wish.completed).length;
    document.getElementById('completed-wishes').textContent = completedWishes;
}

// Load recent journals
function loadRecentJournals() {
    const journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    const recentJournalsContainer = document.getElementById('recent-journals');
    
    if (journals.length === 0) {
        recentJournalsContainer.innerHTML = '<p class="empty-state">No journal entries yet. Start writing! ✍️</p>';
        return;
    }
    
    // Sort by date (newest first) and take first 5
    const recentJournals = journals.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    
    const moodEmojis = {
        happy: '😊',
        love: '😍',
        excited: '🤩',
        sad: '😢',
        neutral: '😐'
    };
    
    recentJournalsContainer.innerHTML = recentJournals.map(journal => `
        <div class="recent-journal-item">
            <div class="journal-item-header">
                <h4 class="journal-item-title">${journal.title}</h4>
                <span class="journal-item-mood">${moodEmojis[journal.mood]}</span>
            </div>
            <p class="journal-item-date">${new Date(journal.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
            <p class="journal-item-preview">${journal.content}</p>
        </div>
    `).join('');
}

// Initialize dashboard
loadStats();
loadRecentJournals();