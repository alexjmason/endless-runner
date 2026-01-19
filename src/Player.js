import * as THREE from 'three';
import { CONFIG, getLaneX, lerp } from './utils/helpers.js';

export class Player {
  constructor(scene) {
    this.scene = scene;
    this.currentLane = 1; // Start in center lane (0=left, 1=center, 2=right)
    this.targetLane = 1;
    this.mesh = null;
    this.mixer = null;
    this.boundingBox = new THREE.Box3();
    this.isLoaded = false;
    
    this.createPlayer();
    this.setupControls();
  }
  
  createPlayer() {
    // Create a low-poly character using basic shapes
    const group = new THREE.Group();
    
    // Body (torso)
    const bodyGeometry = new THREE.BoxGeometry(0.8, 1.2, 0.5);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x4a90d9 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1.2;
    group.add(body);
    
    // Head
    const headGeometry = new THREE.BoxGeometry(0.6, 0.6, 0.5);
    const headMaterial = new THREE.MeshLambertMaterial({ color: 0xffcc99 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 2.1;
    group.add(head);
    
    // Hair
    const hairGeometry = new THREE.BoxGeometry(0.65, 0.25, 0.55);
    const hairMaterial = new THREE.MeshLambertMaterial({ color: 0x4a3728 });
    const hair = new THREE.Mesh(hairGeometry, hairMaterial);
    hair.position.y = 2.5;
    group.add(hair);
    
    // Left arm
    const armGeometry = new THREE.BoxGeometry(0.25, 0.8, 0.25);
    const armMaterial = new THREE.MeshLambertMaterial({ color: 0x4a90d9 });
    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-0.55, 1.2, 0);
    group.add(leftArm);
    this.leftArm = leftArm;
    
    // Right arm
    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(0.55, 1.2, 0);
    group.add(rightArm);
    this.rightArm = rightArm;
    
    // Left leg
    const legGeometry = new THREE.BoxGeometry(0.3, 0.8, 0.3);
    const legMaterial = new THREE.MeshLambertMaterial({ color: 0x2d2d2d });
    const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    leftLeg.position.set(-0.2, 0.4, 0);
    group.add(leftLeg);
    this.leftLeg = leftLeg;
    
    // Right leg
    const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    rightLeg.position.set(0.2, 0.4, 0);
    group.add(rightLeg);
    this.rightLeg = rightLeg;
    
    // Shoes
    const shoeGeometry = new THREE.BoxGeometry(0.35, 0.15, 0.45);
    const shoeMaterial = new THREE.MeshLambertMaterial({ color: 0xcc4444 });
    const leftShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    leftShoe.position.set(-0.2, 0.075, 0.05);
    group.add(leftShoe);
    
    const rightShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    rightShoe.position.set(0.2, 0.075, 0.05);
    group.add(rightShoe);
    
    // Position the group
    group.position.set(getLaneX(this.currentLane), 0, CONFIG.PLAYER_START_Z);
    
    // Cast shadows
    group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    
    this.mesh = group;
    this.scene.add(this.mesh);
    this.isLoaded = true;
    
    // Animation timer
    this.animTime = 0;
  }
  
  setupControls() {
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
  }
  
  handleKeyDown(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.moveLeft();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.moveRight();
    }
  }
  
  moveLeft() {
    if (this.targetLane < CONFIG.LANE_COUNT - 1) {
      this.targetLane++;
    }
  }
  
  moveRight() {
    if (this.targetLane > 0) {
      this.targetLane--;
    }
  }
  
  update(delta, gameSpeed, isPlaying) {
    if (!this.mesh) return;
    
    // Smooth lane switching
    const targetX = getLaneX(this.targetLane);
    this.mesh.position.x = lerp(this.mesh.position.x, targetX, CONFIG.LANE_SWITCH_SPEED);
    
    // Update current lane based on position
    this.currentLane = this.targetLane;
    
    // Running animation (only when playing)
    if (isPlaying) {
      this.animTime += delta * 10 * (gameSpeed / CONFIG.INITIAL_SPEED);
      
      // Leg movement
      const legSwing = Math.sin(this.animTime) * 0.5;
      if (this.leftLeg && this.rightLeg) {
        this.leftLeg.rotation.x = legSwing;
        this.rightLeg.rotation.x = -legSwing;
        this.leftLeg.position.z = Math.sin(this.animTime) * 0.2;
        this.rightLeg.position.z = -Math.sin(this.animTime) * 0.2;
      }
      
      // Arm movement (opposite to legs)
      if (this.leftArm && this.rightArm) {
        this.leftArm.rotation.x = -legSwing * 0.8;
        this.rightArm.rotation.x = legSwing * 0.8;
      }
      
      // Slight body bob
      this.mesh.position.y = Math.abs(Math.sin(this.animTime * 2)) * 0.1;
    }
    
    // Update bounding box
    this.updateBoundingBox();
  }
  
  updateBoundingBox() {
    if (!this.mesh) return;
    
    // Create a slightly smaller bounding box for better gameplay feel
    const pos = this.mesh.position;
    this.boundingBox.min.set(pos.x - 0.3, pos.y, pos.z - 0.2);
    this.boundingBox.max.set(pos.x + 0.3, pos.y + 2, pos.z + 0.2);
  }
  
  getBoundingBox() {
    return this.boundingBox;
  }
  
  reset() {
    this.currentLane = 1;
    this.targetLane = 1;
    if (this.mesh) {
      this.mesh.position.set(getLaneX(1), 0, CONFIG.PLAYER_START_Z);
    }
    this.animTime = 0;
  }
}
