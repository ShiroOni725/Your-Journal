// JOURNAL.JS - Journal Functionality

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
const modal = document.getElementById('journal-modal');
const newJournalBtn = document.getElementById('new-journal-btn');
const closeModal = document.getElementById('close-modal');

newJournalBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
    document.getElementById('journal-form').reset();
    selectedMood = null;
    document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
});

closeModal.addEventListener('click', () => {
    modal.classList.add('hidden');
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

// Mood selection
let selectedMood = null;
const moodButtons = document.querySelectorAll('.mood-btn');

moodButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        moodButtons.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedMood = btn.dataset.mood;
    });
});

// Handle journal form submission
document.getElementById('journal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!selectedMood) {
        alert('Please select a mood! 😊');
        return;
    }
    
    const title = document.getElementById('journal-title').value;
    const content = document.getElementById('journal-content').value;
    
    const journal = {
        id: Date.now(),
        title: title,
        content: content,
        mood: selectedMood,
        date: new Date().toISOString()
    };
    
    // Get existing journals
    let journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    
    // Add new journal
    journals.push(journal);
    
    // Save to local storage
    localStorage.setItem(`journals_${userId}`, JSON.stringify(journals));
    
    // Update streak
    updateStreak();
    
    // Close modal and refresh list
    modal.classList.add('hidden');
    loadJournals();
    
    alert('Journal saved! 💖');
});

// Update writing streak
function updateStreak() {
    let stats = JSON.parse(localStorage.getItem(`stats_${userId}`)) || { journalStreak: 0, lastJournalDate: null };
    
    const today = new Date().toDateString();
    const lastDate = stats.lastJournalDate ? new Date(stats.lastJournalDate).toDateString() : null;
    
    if (lastDate === today) {
        // Already journaled today
        return;
    }
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toDateString();
    
    if (lastDate === yesterdayString) {
        // Consecutive day
        stats.journalStreak++;
    } else if (lastDate === null) {
        // First journal
        stats.journalStreak = 1;
    } else {
        // Streak broken
        stats.journalStreak = 1;
    }
    
    stats.lastJournalDate = new Date().toISOString();
    localStorage.setItem(`stats_${userId}`, JSON.stringify(stats));
}

// Load and display journals
function loadJournals() {
    const journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    const journalList = document.getElementById('journal-list');
    
    if (journals.length === 0) {
        journalList.innerHTML = '<p class="empty-state">Start your journaling journey! 💖</p>';
        return;
    }
    
    // Sort by date (newest first)
    journals.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const moodEmojis = {
        happy: '😊',
        love: '😍',
        excited: '🤩',
        sad: '😢',
        neutral: '😐'
    };
    
    journalList.innerHTML = journals.map(journal => `
        <div class="journal-card" data-mood="${journal.mood}">
            <div class="journal-header">
                <span class="journal-mood">${moodEmojis[journal.mood]}</span>
                <div class="journal-actions">
                    <button class="action-btn" onclick="deleteJournal(${journal.id})">🗑️</button>
                </div>
            </div>
            <h3 class="journal-title">${journal.title}</h3>
            <p class="journal-date">${new Date(journal.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
            <p class="journal-content">${journal.content}</p>
        </div>
    `).join('');
}

// Delete journal
function deleteJournal(id) {
    if (confirm('Are you sure you want to delete this entry?')) {
        let journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
        journals = journals.filter(j => j.id !== id);
        localStorage.setItem(`journals_${userId}`, JSON.stringify(journals));
        loadJournals();
    }
}

// Initialize
loadJournals();