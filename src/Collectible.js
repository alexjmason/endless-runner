import * as THREE from 'three';
import { CONFIG, getLaneX, randomInt, randomFloat } from './utils/helpers.js';

export class CollectibleManager {
  constructor(scene) {
    this.scene = scene;
    this.collectibles = [];
    this.spawnDistance = CONFIG.OBSTACLE_SPAWN_DISTANCE;
    this.lastSpawnZ = this.spawnDistance + 5; // Offset from obstacles
  }
  
  createCoin(lane, z) {
    const group = new THREE.Group();
    
    // Coin geometry (cylinder for that coin look)
    const coinGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16);
    const coinMaterial = new THREE.MeshLambertMaterial({ 
      color: CONFIG.COIN_COLOR,
      emissive: 0x553300,
      emissiveIntensity: 0.3
    });
    const coin = new THREE.Mesh(coinGeometry, coinMaterial);
    coin.rotation.z = Math.PI / 2; // Make it face the player
    group.add(coin);
    
    // Inner circle detail
    const innerGeometry = new THREE.CylinderGeometry(0.25, 0.25, 0.12, 16);
    const innerMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffaa00,
      emissive: 0x442200,
      emissiveIntensity: 0.2
    });
    const inner = new THREE.Mesh(innerGeometry, innerMaterial);
    inner.rotation.z = Math.PI / 2;
    group.add(inner);
    
    // Add a glow effect with a point light
    const light = new THREE.PointLight(0xffd700, 0.5, 3);
    light.position.set(0, 0, 0);
    group.add(light);
    
    group.position.set(getLaneX(lane), 1.2, z);
    
    const collectible = {
      mesh: group,
      boundingBox: new THREE.Box3(),
      lane: lane,
      collected: false,
      rotationSpeed: CONFIG.COIN_SPIN_SPEED + Math.random() * 0.02
    };
    
    // Set initial bounding box
    this.updateBoundingBox(collectible);
    
    this.collectibles.push(collectible);
    this.scene.add(group);
    
    return collectible;
  }
  
  createGem(lane, z) {
    const group = new THREE.Group();
    
    // Gem geometry (octahedron for gem shape)
    const gemGeometry = new THREE.OctahedronGeometry(0.4, 0);
    const colors = [0xff00ff, 0x00ffff, 0x00ff00];
    const gemColor = colors[randomInt(0, colors.length - 1)];
    const gemMaterial = new THREE.MeshLambertMaterial({ 
      color: gemColor,
      emissive: gemColor,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.9
    });
    const gem = new THREE.Mesh(gemGeometry, gemMaterial);
    group.add(gem);
    
    // Add edges
    const edges = new THREE.EdgesGeometry(gemGeometry);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xffffff })
    );
    group.add(line);
    
    group.position.set(getLaneX(lane), 1.2, z);
    
    const collectible = {
      mesh: group,
      boundingBox: new THREE.Box3(),
      lane: lane,
      collected: false,
      rotationSpeed: CONFIG.COIN_SPIN_SPEED * 1.5,
      value: CONFIG.COIN_VALUE * 5, // Gems are worth more
      isGem: true
    };
    
    this.updateBoundingBox(collectible);
    this.collectibles.push(collectible);
    this.scene.add(group);
    
    return collectible;
  }
  
  updateBoundingBox(collectible) {
    const pos = collectible.mesh.position;
    collectible.boundingBox.min.set(pos.x - 0.4, pos.y - 0.4, pos.z - 0.4);
    collectible.boundingBox.max.set(pos.x + 0.4, pos.y + 0.4, pos.z + 0.4);
  }
  
  spawnCollectibles(distance, obstacles) {
    while (this.lastSpawnZ < distance + this.spawnDistance) {
      // Random chance to spawn
      if (Math.random() < CONFIG.COIN_SPAWN_CHANCE) {
        const lane = randomInt(0, CONFIG.LANE_COUNT - 1);
        
        // Check if there's an obstacle at this position
        const hasObstacle = obstacles.some(obs => 
          obs.lane === lane && 
          Math.abs(obs.mesh.position.z - this.lastSpawnZ) < 3
        );
        
        if (!hasObstacle) {
          // Spawn coin or gem
          if (Math.random() < 0.1) {
            this.createGem(lane, this.lastSpawnZ);
          } else {
            this.createCoin(lane, this.lastSpawnZ);
          }
        }
      }
      
      // Sometimes spawn a line of coins
      if (Math.random() < 0.2) {
        const lane = randomInt(0, CONFIG.LANE_COUNT - 1);
        const coinCount = randomInt(3, 5);
        
        for (let i = 0; i < coinCount; i++) {
          const zPos = this.lastSpawnZ + i * 2;
          
          // Check for obstacles
          const hasObstacle = obstacles.some(obs => 
            obs.lane === lane && 
            Math.abs(obs.mesh.position.z - zPos) < 2
          );
          
          if (!hasObstacle) {
            this.createCoin(lane, zPos);
          }
        }
        
        this.lastSpawnZ += coinCount * 2;
      }
      
      this.lastSpawnZ += 5 + Math.random() * 10;
    }
  }
  
  update(speed, distance, obstacles) {
    // Spawn new collectibles
    this.spawnCollectibles(distance, obstacles);
    
    // Update existing collectibles
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const collectible = this.collectibles[i];
      
      if (collectible.collected) {
        // Animate collection (scale down and float up)
        collectible.mesh.scale.multiplyScalar(0.85);
        collectible.mesh.position.y += 0.1;
        
        if (collectible.mesh.scale.x < 0.1) {
          this.scene.remove(collectible.mesh);
          this.collectibles.splice(i, 1);
        }
        continue;
      }
      
      collectible.mesh.position.z -= speed;
      
      // Spin animation
      collectible.mesh.rotation.y += collectible.rotationSpeed;
      
      // Hover animation
      collectible.mesh.position.y = 1.2 + Math.sin(Date.now() * 0.003 + i) * 0.1;
      
      // Update bounding box
      this.updateBoundingBox(collectible);
      
      // Remove collectibles that are behind the player
      if (collectible.mesh.position.z < CONFIG.OBSTACLE_DESPAWN_DISTANCE) {
        this.scene.remove(collectible.mesh);
        this.collectibles.splice(i, 1);
      }
    }
  }
  
  checkCollection(playerBox) {
    let collected = 0;
    
    for (const collectible of this.collectibles) {
      if (!collectible.collected && playerBox.intersectsBox(collectible.boundingBox)) {
        collectible.collected = true;
        collected += collectible.value || CONFIG.COIN_VALUE;
      }
    }
    
    return collected;
  }
  
  reset() {
    // Remove all collectibles
    for (const collectible of this.collectibles) {
      this.scene.remove(collectible.mesh);
    }
    this.collectibles = [];
    this.lastSpawnZ = CONFIG.OBSTACLE_SPAWN_DISTANCE + 5;
  }
}
