import * as THREE from 'three';
import { CONFIG, getLaneX, randomInt } from './utils/helpers.js';
import { soundManager } from './SoundManager.js';

export class GiraffeAttack {
  constructor(scene) {
    this.scene = scene;
    this.giraffe = null;
    this.bullets = [];
    this.isAttacking = false;
    this.attackTimer = 0;
    this.attackInterval = 5; // seconds between attacks
    this.bulletSpeed = 0.5;
    this.shotsPerAttack = 2; // Only 2 big bullets
    this.shotsFired = 0;
    this.hasShot = false; // Track if we've shot during this pass
    
    this.createGiraffe();
  }
  
  createGiraffe() {
    const group = new THREE.Group();
    
    // Body
    const bodyGeometry = new THREE.BoxGeometry(1.5, 1.2, 2.5);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0xf4a460 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0;
    group.add(body);
    
    // Spots on body
    const spotMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    for (let i = 0; i < 6; i++) {
      const spotGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.1);
      const spot = new THREE.Mesh(spotGeometry, spotMaterial);
      spot.position.set(
        (Math.random() - 0.5) * 1.2,
        (Math.random() - 0.5) * 0.8,
        1.26
      );
      group.add(spot);
    }
    
    // Neck (long!)
    const neckGeometry = new THREE.BoxGeometry(0.6, 2.5, 0.6);
    const neck = new THREE.Mesh(neckGeometry, bodyMaterial);
    neck.position.set(0, 1.8, 0.8);
    neck.rotation.x = -0.3;
    group.add(neck);
    
    // Spots on neck
    for (let i = 0; i < 4; i++) {
      const spotGeometry = new THREE.BoxGeometry(0.2, 0.3, 0.1);
      const spot = new THREE.Mesh(spotGeometry, spotMaterial);
      spot.position.set(0.31, 1.2 + i * 0.5, 0.8 + i * 0.1);
      group.add(spot);
    }
    
    // Head
    const headGeometry = new THREE.BoxGeometry(0.5, 0.6, 0.8);
    const head = new THREE.Mesh(headGeometry, bodyMaterial);
    head.position.set(0, 3.2, 1.4);
    group.add(head);
    
    // Snout
    const snoutGeometry = new THREE.BoxGeometry(0.35, 0.35, 0.5);
    const snout = new THREE.Mesh(snoutGeometry, bodyMaterial);
    snout.position.set(0, 3.0, 1.9);
    group.add(snout);
    
    // Eyes
    const eyeGeometry = new THREE.BoxGeometry(0.12, 0.15, 0.1);
    const eyeMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.2, 3.3, 1.8);
    group.add(leftEye);
    
    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.2, 3.3, 1.8);
    group.add(rightEye);
    
    // Horns (ossicones)
    const hornGeometry = new THREE.BoxGeometry(0.12, 0.4, 0.12);
    const hornMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    
    const leftHorn = new THREE.Mesh(hornGeometry, hornMaterial);
    leftHorn.position.set(-0.15, 3.6, 1.3);
    group.add(leftHorn);
    
    const rightHorn = new THREE.Mesh(hornGeometry, hornMaterial);
    rightHorn.position.set(0.15, 3.6, 1.3);
    group.add(rightHorn);
    
    // Ears
    const earGeometry = new THREE.BoxGeometry(0.1, 0.25, 0.15);
    
    const leftEar = new THREE.Mesh(earGeometry, bodyMaterial);
    leftEar.position.set(-0.3, 3.45, 1.2);
    leftEar.rotation.z = 0.3;
    group.add(leftEar);
    
    const rightEar = new THREE.Mesh(earGeometry, bodyMaterial);
    rightEar.position.set(0.3, 3.45, 1.2);
    rightEar.rotation.z = -0.3;
    group.add(rightEar);
    
    // Legs (4 of them, hanging down)
    const legGeometry = new THREE.BoxGeometry(0.25, 1.5, 0.25);
    const legMaterial = new THREE.MeshLambertMaterial({ color: 0xf4a460 });
    
    const legPositions = [
      [-0.5, -1.2, 0.8],
      [0.5, -1.2, 0.8],
      [-0.5, -1.2, -0.8],
      [0.5, -1.2, -0.8]
    ];
    
    this.legs = [];
    legPositions.forEach(pos => {
      const leg = new THREE.Mesh(legGeometry, legMaterial);
      leg.position.set(...pos);
      group.add(leg);
      this.legs.push(leg);
    });
    
    // Hooves
    const hoofGeometry = new THREE.BoxGeometry(0.3, 0.15, 0.3);
    const hoofMaterial = new THREE.MeshLambertMaterial({ color: 0x3d2914 });
    
    legPositions.forEach(pos => {
      const hoof = new THREE.Mesh(hoofGeometry, hoofMaterial);
      hoof.position.set(pos[0], pos[1] - 0.8, pos[2]);
      group.add(hoof);
    });
    
    // Tail
    const tailGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.8);
    const tail = new THREE.Mesh(tailGeometry, bodyMaterial);
    tail.position.set(0, 0.2, -1.6);
    group.add(tail);
    
    // Tail tuft
    const tuftGeometry = new THREE.BoxGeometry(0.15, 0.2, 0.2);
    const tuft = new THREE.Mesh(tuftGeometry, hornMaterial);
    tuft.position.set(0, 0.1, -2);
    group.add(tuft);
    
    // === MACHINE GUN ===
    const gunGroup = new THREE.Group();
    
    // Gun body
    const gunBodyGeometry = new THREE.BoxGeometry(0.4, 0.4, 1.5);
    const gunMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
    const gunBody = new THREE.Mesh(gunBodyGeometry, gunMaterial);
    group.add(gunBody);
    gunGroup.add(gunBody);
    
    // Gun barrel
    const barrelGeometry = new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8);
    const barrelMaterial = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = 1.3;
    gunGroup.add(barrel);
    
    // Muzzle flash holder
    const muzzleGeometry = new THREE.BoxGeometry(0.2, 0.2, 0.1);
    const muzzleMaterial = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
    const muzzle = new THREE.Mesh(muzzleGeometry, muzzleMaterial);
    muzzle.position.z = 1.9;
    gunGroup.add(muzzle);
    
    // Ammo box
    const ammoGeometry = new THREE.BoxGeometry(0.5, 0.6, 0.4);
    const ammoMaterial = new THREE.MeshLambertMaterial({ color: 0x4a6741 });
    const ammo = new THREE.Mesh(ammoGeometry, ammoMaterial);
    ammo.position.set(0.35, -0.2, 0);
    gunGroup.add(ammo);
    
    // Ammo belt
    const beltGeometry = new THREE.BoxGeometry(0.3, 0.1, 0.3);
    const beltMaterial = new THREE.MeshLambertMaterial({ color: 0xb8860b });
    const belt = new THREE.Mesh(beltGeometry, beltMaterial);
    belt.position.set(0.25, 0.1, 0);
    gunGroup.add(belt);
    
    // Position gun under the giraffe
    gunGroup.position.set(0, -1, 0);
    gunGroup.rotation.x = 0.3; // Angle down slightly
    group.add(gunGroup);
    this.gunGroup = gunGroup;
    
    // Muzzle flash (hidden by default)
    const flashGeometry = new THREE.ConeGeometry(0.2, 0.4, 6);
    const flashMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xffff00,
      transparent: true,
      opacity: 0.9
    });
    this.muzzleFlash = new THREE.Mesh(flashGeometry, flashMaterial);
    this.muzzleFlash.rotation.x = -Math.PI / 2;
    this.muzzleFlash.position.set(0, -1, 2.1);
    this.muzzleFlash.visible = false;
    group.add(this.muzzleFlash);
    
    // === DRAGON WINGS ===
    // Create wing groups for animation (pivot at shoulder)
    this.leftWingGroup = new THREE.Group();
    this.rightWingGroup = new THREE.Group();
    
    // Wing membrane material (leathery dragon wing)
    const wingMembraneMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x8b4513,
      side: THREE.DoubleSide
    });
    const wingBoneMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
    
    // Left wing
    // Wing arm (humerus)
    const wingArmGeometry = new THREE.BoxGeometry(2.5, 0.15, 0.2);
    const leftWingArm = new THREE.Mesh(wingArmGeometry, wingBoneMaterial);
    leftWingArm.position.set(-1.25, 0, 0);
    this.leftWingGroup.add(leftWingArm);
    
    // Wing fingers (for membrane attachment)
    const fingerGeometry = new THREE.BoxGeometry(1.8, 0.08, 0.1);
    for (let i = 0; i < 3; i++) {
      const finger = new THREE.Mesh(fingerGeometry, wingBoneMaterial);
      finger.position.set(-2.5, 0, -0.4 + i * 0.4);
      finger.rotation.y = 0.2 - i * 0.1;
      this.leftWingGroup.add(finger);
    }
    
    // Wing membrane (triangular shape)
    const membraneShape = new THREE.Shape();
    membraneShape.moveTo(0, 0);
    membraneShape.lineTo(-3.5, 0.8);
    membraneShape.lineTo(-3.5, -0.8);
    membraneShape.lineTo(-2, -1.2);
    membraneShape.lineTo(0, -0.5);
    membraneShape.closePath();
    
    const membraneGeometry = new THREE.ShapeGeometry(membraneShape);
    const leftMembrane = new THREE.Mesh(membraneGeometry, wingMembraneMaterial);
    leftMembrane.rotation.x = Math.PI / 2;
    leftMembrane.position.set(-0.5, 0, 0);
    this.leftWingGroup.add(leftMembrane);
    
    // Position left wing group at shoulder
    this.leftWingGroup.position.set(-0.8, 0.5, 0);
    group.add(this.leftWingGroup);
    
    // Right wing (mirror of left)
    const rightWingArm = new THREE.Mesh(wingArmGeometry, wingBoneMaterial);
    rightWingArm.position.set(1.25, 0, 0);
    this.rightWingGroup.add(rightWingArm);
    
    for (let i = 0; i < 3; i++) {
      const finger = new THREE.Mesh(fingerGeometry, wingBoneMaterial);
      finger.position.set(2.5, 0, -0.4 + i * 0.4);
      finger.rotation.y = -0.2 + i * 0.1;
      this.rightWingGroup.add(finger);
    }
    
    // Right membrane (flipped)
    const rightMembraneShape = new THREE.Shape();
    rightMembraneShape.moveTo(0, 0);
    rightMembraneShape.lineTo(3.5, 0.8);
    rightMembraneShape.lineTo(3.5, -0.8);
    rightMembraneShape.lineTo(2, -1.2);
    rightMembraneShape.lineTo(0, -0.5);
    rightMembraneShape.closePath();
    
    const rightMembraneGeometry = new THREE.ShapeGeometry(rightMembraneShape);
    const rightMembrane = new THREE.Mesh(rightMembraneGeometry, wingMembraneMaterial);
    rightMembrane.rotation.x = Math.PI / 2;
    rightMembrane.position.set(0.5, 0, 0);
    this.rightWingGroup.add(rightMembrane);
    
    // Position right wing group at shoulder
    this.rightWingGroup.position.set(0.8, 0.5, 0);
    group.add(this.rightWingGroup);
    
    // Wing animation state
    this.wingFlapTime = 0;
    this.wingFlapSpeed = 2; // Flaps per second (slower, more majestic)
    this.wingFlapAmount = 0.8; // Radians of rotation (bigger flaps)
    
    // Scale and position
    group.scale.set(0.8, 0.8, 0.8);
    group.rotation.y = Math.PI; // Face the player
    
    // Cast shadows
    group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
      }
    });
    
    this.giraffe = group;
    this.scene.add(this.giraffe);
    
    // Animation state - new flight path system
    this.flySpeed = 12;
    this.flyHeight = 8;
    
    // Flight phases: 'entering' -> 'telegraphing' -> 'shooting' -> 'gliding' -> 'exiting'
    this.flightPhase = 'idle';
    this.phaseTimer = 0;
    
    // Key positions for flight path
    this.behindCameraZ = -15;  // Behind the camera/player
    this.shootingZ = 40;       // Further away for better visibility when shooting
    this.glideRadius = 15;     // Radius of the glide arc
    this.glideAngle = 0;       // Current angle in glide arc
    
    // Telegraph flash state
    this.flashCount = 0;
    this.flashState = false;
    this.originalMaterials = [];
    this.warningMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xff0000, 
      emissive: 0xff0000,
      emissiveIntensity: 0.5
    });
    
    // Position giraffe behind camera to start
    group.position.set(0, this.flyHeight, this.behindCameraZ);
    group.rotation.y = 0; // Facing away initially
  }
  
  createBullet(targetLane) {
    const bulletGroup = new THREE.Group();
    
    // Gold bullet casing (cylinder body)
    const casingGeometry = new THREE.CylinderGeometry(0.15, 0.18, 0.8, 12);
    const casingMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffd700,
      emissive: 0x996600,
      emissiveIntensity: 0.3
    });
    const casing = new THREE.Mesh(casingGeometry, casingMaterial);
    bulletGroup.add(casing);
    
    // Bullet tip (cone)
    const tipGeometry = new THREE.ConeGeometry(0.15, 0.4, 12);
    const tipMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffaa00,
      emissive: 0x664400,
      emissiveIntensity: 0.2
    });
    const tip = new THREE.Mesh(tipGeometry, tipMaterial);
    tip.position.y = 0.6;
    bulletGroup.add(tip);
    
    // Bullet base (darker ring)
    const baseGeometry = new THREE.CylinderGeometry(0.18, 0.16, 0.1, 12);
    const baseMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xb8860b
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = -0.45;
    bulletGroup.add(base);
    
    // Scale up the bullet
    bulletGroup.scale.set(1.5, 1.5, 1.5);
    
    // Start position at giraffe's gun
    const startX = this.giraffe.position.x;
    const startY = this.giraffe.position.y - 1;
    const startZ = this.giraffe.position.z;
    
    bulletGroup.position.set(startX, startY, startZ);
    
    // Target position is the lane at player's Z position (z = 0)
    const targetX = getLaneX(targetLane);
    const targetY = 1; // Player height
    const targetZ = 0; // Player Z position
    
    // Calculate velocity direction toward the target
    const direction = new THREE.Vector3(
      targetX - startX,
      targetY - startY,
      targetZ - startZ
    ).normalize();
    
    // Orient bullet to point in direction of travel
    bulletGroup.lookAt(
      bulletGroup.position.x + direction.x,
      bulletGroup.position.y + direction.y,
      bulletGroup.position.z + direction.z
    );
    bulletGroup.rotateX(Math.PI / 2); // Adjust for cylinder orientation
    
    const bulletData = {
      mesh: bulletGroup,
      boundingBox: new THREE.Box3(),
      velocity: direction.multiplyScalar(this.bulletSpeed),
      targetLane: targetLane
    };
    
    this.scene.add(bulletGroup);
    this.bullets.push(bulletData);
    
    // Play bullet sound
    soundManager.playBullet();
  }
  
  // Flash the giraffe red as a warning
  flashRed(on) {
    if (!this.giraffe) return;
    
    this.giraffe.traverse((child) => {
      if (child.isMesh && child.material) {
        if (on) {
          // Store original material if not already stored
          if (!child.userData.originalMaterial) {
            child.userData.originalMaterial = child.material;
          }
          child.material = this.warningMaterial;
        } else {
          // Restore original material
          if (child.userData.originalMaterial) {
            child.material = child.userData.originalMaterial;
          }
        }
      }
    });
    this.flashState = on;
  }
  
  startAttack() {
    this.isAttacking = true;
    this.shotsFired = 0;
    this.hasShot = false;
    this.wingFlapTime = 0;
    this.flashCount = 0;
    this.flashState = false;
    
    // Start flight from behind camera
    this.flightPhase = 'entering';
    this.phaseTimer = 0;
    this.glideAngle = 0;
    this.glideDirection = Math.random() > 0.5 ? 1 : -1; // Random glide direction
    
    // Position behind camera
    this.giraffe.position.set(0, this.flyHeight, this.behindCameraZ);
    this.giraffe.rotation.set(0, 0, 0); // Facing forward (away from camera)
    
    // Make sure giraffe is not flashing
    this.flashRed(false);
  }
  
  update(delta, playerBox, isPlaying) {
    if (!isPlaying) return false;
    
    // Update attack timer
    this.attackTimer += delta;
    
    if (!this.isAttacking && this.attackTimer >= this.attackInterval) {
      this.startAttack();
      this.attackTimer = 0;
    }
    
    // === WING FLAPPING ANIMATION ===
    this.wingFlapTime += delta * this.wingFlapSpeed;
    const flapAngle = Math.sin(this.wingFlapTime * Math.PI * 2) * this.wingFlapAmount;
    
    if (this.leftWingGroup && this.rightWingGroup) {
      // Flap wings up and down (rotate around Z axis)
      this.leftWingGroup.rotation.z = flapAngle + 0.2; // Slight upward bias
      this.rightWingGroup.rotation.z = -flapAngle - 0.2;
      
      // Add slight forward/back motion for more realism
      const secondaryFlap = Math.sin(this.wingFlapTime * Math.PI * 2 + 0.5) * 0.15;
      this.leftWingGroup.rotation.x = secondaryFlap;
      this.rightWingGroup.rotation.x = secondaryFlap;
      
      // Play wing flap sound when giraffe is attacking/visible
      if (this.isAttacking) {
        soundManager.playWingFlap();
      }
    }
    
    // Animate legs while flying (dangling/running motion)
    if (this.legs) {
      const legSwing = Math.sin(Date.now() * 0.008) * 0.3;
      this.legs.forEach((leg, i) => {
        leg.rotation.x = legSwing * (i % 2 === 0 ? 1 : -1);
      });
    }
    
    if (this.isAttacking) {
      this.phaseTimer += delta;
      
      // Bobbing motion synced with wing flaps
      const bobAmount = Math.sin(this.wingFlapTime * Math.PI * 2) * 0.5;
      
      // === FLIGHT PHASE STATE MACHINE ===
      switch (this.flightPhase) {
        case 'entering':
          // Fly from behind camera toward the shooting position
          this.giraffe.position.z += this.flySpeed * delta;
          this.giraffe.position.y = this.flyHeight + bobAmount;
          
          // Face forward (toward +Z)
          this.giraffe.rotation.y = 0;
          
          // Slight climb angle
          this.giraffe.rotation.x = -0.1;
          
          // Reached shooting position - start telegraphing
          if (this.giraffe.position.z >= this.shootingZ) {
            this.giraffe.position.z = this.shootingZ;
            this.flightPhase = 'telegraphing';
            this.phaseTimer = 0;
            this.flashCount = 0;
          }
          break;
          
        case 'telegraphing':
          // Hover and flash red to warn player
          this.giraffe.position.y = this.flyHeight + bobAmount;
          
          // Flash red 3 times (on/off cycles)
          const flashInterval = 0.15; // Time for each flash state
          const currentFlashIndex = Math.floor(this.phaseTimer / flashInterval);
          const shouldFlash = currentFlashIndex % 2 === 0 && currentFlashIndex < 6; // 3 flashes = 6 states
          
          if (shouldFlash !== this.flashState) {
            this.flashRed(shouldFlash);
          }
          
          // After flashing, shoot
          if (this.phaseTimer > flashInterval * 6) {
            this.flashRed(false); // Make sure flash is off
            this.flightPhase = 'shooting';
            this.phaseTimer = 0;
          }
          break;
          
        case 'shooting':
          // Hover briefly and shoot
          this.giraffe.position.y = this.flyHeight + bobAmount;
          
          // Shoot immediately
          if (!this.hasShot) {
            this.hasShot = true;
            
            // Pick 2 different random lanes
            const lanes = [0, 1, 2];
            const lane1 = lanes.splice(randomInt(0, lanes.length - 1), 1)[0];
            const lane2 = lanes[randomInt(0, lanes.length - 1)];
            
            // Shoot at both lanes
            this.createBullet(lane1);
            this.createBullet(lane2);
            
            // Muzzle flash
            this.muzzleFlash.visible = true;
            setTimeout(() => {
              if (this.muzzleFlash) this.muzzleFlash.visible = false;
            }, 100);
          }
          
          // After shooting, start gliding
          if (this.phaseTimer > 0.5) {
            this.flightPhase = 'gliding';
            this.phaseTimer = 0;
            this.glideAngle = 0;
          }
          break;
          
        case 'gliding':
          // Glide in an arc around to the side
          this.glideAngle += delta * 1.5; // Speed of arc
          
          // Arc path: start at center front, curve to the side
          const arcProgress = Math.min(this.glideAngle / Math.PI, 1);
          const arcX = Math.sin(this.glideAngle) * this.glideRadius * this.glideDirection;
          const arcZ = this.shootingZ - (1 - Math.cos(this.glideAngle)) * this.glideRadius;
          
          this.giraffe.position.x = arcX;
          this.giraffe.position.z = arcZ;
          this.giraffe.position.y = this.flyHeight + bobAmount + Math.sin(arcProgress * Math.PI) * 2;
          
          // Bank into the turn
          this.giraffe.rotation.z = -this.glideDirection * 0.3;
          
          // Face direction of travel (tangent to arc)
          this.giraffe.rotation.y = this.glideAngle * this.glideDirection + (this.glideDirection > 0 ? 0 : Math.PI);
          
          // After half circle, start exiting
          if (this.glideAngle >= Math.PI) {
            this.flightPhase = 'exiting';
            this.phaseTimer = 0;
          }
          break;
          
        case 'exiting':
          // Fly back toward and past the camera
          this.giraffe.position.z -= this.flySpeed * delta;
          this.giraffe.position.y = this.flyHeight + bobAmount;
          
          // Keep drifting to the side
          this.giraffe.position.x += this.glideDirection * this.flySpeed * 0.3 * delta;
          
          // Face toward camera (flying back)
          this.giraffe.rotation.y = Math.PI;
          this.giraffe.rotation.z = 0;
          
          // Slight descent angle
          this.giraffe.rotation.x = 0.1;
          
          // Past the camera, end attack
          if (this.giraffe.position.z < this.behindCameraZ) {
            this.isAttacking = false;
            this.flightPhase = 'idle';
            // Reset position behind camera
            this.giraffe.position.set(0, this.flyHeight, this.behindCameraZ);
          }
          break;
      }
    }
    
    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      
      // Move bullet along its trajectory toward the player
      bullet.mesh.position.x += bullet.velocity.x;
      bullet.mesh.position.y += bullet.velocity.y;
      bullet.mesh.position.z += bullet.velocity.z;
      
      // Bullets stay aligned with trajectory (no rotation) - already oriented in createBullet
      
      // Update bounding box (bigger for big bullets)
      const pos = bullet.mesh.position;
      bullet.boundingBox.min.set(pos.x - 0.5, pos.y - 0.5, pos.z - 0.5);
      bullet.boundingBox.max.set(pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
      
      // Check collision with player
      if (playerBox && bullet.boundingBox.intersectsBox(playerBox)) {
        // Hit! Remove bullet and return true for game over
        this.scene.remove(bullet.mesh);
        this.bullets.splice(i, 1);
        return true; // Player was hit
      }
      
      // Remove bullets that hit the ground or go past the player
      if (bullet.mesh.position.y < 0 || bullet.mesh.position.z < -5) {
        this.scene.remove(bullet.mesh);
        this.bullets.splice(i, 1);
      }
    }
    
    return false; // Player not hit
  }
  
  reset() {
    this.isAttacking = false;
    this.attackTimer = 0;
    this.shotsFired = 0;
    this.hasShot = false;
    this.wingFlapTime = 0;
    this.flightPhase = 'idle';
    this.phaseTimer = 0;
    this.glideAngle = 0;
    this.flashCount = 0;
    this.flashState = false;
    
    // Reset flash state
    this.flashRed(false);
    
    // Remove all bullets
    for (const bullet of this.bullets) {
      this.scene.remove(bullet.mesh);
    }
    this.bullets = [];
    
    // Position giraffe behind camera
    if (this.giraffe) {
      this.giraffe.position.set(0, this.flyHeight, this.behindCameraZ);
      this.giraffe.rotation.set(0, 0, 0);
    }
    
    // Reset wing positions
    if (this.leftWingGroup) {
      this.leftWingGroup.rotation.set(0, 0, 0.2);
    }
    if (this.rightWingGroup) {
      this.rightWingGroup.rotation.set(0, 0, -0.2);
    }
  }
}