import Matter from 'matter-js';

export class PhysicsEngine {
  constructor(levelData, worldWidth, worldHeight) {
    this.levelData = levelData;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    
    this.Engine = Matter.Engine;
    this.Render = Matter.Render;
    this.World = Matter.World;
    this.Bodies = Matter.Bodies;
    this.Body = Matter.Body;
    this.Composite = Matter.Composite;
    this.Events = Matter.Events;
    this.Constraint = Matter.Constraint;
    
    this.engine = null;
    this.platform = null;
    this.obstacles = [];
    this.cakes = [];
    this.pendingCake = null;
    this.platformConstraint = null;
    
    this.groundY = worldHeight * 0.85;
    this.centerX = worldWidth / 2;
    
    this.init();
  }
  
  init() {
    this.engine = this.Engine.create({
      gravity: { x: 0, y: this.levelData.gravity }
    });
    
    this.createBounds();
    this.createPlatform();
    this.createObstacles();
    
    this.Events.on(this.engine, 'afterUpdate', () => {
      this.updatePlatform();
      this.updateObstacles();
    });
  }
  
  createBounds() {
    const wallOptions = { isStatic: true, render: { visible: false } };
    const wallThickness = 100;
    
    const leftWall = this.Bodies.rectangle(
      -wallThickness / 2,
      this.worldHeight / 2,
      wallThickness,
      this.worldHeight * 2,
      wallOptions
    );
    
    const rightWall = this.Bodies.rectangle(
      this.worldWidth + wallThickness / 2,
      this.worldHeight / 2,
      wallThickness,
      this.worldHeight * 2,
      wallOptions
    );
    
    this.World.add(this.engine.world, [leftWall, rightWall]);
  }
  
  createPlatform() {
    const platformData = this.levelData.platform;
    
    this.platform = this.Bodies.rectangle(
      this.centerX + platformData.x,
      this.groundY,
      platformData.width,
      platformData.height,
      {
        isStatic: false,
        isKinematic: true,
        label: 'platform',
        friction: 0.8,
        restitution: 0.1,
        render: {
          fillStyle: platformData.type === 'tray' ? '#8B4513' : '#C0C0C0'
        }
      }
    );
    
    this.platformInitialX = this.centerX + platformData.x;
    this.platformTime = 0;
    
    this.World.add(this.engine.world, this.platform);
  }
  
  createObstacles() {
    this.obstacles = [];
    
    this.levelData.obstacles.forEach((obsData, index) => {
      const obstacle = this.Bodies.rectangle(
        this.centerX + obsData.x,
        this.groundY + obsData.y,
        obsData.width,
        obsData.height,
        {
          isStatic: false,
          isKinematic: true,
          label: `obstacle_${index}`,
          friction: 0.5,
          restitution: 0.3,
          render: {
            fillStyle: '#A0522D'
          }
        }
      );
      
      obstacle.userData = {
        initialX: this.centerX + obsData.x,
        initialY: this.groundY + obsData.y,
        moveType: obsData.moveType,
        moveSpeed: obsData.moveSpeed,
        moveRange: obsData.moveRange,
        width: obsData.width,
        height: obsData.height,
        time: 0
      };
      
      this.obstacles.push(obstacle);
      this.World.add(this.engine.world, obstacle);
    });
  }
  
  updatePlatform() {
    if (!this.platform) return;
    
    const platformData = this.levelData.platform;
    this.platformTime += 0.016 * platformData.moveSpeed;
    
    let targetX = this.platformInitialX;
    let targetY = this.groundY;
    
    switch (platformData.moveType) {
      case 'horizontal':
        targetX = this.platformInitialX + Math.sin(this.platformTime) * platformData.moveRange;
        break;
      case 'swing':
        targetX = this.platformInitialX + Math.sin(this.platformTime) * platformData.moveRange;
        break;
      case 'vertical':
        targetY = this.groundY + Math.sin(this.platformTime) * platformData.moveRange;
        break;
      default:
        break;
    }
    
    this.Body.setPosition(this.platform, { x: targetX, y: targetY });
  }
  
  updateObstacles() {
    this.obstacles.forEach(obstacle => {
      if (!obstacle.userData) return;
      
      const data = obstacle.userData;
      data.time += 0.016 * data.moveSpeed;
      
      let targetX = data.initialX;
      let targetY = data.initialY;
      
      switch (data.moveType) {
        case 'horizontal':
          targetX = data.initialX + Math.sin(data.time) * data.moveRange;
          break;
        case 'vertical':
          targetY = data.initialY + Math.sin(data.time) * data.moveRange;
          break;
        case 'swing':
          targetX = data.initialX + Math.sin(data.time) * data.moveRange;
          break;
        default:
          break;
      }
      
      this.Body.setPosition(obstacle, { x: targetX, y: targetY });
    });
  }
  
  createPendingCake(x, y) {
    const cakeData = this.levelData.cake;
    const colorIndex = this.cakes.length % cakeData.colors.length;
    
    this.pendingCake = this.Bodies.rectangle(
      x,
      y,
      cakeData.width,
      cakeData.height,
      {
        isStatic: true,
        label: 'pendingCake',
        friction: 0.5,
        restitution: 0.2,
        render: {
          fillStyle: cakeData.colors[colorIndex]
        }
      }
    );
    
    this.pendingCake.userData = {
      color: cakeData.colors[colorIndex],
      width: cakeData.width,
      height: cakeData.height
    };
    
    this.World.add(this.engine.world, this.pendingCake);
    return this.pendingCake;
  }
  
  releasePendingCake() {
    if (!this.pendingCake) return null;
    
    this.Body.setStatic(this.pendingCake, false);
    this.pendingCake.label = 'cake';
    const releasedCake = this.pendingCake;
    this.cakes.push(releasedCake);
    this.pendingCake = null;
    
    return releasedCake;
  }
  
  updatePendingCakePosition(x, y) {
    if (this.pendingCake) {
      this.Body.setPosition(this.pendingCake, { x, y });
    }
  }
  
  checkTopple() {
    const toppleData = this.levelData.topple;
    
    for (let i = 0; i < this.cakes.length; i++) {
      const cake = this.cakes[i];
      if (!cake) continue;
      
      const angle = Math.abs(cake.angle % (Math.PI * 2));
      const normalizedAngle = angle > Math.PI ? Math.PI * 2 - angle : angle;
      
      if (normalizedAngle > toppleData.angleThreshold) {
        const velocity = Math.sqrt(
          cake.velocity.x * cake.velocity.x + 
          cake.velocity.y * cake.velocity.y
        );
        
        if (velocity > 0.5) {
          return {
            toppled: true,
            cakeIndex: i,
            angle: normalizedAngle,
            threshold: toppleData.angleThreshold
          };
        }
      }
      
      if (cake.position.y > this.worldHeight + 100) {
        return {
          toppled: true,
          cakeIndex: i,
          reason: 'fell_off'
        };
      }
    }
    
    return { toppled: false };
  }
  
  getStackHeight() {
    if (this.cakes.length === 0) return 0;
    
    let minY = this.groundY;
    
    this.cakes.forEach(cake => {
      const cakeTop = cake.position.y - cake.userData.height / 2;
      if (cakeTop < minY) {
        minY = cakeTop;
      }
    });
    
    return Math.max(0, this.groundY - minY);
  }
  
  getCakeCount() {
    return this.cakes.filter(cake => 
      cake.position.y < this.worldHeight + 100
    ).length;
  }
  
  getTopCakePosition() {
    if (this.cakes.length === 0) {
      return { x: this.centerX, y: this.groundY - 50 };
    }
    
    let topCake = this.cakes[0];
    let minY = topCake.position.y;
    
    this.cakes.forEach(cake => {
      if (cake.position.y < minY) {
        minY = cake.position.y;
        topCake = cake;
      }
    });
    
    return {
      x: topCake.position.x,
      y: topCake.position.y - topCake.userData.height
    };
  }
  
  update(deltaTime) {
    this.Engine.update(this.engine, deltaTime);
  }
  
  destroy() {
    this.World.clear(this.engine.world, false);
    this.Engine.clear(this.engine);
  }
  
  getPhysicsWorld() {
    return this.engine.world;
  }
  
  getAllBodies() {
    return this.Composite.allBodies(this.engine.world);
  }
}
