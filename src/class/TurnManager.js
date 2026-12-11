export class TurnManager {
    /**
     * Initializes turn tracking for the chess game.
     * @param {string} initialTurn - Starting color ('white' or 'black').
     */
    constructor(initialTurn = 'white') {
        this.currentTurn = initialTurn;
    }

    /**
     * Returns the color whose turn is active.
     * @returns {string} 'white' or 'black'.
     */
    getCurrentTurn() {
        return this.currentTurn;
    }

    /**
     * Returns the opponent's color relative to the current turn.
     * @returns {string} 'black' if current turn is 'white', otherwise 'white'.
     */
    getOpponentTurn() {
        return this.currentTurn === 'white' ? 'black' : 'white';
    }

    /**
     * Checks whether a given piece color belongs to the active player.
     * @param {string} color - Piece color ('white' or 'black').
     * @returns {boolean} True if it is this color's turn.
     */
    isPlayerTurn(color) {
        return this.currentTurn === color;
    }

    /**
     * Switches the active turn to the opponent and returns the new active color.
     * @returns {string} New active turn color.
     */
    switchTurn() {
        this.currentTurn = this.getOpponentTurn();
        return this.currentTurn;
    }
}