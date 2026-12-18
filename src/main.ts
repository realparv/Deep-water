import { Game } from './core/Game';

const container = document.getElementById('game-container')!;
const uiRoot = document.getElementById('ui-root')!;

const game = new Game(container, uiRoot);
game.init().catch((err) => {
  console.error('Failed to initialize DEEP WATER:', err);
});
