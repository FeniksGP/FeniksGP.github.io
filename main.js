import { Board } from './src/class/Board.js';
import { Game } from './src/class/Game.js';

function startGame()
{
    let menu = document.getElementById("menu");
    let game = document.getElementById("board");
    menu.style.display = "none";
    game.style.display = "grid";

    const gameInstance = new Game('board');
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
        snowflake.remove();
    });
}
setInterval(createSnowflake, 100);

window.startGame = startGame;
window.openSettings = openSettings;