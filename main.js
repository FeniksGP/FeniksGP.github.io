import { Board } from './src/class/Board.js';
import { Game } from './src/class/Game.js';
import * as Tags from './src/tags/Tags.js';

function startGame() {
    const chessWrapper = document.querySelector(".chess-wrapper");
    const board = document.getElementById("board");

    if (chessWrapper) chessWrapper.style.display = "grid";
    if (board) board.style.display = "grid";

    window.currentGame = new Game(board);
}

function returnToMenu() {
    const gameOverModal = document.getElementById("game-over-modal");
    const chessWrapper = document.querySelector(".chess-wrapper");
    const board = document.getElementById("board");
    const menu = document.querySelector("en-menu");

    if (gameOverModal) gameOverModal.classList.add("hidden");
    if (chessWrapper) chessWrapper.style.display = "none";
    if (board) board.innerHTML = "";
    if (menu) menu.style.display = "grid";
}

document.addEventListener("DOMContentLoaded", () => {
    const backBtn = document.getElementById("back-to-menu-btn");
    if (backBtn) {
        backBtn.addEventListener("click", returnToMenu);
    }
});

window.startGame = startGame;