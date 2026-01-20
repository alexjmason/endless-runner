import * as THREE from 'three';
import { CONFIG } from './utils/helpers.js';

export class Track {
  constructor(scene) {
    this.scene = scene;
    this.tiles = [];
    this.createTrack();
  }
  
  createTrack() {
    // Create tile geometry and materials
    const tileWidth = CONFIG.LANE_WIDTH * CONFIG.LANE_COUNT + 4;
    const tileLength = CONFIG.TILE_LENGTH;
    
    for (let i = 0; i < CONFIG.TILE_COUNT; i++) {
      const tile = this.createTile(tileWidth, tileLength);
      tile.position.z = i * tileLength - tileLength;
      this.tiles.push(tile);
      this.scene.add(tile);
    }
  }
  
  createTile(width, length) {
    const group = new THREE.Group();
    
    // Main road surface
    const roadWidth = CONFIG.LANE_WIDTH * CONFIG.LANE_COUNT;
    const roadGeometry = new THREE.PlaneGeometry(roadWidth, length);
    const roadMaterial = new THREE.MeshLambertMaterial({ 
      color: CONFIG.ROAD_COLOR,
      side: THREE.DoubleSide
    });
    const road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.01;
    road.receiveShadow = true;
    group.add(road);
    
    // Grass on sides
    const grassWidth = 10;
    const grassGeometry = new THREE.PlaneGeometry(grassWidth, length);
    const grassMaterial = new THREE.MeshLambertMaterial({ 
      color: CONFIG.GROUND_COLOR,
      side: THREE.DoubleSide
    });
    
    // Left grass
    const leftGrass = new THREE.Mesh(grassGeometry, grassMaterial);
    leftGrass.rotation.x = -Math.PI / 2;
    leftGrass.position.set(-(roadWidth / 2 + grassWidth / 2), 0, 0);
    leftGrass.receiveShadow = true;
    group.add(leftGrass);
    
    // Right grass
    const rightGrass = new THREE.Mesh(grassGeometry, grassMaterial);
    rightGrass.rotation.x = -Math.PI / 2;
    rightGrass.position.set(roadWidth / 2 + grassWidth / 2, 0, 0);
    rightGrass.receiveShadow = true;
    group.add(rightGrass);
    
    // Lane dividers
    const dividerGeometry = new THREE.PlaneGeometry(0.15, length);
    const dividerMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      side: THREE.DoubleSide
    });
    
    // Create dashed line effect with multiple small rectangles
    for (let lane = 0; lane < CONFIG.LANE_COUNT - 1; lane++) {
      const x = (lane - 0.5) * CONFIG.LANE_WIDTH;
      
      for (let dash = 0; dash < length / 2; dash++) {
        const dashGeometry = new THREE.PlaneGeometry(0.15, 1.5);
        const dashMesh = new THREE.Mesh(dashGeometry, dividerMaterial);
        dashMesh.rotation.x = -Math.PI / 2;
        dashMesh.position.set(x, 0.02, dash * 2 - length / 2 + 0.75);
        group.add(dashMesh);
      }
    }
    
    // Edge lines (solid)
    const edgeGeometry = new THREE.PlaneGeometry(0.2, length);
    const edgeMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffcc00,
      side: THREE.DoubleSide
    });
    
    const leftEdge = new THREE.Mesh(edgeGeometry, edgeMaterial);
    leftEdge.rotation.x = -Math.PI / 2;
    leftEdge.position.set(-roadWidth / 2 + 0.1, 0.02, 0);
    group.add(leftEdge);
    
    const rightEdge = new THREE.Mesh(edgeGeometry, edgeMaterial);
    rightEdge.rotation.x = -Math.PI / 2;
    rightEdge.position.set(roadWidth / 2 - 0.1, 0.02, 0);
    group.add(rightEdge);
    
    // Add some decorative elements on grass (trees, etc.)
    this.addDecorations(group, roadWidth, length);
    
    return group;
  }
  
  addDecorations(tileGroup, roadWidth, length) {
    // Simple low-poly trees on the sides
    const treeCount = 3;
    
    for (let i = 0; i < treeCount; i++) {
      const zPos = (i / treeCount) * length - length / 2 + Math.random() * 2;
      
      // Left side trees
      if (Math.random() > 0.3) {
        const leftTree = this.createTree();
        leftTree.position.set(
          -(roadWidth / 2 + 2 + Math.random() * 5),
          0,
          zPos
        );
        tileGroup.add(leftTree);
      }
      
      // Right side trees
      if (Math.random() > 0.3) {
        const rightTree = this.createTree();
        rightTree.position.set(
          roadWidth / 2 + 2 + Math.random() * 5,
          0,
          zPos
        );
        tileGroup.add(rightTree);
      }
    }

    // Add flowers sporadically
    const flowerCount = 8;
    
    for (let i = 0; i < flowerCount; i++) {
      const zPos = (Math.random() * length) - length / 2;
      
      // Left side flowers
      if (Math.random() > 0.4) {
        const leftFlower = this.createFlower();
        leftFlower.position.set(
          -(roadWidth / 2 + 0.5 + Math.random() * 4),
          0,
          zPos
        );
        tileGroup.add(leftFlower);
      }
      
      // Right side flowers
      if (Math.random() > 0.4) {
        const rightFlower = this.createFlower();
        rightFlower.position.set(
          roadWidth / 2 + 0.5 + Math.random() * 4,
          0,
          zPos
        );
        tileGroup.add(rightFlower);
      }
    }
  }
  
  createTree() {
    const group = new THREE.Group();
    
    // Trunk
    const trunkGeometry = new THREE.BoxGeometry(0.4, 1.5, 0.4);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 0.75;
    trunk.castShadow = true;
    group.add(trunk);
    
    // Foliage (low-poly cone shape)
    const foliageGeometry = new THREE.ConeGeometry(1.2, 2.5, 6);
    
    // Random slightly different green color
    const greenShades = [
      0x228b22, // Forest Green (Original)
      0x1b6e1b, // Darker
      0x29a329, // Lighter
      0x2e8b57, // Sea Green
      0x228b3b  // Slightly different hue
    ];
    
    // Red shades for variety
    const redShades = [
      0x8b0000, // Dark Red
      0xff4500, // Orange Red
      0xcd5c5c, // Indian Red
      0xa52a2a, // Brown
      0xb22222  // Firebrick
    ];

    let foliageColor;
    // 20% chance of red/autumn trees
    if (Math.random() < 0.2) {
      foliageColor = redShades[Math.floor(Math.random() * redShades.length)];
    } else {
      foliageColor = greenShades[Math.floor(Math.random() * greenShades.length)];
    }
    
    const foliageMaterial = new THREE.MeshLambertMaterial({ color: foliageColor });
    const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
    foliage.position.y = 2.5;
    foliage.castShadow = true;
    group.add(foliage);
    
    // Random scale variation
    const scale = 0.7 + Math.random() * 0.6;
    group.scale.set(scale, scale, scale);
    
    return group;
  }

  createFlower() {
    const group = new THREE.Group();
    
    // Stem
    const stemGeometry = new THREE.BoxGeometry(0.05, 0.4, 0.05);
    const stemMaterial = new THREE.MeshLambertMaterial({ color: 0x228b22 });
    const stem = new THREE.Mesh(stemGeometry, stemMaterial);
    stem.position.y = 0.2;
    stem.castShadow = true;
    group.add(stem);
    
    // Flower head
    const headGeometry = new THREE.BoxGeometry(0.2, 0.2, 0.2);
    // Random flower color
    const colors = [
      0xff0000, // Red
      0xffff00, // Yellow
      0xff69b4, // Pink
      0xffffff, // White
      0x800080, // Purple
      0xffa500  // Orange
    ];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const headMaterial = new THREE.MeshLambertMaterial({ color: color });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 0.5;
    head.castShadow = true;
    group.add(head);
    
    // Random scale
    const scale = 0.8 + Math.random() * 0.4;
    group.scale.set(scale, scale, scale);
    
    return group;
  }
  
  update(speed) {
    // Move tiles toward the player (creates illusion of forward movement)
    for (const tile of this.tiles) {
      tile.position.z -= speed;
      
      // If tile is behind the player, move it to the front
      if (tile.position.z < -CONFIG.TILE_LENGTH) {
        // Find the furthest tile
        let maxZ = -Infinity;
        for (const t of this.tiles) {
          if (t.position.z > maxZ) maxZ = t.position.z;
        }
        tile.position.z = maxZ + CONFIG.TILE_LENGTH;
      }
    }
  }
  
  reset() {
    // Reset tile positions
    for (let i = 0; i < this.tiles.length; i++) {
      this.tiles[i].position.z = i * CONFIG.TILE_LENGTH - CONFIG.TILE_LENGTH;
    }
  }
}
