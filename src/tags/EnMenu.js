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
        this.ids.push(document.getElementById("enmenu-start"));
        this.ids.push(document.getElementById("enmenu-settings"));
        this.listeners.push(this.playMenu);
        this.listeners.push(this.showSettings);
        this.ids[0].addEventListener("click", this.listeners[0]);//adds click event listener to buttons
        this.ids[1].addEventListener("click", this.listeners[1]);
    }
    disconnectedCallback() {
        this.removeListeners();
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
        this.ids.push(document.getElementById("enmenu-play-local"));
        this.listeners.push(this.start);
        this.ids[0].addEventListener("click", this.listeners[0]);//to dok
    }
    showSettings(){
        this.removeListeners();
    }
    start()//starts game
    {
        this.style.display = "none";//laater maybe remove listeners there
        startGame();
    }
}
customElements.define('en-menu', EnMenu);//define custom element