let activeQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let isMuted = false;

const Storage = {
  get: (key) => localStorage.getItem(`cc_${key}`),
  set: (key, val) => localStorage.setItem(`cc_${key}`, val),
  getUsers: () => JSON.parse(localStorage.getItem('cc_users') || '{}'),
  setUsers: (usersObj) => localStorage.setItem('cc_users', JSON.stringify(usersObj)),
  getCurrentUser: () => {
    const un = localStorage.getItem('cc_currentUser');
    if (!un) return null;
    const users = JSON.parse(localStorage.getItem('cc_users') || '{}');
    return users[un] ? { username: un, ...users[un] } : null;
  },
  setCurrentUser: (username) => localStorage.setItem('cc_currentUser', username),
  logout: () => localStorage.removeItem('cc_currentUser')
};

const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

function playTone(freq, type, duration, vol=0.1) {
  if (isMuted) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playSound(type) {
  if (type === 'correct') {
    playTone(600, 'sine', 0.1, 0.1);
    setTimeout(() => playTone(800, 'sine', 0.2, 0.1), 100);
  } else if (type === 'wrong') {
    playTone(200, 'sawtooth', 0.15, 0.05);
    setTimeout(() => playTone(150, 'sawtooth', 0.3, 0.05), 150);
  } else if (type === 'win') {
    [400, 500, 600, 800].forEach((f, i) => {
      setTimeout(() => playTone(f, 'sine', 0.3, 0.1), i * 150);
    });
  }
}

window.toggleMute = function() {
  isMuted = !isMuted;
  document.getElementById('btn-mute').textContent = isMuted ? '🔇' : '🔊';
};

const ICONS = {
  food: `<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
  life: `<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  traditions: `<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  social: `<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  family: `<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  work: `<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  communication: `<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
};

const getCategoryIcon = (cat) => {
  const c = cat.toLowerCase();
  if(c.includes('food')) return ICONS.food;
  if(c.includes('tradition')) return ICONS.traditions;
  if(c.includes('social')) return ICONS.social;
  if(c.includes('family')) return ICONS.family;
  if(c.includes('work')) return ICONS.work;
  if(c.includes('communication')) return ICONS.communication;
  return ICONS.life;
};

const ART = {
  teaGlass: `<svg class="result-art" viewBox="0 0 100 100" fill="none" stroke="var(--color-tr)" stroke-width="4"><path d="M30 20 L70 20 C 70 50, 80 70, 60 90 L 40 90 C 20 70, 30 50, 30 20 Z"/><path d="M20 90 L80 90"/><path d="M35 50 Q 50 60 65 50" stroke-width="2" opacity="0.5"/><path d="M40 30 L40 10 M50 30 L50 5 M60 30 L60 15" stroke="rgba(255,255,255,0.4)" stroke-width="3"/></svg>`,
  sun: `<svg class="result-art" viewBox="0 0 100 100" fill="none" stroke="var(--color-es)" stroke-width="4"><circle cx="50" cy="50" r="20" fill="rgba(250, 204, 21, 0.2)"/><path d="M50 15 L50 5 M50 95 L50 85 M85 50 L95 50 M5 50 L15 50 M25 25 L18 18 M82 82 L75 75 M82 18 L75 25 M25 75 L18 82"/></svg>`,
  error: `<svg class="result-art" viewBox="0 0 100 100" fill="none" stroke="#e0e0e0" stroke-width="6" stroke-linecap="round"><path d="M30 30 L70 70 M70 30 L30 70"/></svg>`
};

const WATERMARKS = {
  tr: `<svg class="card-motif card-motif-tr" viewBox="0 0 100 100" fill="currentColor"><path d="M50 10 C 60 40, 90 50, 90 50 C 90 50, 60 60, 50 90 C 40 60, 10 50, 10 50 C 10 50, 40 40, 50 10 Z"/></svg>`,
  es: `<svg class="card-motif card-motif-es" viewBox="0 0 100 100" fill="currentColor"><circle cx="50" cy="50" r="30" stroke="currentColor" stroke-width="4" stroke-dasharray="10 5" fill="none"/></svg>`
};

const DOM = {
  root: document.getElementById('game-root')
};

// INITIALIZE APP
function initApp() {
  renderStartScreen();
}

window.goHome = function() {
  currentQuestionIndex = 0;
  score = 0;
  activeQuestions = [];
  renderStartScreen();
};

window.startGame = function(difficulty) {
  // Filter questions by difficulty
  const filtered = questions.filter(q => q.difficulty === difficulty);
  
  // Shuffle questions randomly
  for (let i = filtered.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
  }
  
  // Take exactly 15 questions
  activeQuestions = filtered.slice(0, 15);
  
  currentQuestionIndex = 0;
  score = 0;
  renderQuizScreen();
};

// ----------------------------------------------------
// COMPONENTS / RENDERERS
// ----------------------------------------------------



function renderStartScreen() {
  DOM.root.innerHTML = `
    <div class="start-screen slide-up">
      <div class="flags-decoration">🇹🇷 ⚡ 🇪🇸</div>
      <h1>Culture Clash<br><span class="highlight-tr">Turkey</span> vs <span class="highlight-es">Spain</span></h1>
      <p>Test your knowledge of cultural differences between two vibrant Mediterranean nations!</p>
      
      <div class="difficulty-section">
        <h3>Select Difficulty:</h3>
        <div class="difficulty-buttons">
          <button class="btn btn-secondary btn-diff" onclick="startGame('Easy')">Easy Mode 😌</button>
          <button class="btn btn-primary btn-diff" onclick="startGame('Medium')">Medium Mode 🤔</button>
          <button class="btn btn-secondary btn-diff btn-diff-hard" onclick="startGame('Hard')">Hard Mode 🔥</button>
        </div>
        <button class="btn btn-secondary" style="margin-top:1.5rem;" onclick="handleProfileClick()">
          View Profile 👤
        </button>
      </div>
    </div>
  `;
}

window.handleProfileClick = function() {
  const currentUser = Storage.getCurrentUser();
  if (currentUser) {
    renderProfileScreen();
    return;
  }
  const users = Storage.getUsers();
  if (Object.keys(users).length === 0) {
    renderCreateAccountScreen();
  } else {
    renderLoginScreen();
  }
};

window.renderCreateAccountScreen = function() {
  DOM.root.innerHTML = `
    <div class="start-screen slide-up" id="profile-container">
      <div class="flags-decoration">👤</div>
      <h2 style="font-size:2rem; margin-bottom:0.5rem;">Create Account</h2>
      <p style="margin-bottom:2rem; opacity:0.8;">Join Culture Clash to securely track your scores.</p>
      
      <div class="profile-form">
        <input type="text" id="reg-username" class="input-field" placeholder="Username" maxlength="20" autofocus autocomplete="off" />
        <input type="password" id="reg-password" class="input-field" placeholder="Password" maxlength="20" />
        <div id="auth-error" style="color:var(--color-wrong); font-size:0.9rem; min-height:1.2rem;"></div>
        <button class="btn btn-primary" onclick="submitRegistration()">Create Account 💾</button>
      </div>
      
      <div class="difficulty-buttons" style="margin-top:2.5rem;">
        <button class="btn btn-secondary" onclick="renderStartScreen()">← Back to Menu</button>
      </div>
    </div>
  `;
};

window.submitRegistration = function() {
  const username = document.getElementById('reg-username').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  const errorEl = document.getElementById('auth-error');
  
  if (!username || !password) {
    errorEl.textContent = "Please fill in all fields.";
    return;
  }
  
  const users = Storage.getUsers();
  if (users[username]) {
    errorEl.textContent = "Username already exists. Please login.";
    return;
  }
  
  users[username] = { password, bestScore: 0, lastScore: 0 };
  Storage.setUsers(users);
  Storage.setCurrentUser(username);
  renderProfileScreen();
};

window.renderLoginScreen = function() {
  DOM.root.innerHTML = `
    <div class="start-screen slide-up" id="profile-container">
      <div class="flags-decoration">👤</div>
      <h2 style="font-size:2rem; margin-bottom:0.5rem;">Welcome Back</h2>
      <p style="margin-bottom:2rem; opacity:0.8;">Login to track your cultural journey.</p>
      
      <div class="profile-form">
        <input type="text" id="login-username" class="input-field" placeholder="Username" maxlength="20" autofocus autocomplete="off" />
        <input type="password" id="login-password" class="input-field" placeholder="Password" maxlength="20" />
        <div id="auth-error" style="color:var(--color-wrong); font-size:0.9rem; min-height:1.2rem;"></div>
        <button class="btn btn-primary" onclick="submitLogin()">Login 🔓</button>
        <button class="btn-back" style="margin-top:0.5rem; text-decoration:underline;" onclick="renderCreateAccountScreen()">Create New Account</button>
      </div>
      
      <div class="difficulty-buttons" style="margin-top:2.5rem;">
        <button class="btn btn-secondary" onclick="renderStartScreen()">← Back to Menu</button>
      </div>
    </div>
  `;
};

window.submitLogin = function() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const errorEl = document.getElementById('auth-error');
  
  if (!username || !password) {
    errorEl.textContent = "Please fill in all fields.";
    return;
  }
  
  const users = Storage.getUsers();
  if (!users[username] || users[username].password !== password) {
    errorEl.textContent = "Invalid username or password.";
    return;
  }
  
  Storage.setCurrentUser(username);
  renderProfileScreen();
};

window.renderProfileScreen = function() {
  const user = Storage.getCurrentUser();
  if (!user) {
    handleProfileClick();
    return;
  }

  const best = user.bestScore || 0;
  const last = user.lastScore || 0;
  const initials = user.username.substring(0, 2).toUpperCase();
  
  DOM.root.innerHTML = `
    <div class="start-screen slide-up" id="profile-container">
      <div class="avatar-circle">${initials}</div>
      <h2 style="font-size:2rem; margin-bottom:1.5rem;">Player Profile</h2>
      <div class="profile-stats">
        <div class="stat-box">
          <div class="stat-label">Player Name</div>
          <div class="stat-value" style="font-size: 1.5rem;">${user.username}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Best Score</div>
          <div class="stat-value" style="color:var(--color-es);">${best}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Last Score</div>
          <div class="stat-value" style="color:var(--color-tr);">${last}</div>
        </div>
      </div>
      
      <div class="difficulty-buttons" style="margin-top:2.5rem;">
        <button class="btn btn-primary" onclick="renderStartScreen()">← Back to Menu</button>
        <button class="btn btn-secondary btn-diff-hard" onclick="submitLogout()">Logout 🚪</button>
      </div>
    </div>
  `;
};

window.submitLogout = function() {
  Storage.logout();
  renderStartScreen();
};

function startGame() {
  currentQuestionIndex = 0;
  score = 0;
  // Shuffle questions if desired, but here we just keep the static order
  renderQuizScreen();
}

function renderQuizScreen() {
  const q = activeQuestions[currentQuestionIndex];
  
  // Clean container state
  DOM.root.innerHTML = `
    <div class="quiz-screen ${currentQuestionIndex === 0 ? 'slide-up' : 'slide-in-right'}" id="quiz-container">
      ${WATERMARKS.tr}
      ${WATERMARKS.es}
      <div class="nav-header">
        <button class="btn-back" onclick="goHome()">← Back to Home</button>
        <div class="score-display">
          <span style="opacity:0.6; margin-right:0.75rem;">${Storage.getCurrentUser() ? `Player: ${Storage.getCurrentUser().username}` : 'Guest Player'}</span>
          Score: <strong>${score}</strong>
        </div>
      </div>
      <div class="quiz-header">
        <div class="badges">
          <span class="badge badge-category">${getCategoryIcon(q.category)} ${q.category}</span>
          <span class="badge badge-diff-${q.difficulty.toLowerCase()}">${q.difficulty}</span>
        </div>
        <div class="question-counter">Question ${currentQuestionIndex + 1} of ${activeQuestions.length}</div>
      </div>
      
      <div class="question-text">
        ${q.question}
      </div>

      <div class="answers-grid">
        <button class="btn answer-btn btn-turkey" onclick="handleAnswer('Turkey')">
          <span class="flag">🇹🇷</span>
          <span class="country-name">Turkey</span>
        </button>
        <button class="btn answer-btn btn-spain" onclick="handleAnswer('Spain')">
          <span class="flag">🇪🇸</span>
          <span class="country-name">Spain</span>
        </button>
      </div>
    </div>
  `;
}

// ----------------------------------------------------
// LOGIC AND STATE HANDLING
// ----------------------------------------------------

window.handleAnswer = function(selectedAnswer) {
  // Prevent double click during animation
  const buttons = document.querySelectorAll('.answer-btn');
  buttons.forEach(b => {
    b.classList.add('answer-btn-disabled');
    b.style.pointerEvents = 'none';
  });

  const q = activeQuestions[currentQuestionIndex];
  const isCorrect = (selectedAnswer === q.answer);
  
  if (isCorrect) {
    score++;
    playSound('correct');
  } else {
    playSound('wrong');
  }

  // Add animation natively
  const btnEl = document.querySelector(`.btn-${selectedAnswer.toLowerCase()}`);
  if (btnEl) {
    btnEl.classList.add(isCorrect ? 'anim-pulse' : 'anim-shake');
  }

  setTimeout(() => {
    renderResultState(isCorrect, q, selectedAnswer);
  }, 400); // slightly delay to view feedback animation
};

function renderResultState(isCorrect, q, selectedAnswer) {
  let resultIconArt = ART.error;
  if(isCorrect) {
    resultIconArt = (q.answer === 'Turkey') ? ART.teaGlass : ART.sun;
  }

  DOM.root.innerHTML = `
    <div class="quiz-screen slide-up" id="quiz-container">
      ${WATERMARKS.tr}
      ${WATERMARKS.es}
      <div class="nav-header">
        <button class="btn-back" onclick="goHome()">← Back to Home</button>
        <div class="score-display">
          <span style="opacity:0.6; margin-right:0.75rem;">${Storage.getCurrentUser() ? `Player: ${Storage.getCurrentUser().username}` : 'Guest Player'}</span>
          Score: <strong>${score}</strong>
        </div>
      </div>
      <div class="quiz-header">
        <div class="badges">
          <span class="badge badge-category">${getCategoryIcon(q.category)} ${q.category}</span>
          <span class="badge badge-diff-${q.difficulty.toLowerCase()}">${q.difficulty}</span>
        </div>
        <div class="question-counter">Question ${currentQuestionIndex + 1} of ${activeQuestions.length}</div>
      </div>
      
      <div class="question-text">
        ${q.question}
      </div>

      <div class="answers-grid">
        <button class="btn answer-btn btn-turkey answer-btn-disabled" style="opacity: ${selectedAnswer === 'Turkey' ? '1' : '0.4'}; ${selectedAnswer === 'Turkey' ? 'border-color: var(--color-tr); box-shadow: var(--shadow-tr);' : ''}">
          <span class="flag">🇹🇷</span>
          <span class="country-name" style="${selectedAnswer === 'Turkey' ? 'color: #ff6b6b;' : ''}">Turkey</span>
        </button>
        <button class="btn answer-btn btn-spain answer-btn-disabled" style="opacity: ${selectedAnswer === 'Spain' ? '1' : '0.4'}; ${selectedAnswer === 'Spain' ? 'border-color: var(--color-es); box-shadow: var(--shadow-es);' : ''}">
          <span class="flag">🇪🇸</span>
          <span class="country-name" style="${selectedAnswer === 'Spain' ? 'color: #facc15;' : ''}">Spain</span>
        </button>
      </div>

      <div class="explanation-section slide-up ${isCorrect ? 'overlay-correct' : 'overlay-wrong'}">
        <div class="art-container">${resultIconArt}</div>
        <div class="result-title">${isCorrect ? 'Correct!' : 'Wrong!'}</div>
        <div class="explanation-text">
          <strong>The answer is ${q.answer}:</strong><br/>
          ${q.explanation}
          <div class="example-box">
            💡 <strong>Example:</strong> ${q.example}
          </div>
        </div>
        <button class="btn btn-primary" id="btn-next">
          ${currentQuestionIndex === activeQuestions.length - 1 ? 'See Final Results' : 'Next Question ➡️'}
        </button>
      </div>
    </div>
  `;

  document.getElementById('btn-next').addEventListener('click', () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < activeQuestions.length) {
      renderQuizScreen();
    } else {
      renderResultScreen();
    }
  });
}

function renderResultScreen() {
  const total = activeQuestions.length;
  const percentage = Math.round((score / total) * 100);
  
  // Update Storage Scores
  const user = Storage.getCurrentUser();
  if (user) {
    const users = Storage.getUsers();
    users[user.username].lastScore = score;
    if (score > users[user.username].bestScore) {
      users[user.username].bestScore = score;
    }
    Storage.setUsers(users);
  }

  let title, feedback;
  if (score >= Math.round(total * 0.85)) { // 13-15 out of 15
    title = "Culture Master 🏆";
    feedback = "Incredible! You have a deep understanding of both cultures. A flawless performance spanning all domains of social life.";
  } else if (score >= Math.round(total * 0.6)) { // 9-12 out of 15
    title = "Cultural Explorer 🌍";
    feedback = "Great job! You navigated carefully through complex social norms and Mediterranean nuances.";
  } else {
    title = "Beginner 📚";
    feedback = "A fantastic start! Now you've learned so much more about the deep, vibrant histories and behaviors of these rich cultures.";
  }

  playSound('win');
  setTimeout(() => {
    if (window.confetti) {
      window.confetti({ particleCount: 150, spread: 70, origin: {y: 0.6} });
    }
  }, 300);

  DOM.root.innerHTML = `
    <div class="result-screen slide-up">
      <div class="score-circle" style="--progress: ${percentage}%">
        <div class="score-inner">
          <div class="score-number">${score}</div>
          <div class="score-total">out of ${total}</div>
        </div>
      </div>
      
      <div class="performance-title">${title}</div>
      <div class="performance-feedback" style="font-size:1.3rem;">
        ${Storage.getCurrentUser() ? `<strong>${Storage.getCurrentUser().username}</strong>, ` : ''}${feedback.toLowerCase()}
      </div>
      
      <button class="btn btn-primary" onclick="initApp()">
        Return to Menu 🔄
      </button>
    </div>
  `;
}

// Boot the game
document.addEventListener('DOMContentLoaded', initApp);
