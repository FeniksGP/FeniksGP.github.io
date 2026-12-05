export class EnMenu extends HTMLElement {
    constructor() {
        super();
        this.style.display = "grid";
        this.style.gap = "15px";
        this.style.gridTemplate = "auto";
        this.innerHTML = "<button id=\"enmenu-start\" class=\"menu-button\">Play</button>" +
            "<button id=\"enmenu-settings\" class=\"menu-button\">Settings</button>";
        this.menuStart = document.getElementById("enmenu-start");
        this.settings = document.getElementById("enmenu-settings");
        this.playMenu = this.playMenu.bind(this);
    }
    connectedCallback() {
        this.menuStart.addEventListener("click", this.playMenu);
    }
    disconnectedCallback() {
        this.menuStart.removeEventListener("click", this.playMenu);
    }
    playMenu(){
        this.style.display = "none";
        startGame();
    }
}
