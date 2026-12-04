import { Board } from './src/class/Board.js';
import { Game } from './src/class/Game.js';

function startGame()
{
    let menu = document.getElementById("menu");
    let chessWrapper = document.querySelector(".chess-wrapper"); // Nasz nowy brązowy kontener
    let board = document.getElementById("board");

    // Ukrywamy menu
    menu.style.display = "none";
    
    // Odkrywamy kontener z ramką (C, P, D)
    chessWrapper.style.display = "block"; 
    
    // Uruchamiamy szachownicę (grid)
    board.style.display = "grid";

    // Tworzymy instancję gry
    const gameInstance = new Game(board);
    
    // Pokazujemy też div z bilansem punktowym na dole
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