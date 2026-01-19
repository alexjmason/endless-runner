// Game configuration constants
export const CONFIG = {
  // Lane settings
  LANE_WIDTH: 4,
  LANE_COUNT: 3,
  
  // Player settings
  PLAYER_START_Z: 0,
  PLAYER_Y: 0.5,
  LANE_SWITCH_SPEED: 0.15,
  
  // Track settings
  TILE_LENGTH: 20,
  TILE_COUNT: 10,
  GROUND_COLOR: 0x2d5a27,
  ROAD_COLOR: 0x333333,
  
  // Game speed
  INITIAL_SPEED: 0.3,
  MAX_SPEED: 0.8,
  SPEED_INCREASE_RATE: 0.0001,
  
  // Obstacles
  OBSTACLE_SPAWN_DISTANCE: 50,
  OBSTACLE_DESPAWN_DISTANCE: -10,
  MIN_OBSTACLE_GAP: 15,
  OBSTACLE_COLORS: [0xff4444, 0xff8844, 0xffaa44],
  
  // Collectibles
  COIN_SPAWN_CHANCE: 0.4,
  COIN_VALUE: 10,
  COIN_COLOR: 0xffd700,
  COIN_SPIN_SPEED: 0.05,
  
  // Camera
  CAMERA_HEIGHT: 5,
  CAMERA_DISTANCE: 10,
  CAMERA_LOOK_AHEAD: 5,
  
  // Colors
  SKY_COLOR: 0x87ceeb,
  FOG_COLOR: 0x87ceeb,
  FOG_NEAR: 20,
  FOG_FAR: 100,
};

// Lerp utility
export function lerp(start, end, t) {
  return start + (end - start) * t;
}

// Random integer between min and max (inclusive)
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Random float between min and max
export function randomFloat(min, max) {
  return Math.random() * (max - min) + min;
}

// Get lane X position
export function getLaneX(lane) {
  // lane 0 = left, 1 = center, 2 = right
  return (lane - 1) * CONFIG.LANE_WIDTH;
}

// Simple AABB collision check
export function checkCollision(box1, box2) {
  return (
    box1.min.x <= box2.max.x &&
    box1.max.x >= box2.min.x &&
    box1.min.y <= box2.max.y &&
    box1.max.y >= box2.min.y &&
    box1.min.z <= box2.max.z &&
    box1.max.z >= box2.min.z
  );
}
