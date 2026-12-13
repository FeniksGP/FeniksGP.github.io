import { Board } from './src/class/Board.js';
import { Game } from './src/class/Game.js';
import * as Tags from './src/tags/Tags.js';
import { StandardPosition } from './src/class/StandardPosition.js';
import { DEFAULT_TIME_PER_PLAYER } from './src/class/ChessClock.js';
import { MultiplayerManager } from './src/multiplayer.js';

function startGame(userSettings = {}, multiplayer = null) {
    const timePerPlayer = userSettings?.timePerPlayer ?? DEFAULT_TIME_PER_PLAYER;

    const gameOverModal = document.getElementById("game-over-modal");
    const chessWrapper = document.querySelector(".chess-wrapper");
    const board = document.getElementById("board");
    const menu = document.querySelector("en-menu");

    if (window.currentGame?.clock) {
        window.currentGame.clock.stop();
    }

    if (menu) menu.style.display = "none";
    if (gameOverModal) gameOverModal.classList.add("hidden");
    if (board) {
        board.innerHTML = "";
        board.style.display = "grid";
    }
    if (chessWrapper) chessWrapper.style.display = "grid";

    window.currentGame = new Game(board, new StandardPosition(), timePerPlayer, multiplayer);
}

function createMultiplayerSession(onStatusChange) {
    if (window.currentMultiplayer) {
        window.currentMultiplayer.disconnect();
    }

    window.currentMultiplayer = new MultiplayerManager({
        onStatusChange,
        onGameStart: (myColor, timePerPlayer) => {
            startGame({ timePerPlayer }, window.currentMultiplayer);
        },
        onMoveReceived: (moveData) => {
            window.currentGame?.applyRemoteMove(moveData);
        },
        onDisconnect: () => {
            window.currentGame?.showGameOver("Connection lost","Your opponent has left the game","Multiplayer ended");
        }
    });

    return window.currentMultiplayer;
}

window.hostMultiplayerGame = (timePerPlayer = DEFAULT_TIME_PER_PLAYER, onStatusChange) => {
    const mp = createMultiplayerSession(onStatusChange);
    mp.hostGame(timePerPlayer);
};

window.joinMultiplayerGame = (roomId, onStatusChange) => {
    const mp = createMultiplayerSession(onStatusChange);
    mp.joinGame(roomId);
};

function returnToMenu() {
    const gameOverModal = document.getElementById("game-over-modal");
    const chessWrapper = document.querySelector(".chess-wrapper");
    const board = document.getElementById("board");
    const menu = document.querySelector("en-menu");

    if (window.currentGame?.clock) {
        window.currentGame.clock.stop();
    }
    if (window.currentMultiplayer) {
        window.currentMultiplayer.disconnect();
        window.currentMultiplayer = null;
    }

    if (gameOverModal) gameOverModal.classList.add("hidden");
    if (chessWrapper) chessWrapper.style.display = "none";
    if (board) board.innerHTML = "";

    window.currentGame = null;

    if (menu) {
        menu.style.display = "grid";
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