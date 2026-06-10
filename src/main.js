import { Game } from './game/Game.js';
import { UIManager } from './ui/UIManager.js';

class App {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.container = document.getElementById('game-container');
    
    this.game = null;
    this.ui = null;
    this.progress = this.loadProgress();
    
    this.init();
  }
  
  init() {
    this.ui = new UIManager(this.container);
    this.game = new Game(this.canvas);
    
    this.setupEventHandlers();
    this.ui.updateLevelGrid(this.game.getLevels(), this.progress);
    this.ui.showScreen('menu');
  }
  
  setupEventHandlers() {
    this.ui.on('startGame', (levelIndex) => {
      this.startGame(levelIndex);
    });
    
    this.ui.on('pauseGame', () => {
      this.game.pauseGame();
    });
    
    this.ui.on('resumeGame', () => {
      this.game.resumeGame();
    });
    
    this.ui.on('restartLevel', () => {
      this.game.restartLevel();
    });
    
    this.ui.on('nextLevel', () => {
      this.game.nextLevel();
    });
    
    this.ui.on('goToMenu', () => {
      this.game.goToMenu();
      this.ui.updateLevelGrid(this.game.getLevels(), this.progress);
      this.ui.showScreen('menu');
    });
    
    this.game.on('onStateChange', (state, data) => {
      this.handleStateChange(state, data);
    });
    
    this.game.on('onScoreUpdate', (data) => {
      this.ui.updateHUD(data);
    });
    
    this.game.on('onGameOver', (result) => {
      this.handleGameOver(result);
    });
    
    this.game.on('onLevelComplete', (result) => {
      this.handleLevelComplete(result);
    });
  }
  
  startGame(levelIndex) {
    const level = this.game.getLevels()[levelIndex];
    this.ui.updateLevelInfo(level);
    this.game.startGame(levelIndex);
  }
  
  handleStateChange(state, data) {
    switch (state) {
      case 'playing':
        this.ui.showScreen('playing');
        break;
      case 'paused':
        this.ui.showScreen('pause');
        break;
      case 'menu':
        this.ui.showScreen('menu');
        break;
      case 'gameOver':
      case 'levelComplete':
        const hasNextLevel = this.game.currentLevel < this.game.getLevels().length - 1;
        this.ui.showResult(data, hasNextLevel);
        break;
    }
  }
  
  handleGameOver(result) {
    console.log('Game Over:', result);
  }
  
  handleLevelComplete(result) {
    const levelIndex = this.game.currentLevel;
    const stars = result.stars.total;
    
    if (!this.progress[levelIndex] || this.progress[levelIndex] < stars) {
      this.progress[levelIndex] = stars;
      this.saveProgress();
    }
    
    console.log('Level Complete:', result);
  }
  
  loadProgress() {
    try {
      const saved = localStorage.getItem('cakeStackProgress');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  }
  
  saveProgress() {
    try {
      localStorage.setItem('cakeStackProgress', JSON.stringify(this.progress));
    } catch (e) {
      console.warn('Could not save progress:', e);
    }
  }
  
  destroy() {
    if (this.game) {
      this.game.destroy();
    }
    if (this.ui) {
      this.ui.destroy();
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
