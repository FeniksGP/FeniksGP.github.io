import { Board } from './src/class/Board.js';
import { Game } from './src/class/Game.js';
import * as Tags from './src/tags/Tags.js';

function startGame() {
    const gameOverModal = document.getElementById("game-over-modal");
    const chessWrapper = document.querySelector(".chess-wrapper");
    const board = document.getElementById("board");

    // Hide any open game-over modal and clear the board before starting a new match
    if (gameOverModal) gameOverModal.classList.add("hidden");
    if (board) {
        board.innerHTML = "";
        board.style.display = "grid";
    }
    if (chessWrapper) chessWrapper.style.display = "grid";

    // Create a fresh Game instance (resets turns, pieces, and game-over state)
    window.currentGame = new Game(board);
}

function returnToMenu() {
    const gameOverModal = document.getElementById("game-over-modal");
    const chessWrapper = document.querySelector(".chess-wrapper");
    const board = document.getElementById("board");
    const menu = document.querySelector("en-menu");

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