import assert from 'node:assert/strict';
import { MazeGame } from '../arcade/assets/js/games/maze.js';
import { BreakoutGame } from '../arcade/assets/js/games/breakout.js';
import { SpaceGame } from '../arcade/assets/js/games/space.js';

// A minimal Canvas 2D context double: catches missing methods and runtime
// reference errors in the render functions without requiring a browser.
const context = new Proxy({}, {
  get(target, key) {
    if (!(key in target)) target[key] = () => {};
    return target[key];
  },
  set(target, key, value) {
    target[key] = value;
    return true;
  },
});

for (const [name, Game] of [
  ['Maze Munch', MazeGame],
  ['Brick Breaker', BreakoutGame],
  ['Orbit Defender', SpaceGame],
]) {
  const game = new Game();
  game.start();
  assert.equal(game.status, 'running', `${name} should start`);
  for (let frame = 0; frame < 5; frame += 1) game.update(1 / 60, 720, 420);
  game.render(context, 720, 420);
  game.pause();
  assert.equal(game.status, 'paused', `${name} should pause`);
  game.resume();
  assert.equal(game.status, 'running', `${name} should resume`);
}

const maze = new MazeGame();
maze.start();
maze.keyDown('ArrowRight');
for (let frame = 0; frame < 10; frame += 1) maze.update(1 / 30, 960, 560);
assert.ok(maze.player.x > 1, 'Maze should respond to keyboard direction');
assert.ok(maze.score > 0, 'Maze should award points for collecting dots');

const breakout = new BreakoutGame();
breakout.start();
breakout.keyDown(' ');
for (let frame = 0; frame < 360; frame += 1) breakout.update(1 / 60, 960, 560);
assert.ok(breakout.score > 0, 'Brick Breaker should destroy bricks and award points');
breakout.render(context, 720, 420);

const space = new SpaceGame();
space.start();
space.ship.x = 480;
const target = space.enemies[10];
target.base = 480;
target.phase = -performance.now() / 500;
space.keyDown(' ');
for (let frame = 0; frame < 300; frame += 1) space.update(1 / 60, 960, 560);
space.keyUp(' ');
assert.ok(space.score > 0, 'Orbit Defender should fire and hit enemies');
space.render(context, 720, 420);

console.log('Arcade smoke tests passed: three games start, update, render, pause/resume and award scores.');
