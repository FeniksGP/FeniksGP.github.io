import { Board } from './src/class/Board.js';
import { Game } from './src/class/Game.js';

function startGame()
{
    let menu = document.getElementById("menu");
    let chessWrapper = document.querySelector(".chess-wrapper"); // Nasz nowy brązowy kontener wokół planszy
    let board = document.getElementById("board");

    menu.style.display = "none";
    chessWrapper.style.display = "block"; // Odkrywamy cały kontener z ramką
    board.style.display = "grid";         // Uruchamiamy szachownicę

    const gameInstance = new Game(board);
    document.getElementById('material-score').style.display = 'block';
}
function openSettings()
{

}

function createSnowflake() {
    const snowflake = document.createElement("div");
    const wid =  parseInt(document.body.offsetWidth);
    snowflake.classList.add("snowflake");
    snowflake.style.left = (Math.random() * wid) + "px";
    snowflake.style.animationDuration = (Math.random() * 3 + 2) + "s";
    snowflake.innerText = "❄️";
    document.body.appendChild(snowflake);
    snowflake.addEventListener("animationend", () => {
        snowflake.remove();//later maybe not remove but loop animation so we can control quantity of snopwflakes
    });
}

setInterval(createSnowflake, 100);

window.startGame = startGame;
window.openSettings = openSettings;