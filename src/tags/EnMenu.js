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
        this.changeTheme = this.changeTheme.bind(this);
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
        this.addListeners(document.getElementById("enmenu-play-local"), this.start);//later add listener for second button when we have online working
    }
    showSettings(){//dont know what to add there
        this.removeListeners();
        this.innerHTML = "<button id=\"enmenu-change-theme\" class=\"menu-button\">Change theme</button>" +
            "<button id=\"enmenu-play-online\" class=\"menu-button\">?</button>";//later make checkbox for special effects and music to turn on off
        this.addListeners(document.getElementById("enmenu-change-theme"), this.changeTheme);
    }
    start()//starts game
    {
        this.removeListeners();
        this.style.display = "none";
        startGame();
    }
    changeTheme()
    {
        this.removeListeners();
        //maybe show list of options instead buttons
        this.innerHTML = "theme";
    }
}
customElements.define('en-menu', EnMenu);//define custom element