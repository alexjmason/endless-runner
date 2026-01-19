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
        obstacle = this.createParkedCar(lane, z);
        break;
      case 2:
        obstacle = this.createCone(lane, z);
        break;
      default:
        obstacle = this.createParkedCar(lane, z);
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
  
  createParkedCar(lane, z) {
    const group = new THREE.Group();
    
    // Car random color
    const carColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0x00ffff, 0xff00ff];
    const color = carColors[randomInt(0, carColors.length - 1)];
    
    // Main Body
    const bodyGeometry = new THREE.BoxGeometry(1.8, 0.6, 3.5);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.6;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    
    // Cabin
    const cabinGeometry = new THREE.BoxGeometry(1.4, 0.5, 2.0);
    const cabinMaterial = new THREE.MeshLambertMaterial({ color: 0xccccff });
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.y = 1.15;
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    group.add(cabin);
    
    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12);
    wheelGeometry.rotateZ(Math.PI / 2);
    const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
    
    const wheelPositions = [
      { x: -0.8, z: -1.0 },
      { x: 0.8, z: -1.0 },
      { x: -0.8, z: 1.0 },
      { x: 0.8, z: 1.0 }
    ];

    wheelPositions.forEach(pos => {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.position.set(pos.x, 0.3, pos.z);
      wheel.castShadow = true;
      group.add(wheel);
    });
    
    // Headlights
    const lightGeometry = new THREE.BoxGeometry(0.3, 0.2, 0.1);
    const lightMaterial = new THREE.MeshLambertMaterial({ color: 0xffffcc });
    
    const leftLight = new THREE.Mesh(lightGeometry, lightMaterial);
    leftLight.position.set(-0.6, 0.7, 1.75);
    group.add(leftLight);
    
    const rightLight = new THREE.Mesh(lightGeometry, lightMaterial);
    rightLight.position.set(0.6, 0.7, 1.75);
    group.add(rightLight);

    // Tail lights
    const tailLightGeometry = new THREE.BoxGeometry(0.3, 0.2, 0.1);
    const tailLightMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
    
    const leftTailLight = new THREE.Mesh(tailLightGeometry, tailLightMaterial);
    leftTailLight.position.set(-0.6, 0.7, -1.75);
    group.add(leftTailLight);
    
    const rightTailLight = new THREE.Mesh(tailLightGeometry, tailLightMaterial);
    rightTailLight.position.set(0.6, 0.7, -1.75);
    group.add(rightTailLight);

    group.position.set(getLaneX(lane), 0, z);
    
    // Orient the car to face the player (optional, but looks better if they are parked facing us or away)
    // By default they face +Z. Player runs towards -Z (usually) or objects move towards +Z?
    // In this game, `obstacle.mesh.position.z -= speed;` suggests obstacles move towards -Z? 
    // Wait, update loop: `obstacle.mesh.position.z -= speed;`
    // And `OBSTACLE_SPAWN_DISTANCE` is 50. `OBSTACLE_DESPAWN_DISTANCE` is -10.
    // So obstacles spawn at +50 and move to -10.
    // Player is likely at 0.
    // So obstacles move towards the player (if player is at 0 looking at +Z? No).
    // Usually in endless runners, player is at 0, world moves towards -Z.
    // Or player moves towards -Z.
    // Here `obstacle.mesh.position.z -= speed;` means obstacles decrease Z.
    // So they move from +Z to -Z.
    // Player is probably static at Z=0 or similar.
    // If obstacles move -Z, they come FROM the distance TOWARDS the camera (if camera looks at +Z).
    // Or if camera looks at -Z, they come from behind?
    
    // Let's check Game.js or Main.js for camera setup.
    // For now, I'll assume the car should face "forward" or "backward" relative to the road. 
    // A box is symmetric so it didn't matter. A car has a front.
    // I made the headlights at +Z (1.75).
    // If they spawn at +50 and move to 0, they are moving towards -Z.
    // So +Z is the "back" of the movement direction.
    // If the car faces +Z, it faces AWAY from the direction of travel (it's reversing towards the player?).
    // Or if the player is running towards +Z, and obstacles are static?
    // "obstacle.mesh.position.z -= speed" -> Obstacles move in -Z direction.
    // If player is running forward, obstacles should move relative to player.
    // If player runs "North" and North is -Z.
    // Then obstacles appear at -Z and move +Z?
    // Here obstacles spawn at +50.
    // So player is running towards +50?
    // But `obstacle.mesh.position.z -= speed` moves them from 50 down to -10.
    // So obstacles move towards negative Z.
    // If the player is effectively moving +Z, then obstacles should be stationary or moving -Z relative to player.
    // If obstacles spawn at +50 (distance) and come closer (to 0), the player is looking at +Z?
    // Let's verify camera.
    
    return {
      mesh: group,
      boundingBox: new THREE.Box3().setFromObject(group),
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
