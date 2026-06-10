import { PhysicsEngine } from './PhysicsEngine.js';
import { Renderer } from './Renderer.js';
import levelsData from '../data/levels.json' assert { type: 'json' };

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.groundY = this.height * 0.85;
    
    this.physics = null;
    this.renderer = null;
    this.currentLevel = 0;
    this.gameState = 'menu';
    
    this.score = 0;
    this.cakeCount = 0;
    this.startTime = 0;
    this.elapsedTime = 0;
    this.stackHeight = 0;
    
    this.isHolding = false;
    this.holdStartTime = 0;
    this.pointerX = 0;
    this.pointerY = 0;
    
    this.toppleCheckTimer = 0;
    this.lastCakeTime = 0;
    this.gameOverReason = null;
    
    this.animationId = null;
    this.lastTime = 0;
    
    this.callbacks = {
      onStateChange: null,
      onScoreUpdate: null,
      onGameOver: null,
      onLevelComplete: null
    };
    
    this.init();
  }
  
  init() {
    this.renderer = new Renderer(this.canvas, this.width, this.height);
    
    window.addEventListener('resize', () => this.handleResize());
    this.canvas.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
    this.canvas.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    this.canvas.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    this.canvas.addEventListener('pointercancel', (e) => this.handlePointerUp(e));
  }
  
  handleResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.renderer.resize(this.width, this.height);
  }
  
  handlePointerDown(e) {
    if (this.gameState !== 'playing') return;
    
    e.preventDefault();
    this.isHolding = true;
    this.holdStartTime = Date.now();
    
    const rect = this.canvas.getBoundingClientRect();
    this.pointerX = e.clientX - rect.left;
    this.pointerY = e.clientY - rect.top;
    
    this.spawnPendingCake();
  }
  
  handlePointerMove(e) {
    if (this.gameState !== 'playing') return;
    
    const rect = this.canvas.getBoundingClientRect();
    this.pointerX = e.clientX - rect.left;
    this.pointerY = e.clientY - rect.top;
    
    if (this.isHolding && this.physics.pendingCake) {
      const minX = 50;
      const maxX = this.width - 50;
      const clampedX = Math.max(minX, Math.min(maxX, this.pointerX));
      
      const spawnY = this.getSpawnY();
      this.physics.updatePendingCakePosition(clampedX, spawnY);
      this.updateGuideLine();
    }
  }
  
  handlePointerUp(e) {
    if (this.gameState !== 'playing') return;
    
    if (this.isHolding) {
      this.isHolding = false;
      this.releaseCake();
    }
  }
  
  getSpawnY() {
    const topPos = this.physics.getTopCakePosition();
    return Math.min(topPos.y - 150, this.height * 0.2);
  }
  
  spawnPendingCake() {
    const minX = 50;
    const maxX = this.width - 50;
    const clampedX = Math.max(minX, Math.min(maxX, this.pointerX));
    const spawnY = this.getSpawnY();
    
    const cake = this.physics.createPendingCake(clampedX, spawnY);
    this.renderer.createCakeSprite(cake);
  }
  
  releaseCake() {
    if (!this.physics.pendingCake) return;
    
    const cake = this.physics.releasePendingCake();
    if (cake) {
      this.cakeCount++;
      this.lastCakeTime = Date.now();
      this.updateScore();
    }
    
    this.renderer.updateGuideLine(0, 0, 0, 0, false);
  }
  
  updateGuideLine() {
    if (!this.isHolding || !this.physics.pendingCake) return;
    
    const pendingCake = this.physics.pendingCake;
    const topPos = this.physics.getTopCakePosition();
    
    const startX = pendingCake.position.x;
    const startY = pendingCake.position.y + pendingCake.userData.height / 2;
    const endX = pendingCake.position.x;
    const endY = topPos.y;
    
    this.renderer.updateGuideLine(startX, startY, endX, endY, true);
  }
  
  loadLevel(levelIndex) {
    if (levelIndex < 0 || levelIndex >= levelsData.length) return;
    
    this.currentLevel = levelIndex;
    const levelData = levelsData[levelIndex];
    
    if (this.physics) {
      this.physics.destroy();
    }
    
    this.physics = new PhysicsEngine(levelData, this.width, this.height);
    
    this.renderer.clearAllCakes();
    this.renderer.createPlatformSprite(
      levelData.platform,
      this.physics.platform.position.x,
      this.physics.platform.position.y
    );
    this.renderer.createObstacleSprites(this.physics.obstacles);
    
    this.score = 0;
    this.cakeCount = 0;
    this.stackHeight = 0;
    this.elapsedTime = 0;
    this.gameOverReason = null;
    this.toppleCheckTimer = 0;
    this.lastCakeTime = 0;
    this.winChecked = false;
    
    this.renderer.cameraY = 0;
    this.renderer.targetCameraY = 0;
    
    this.updateScore();
  }
  
  startGame(levelIndex = 0) {
    this.loadLevel(levelIndex);
    this.gameState = 'playing';
    this.startTime = Date.now();
    this.lastTime = performance.now();
    
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange('playing', levelsData[this.currentLevel]);
    }
    
    this.gameLoop();
  }
  
  gameLoop(currentTime = performance.now()) {
    if (this.gameState !== 'playing') {
      this.animationId = null;
      return;
    }
    
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;
    
    this.update(deltaTime);
    this.render();
    
    this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
  }
  
  update(deltaTime) {
    this.physics.update(deltaTime);
    
    this.elapsedTime = (Date.now() - this.startTime) / 1000;
    
    this.updatePhysicsBodies();
    
    this.stackHeight = this.physics.getStackHeight();
    this.updateCamera();
    
    this.updateScore();
    
    this.renderer.updateHeightMarker(
      this.stackHeight,
      levelsData[this.currentLevel].scoring.stars.height
    );
    
    if (this.cakeCount > 0 && Date.now() - this.lastCakeTime > 1000) {
      this.toppleCheckTimer += deltaTime;
      if (this.toppleCheckTimer > levelsData[this.currentLevel].topple.checkDelay) {
        const toppleResult = this.physics.checkTopple();
        if (toppleResult.toppled) {
          this.gameOverReason = toppleResult;
          this.endGame(false);
          return;
        }
        this.toppleCheckTimer = 0;
      }
    }
    
    this.checkWinCondition();
    
    if (this.isHolding) {
      this.updateGuideLine();
    }
  }
  
  checkWinCondition() {
    if (this.winChecked) return;
    
    const stars = this.calculateStars();
    const levelData = levelsData[this.currentLevel];
    
    if (this.stackHeight >= levelData.scoring.stars.height[2] && 
        this.cakeCount >= levelData.scoring.stars.pieces[2] &&
        Date.now() - this.lastCakeTime > 2000) {
      this.winChecked = true;
      setTimeout(() => {
        this.endGame(true);
      }, 1000);
    }
  }
  
  updatePhysicsBodies() {
    const bodies = this.physics.getAllBodies();
    
    bodies.forEach(body => {
      if (body.label === 'cake' || body.label === 'pendingCake') {
        this.renderer.updateCakeSprite(body);
      }
    });
    
    if (this.physics.platform) {
      this.renderer.updatePlatformSprite(this.physics.platform);
    }
    
    if (this.physics.obstacles.length > 0) {
      this.renderer.updateObstacleSprites(this.physics.obstacles);
    }
  }
  
  updateCamera() {
    if (this.cakeCount > 3) {
      const targetY = this.groundY - this.stackHeight;
      this.renderer.updateCamera(targetY);
    }
  }
  
  updateScore() {
    const levelData = levelsData[this.currentLevel];
    const heightScore = this.stackHeight;
    const piecesScore = this.cakeCount * 50;
    const timeBonus = Math.max(0, 1000 - this.elapsedTime * 10);
    
    this.score = Math.floor(heightScore * 2 + piecesScore + timeBonus);
    
    if (this.callbacks.onScoreUpdate) {
      this.callbacks.onScoreUpdate({
        score: this.score,
        height: this.stackHeight,
        pieces: this.cakeCount,
        time: this.elapsedTime,
        stars: this.calculateStars()
      });
    }
  }
  
  calculateStars() {
    const levelData = levelsData[this.currentLevel];
    const stars = levelData.scoring.stars;
    
    let heightStars = 0;
    let piecesStars = 0;
    let timeStars = 0;
    
    if (this.stackHeight >= stars.height[2]) heightStars = 3;
    else if (this.stackHeight >= stars.height[1]) heightStars = 2;
    else if (this.stackHeight >= stars.height[0]) heightStars = 1;
    
    if (this.cakeCount >= stars.pieces[2]) piecesStars = 3;
    else if (this.cakeCount >= stars.pieces[1]) piecesStars = 2;
    else if (this.cakeCount >= stars.pieces[0]) piecesStars = 1;
    
    if (this.elapsedTime <= stars.time[2]) timeStars = 3;
    else if (this.elapsedTime <= stars.time[1]) timeStars = 2;
    else if (this.elapsedTime <= stars.time[0]) timeStars = 1;
    
    const totalStars = Math.floor((heightStars + piecesStars + timeStars) / 3);
    
    return {
      total: Math.max(1, totalStars),
      height: heightStars,
      pieces: piecesStars,
      time: timeStars
    };
  }
  
  endGame(success) {
    this.gameState = success ? 'levelComplete' : 'gameOver';
    
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    
    const result = {
      success,
      level: levelsData[this.currentLevel],
      score: this.score,
      height: this.stackHeight,
      pieces: this.cakeCount,
      time: this.elapsedTime,
      stars: this.calculateStars(),
      reason: this.gameOverReason
    };
    
    if (success && this.callbacks.onLevelComplete) {
      this.callbacks.onLevelComplete(result);
    } else if (!success && this.callbacks.onGameOver) {
      this.callbacks.onGameOver(result);
    }
    
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange(this.gameState, result);
    }
  }
  
  pauseGame() {
    if (this.gameState === 'playing') {
      this.gameState = 'paused';
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
      }
      if (this.callbacks.onStateChange) {
        this.callbacks.onStateChange('paused');
      }
    }
  }
  
  resumeGame() {
    if (this.gameState === 'paused') {
      this.gameState = 'playing';
      this.lastTime = performance.now();
      if (this.callbacks.onStateChange) {
        this.callbacks.onStateChange('playing');
      }
      this.gameLoop();
    }
  }
  
  restartLevel() {
    this.startGame(this.currentLevel);
  }
  
  nextLevel() {
    if (this.currentLevel < levelsData.length - 1) {
      this.startGame(this.currentLevel + 1);
    }
  }
  
  goToMenu() {
    this.gameState = 'menu';
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange('menu');
    }
  }
  
  render() {
    this.renderer.render();
  }
  
  on(event, callback) {
    if (this.callbacks.hasOwnProperty(event)) {
      this.callbacks[event] = callback;
    }
  }
  
  getLevels() {
    return levelsData;
  }
  
  getCurrentLevel() {
    return levelsData[this.currentLevel];
  }
  
  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    if (this.physics) {
      this.physics.destroy();
    }
    
    if (this.renderer) {
      this.renderer.destroy();
    }
    
    window.removeEventListener('resize', () => this.handleResize());
  }
}
