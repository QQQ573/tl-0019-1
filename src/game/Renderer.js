import * as PIXI from 'pixi.js';

export class Renderer {
  constructor(canvas, width, height) {
    this.canvas = canvas;
    this.width = width;
    this.height = height;
    
    this.app = null;
    this.stage = null;
    this.cakeSprites = new Map();
    this.platformSprite = null;
    this.obstacleSprites = [];
    this.backgroundLayer = null;
    this.gameLayer = null;
    this.uiLayer = null;
    this.guideLine = null;
    this.heightMarker = null;
    
    this.groundY = height * 0.85;
    this.cameraY = 0;
    this.targetCameraY = 0;
    
    this.init();
  }
  
  init() {
    this.app = new PIXI.Application({
      view: this.canvas,
      width: this.width,
      height: this.height,
      antialias: true,
      autoDensity: true,
      resolution: window.devicePixelRatio || 1,
      backgroundAlpha: 0
    });
    
    this.stage = this.app.stage;
    
    this.backgroundLayer = new PIXI.Container();
    this.gameLayer = new PIXI.Container();
    this.uiLayer = new PIXI.Container();
    
    this.stage.addChild(this.backgroundLayer);
    this.stage.addChild(this.gameLayer);
    this.stage.addChild(this.uiLayer);
    
    this.createBackground();
    this.createGround();
    this.createGuideLine();
    this.createHeightMarker();
  }
  
  createBackground() {
    const gradient = new PIXI.Graphics();
    
    const colors = [0xFFECD2, 0xFCB69F];
    const gradientTexture = this.createGradientTexture(colors);
    
    const bg = new PIXI.Sprite(gradientTexture);
    bg.width = this.width;
    bg.height = this.height * 3;
    bg.y = -this.height;
    
    this.backgroundLayer.addChild(bg);
    
    this.addClouds();
    this.addDecorations();
  }
  
  createGradientTexture(colors) {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, `#${colors[0].toString(16).padStart(6, '0')}`);
    gradient.addColorStop(1, `#${colors[1].toString(16).padStart(6, '0')}`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 256);
    
    return PIXI.Texture.from(canvas);
  }
  
  addClouds() {
    const cloudPositions = [
      { x: 100, y: 100, scale: 0.8 },
      { x: 300, y: 180, scale: 1.2 },
      { x: 500, y: 120, scale: 0.9 },
      { x: 150, y: 400, scale: 0.7 },
      { x: 450, y: 350, scale: 1.0 }
    ];
    
    cloudPositions.forEach(pos => {
      const cloud = this.createCloud();
      cloud.x = pos.x;
      cloud.y = pos.y;
      cloud.scale.set(pos.scale);
      this.backgroundLayer.addChild(cloud);
    });
  }
  
  createCloud() {
    const cloud = new PIXI.Graphics();
    cloud.beginFill(0xFFFFFF, 0.6);
    
    cloud.drawCircle(0, 0, 25);
    cloud.drawCircle(30, 5, 20);
    cloud.drawCircle(-25, 5, 18);
    cloud.drawCircle(15, -15, 22);
    cloud.drawCircle(-10, -10, 20);
    
    cloud.endFill();
    return cloud;
  }
  
  addDecorations() {
    const sprinkleColors = [0xFF6B9D, 0xFFB347, 0x87CEEB, 0x98D8C8, 0xDDA0DD];
    
    for (let i = 0; i < 30; i++) {
      const sprinkle = new PIXI.Graphics();
      const color = sprinkleColors[Math.floor(Math.random() * sprinkleColors.length)];
      
      sprinkle.beginFill(color, 0.3);
      sprinkle.drawRect(-2, -8, 4, 16);
      sprinkle.endFill();
      
      sprinkle.x = Math.random() * this.width;
      sprinkle.y = Math.random() * this.height * 2;
      sprinkle.rotation = Math.random() * Math.PI;
      
      this.backgroundLayer.addChild(sprinkle);
    }
  }
  
  createGround() {
    const ground = new PIXI.Graphics();
    
    ground.beginFill(0x8B4513);
    ground.drawRect(0, this.groundY, this.width, this.height - this.groundY);
    ground.endFill();
    
    const woodTexture = this.createWoodTexture();
    const wood = new PIXI.Sprite(woodTexture);
    wood.y = this.groundY;
    wood.width = this.width;
    wood.height = this.height - this.groundY;
    wood.alpha = 0.3;
    
    this.backgroundLayer.addChild(ground);
    this.backgroundLayer.addChild(wood);
  }
  
  createWoodTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#654321';
    ctx.fillRect(0, 0, 128, 128);
    
    ctx.strokeStyle = '#5D4037';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 15 + 5);
      ctx.bezierCurveTo(40, i * 15 + 3, 80, i * 15 + 7, 128, i * 15 + 5);
      ctx.stroke();
    }
    
    return PIXI.Texture.from(canvas);
  }
  
  createGuideLine() {
    this.guideLine = new PIXI.Graphics();
    this.guideLine.visible = false;
    this.uiLayer.addChild(this.guideLine);
  }
  
  createHeightMarker() {
    this.heightMarker = new PIXI.Graphics();
    this.uiLayer.addChild(this.heightMarker);
  }
  
  createPlatformSprite(platformData, x, y) {
    if (this.platformSprite) {
      this.gameLayer.removeChild(this.platformSprite);
    }
    
    this.platformSprite = new PIXI.Container();
    
    if (platformData.type === 'spatula') {
      this.createSpatulaPlatform(platformData);
    } else {
      this.createTrayPlatform(platformData);
    }
    
    this.platformSprite.x = x;
    this.platformSprite.y = y;
    
    this.gameLayer.addChild(this.platformSprite);
    return this.platformSprite;
  }
  
  createSpatulaPlatform(platformData) {
    const main = new PIXI.Graphics();
    
    main.beginFill(0xC0C0C0);
    main.lineStyle(2, 0x808080);
    main.drawRoundedRect(
      -platformData.width / 2,
      -platformData.height / 2,
      platformData.width,
      platformData.height,
      5
    );
    main.endFill();
    
    main.beginFill(0xE0E0E0);
    main.drawRoundedRect(
      -platformData.width / 2 + 5,
      -platformData.height / 2 + 3,
      platformData.width - 10,
      platformData.height / 2,
      3
    );
    main.endFill();
    
    const handle = new PIXI.Graphics();
    handle.beginFill(0x8B4513);
    handle.drawRect(
      platformData.width / 2,
      -5,
      60,
      10
    );
    handle.endFill();
    
    this.platformSprite.addChild(main);
    this.platformSprite.addChild(handle);
  }
  
  createTrayPlatform(platformData) {
    const main = new PIXI.Graphics();
    
    main.beginFill(0x8B4513);
    main.lineStyle(3, 0x654321);
    main.drawRoundedRect(
      -platformData.width / 2,
      -platformData.height / 2 - 5,
      platformData.width,
      platformData.height + 10,
      8
    );
    main.endFill();
    
    main.beginFill(0xD2691E);
    main.drawRoundedRect(
      -platformData.width / 2 + 5,
      -platformData.height / 2,
      platformData.width - 10,
      platformData.height,
      5
    );
    main.endFill();
    
    const chainLeft = new PIXI.Graphics();
    chainLeft.beginFill(0x808080);
    for (let i = 0; i < 5; i++) {
      chainLeft.drawCircle(
        -platformData.width / 2 + 10,
        -platformData.height / 2 - 20 - i * 15,
        4
      );
    }
    chainLeft.endFill();
    
    const chainRight = new PIXI.Graphics();
    chainRight.beginFill(0x808080);
    for (let i = 0; i < 5; i++) {
      chainRight.drawCircle(
        platformData.width / 2 - 10,
        -platformData.height / 2 - 20 - i * 15,
        4
      );
    }
    chainRight.endFill();
    
    this.platformSprite.addChild(main);
    this.platformSprite.addChild(chainLeft);
    this.platformSprite.addChild(chainRight);
  }
  
  createObstacleSprites(obstacles) {
    this.obstacleSprites.forEach(sprite => {
      this.gameLayer.removeChild(sprite);
    });
    this.obstacleSprites = [];
    
    obstacles.forEach(obstacle => {
      const sprite = new PIXI.Container();
      
      const main = new PIXI.Graphics();
      main.beginFill(0xA0522D);
      main.lineStyle(2, 0x8B4513);
      main.drawRoundedRect(
        -obstacle.userData.width / 2,
        -obstacle.userData.height / 2,
        obstacle.userData.width,
        obstacle.userData.height,
        3
      );
      main.endFill();
      
      sprite.addChild(main);
      sprite.x = obstacle.position.x;
      sprite.y = obstacle.position.y;
      
      this.obstacleSprites.push(sprite);
      this.gameLayer.addChild(sprite);
    });
  }
  
  createCakeSprite(body) {
    const sprite = new PIXI.Container();
    const userData = body.userData;
    
    const main = new PIXI.Graphics();
    
    main.beginFill(userData.color);
    main.lineStyle(2, this.darkenColor(userData.color, 0.7));
    main.drawRoundedRect(
      -userData.width / 2,
      -userData.height / 2,
      userData.width,
      userData.height,
      8
    );
    main.endFill();
    
    main.beginFill(this.lightenColor(userData.color, 1.2));
    main.drawRoundedRect(
      -userData.width / 2 + 5,
      -userData.height / 2 + 3,
      userData.width - 10,
      userData.height / 3,
      5
    );
    main.endFill();
    
    this.addSprinkles(main, userData.width, userData.height);
    
    sprite.addChild(main);
    
    this.cakeSprites.set(body.id, sprite);
    this.gameLayer.addChild(sprite);
    
    return sprite;
  }
  
  addSprinkles(graphics, width, height) {
    const sprinkleColors = [0xFFFFFF, 0xFFD700, 0xFF69B4, 0x00CED1];
    
    for (let i = 0; i < 8; i++) {
      const color = sprinkleColors[Math.floor(Math.random() * sprinkleColors.length)];
      graphics.beginFill(color);
      graphics.drawRect(
        -width / 2 + 10 + Math.random() * (width - 20),
        -height / 2 + 5 + Math.random() * (height - 10),
        3,
        6
      );
      graphics.endFill();
    }
  }
  
  darkenColor(hex, factor) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.floor((num >> 16) * factor);
    const g = Math.floor(((num >> 8) & 0x00FF) * factor);
    const b = Math.floor((num & 0x0000FF) * factor);
    return (r << 16) | (g << 8) | b;
  }
  
  lightenColor(hex, factor) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.floor((num >> 16) * factor));
    const g = Math.min(255, Math.floor(((num >> 8) & 0x00FF) * factor));
    const b = Math.min(255, Math.floor((num & 0x0000FF) * factor));
    return (r << 16) | (g << 8) | b;
  }
  
  updateCakeSprite(body) {
    const sprite = this.cakeSprites.get(body.id);
    if (sprite) {
      sprite.x = body.position.x;
      sprite.y = body.position.y - this.cameraY;
      sprite.rotation = body.angle;
    }
  }
  
  updatePlatformSprite(body) {
    if (this.platformSprite) {
      this.platformSprite.x = body.position.x;
      this.platformSprite.y = body.position.y - this.cameraY;
    }
  }
  
  updateObstacleSprites(obstacles) {
    obstacles.forEach((obstacle, index) => {
      if (this.obstacleSprites[index]) {
        this.obstacleSprites[index].x = obstacle.position.x;
        this.obstacleSprites[index].y = obstacle.position.y - this.cameraY;
      }
    });
  }
  
  updateGuideLine(startX, startY, endX, endY, visible) {
    this.guideLine.visible = visible;
    
    if (!visible) return;
    
    this.guideLine.clear();
    this.guideLine.lineStyle(3, 0xFFFFFF, 0.8);
    
    const dashLength = 10;
    const gapLength = 8;
    const dx = endX - startX;
    const dy = endY - startY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx);
    
    let currentDistance = 0;
    let drawDash = true;
    
    while (currentDistance < distance) {
      const segmentLength = drawDash ? dashLength : gapLength;
      const segmentEnd = Math.min(currentDistance + segmentLength, distance);
      
      const x1 = startX + Math.cos(angle) * currentDistance;
      const y1 = startY + Math.sin(angle) * currentDistance - this.cameraY;
      const x2 = startX + Math.cos(angle) * segmentEnd;
      const y2 = startY + Math.sin(angle) * segmentEnd - this.cameraY;
      
      if (drawDash) {
        this.guideLine.moveTo(x1, y1);
        this.guideLine.lineTo(x2, y2);
      }
      
      currentDistance = segmentEnd;
      drawDash = !drawDash;
    }
    
    this.guideLine.beginFill(0xFFFFFF);
    this.guideLine.drawCircle(endX, endY - this.cameraY, 6);
    this.guideLine.endFill();
  }
  
  updateHeightMarker(currentHeight, targetHeights) {
    this.heightMarker.clear();
    
    targetHeights.forEach((height, index) => {
      const y = this.groundY - height - this.cameraY;
      
      if (y > -100 && y < this.height + 100) {
        this.heightMarker.lineStyle(2, 0xFFFFFF, 0.5);
        this.heightMarker.moveTo(0, y);
        this.heightMarker.lineTo(this.width, y);
        
        const starCount = index + 1;
        this.heightMarker.beginFill(currentHeight >= height ? 0xFFD700 : 0x808080);
        for (let i = 0; i < starCount; i++) {
          this.drawStar(this.heightMarker, 30 + i * 25, y, 8, 4, 5);
        }
        this.heightMarker.endFill();
      }
    });
  }
  
  drawStar(graphics, cx, cy, outerRadius, innerRadius, points) {
    const step = Math.PI / points;
    
    graphics.moveTo(
      cx + Math.cos(-Math.PI / 2) * outerRadius,
      cy + Math.sin(-Math.PI / 2) * outerRadius
    );
    
    for (let i = 0; i < points; i++) {
      const outerAngle = -Math.PI / 2 + i * 2 * step;
      const innerAngle = outerAngle + step;
      
      graphics.lineTo(
        cx + Math.cos(outerAngle) * outerRadius,
        cy + Math.sin(outerAngle) * outerRadius
      );
      graphics.lineTo(
        cx + Math.cos(innerAngle) * innerRadius,
        cy + Math.sin(innerAngle) * innerRadius
      );
    }
    
    graphics.lineTo(
      cx + Math.cos(-Math.PI / 2) * outerRadius,
      cy + Math.sin(-Math.PI / 2) * outerRadius
    );
  }
  
  updateCamera(targetY) {
    this.targetCameraY = Math.max(0, targetY - this.height * 0.4);
    this.cameraY += (this.targetCameraY - this.cameraY) * 0.1;
  }
  
  removeCakeSprite(bodyId) {
    const sprite = this.cakeSprites.get(bodyId);
    if (sprite) {
      this.gameLayer.removeChild(sprite);
      this.cakeSprites.delete(bodyId);
    }
  }
  
  clearAllCakes() {
    this.cakeSprites.forEach(sprite => {
      this.gameLayer.removeChild(sprite);
    });
    this.cakeSprites.clear();
  }
  
  render() {
    this.app.render();
  }
  
  resize(width, height) {
    this.width = width;
    this.height = height;
    this.groundY = height * 0.85;
    this.app.renderer.resize(width, height);
  }
  
  destroy() {
    this.app.destroy(true, true);
  }
}
