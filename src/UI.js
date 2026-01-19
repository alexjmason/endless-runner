import { HighScoreManager } from './HighScoreManager.js';

export class UI {
  constructor() {
    this.scoreDisplay = document.getElementById('score-value');
    this.coinsDisplay = document.getElementById('coins-value');
    this.startScreen = document.getElementById('start-screen');
    this.gameOverScreen = document.getElementById('game-over-screen');
    this.finalScore = document.getElementById('final-score');
    this.startBtn = document.getElementById('start-btn');
    this.restartBtn = document.getElementById('restart-btn');
    
    // High score elements
    this.initialEntry = document.getElementById('initial-entry');
    this.initialInputs = [
      document.getElementById('initial-1'),
      document.getElementById('initial-2'),
      document.getElementById('initial-3')
    ];
    this.submitScoreBtn = document.getElementById('submit-score-btn');
    this.highScoresList = document.getElementById('high-scores-list');
    
    this.highScoreManager = new HighScoreManager();
    this.pendingScore = 0;
    this.pendingDistance = 0;
    this.pendingCoins = 0;
    this.newScoreIndex = -1;
    
    this.onStart = null;
    this.onRestart = null;
    
    this.setupEventListeners();
  }
  
  setupEventListeners() {
    this.startBtn.addEventListener('click', () => {
      if (this.onStart) this.onStart();
    });
    
    this.restartBtn.addEventListener('click', () => {
      if (this.onRestart) this.onRestart();
    });
    
    // Initial input navigation
    this.initialInputs.forEach((input, index) => {
      input.addEventListener('input', (e) => {
        const value = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
        e.target.value = value;
        
        if (value && index < 2) {
          this.initialInputs[index + 1].focus();
        }
        
        this.updateSubmitButton();
      });
      
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && index > 0) {
          this.initialInputs[index - 1].focus();
        }
        
        if (e.key === 'Enter') {
          this.submitScore();
        }
      });
    });
    
    this.submitScoreBtn.addEventListener('click', () => {
      this.submitScore();
    });
    
    // Also allow space to start/restart (but not when entering initials)
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        // Don't trigger if we're entering initials
        if (this.initialEntry.classList.contains('active')) {
          return;
        }
        
        if (this.startScreen.style.display !== 'none' && this.onStart) {
          this.onStart();
        } else if (this.gameOverScreen.style.display !== 'none' && this.onRestart) {
          this.onRestart();
        }
      }
    });
  }
  
  updateSubmitButton() {
    const initials = this.getInitials();
    this.submitScoreBtn.disabled = initials.length < 3;
  }
  
  getInitials() {
    return this.initialInputs.map(input => input.value).join('');
  }
  
  submitScore() {
    const initials = this.getInitials();
    if (initials.length < 3) return;
    
    this.newScoreIndex = this.highScoreManager.addScore(
      initials, 
      this.pendingScore,
      this.pendingDistance,
      this.pendingCoins
    );
    this.initialEntry.classList.remove('active');
    this.renderHighScores();
  }
  
  renderHighScores() {
    const scores = this.highScoreManager.getScores();
    
    if (scores.length === 0) {
      this.highScoresList.innerHTML = '<li class="no-scores">No high scores yet!</li>';
      return;
    }
    
    this.highScoresList.innerHTML = scores.map((entry, index) => {
      const isNew = index === this.newScoreIndex;
      const distance = entry.distance !== undefined ? Math.floor(entry.distance) : '-';
      const coins = entry.coins !== undefined ? entry.coins : '-';
      
      return `
        <li class="${isNew ? 'new-score' : ''}">
          <span class="rank">#${index + 1}</span>
          <span class="initials">${entry.initials}</span>
          <span class="score-detail distance">${distance}m</span>
          <span class="score-detail coins">${coins}©</span>
          <span class="score">${entry.score.toLocaleString()}</span>
        </li>
      `;
    }).join('');
  }
  
  updateScore(score) {
    this.scoreDisplay.textContent = Math.floor(score);
  }
  
  updateCoins(coins) {
    this.coinsDisplay.textContent = coins;
  }
  
  showStartScreen() {
    this.startScreen.style.display = 'flex';
    this.gameOverScreen.style.display = 'none';
  }
  
  hideStartScreen() {
    this.startScreen.style.display = 'none';
  }
  
  showGameOver(finalScore, distance, coins) {
    this.gameOverScreen.style.display = 'flex';
    this.finalScore.textContent = Math.floor(finalScore);
    this.pendingScore = finalScore;
    this.pendingDistance = distance || 0;
    this.pendingCoins = coins || 0;
    this.newScoreIndex = -1;
    
    // Check if this is a high score
    if (this.highScoreManager.isHighScore(finalScore)) {
      this.initialEntry.classList.add('active');
      // Clear and focus first input
      this.initialInputs.forEach(input => input.value = '');
      this.initialInputs[0].focus();
      this.updateSubmitButton();
    } else {
      this.initialEntry.classList.remove('active');
    }
    
    this.renderHighScores();
  }
  
  hideGameOver() {
    this.gameOverScreen.style.display = 'none';
    this.initialEntry.classList.remove('active');
  }
  
  reset() {
    this.updateScore(0);
    this.updateCoins(0);
    this.hideStartScreen();
    this.hideGameOver();
    this.newScoreIndex = -1;
  }
}
