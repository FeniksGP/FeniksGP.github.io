import { Board } from './src/class/Board.js';

function startGame()
{
    let menu = document.getElementById("menu");
    let game = document.getElementById("board");
    menu.style.display = "none";
    game.style.display = "grid";

    const gameInstance = new Game('board');
}

window.startGame = startGame;