import { Game } from './Game.js';

// Initialize the game when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  
  // Make game accessible for debugging
  window.game = game;
});
