export class EnMenu extends HTMLElement {
    constructor() {
        super();
        this.style.display = "grid";
        this.style.gap = "15px";
        this.style.gridTemplate = "auto";
        this.innerHTML = "<button id=\"enmenu-start\" class=\"menu-button\">Play</button>" +
            "<button id=\"enmenu-settings\" class=\"menu-button\">Settings</button>";
        this.ids = [];
        this.listeners = [];
        this.playMenu = this.playMenu.bind(this);//bind this with our class
        this.showSettings = this.showSettings.bind(this);
        this.start = this.start.bind(this);
    }
    connectedCallback() {
        this.addListeners(document.getElementById("enmenu-start"), this.playMenu);
        this.addListeners(document.getElementById("enmenu-settings"), this.showSettings);
    }
    disconnectedCallback() {
        this.removeListeners();
    }
    addListeners(id, func) {
        this.ids.push(id);
        this.listeners.push(func);
        id.addEventListener("click", func);
    }
    removeListeners(){
        while(this.ids.length > 0) {
            this.ids.pop().removeEventListener("click", this.listeners.pop());
        }
    }
    playMenu(){//method to show diffrent play options
        this.removeListeners();
        this.innerHTML = "<button id=\"enmenu-play-local\" class=\"menu-button\">Play locally</button>" +
            "<button id=\"enmenu-play-online\" class=\"menu-button\">Play online</button>";
        this.addListeners(document.getElementById("enmenu-play-local"), this.start)
    }
    showSettings(){
        this.removeListeners();
    }
    start()//starts game
    {
        this.removeListeners();
        this.style.display = "none";
        startGame();
    }
}
customElements.define('en-menu', EnMenu);//define custom element