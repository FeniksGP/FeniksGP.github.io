import { Board } from './src/class/Board.js';
import { Game } from './src/class/Game.js';
import * as Tags from './src/tags/Tags.js';

function startGame()
{
    let menu = document.getElementById("menu");
    let chessWrapper = document.querySelector(".chess-wrapper");
    let board = document.getElementById("board");

    chessWrapper.style.display = "grid";
    board.style.display = "grid";

    const gameInstance = new Game(board);
}

window.startGame = startGame;
