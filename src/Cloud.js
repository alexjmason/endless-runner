import * as THREE from 'three';
import { CONFIG, randomFloat, randomInt } from './utils/helpers.js';

export class CloudManager {
  constructor(scene) {
    this.scene = scene;
    this.clouds = [];
    this.cloudCount = 20;
    this.initClouds();
  }

  initClouds() {
    for (let i = 0; i < this.cloudCount; i++) {
      const cloud = this.createCloud();
      // Position clouds randomly in the sky
      this.resetCloudPosition(cloud, true);
      this.clouds.push(cloud);
      this.scene.add(cloud.mesh);
    }
  }

  createCloud() {
    const group = new THREE.Group();
    
    // Create a simple low-poly cloud using a few cubes
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshLambertMaterial({ 
      color: 0xffffff, 
      transparent: true, 
      opacity: 0.8,
      flatShading: true 
    });

    const blocks = randomInt(3, 6);
    
    for (let i = 0; i < blocks; i++) {
      const mesh = new THREE.Mesh(geometry, material);
      
      // Random offset for each block to form a cloud shape
      mesh.position.set(
        randomFloat(-1.5, 1.5),
        randomFloat(-0.5, 0.5),
        randomFloat(-1.0, 1.0)
      );
      
      // Random scale for variation
      const scale = randomFloat(0.8, 1.5);
      mesh.scale.set(scale, scale, scale);
      
      group.add(mesh);
    }

    return {
      mesh: group,
      speed: randomFloat(0.05, 0.2) // Independent speed for parallax effect
    };
  }

  resetCloudPosition(cloud, initial = false) {
    // Randomize position
    // X: wide range to cover field of view
    // Y: high up in the sky
    // Z: scatter depth
    
    const xRange = 80;
    const yMin = 10;
    const yMax = 30;
    
    // If initial, scatter across the visible Z range
    // If resetting (respawning), put it far ahead
    const zMin = initial ? -20 : CONFIG.FOG_FAR;
    const zMax = initial ? CONFIG.FOG_FAR : CONFIG.FOG_FAR + 20;

    cloud.mesh.position.set(
      randomFloat(-xRange / 2, xRange / 2),
      randomFloat(yMin, yMax),
      randomFloat(zMin, zMax)
    );

    // Randomize speed again for variety
    cloud.speed = randomFloat(0.05, 0.15);
  }

  update(gameSpeed) {
    for (const cloud of this.clouds) {
      // Clouds move towards the camera but slower than the ground (parallax)
      // Or they can just float by independently.
      // In an endless runner, usually everything moves towards the camera.
      // But clouds in the sky might move slower to give depth.
      
      // Let's make them move relative to the game speed but with a factor
      // so they appear far away.
      
      cloud.mesh.position.z -= gameSpeed * 0.5 + cloud.speed;

      // If cloud goes behind camera, respawn it ahead
      if (cloud.mesh.position.z < -20) {
        this.resetCloudPosition(cloud);
      }
    }
  }

  reset() {
    // Reposition all clouds randomly as if starting fresh
    for (const cloud of this.clouds) {
      this.resetCloudPosition(cloud, true);
    }
  }
}
