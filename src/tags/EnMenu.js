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
        this.showOnlineMenu = this.showOnlineMenu.bind(this);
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

        // Attach local game start, online menu, and back navigation
        this.addListeners(document.getElementById("enmenu-play-local"), this.start);
        this.addListeners(document.getElementById("enmenu-play-online"), this.showOnlineMenu);
        this.addListeners(document.getElementById("enmenu-back"), this.showMainMenu);
    }

    showOnlineMenu() {
        // Online multiplayer screen: Host a room or join via Room ID
        this.removeListeners();
        this.innerHTML =
            '<button id="enmenu-host-game" class="menu-button">Create Room (White)</button>' +
            '<input id="enmenu-room-input" type="text" placeholder="Enter Room ID..." style="padding: 10px; font-size: 1rem; text-align: center;" />' +
            '<button id="enmenu-join-game" class="menu-button">Join Room (Black)</button>' +
            '<div id="enmenu-online-status" style="text-align: center; min-height: 24px;"></div>' +
            '<button id="enmenu-back" class="menu-button">Back</button>';

        const statusEl = document.getElementById("enmenu-online-status");
        const roomInput = document.getElementById("enmenu-room-input");

        const updateStatus = (msg) => {
            if (statusEl) statusEl.textContent = msg;
        };

        this.addListeners(document.getElementById("enmenu-host-game"), () => {
            updateStatus("Creating room...");
            if (typeof window.hostMultiplayerGame === "function") {
                window.hostMultiplayerGame(undefined, updateStatus);
            }
        });

        this.addListeners(document.getElementById("enmenu-join-game"), () => {
            const roomId = roomInput?.value?.trim();
            if (!roomId) {
                updateStatus("Please enter a Room ID first.");
                return;
            }
            if (typeof window.joinMultiplayerGame === "function") {
                window.joinMultiplayerGame(roomId, updateStatus);
            }
        });

        this.addListeners(document.getElementById("enmenu-back"), () => {
            // Cancel any pending connection when going back
            if (window.currentMultiplayer) {
                window.currentMultiplayer.disconnect();
                window.currentMultiplayer = null;
            }
            this.playMenu();
        });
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
        // Hide the menu and launch a new local game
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