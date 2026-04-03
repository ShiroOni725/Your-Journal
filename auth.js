// AUTH.JS - Authentication Logic

// Toggle password visibility
function togglePassword(inputId, button) {
    const input = document.getElementById(inputId);
    
    if (input.type === 'password') {
        input.type = 'text';
        button.textContent = '🙈'; // Change to "hide" icon
    } else {
        input.type = 'password';
        button.textContent = '👁️'; // Change to "show" icon
    }
}

// Show loading animation first
window.addEventListener('DOMContentLoaded', () => {
    const loadingScreen = document.getElementById('loading-screen');
    const authPage = document.getElementById('auth-page');
    
    // Show loading for 2 seconds
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        
        // Check if user is already logged in
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
            // Redirect to home
            window.location.href = 'home.html';
        } else {
            // Show auth page
            authPage.classList.remove('hidden');
        }
    }, 2000);
});

// Switch between login and signup forms
const showSignupBtn = document.getElementById('show-signup');
const showLoginBtn = document.getElementById('show-login');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');

showSignupBtn.addEventListener('click', () => {
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
});

showLoginBtn.addEventListener('click', () => {
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
});

// Handle Signup
document.getElementById('signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    // Get existing users or initialize empty array
    let users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Check if email already exists
    const emailExists = users.find(user => user.email === email);
    if (emailExists) {
        alert('Email already registered! Please login instead.');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
    };
    
    // Save to users array
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Set as current user
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    
    // Initialize user data
    initializeUserData(newUser.id);
    
    // Show success message
    alert('Account created successfully! 💖');
    
    // Redirect to home
    window.location.href = 'home.html';
});

// Handle Login
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Get users from storage
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Find matching user
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Set as current user
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        // Show success message
        alert('Welcome back! 💕');
        
        // Redirect to home
        window.location.href = 'home.html';
    } else {
        alert('Invalid email or password!');
    }
});

// Initialize user data structure
function initializeUserData(userId) {
    // Initialize journals
    localStorage.setItem(`journals_${userId}`, JSON.stringify([]));
    
    // Initialize wishlist
    localStorage.setItem(`wishlist_${userId}`, JSON.stringify([]));
    
    // Initialize favorite quotes
    localStorage.setItem(`favoriteQuotes_${userId}`, JSON.stringify([]));
    
    // Initialize playlist
    localStorage.setItem(`playlist_${userId}`, JSON.stringify([]));
    
    // Initialize stats
    localStorage.setItem(`stats_${userId}`, JSON.stringify({
        journalStreak: 0,
        lastJournalDate: null
    }));
}