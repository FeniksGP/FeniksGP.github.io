export class EnMenu extends HTMLElement {
    constructor() {
        super();
        // Main vertical layout for the menu buttons
        this.style.display = "grid";
        this.style.gap = "15px";
        this.style.gridTemplate = "auto";

        // Track elements and their bound handlers so we can clean them up when switching views
        this.ids = [];
        this.listeners = [];

        // Bind component methods to this instance
        this.showMainMenu = this.showMainMenu.bind(this);
        this.playMenu = this.playMenu.bind(this);
        this.showSettings = this.showSettings.bind(this);
        this.start = this.start.bind(this);
        this.changeTheme = this.changeTheme.bind(this);
    }

    connectedCallback() {
        // Build the main menu view as soon as the element enters the DOM
        this.showMainMenu();
    }

    disconnectedCallback() {
        // Clean up event listeners when the element is removed from the DOM
        this.removeListeners();
    }

    addListeners(el, func) {
        if (!el) return;
        this.ids.push(el);
        this.listeners.push(func);
        el.addEventListener("click", func);
    }

    removeListeners() {
        while (this.ids.length > 0) {
            const el = this.ids.pop();
            const fn = this.listeners.pop();
            if (el && fn) {
                el.removeEventListener("click", fn);
            }
        }
    }

    showMainMenu() {
        // Rebuild the main menu (Play / Settings) so its buttons always have active listeners
        this.removeListeners();
        this.innerHTML =
            '<button id="enmenu-start" class="menu-button">Play</button>' +
            '<button id="enmenu-settings" class="menu-button">Settings</button>';

        this.addListeners(document.getElementById("enmenu-start"), this.playMenu);
        this.addListeners(document.getElementById("enmenu-settings"), this.showSettings);
    }

    playMenu() {
        // Mode selection screen with a Back button to return to the main menu
        this.removeListeners();
        this.innerHTML =
            '<button id="enmenu-play-local" class="menu-button">Play locally</button>' +
            '<button id="enmenu-play-online" class="menu-button">Play online</button>' +
            '<button id="enmenu-back" class="menu-button">Back</button>';

        // Attach local game start and back navigation
        this.addListeners(document.getElementById("enmenu-play-local"), this.start);
        this.addListeners(document.getElementById("enmenu-back"), this.showMainMenu);
    }

    showSettings() {
        // Settings screen with a Back button to return to the main menu
        this.removeListeners();
        this.innerHTML =
            '<button id="enmenu-change-theme" class="menu-button">Change theme</button>' +
            '<button id="enmenu-back" class="menu-button">Back</button>';

        this.addListeners(document.getElementById("enmenu-change-theme"), this.changeTheme);
        this.addListeners(document.getElementById("enmenu-back"), this.showMainMenu);
    }

    start() {
        // Hide the menu and launch a new game
        this.removeListeners();
        this.style.display = "none";
        startGame();
    }

    changeTheme() {
        // Theme subview with a Back button to return to settings
        this.removeListeners();
        this.innerHTML =
            '<div>Theme options</div>' +
            '<button id="enmenu-back" class="menu-button">Back</button>';

        this.addListeners(document.getElementById("enmenu-back"), this.showSettings);
    }
}

customElements.define('en-menu', EnMenu); // Register the <en-menu> custom element