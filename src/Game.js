import * as THREE from 'three';
import { CONFIG } from './utils/helpers.js';
import { Player } from './Player.js';
import { Track } from './Track.js';
import { ObstacleManager } from './Obstacle.js';
import { CollectibleManager } from './Collectible.js';
import { CloudManager } from './Cloud.js';
import { GiraffeAttack } from './Giraffe.js';
import { UI } from './UI.js';
import { soundManager } from './SoundManager.js';

export class Game {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.player = null;
    this.track = null;
    this.obstacleManager = null;
    this.collectibleManager = null;
    this.cloudManager = null;
    this.giraffeAttack = null;
    this.ui = null;
    
    this.isPlaying = false;
    this.isGameOver = false;
    this.score = 0;
    this.coins = 0;
    this.distance = 0;
    this.speed = CONFIG.INITIAL_SPEED;
    
    this.clock = new THREE.Clock();
    
    this.init();
  }
  
  init() {
    this.createScene();
    this.createCamera();
    this.createRenderer();
    this.createLights();
    this.createGame();
    this.setupUI();
    this.setupResize();
    this.animate();
  }
  
  createScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(CONFIG.SKY_COLOR);
    this.scene.fog = new THREE.Fog(CONFIG.FOG_COLOR, CONFIG.FOG_NEAR, CONFIG.FOG_FAR);
  }
  
  createCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    this.camera.position.set(0, CONFIG.CAMERA_HEIGHT, -CONFIG.CAMERA_DISTANCE);
    this.camera.lookAt(0, 1, CONFIG.CAMERA_LOOK_AHEAD);
  }
  
  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    const container = document.getElementById('game-container');
    container.insertBefore(this.renderer.domElement, container.firstChild);
  }
  
  createLights() {
    // Ambient light for general illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    // Directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    const sunPosition = new THREE.Vector3(10, 20, 10);
    directionalLight.position.copy(sunPosition);
    directionalLight.castShadow = true;
    
    // Sun mesh
    const sunGeometry = new THREE.SphereGeometry(3, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffdd00 });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.position.copy(sunPosition);
    this.scene.add(sun);
    
    // Shadow settings
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 100;
    directionalLight.shadow.camera.left = -30;
    directionalLight.shadow.camera.right = 30;
    directionalLight.shadow.camera.top = 30;
    directionalLight.shadow.camera.bottom = -30;
    
    this.scene.add(directionalLight);
    
    // Hemisphere light for sky/ground color
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x2d5a27, 0.4);
    this.scene.add(hemiLight);
  }
  
  createGame() {
    this.track = new Track(this.scene);
    this.player = new Player(this.scene);
    this.obstacleManager = new ObstacleManager(this.scene);
    this.collectibleManager = new CollectibleManager(this.scene);
    this.cloudManager = new CloudManager(this.scene);
    this.giraffeAttack = new GiraffeAttack(this.scene);
  }
  
  setupUI() {
    this.ui = new UI();
    this.ui.onStart = () => this.startGame();
    this.ui.onRestart = () => this.restartGame();
  }
  
  setupResize() {
    window.addEventListener('resize', () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    });
  }
  
  startGame() {
    this.isPlaying = true;
    this.isGameOver = false;
    this.ui.hideStartScreen();
    this.clock.start();
    
    // Initialize audio (requires user interaction)
    soundManager.init();
    soundManager.resume();
  }
  
  restartGame() {
    // Reset game state
    this.isPlaying = true;
    this.isGameOver = false;
    this.score = 0;
    this.coins = 0;
    this.distance = 0;
    this.speed = CONFIG.INITIAL_SPEED;
    
    // Reset game objects
    this.player.reset();
    this.track.reset();
    this.obstacleManager.reset();
    this.collectibleManager.reset();
    this.cloudManager.reset();
    this.giraffeAttack.reset();
    
    // Reset UI
    this.ui.reset();
    
    // Resume audio
    soundManager.resume();
    
    this.clock.start();
  }
  
  gameOver() {
    this.isPlaying = false;
    this.isGameOver = true;
    
    // Play game over sound
    soundManager.playGameOver();
    
    const finalScore = this.score + this.coins;
    this.ui.showGameOver(finalScore, this.score, this.coins);
  }
  
  update(delta) {
    if (!this.isPlaying) return;
    
    // Increase speed over time
    if (this.speed < CONFIG.MAX_SPEED) {
      this.speed += CONFIG.SPEED_INCREASE_RATE;
    }
    
    // Update distance
    this.distance += this.speed;
    this.score = this.distance;
    
    // Update game components
    this.track.update(this.speed);
    this.player.update(delta, this.speed, this.isPlaying);
    this.cloudManager.update(this.speed);
    this.obstacleManager.update(this.speed, this.distance);
    this.collectibleManager.update(
      this.speed, 
      this.distance, 
      this.obstacleManager.obstacles
    );
    
    // Play footstep sounds synced to game speed
    soundManager.setFootstepSpeed(this.speed);
    soundManager.playFootstep();
    
    // Check collisions
    const playerBox = this.player.getBoundingBox();
    
    // Check obstacle collision
    if (this.obstacleManager.checkCollision(playerBox)) {
      this.gameOver();
      return;
    }
    
    // Check giraffe bullet collision
    const hitByBullet = this.giraffeAttack.update(delta, playerBox, this.isPlaying);
    if (hitByBullet) {
      this.gameOver();
      return;
    }
    
    // Check coin collection
    const collected = this.collectibleManager.checkCollection(playerBox);
    if (collected > 0) {
      this.coins += collected;
      soundManager.playCoin();
    }
    
    // Update UI
    this.ui.updateScore(this.score);
    this.ui.updateCoins(this.coins);
  }
  
  animate() {
    requestAnimationFrame(() => this.animate());
    
    const delta = this.clock.getDelta();
    
    this.update(delta);
    this.renderer.render(this.scene, this.camera);
  }
}
