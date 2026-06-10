export class UIManager {
  constructor(container) {
    this.container = container;
    this.currentScreen = null;
    this.screens = {};
    
    this.styles = this.createStyles();
    this.styleElement = this.createStyleElement();
    
    this.init();
  }
  
  createStyles() {
    return `
      .ui-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        pointer-events: auto;
        z-index: 100;
      }
      
      .ui-hidden {
        display: none !important;
      }
      
      .menu-screen {
        background: linear-gradient(135deg, rgba(255, 236, 210, 0.95) 0%, rgba(252, 182, 159, 0.95) 100%);
      }
      
      .game-title {
        font-size: 4rem;
        font-weight: bold;
        color: #FF6B9D;
        text-shadow: 3px 3px 0 #FFD700, 6px 6px 0 rgba(0,0,0,0.1);
        margin-bottom: 1rem;
        animation: bounce 2s ease-in-out infinite;
      }
      
      .game-subtitle {
        font-size: 1.5rem;
        color: #8B4513;
        margin-bottom: 3rem;
      }
      
      @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
      }
      
      .menu-buttons {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }
      
      .btn {
        padding: 1rem 3rem;
        font-size: 1.2rem;
        font-weight: bold;
        border: none;
        border-radius: 50px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        text-transform: uppercase;
        letter-spacing: 1px;
      }
      
      .btn:hover {
        transform: translateY(-3px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3);
      }
      
      .btn:active {
        transform: translateY(-1px);
      }
      
      .btn-primary {
        background: linear-gradient(135deg, #FF6B9D 0%, #FF8E8E 100%);
        color: white;
      }
      
      .btn-secondary {
        background: linear-gradient(135deg, #87CEEB 0%, #98D8C8 100%);
        color: white;
      }
      
      .btn-warning {
        background: linear-gradient(135deg, #FFB347 0%, #FFD700 100%);
        color: white;
      }
      
      .level-select {
        background: linear-gradient(135deg, rgba(255, 236, 210, 0.98) 0%, rgba(252, 182, 159, 0.98) 100%);
        padding: 2rem;
        border-radius: 20px;
        max-width: 600px;
        width: 90%;
      }
      
      .level-select h2 {
        text-align: center;
        color: #FF6B9D;
        font-size: 2rem;
        margin-bottom: 2rem;
      }
      
      .level-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
        margin-bottom: 2rem;
      }
      
      .level-card {
        background: white;
        border-radius: 15px;
        padding: 1.5rem;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        border: 3px solid transparent;
      }
      
      .level-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        border-color: #FF6B9D;
      }
      
      .level-card.locked {
        opacity: 0.5;
        cursor: not-allowed;
      }
      
      .level-card.locked:hover {
        transform: none;
        border-color: transparent;
      }
      
      .level-number {
        font-size: 2rem;
        font-weight: bold;
        color: #FF6B9D;
      }
      
      .level-name {
        font-size: 0.9rem;
        color: #8B4513;
        margin: 0.5rem 0;
      }
      
      .level-stars {
        color: #FFD700;
        font-size: 1.2rem;
      }
      
      .game-hud {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        padding: 1rem 2rem;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        pointer-events: none;
        z-index: 50;
      }
      
      .hud-left, .hud-right {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      
      .hud-item {
        background: rgba(255, 255, 255, 0.9);
        padding: 0.8rem 1.2rem;
        border-radius: 15px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: bold;
        color: #8B4513;
      }
      
      .hud-icon {
        font-size: 1.5rem;
      }
      
      .hud-value {
        font-size: 1.2rem;
        color: #FF6B9D;
      }
      
      .pause-btn {
        pointer-events: auto;
        background: rgba(255, 255, 255, 0.9);
        border: none;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        font-size: 1.5rem;
        cursor: pointer;
        box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        transition: all 0.3s ease;
      }
      
      .pause-btn:hover {
        transform: scale(1.1);
        background: white;
      }
      
      .result-screen {
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(5px);
      }
      
      .result-card {
        background: linear-gradient(135deg, #FFECD2 0%, #FCB69F 100%);
        padding: 3rem;
        border-radius: 30px;
        text-align: center;
        max-width: 500px;
        width: 90%;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
      }
      
      .result-title {
        font-size: 3rem;
        color: #FF6B9D;
        margin-bottom: 1rem;
      }
      
      .result-stars {
        font-size: 4rem;
        color: #FFD700;
        margin: 1rem 0;
        text-shadow: 2px 2px 0 rgba(0,0,0,0.2);
      }
      
      .result-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
        margin: 2rem 0;
      }
      
      .stat-item {
        background: rgba(255, 255, 255, 0.8);
        padding: 1rem;
        border-radius: 15px;
      }
      
      .stat-label {
        font-size: 0.8rem;
        color: #8B4513;
        text-transform: uppercase;
      }
      
      .stat-value {
        font-size: 1.5rem;
        font-weight: bold;
        color: #FF6B9D;
      }
      
      .stat-stars {
        color: #FFD700;
        font-size: 1rem;
      }
      
      .result-buttons {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
      }
      
      .pause-screen {
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(5px);
      }
      
      .pause-card {
        background: linear-gradient(135deg, #FFECD2 0%, #FCB69F 100%);
        padding: 3rem;
        border-radius: 30px;
        text-align: center;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
      }
      
      .pause-title {
        font-size: 2.5rem;
        color: #FF6B9D;
        margin-bottom: 2rem;
      }
      
      .level-info {
        background: rgba(255, 255, 255, 0.9);
        padding: 0.5rem 1rem;
        border-radius: 10px;
        margin-bottom: 0.5rem;
        font-size: 0.9rem;
        color: #8B4513;
      }
      
      .back-btn {
        position: absolute;
        top: 1rem;
        left: 1rem;
        background: rgba(255, 255, 255, 0.9);
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 20px;
        cursor: pointer;
        font-weight: bold;
        color: #8B4513;
        transition: all 0.3s ease;
      }
      
      .back-btn:hover {
        background: white;
        transform: translateX(-3px);
      }
      
      @media (max-width: 600px) {
        .game-title {
          font-size: 2.5rem;
        }
        
        .level-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        
        .hud-item {
          padding: 0.5rem 0.8rem;
          font-size: 0.9rem;
        }
        
        .hud-value {
          font-size: 1rem;
        }
      }
    `;
  }
  
  createStyleElement() {
    const style = document.createElement('style');
    style.textContent = this.styles;
    document.head.appendChild(style);
    return style;
  }
  
  init() {
    this.createMenuScreen();
    this.createLevelSelectScreen();
    this.createGameHUD();
    this.createPauseScreen();
    this.createResultScreen();
  }
  
  createMenuScreen() {
    const screen = document.createElement('div');
    screen.className = 'ui-overlay menu-screen ui-hidden';
    screen.id = 'menu-screen';
    
    screen.innerHTML = `
      <h1 class="game-title">🎂 叠蛋糕大作战</h1>
      <p class="game-subtitle">儿童生日派对经典游戏</p>
      <div class="menu-buttons">
        <button class="btn btn-primary" id="btn-start">开始游戏</button>
        <button class="btn btn-secondary" id="btn-levels">选择关卡</button>
      </div>
    `;
    
    this.container.appendChild(screen);
    this.screens.menu = screen;
    
    screen.querySelector('#btn-start').addEventListener('click', () => {
      this.emit('startGame', 0);
    });
    
    screen.querySelector('#btn-levels').addEventListener('click', () => {
      this.showScreen('levelSelect');
    });
  }
  
  createLevelSelectScreen() {
    const screen = document.createElement('div');
    screen.className = 'ui-overlay ui-hidden';
    screen.id = 'level-select-screen';
    
    screen.innerHTML = `
      <button class="back-btn" id="btn-back-menu">← 返回</button>
      <div class="level-select">
        <h2>🎯 选择关卡</h2>
        <div class="level-grid" id="level-grid"></div>
      </div>
    `;
    
    this.container.appendChild(screen);
    this.screens.levelSelect = screen;
    
    screen.querySelector('#btn-back-menu').addEventListener('click', () => {
      this.showScreen('menu');
    });
  }
  
  updateLevelGrid(levels, progress = {}) {
    const grid = this.screens.levelSelect.querySelector('#level-grid');
    grid.innerHTML = '';
    
    levels.forEach((level, index) => {
      const isUnlocked = index === 0 || (progress[index - 1] && progress[index - 1] > 0);
      const stars = progress[index] || 0;
      
      const card = document.createElement('div');
      card.className = `level-card ${isUnlocked ? '' : 'locked'}`;
      
      const starsHtml = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
      
      card.innerHTML = `
        <div class="level-number">${level.id}</div>
        <div class="level-name">${level.name}</div>
        <div class="level-stars">${starsHtml}</div>
      `;
      
      if (isUnlocked) {
        card.addEventListener('click', () => {
          this.emit('startGame', index);
        });
      }
      
      grid.appendChild(card);
    });
  }
  
  createGameHUD() {
    const hud = document.createElement('div');
    hud.className = 'game-hud ui-hidden';
    hud.id = 'game-hud';
    
    hud.innerHTML = `
      <div class="hud-left">
        <div class="level-info" id="level-info">关卡 1: 初学烘焙</div>
        <div class="hud-item">
          <span class="hud-icon">🎂</span>
          <span>块数: <span class="hud-value" id="hud-pieces">0</span></span>
        </div>
        <div class="hud-item">
          <span class="hud-icon">📏</span>
          <span>高度: <span class="hud-value" id="hud-height">0</span></span>
        </div>
      </div>
      <div class="hud-right">
        <button class="pause-btn" id="btn-pause">⏸️</button>
        <div class="hud-item">
          <span class="hud-icon">⏱️</span>
          <span>时间: <span class="hud-value" id="hud-time">0</span>s</span>
        </div>
        <div class="hud-item">
          <span class="hud-icon">⭐</span>
          <span>星星: <span class="hud-value" id="hud-stars">0</span></span>
        </div>
      </div>
    `;
    
    this.container.appendChild(hud);
    this.screens.hud = hud;
    
    hud.querySelector('#btn-pause').addEventListener('click', () => {
      this.emit('pauseGame');
    });
  }
  
  updateHUD(data) {
    if (this.screens.hud.classList.contains('ui-hidden')) return;
    
    document.getElementById('hud-pieces').textContent = data.pieces;
    document.getElementById('hud-height').textContent = Math.floor(data.height);
    document.getElementById('hud-time').textContent = Math.floor(data.time);
    document.getElementById('hud-stars').textContent = data.stars.total;
  }
  
  updateLevelInfo(level) {
    document.getElementById('level-info').textContent = `关卡 ${level.id}: ${level.name}`;
  }
  
  createPauseScreen() {
    const screen = document.createElement('div');
    screen.className = 'ui-overlay pause-screen ui-hidden';
    screen.id = 'pause-screen';
    
    screen.innerHTML = `
      <div class="pause-card">
        <h2 class="pause-title">⏸️ 游戏暂停</h2>
        <div class="result-buttons">
          <button class="btn btn-primary" id="btn-resume">继续游戏</button>
          <button class="btn btn-secondary" id="btn-restart">重新开始</button>
          <button class="btn btn-warning" id="btn-menu">返回菜单</button>
        </div>
      </div>
    `;
    
    this.container.appendChild(screen);
    this.screens.pause = screen;
    
    screen.querySelector('#btn-resume').addEventListener('click', () => {
      this.emit('resumeGame');
    });
    
    screen.querySelector('#btn-restart').addEventListener('click', () => {
      this.emit('restartLevel');
    });
    
    screen.querySelector('#btn-menu').addEventListener('click', () => {
      this.emit('goToMenu');
    });
  }
  
  createResultScreen() {
    const screen = document.createElement('div');
    screen.className = 'ui-overlay result-screen ui-hidden';
    screen.id = 'result-screen';
    
    screen.innerHTML = `
      <div class="result-card">
        <h2 class="result-title" id="result-title">🎉 太棒了！</h2>
        <div class="result-stars" id="result-stars">⭐⭐⭐</div>
        <div class="result-stats">
          <div class="stat-item">
            <div class="stat-label">高度</div>
            <div class="stat-value" id="stat-height">0</div>
            <div class="stat-stars" id="stat-height-stars">☆☆☆</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">块数</div>
            <div class="stat-value" id="stat-pieces">0</div>
            <div class="stat-stars" id="stat-pieces-stars">☆☆☆</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">用时</div>
            <div class="stat-value" id="stat-time">0s</div>
            <div class="stat-stars" id="stat-time-stars">☆☆☆</div>
          </div>
        </div>
        <div class="result-buttons">
          <button class="btn btn-secondary" id="btn-result-restart">再玩一次</button>
          <button class="btn btn-primary" id="btn-next-level">下一关</button>
          <button class="btn btn-warning" id="btn-result-menu">返回菜单</button>
        </div>
      </div>
    `;
    
    this.container.appendChild(screen);
    this.screens.result = screen;
    
    screen.querySelector('#btn-result-restart').addEventListener('click', () => {
      this.emit('restartLevel');
    });
    
    screen.querySelector('#btn-next-level').addEventListener('click', () => {
      this.emit('nextLevel');
    });
    
    screen.querySelector('#btn-result-menu').addEventListener('click', () => {
      this.emit('goToMenu');
    });
  }
  
  showResult(result, hasNextLevel) {
    const screen = this.screens.result;
    
    document.getElementById('result-title').textContent = 
      result.success ? '🎉 太棒了！' : '😢 蛋糕倒塌了...';
    
    const totalStars = result.success ? result.stars.total : 0;
    const starsHtml = '⭐'.repeat(totalStars) + '☆'.repeat(3 - totalStars);
    document.getElementById('result-stars').textContent = starsHtml;
    
    document.getElementById('stat-height').textContent = Math.floor(result.height);
    document.getElementById('stat-pieces').textContent = result.pieces;
    document.getElementById('stat-time').textContent = Math.floor(result.time) + 's';
    
    const heightStars = result.success ? result.stars.height : 0;
    const piecesStars = result.success ? result.stars.pieces : 0;
    const timeStars = result.success ? result.stars.time : 0;
    
    document.getElementById('stat-height-stars').textContent = 
      '⭐'.repeat(heightStars) + '☆'.repeat(3 - heightStars);
    document.getElementById('stat-pieces-stars').textContent = 
      '⭐'.repeat(piecesStars) + '☆'.repeat(3 - piecesStars);
    document.getElementById('stat-time-stars').textContent = 
      '⭐'.repeat(timeStars) + '☆'.repeat(3 - timeStars);
    
    const nextBtn = screen.querySelector('#btn-next-level');
    nextBtn.style.display = (result.success && hasNextLevel) ? 'block' : 'none';
    
    this.showScreen('result');
  }
  
  showScreen(screenName) {
    Object.values(this.screens).forEach(screen => {
      screen.classList.add('ui-hidden');
    });
    
    if (screenName === 'playing') {
      this.screens.hud.classList.remove('ui-hidden');
    } else if (this.screens[screenName]) {
      this.screens[screenName].classList.remove('ui-hidden');
      
      if (screenName !== 'hud') {
        this.screens.hud.classList.add('ui-hidden');
      }
    }
  }
  
  emit(event, data) {
    if (this.handlers && this.handlers[event]) {
      this.handlers[event](data);
    }
  }
  
  on(event, handler) {
    if (!this.handlers) {
      this.handlers = {};
    }
    this.handlers[event] = handler;
  }
  
  destroy() {
    if (this.styleElement) {
      document.head.removeChild(this.styleElement);
    }
    Object.values(this.screens).forEach(screen => {
      if (screen.parentNode) {
        screen.parentNode.removeChild(screen);
      }
    });
  }
}
