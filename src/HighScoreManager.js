const STORAGE_KEY = 'endless-runner-high-scores';
const MAX_SCORES = 5;

export class HighScoreManager {
  constructor() {
    this.scores = this.loadScores();
  }
  
  loadScores() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load high scores:', e);
    }
    return [];
  }
  
  saveScores() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.scores));
    } catch (e) {
      console.warn('Failed to save high scores:', e);
    }
  }
  
  getScores() {
    return [...this.scores];
  }
  
  isHighScore(score) {
    if (this.scores.length < MAX_SCORES) {
      return true;
    }
    return score > this.scores[this.scores.length - 1].score;
  }
  
  addScore(initials, score, distance, coins) {
    const entry = {
      initials: initials.toUpperCase().slice(0, 3),
      score: Math.floor(score),
      distance: Math.floor(distance),
      coins: Math.floor(coins),
      date: Date.now()
    };
    
    this.scores.push(entry);
    this.scores.sort((a, b) => b.score - a.score);
    this.scores = this.scores.slice(0, MAX_SCORES);
    this.saveScores();
    
    return this.scores.findIndex(s => s.date === entry.date);
  }
  
  getRank(score) {
    const position = this.scores.filter(s => s.score > score).length;
    return position + 1;
  }
  
  clearScores() {
    this.scores = [];
    this.saveScores();
  }
}
