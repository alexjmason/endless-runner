import * as THREE from 'three';
import { CONFIG, getLaneX, randomInt } from './utils/helpers.js';

export class ObstacleManager {
  constructor(scene) {
    this.scene = scene;
    this.obstacles = [];
    this.spawnDistance = CONFIG.OBSTACLE_SPAWN_DISTANCE;
    this.lastSpawnZ = this.spawnDistance;
  }
  
  createObstacle(lane, z) {
    const obstacleType = randomInt(0, 2);
    let obstacle;
    
    switch (obstacleType) {
      case 0:
        obstacle = this.createBarrier(lane, z);
        break;
      case 1:
        obstacle = this.createCrate(lane, z);
        break;
      case 2:
        obstacle = this.createCone(lane, z);
        break;
      default:
        obstacle = this.createCrate(lane, z);
    }
    
    this.obstacles.push(obstacle);
    this.scene.add(obstacle.mesh);
    
    return obstacle;
  }
  
  createBarrier(lane, z) {
    const group = new THREE.Group();
    
    // Barrier post
    const postGeometry = new THREE.BoxGeometry(0.2, 1.5, 0.2);
    const postMaterial = new THREE.MeshLambertMaterial({ color: 0xff4444 });
    
    const leftPost = new THREE.Mesh(postGeometry, postMaterial);
    leftPost.position.set(-1, 0.75, 0);
    leftPost.castShadow = true;
    group.add(leftPost);
    
    const rightPost = new THREE.Mesh(postGeometry, postMaterial);
    rightPost.position.set(1, 0.75, 0);
    rightPost.castShadow = true;
    group.add(rightPost);
    
    // Horizontal bar
    const barGeometry = new THREE.BoxGeometry(2.2, 0.3, 0.15);
    const barMaterial = new THREE.MeshLambertMaterial({ color: 0xffff00 });
    const bar = new THREE.Mesh(barGeometry, barMaterial);
    bar.position.y = 1;
    bar.castShadow = true;
    group.add(bar);
    
    // Stripes on bar
    const stripeGeometry = new THREE.BoxGeometry(0.3, 0.35, 0.16);
    const stripeMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    for (let i = -3; i <= 3; i += 2) {
      const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
      stripe.position.set(i * 0.3, 1, 0);
      group.add(stripe);
    }
    
    group.position.set(getLaneX(lane), 0, z);
    
    return {
      mesh: group,
      boundingBox: new THREE.Box3().setFromObject(group),
      lane: lane
    };
  }
  
  createCrate(lane, z) {
    const size = 1 + Math.random() * 0.5;
    const geometry = new THREE.BoxGeometry(size, size, size);
    const color = CONFIG.OBSTACLE_COLORS[randomInt(0, CONFIG.OBSTACLE_COLORS.length - 1)];
    const material = new THREE.MeshLambertMaterial({ color });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(getLaneX(lane), size / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    // Add some edge lines for low-poly look
    const edges = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x000000 })
    );
    mesh.add(line);
    
    return {
      mesh: mesh,
      boundingBox: new THREE.Box3().setFromObject(mesh),
      lane: lane
    };
  }
  
  createCone(lane, z) {
    const group = new THREE.Group();
    
    // Cone base
    const baseGeometry = new THREE.BoxGeometry(0.8, 0.1, 0.8);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.05;
    group.add(base);
    
    // Cone body
    const coneGeometry = new THREE.ConeGeometry(0.35, 1.2, 8);
    const coneMaterial = new THREE.MeshLambertMaterial({ color: 0xff6600 });
    const cone = new THREE.Mesh(coneGeometry, coneMaterial);
    cone.position.y = 0.7;
    cone.castShadow = true;
    group.add(cone);
    
    // White stripes
    const stripeGeometry = new THREE.CylinderGeometry(0.28, 0.32, 0.15, 8);
    const stripeMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
    
    const stripe1 = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe1.position.y = 0.5;
    group.add(stripe1);
    
    const stripe2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.15, 8),
      stripeMaterial
    );
    stripe2.position.y = 0.9;
    group.add(stripe2);
    
    group.position.set(getLaneX(lane), 0, z);
    
    return {
      mesh: group,
      boundingBox: new THREE.Box3().setFromObject(group),
      lane: lane
    };
  }
  
  spawnObstacles(distance) {
    // Check if we need to spawn new obstacles
    while (this.lastSpawnZ < distance + this.spawnDistance) {
      // Spawn 1-2 obstacles at this distance
      const obstacleCount = randomInt(1, 2);
      const usedLanes = [];
      
      for (let i = 0; i < obstacleCount; i++) {
        let lane;
        do {
          lane = randomInt(0, CONFIG.LANE_COUNT - 1);
        } while (usedLanes.includes(lane));
        
        usedLanes.push(lane);
        this.createObstacle(lane, this.lastSpawnZ);
      }
      
      this.lastSpawnZ += CONFIG.MIN_OBSTACLE_GAP + Math.random() * 10;
    }
  }
  
  update(speed, distance) {
    // Spawn new obstacles
    this.spawnObstacles(distance);
    
    // Update existing obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      obstacle.mesh.position.z -= speed;
      
      // Update bounding box
      obstacle.boundingBox.setFromObject(obstacle.mesh);
      
      // Remove obstacles that are behind the player
      if (obstacle.mesh.position.z < CONFIG.OBSTACLE_DESPAWN_DISTANCE) {
        this.scene.remove(obstacle.mesh);
        this.obstacles.splice(i, 1);
      }
    }
  }
  
  checkCollision(playerBox) {
    for (const obstacle of this.obstacles) {
      if (playerBox.intersectsBox(obstacle.boundingBox)) {
        return true;
      }
    }
    return false;
  }
  
  reset() {
    // Remove all obstacles
    for (const obstacle of this.obstacles) {
      this.scene.remove(obstacle.mesh);
    }
    this.obstacles = [];
    this.lastSpawnZ = CONFIG.OBSTACLE_SPAWN_DISTANCE;
  }
}
