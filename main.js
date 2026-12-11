import { Board } from './src/class/Board.js';
import { Game } from './src/class/Game.js';
import * as Tags from './src/tags/Tags.js';
import { StandardPosition } from './src/class/StandardPosition.js';
import { DEFAULT_TIME_PER_PLAYER } from './src/class/ChessClock.js';

function startGame(userSettings = {}) {
    // Read time control from settings if provided; fall back to default 600s
    const timePerPlayer = userSettings?.timePerPlayer ?? DEFAULT_TIME_PER_PLAYER;

    const gameOverModal = document.getElementById("game-over-modal");
    const chessWrapper = document.querySelector(".chess-wrapper");
    const board = document.getElementById("board");

    // Stop any previous game's clock before starting a fresh match
    if (window.currentGame?.clock) {
        window.currentGame.clock.stop();
    }

    // Hide any open game-over modal and clear the board before starting a new match
    if (gameOverModal) gameOverModal.classList.add("hidden");
    if (board) {
        board.innerHTML = "";
        board.style.display = "grid";
    }
    if (chessWrapper) chessWrapper.style.display = "grid";

    // Pass the DOM element `board` (required by Board.js) and configurable timePerPlayer
    window.currentGame = new Game(board, new StandardPosition(), timePerPlayer);
}

function returnToMenu() {
    const gameOverModal = document.getElementById("game-over-modal");
    const chessWrapper = document.querySelector(".chess-wrapper");
    const board = document.getElementById("board");
    const menu = document.querySelector("en-menu");

    // Stop active clock interval before leaving the match
    if (window.currentGame?.clock) {
        window.currentGame.clock.stop();
    }

    // Close the game-over modal, hide the board wrapper, and clear board squares
    if (gameOverModal) gameOverModal.classList.add("hidden");
    if (chessWrapper) chessWrapper.style.display = "none";
    if (board) board.innerHTML = "";

    window.currentGame = null;

    if (menu) {
        menu.style.display = "grid";
        // Restore the main menu view and re-attach Play / Settings listeners
        if (typeof menu.showMainMenu === "function") {
            menu.showMainMenu();
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const backBtn = document.getElementById("back-to-menu-btn");
    if (backBtn) {
        backBtn.addEventListener("click", returnToMenu);
    }
});

window.startGame = startGame;