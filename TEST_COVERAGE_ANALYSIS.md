# Test Coverage Analysis

## Executive Summary

This codebase currently has **zero test coverage**. There is no testing framework installed, no test configuration, and no test files. This analysis identifies the key areas that would benefit most from automated testing.

## Current State

| Metric | Status |
|--------|--------|
| Testing Framework | None installed |
| Test Files | 0 |
| Test Scripts | None in package.json |
| Code Coverage | 0% |

## Recommended Testing Framework

For this Vite-based project, **Vitest** is the recommended testing framework because:
- Native integration with Vite (same config, same transforms)
- Jest-compatible API (familiar syntax)
- Fast execution with native ESM support
- Built-in coverage reporting

### Installation

```bash
npm install -D vitest @vitest/coverage-v8 jsdom
```

---

## Priority Areas for Test Coverage

### 1. Utility Functions (`src/utils/helpers.js`) - **HIGH PRIORITY**

These pure functions are the easiest to test and provide the foundation for game logic.

| Function | Purpose | Test Cases Needed |
|----------|---------|-------------------|
| `lerp(start, end, t)` | Linear interpolation | Standard interpolation, edge cases (t=0, t=1), values outside 0-1 range |
| `randomInt(min, max)` | Random integer generation | Range boundaries, min equals max, negative values |
| `randomFloat(min, max)` | Random float generation | Range boundaries, precision checks |
| `getLaneX(lane)` | Lane position calculation | All three lanes (0, 1, 2), edge cases |
| `checkCollision(box1, box2)` | AABB collision detection | Overlapping boxes, adjacent boxes, separated boxes, partial overlaps |

**Example Test Coverage:**

```javascript
// helpers.test.js
import { describe, it, expect } from 'vitest';
import { lerp, getLaneX, checkCollision, CONFIG } from './helpers.js';

describe('lerp', () => {
  it('should return start when t=0', () => {
    expect(lerp(0, 100, 0)).toBe(0);
  });

  it('should return end when t=1', () => {
    expect(lerp(0, 100, 1)).toBe(100);
  });

  it('should return midpoint when t=0.5', () => {
    expect(lerp(0, 100, 0.5)).toBe(50);
  });
});

describe('getLaneX', () => {
  it('should return correct X position for each lane', () => {
    expect(getLaneX(0)).toBe(-CONFIG.LANE_WIDTH); // Left lane
    expect(getLaneX(1)).toBe(0);                   // Center lane
    expect(getLaneX(2)).toBe(CONFIG.LANE_WIDTH);   // Right lane
  });
});

describe('checkCollision', () => {
  it('should detect overlapping boxes', () => {
    const box1 = { min: { x: 0, y: 0, z: 0 }, max: { x: 2, y: 2, z: 2 } };
    const box2 = { min: { x: 1, y: 1, z: 1 }, max: { x: 3, y: 3, z: 3 } };
    expect(checkCollision(box1, box2)).toBe(true);
  });

  it('should return false for separated boxes', () => {
    const box1 = { min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } };
    const box2 = { min: { x: 5, y: 5, z: 5 }, max: { x: 6, y: 6, z: 6 } };
    expect(checkCollision(box1, box2)).toBe(false);
  });
});
```

---

### 2. High Score Manager (`src/HighScoreManager.js`) - **HIGH PRIORITY**

This class manages game state persistence and has clear, testable logic.

| Method | Test Cases Needed |
|--------|-------------------|
| `loadScores()` | Empty localStorage, valid data, corrupted JSON, missing key |
| `saveScores()` | Verify localStorage write, handle quota exceeded |
| `isHighScore(score)` | Empty leaderboard, full leaderboard, score higher/lower than lowest |
| `addScore()` | Add to empty list, add to full list, verify sorting, verify truncation to MAX_SCORES |
| `getRank(score)` | Various score positions |
| `clearScores()` | Verify complete removal |

**Example Test Coverage:**

```javascript
// HighScoreManager.test.js
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HighScoreManager } from './HighScoreManager.js';

describe('HighScoreManager', () => {
  let manager;

  beforeEach(() => {
    localStorage.clear();
    manager = new HighScoreManager();
  });

  describe('isHighScore', () => {
    it('should return true when leaderboard is empty', () => {
      expect(manager.isHighScore(100)).toBe(true);
    });

    it('should return true when score beats lowest score on full board', () => {
      // Add 5 scores (MAX_SCORES)
      for (let i = 1; i <= 5; i++) {
        manager.addScore('AAA', i * 100, i * 10, i);
      }
      expect(manager.isHighScore(600)).toBe(true);
    });

    it('should return false when score is lower than all scores on full board', () => {
      for (let i = 1; i <= 5; i++) {
        manager.addScore('AAA', i * 100, i * 10, i);
      }
      expect(manager.isHighScore(50)).toBe(false);
    });
  });

  describe('addScore', () => {
    it('should truncate initials to 3 characters', () => {
      manager.addScore('ABCDEF', 100, 50, 5);
      expect(manager.getScores()[0].initials).toBe('ABC');
    });

    it('should sort scores in descending order', () => {
      manager.addScore('AAA', 100, 10, 1);
      manager.addScore('BBB', 300, 30, 3);
      manager.addScore('CCC', 200, 20, 2);

      const scores = manager.getScores();
      expect(scores[0].score).toBe(300);
      expect(scores[1].score).toBe(200);
      expect(scores[2].score).toBe(100);
    });
  });
});
```

---

### 3. Player Movement Logic (`src/Player.js`) - **MEDIUM PRIORITY**

Lane switching and bounding box calculations are critical game mechanics.

| Functionality | Test Cases Needed |
|---------------|-------------------|
| `moveLeft()` | Move from center, move from right, cannot move past left boundary |
| `moveRight()` | Move from center, move from left, cannot move past right boundary |
| `handleKeyDown()` | Arrow keys, WASD keys, other keys (should be ignored) |
| Lane boundaries | Verify player cannot move outside lane 0-2 range |

**Note:** Testing this class requires mocking Three.js objects. Consider extracting pure logic into separate testable functions.

---

### 4. Collision Detection (`src/Obstacle.js`, `src/Collectible.js`) - **MEDIUM PRIORITY**

| Class | Method | Test Cases |
|-------|--------|------------|
| `ObstacleManager` | `checkCollision()` | Player collides with obstacle, player avoids obstacle, multiple obstacles |
| `CollectibleManager` | `checkCollection()` | Collect single coin, collect multiple coins, collect gem (higher value), miss collectible |

---

### 5. Game State Management (`src/Game.js`) - **MEDIUM PRIORITY**

| State Transition | Test Cases |
|------------------|------------|
| Start game | `isPlaying` becomes true, `isGameOver` is false |
| Game over | `isPlaying` becomes false, `isGameOver` is true, score calculated correctly |
| Restart game | All state reset to initial values, all managers reset |
| Speed progression | Speed increases over time, speed caps at MAX_SPEED |
| Score calculation | Score equals distance + coins |

---

### 6. Collectible Spawning Logic (`src/Collectible.js`) - **LOW PRIORITY**

| Functionality | Test Cases |
|---------------|------------|
| `spawnCollectibles()` | Respects spawn chance, avoids obstacle positions, gem spawn rate (~10%) |
| Coin line spawning | Correct number of coins, correct spacing |

---

### 7. Configuration Validation (`src/utils/helpers.js`) - **LOW PRIORITY**

Ensure CONFIG values are valid:
- `LANE_COUNT` is positive integer
- `MAX_SPEED` > `INITIAL_SPEED`
- `OBSTACLE_SPAWN_DISTANCE` > `OBSTACLE_DESPAWN_DISTANCE`

---

## Testing Challenges

### Three.js Mocking

Most game classes depend on Three.js objects (Scene, Mesh, Box3, etc.). For unit testing:

1. **Option A: Mock Three.js** - Create mock implementations of Three.js classes
2. **Option B: Extract Logic** - Refactor to separate pure logic from Three.js rendering
3. **Option C: Integration Tests** - Use jsdom with canvas support for integration testing

**Recommended Approach:** Extract pure business logic into separate modules that don't depend on Three.js, making them easy to unit test.

### Random Number Testing

Functions using `Math.random()` need special handling:
- Mock `Math.random()` for deterministic tests
- Test statistical properties (range, distribution) with many iterations

---

## Recommended Test Structure

```
endless-runner/
├── src/
│   ├── utils/
│   │   ├── helpers.js
│   │   └── helpers.test.js          # Unit tests for utilities
│   ├── HighScoreManager.js
│   ├── HighScoreManager.test.js     # Unit tests for high scores
│   ├── Player.js
│   ├── Player.test.js               # Unit tests for player logic
│   └── ...
├── tests/
│   └── integration/
│       └── game.test.js             # Integration tests
├── vitest.config.js
└── package.json
```

---

## Implementation Roadmap

### Phase 1: Foundation (Immediate)
1. Install Vitest and configure
2. Add test script to package.json
3. Write tests for `helpers.js` (pure functions)
4. Write tests for `HighScoreManager.js`

### Phase 2: Core Game Logic (Short-term)
1. Extract player movement logic for testing
2. Test collision detection
3. Test collectible value calculations

### Phase 3: Integration (Medium-term)
1. Set up jsdom environment
2. Write integration tests for game state transitions
3. Add coverage reporting

---

## Vitest Configuration

```javascript
// vitest.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: ['node_modules/', 'dist/']
    },
    globals: true
  }
});
```

---

## package.json Updates

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:coverage": "vitest run --coverage"
  },
  "devDependencies": {
    "vite": "^6.0.0",
    "vitest": "^1.0.0",
    "@vitest/coverage-v8": "^1.0.0",
    "jsdom": "^24.0.0"
  }
}
```

---

## Summary of Recommendations

| Priority | Module | Estimated Effort | Impact |
|----------|--------|------------------|--------|
| HIGH | `helpers.js` | Low | High - Foundation for all game logic |
| HIGH | `HighScoreManager.js` | Low | High - Critical user-facing feature |
| MEDIUM | `Player.js` (movement) | Medium | High - Core gameplay mechanic |
| MEDIUM | Collision detection | Medium | High - Game-ending mechanics |
| MEDIUM | `Game.js` (state) | Medium | Medium - Ensures correct game flow |
| LOW | Spawning logic | High | Low - Complex randomization |
| LOW | CONFIG validation | Low | Low - Static values |

Starting with `helpers.js` and `HighScoreManager.js` will provide the highest return on investment, as they contain pure logic that's easy to test and critical to game functionality.
