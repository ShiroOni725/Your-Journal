// MUSIC.JS - Music Player Functionality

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

// Elements
const audioPlayer = document.getElementById('audio-player');
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volume-slider');
const vinylDisc = document.getElementById('vinyl-disc');
const visualizer = document.getElementById('visualizer');
const trackTitle = document.getElementById('track-title');
const trackArtist = document.getElementById('track-artist');

// Modal
const modal = document.getElementById('music-modal');
const addMusicBtn = document.getElementById('add-music-btn');
const closeModal = document.getElementById('close-modal');
const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('file-input');

// Playlist state
let playlist = [];
let currentTrackIndex = -1;
let isPlaying = false;

// Modal controls
addMusicBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
});

closeModal.addEventListener('click', () => {
    modal.classList.add('hidden');
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

// Upload area click
uploadArea.addEventListener('click', () => {
    fileInput.click();
});

// Handle file upload
fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    
    files.forEach(file => {
        if (file.type.startsWith('audio/')) {
            const reader = new FileReader();
            
            reader.onload = (event) => {
                const track = {
                    id: Date.now() + Math.random(),
                    name: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                    file: event.target.result,
                    duration: 0
                };
                
                playlist.push(track);
                savePlaylist();
                loadPlaylist();
            };
            
            reader.readAsDataURL(file);
        }
    });
    
    modal.classList.add('hidden');
    fileInput.value = '';
});

// Save playlist to localStorage (store metadata only, not file data for now)
function savePlaylist() {
    // Note: localStorage has size limits, so we only save track info
    // The actual audio files are loaded from file input each time
    const playlistMeta = playlist.map(track => ({
        id: track.id,
        name: track.name,
        duration: track.duration
    }));
    localStorage.setItem(`playlist_${userId}`, JSON.stringify(playlistMeta));
}

// Load playlist
function loadPlaylist() {
    const playlistEl = document.getElementById('playlist');
    
    if (playlist.length === 0) {
        playlistEl.innerHTML = '<p class="empty-state">No songs yet. Add your favorite music! 🎵</p>';
        return;
    }
    
    playlistEl.innerHTML = playlist.map((track, index) => `
        <div class="playlist-item ${index === currentTrackIndex ? 'active' : ''}" onclick="playTrack(${index})">
            <div class="track-info">
                <div class="track-name">${track.name}</div>
                <div class="track-duration">${formatTime(track.duration || 0)}</div>
            </div>
            <div class="playlist-actions">
                <button class="playlist-action-btn" onclick="event.stopPropagation(); deleteTrack(${index})">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Play specific track
function playTrack(index) {
    if (index < 0 || index >= playlist.length) return;
    
    currentTrackIndex = index;
    const track = playlist[index];
    
    audioPlayer.src = track.file;
    trackTitle.textContent = track.name;
    trackArtist.textContent = 'Unknown Artist';
    
    audioPlayer.play();
    isPlaying = true;
    updatePlayButton();
    loadPlaylist();
}

// Delete track
function deleteTrack(index) {
    event.stopPropagation();
    if (confirm('Delete this track?')) {
        playlist.splice(index, 1);
        
        if (currentTrackIndex === index) {
            audioPlayer.pause();
            audioPlayer.src = '';
            currentTrackIndex = -1;
            trackTitle.textContent = 'No track playing';
            trackArtist.textContent = 'Select a song from playlist';
            isPlaying = false;
            updatePlayButton();
        } else if (currentTrackIndex > index) {
            currentTrackIndex--;
        }
        
        savePlaylist();
        loadPlaylist();
    }
}

// Play/Pause
playBtn.addEventListener('click', () => {
    if (playlist.length === 0) {
        alert('Add some music first!');
        return;
    }
    
    if (currentTrackIndex === -1) {
        playTrack(0);
    } else {
        if (isPlaying) {
            audioPlayer.pause();
        } else {
            audioPlayer.play();
        }
        isPlaying = !isPlaying;
        updatePlayButton();
    }
});

// Previous track
prevBtn.addEventListener('click', () => {
    if (currentTrackIndex > 0) {
        playTrack(currentTrackIndex - 1);
    } else {
        playTrack(playlist.length - 1);
    }
});

// Next track
nextBtn.addEventListener('click', () => {
    if (currentTrackIndex < playlist.length - 1) {
        playTrack(currentTrackIndex + 1);
    } else {
        playTrack(0);
    }
});

// Update play button
function updatePlayButton() {
    playBtn.textContent = isPlaying ? '⏸️' : '▶️';
    
    if (isPlaying) {
        vinylDisc.classList.add('spinning');
        visualizer.classList.add('active');
    } else {
        vinylDisc.classList.remove('spinning');
        visualizer.classList.remove('active');
    }
}

// Audio player events
audioPlayer.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audioPlayer.duration);
    progressBar.max = audioPlayer.duration;
    
    // Update duration in playlist
    if (currentTrackIndex !== -1) {
        playlist[currentTrackIndex].duration = audioPlayer.duration;
        savePlaylist();
    }
});

audioPlayer.addEventListener('timeupdate', () => {
    currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
    progressBar.value = audioPlayer.currentTime;
});

audioPlayer.addEventListener('ended', () => {
    // Auto-play next track
    if (currentTrackIndex < playlist.length - 1) {
        playTrack(currentTrackIndex + 1);
    } else {
        isPlaying = false;
        updatePlayButton();
    }
});

// Progress bar
progressBar.addEventListener('input', () => {
    audioPlayer.currentTime = progressBar.value;
});

// Volume control
volumeSlider.addEventListener('input', () => {
    audioPlayer.volume = volumeSlider.value / 100;
});

// Set initial volume
audioPlayer.volume = 0.7;

// Format time helper
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Initialize
loadPlaylist();