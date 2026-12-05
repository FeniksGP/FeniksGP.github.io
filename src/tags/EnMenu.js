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
        this.playMenu = this.playMenu.bind(this);//bind this with our class
    }
    connectedCallback() {
        this.menuStart.addEventListener("click", this.playMenu);//adds click event listener to buttons
    }
    disconnectedCallback() {
        this.menuStart.removeEventListener("click", this.playMenu);//cleanup listeners
    }
    playMenu(){//method to show diffrent play options
        this.style.display = "none";
        startGame();
    }
}
customElements.define('en-menu', EnMenu);//define custom element