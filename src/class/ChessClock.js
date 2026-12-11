// Default starting time per player in seconds (10 minutes)
export const DEFAULT_TIME_PER_PLAYER = 30;
/*
!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
normaly give there 600 but for testing mode i dont want to wait 10 min
!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

*/
export class ChessClock {
    /**
     * @param {Object} options
     * @param {number} [options.timePerPlayer=600] - Starting time in seconds for each player.
     * @param {Function} [options.onTick] - Called after each tick with ({ whiteTime, blackTime }).
     * @param {Function} [options.onTimeout] - Called when a player's time reaches 0, passing loserColor ('white' | 'black').
     */
    constructor({
        timePerPlayer = DEFAULT_TIME_PER_PLAYER,
        onTick = null,
        onTimeout = null
    } = {}) {
        this.timePerPlayer = timePerPlayer;
        this.onTick = onTick;
        this.onTimeout = onTimeout;

        this.whiteTime = this.timePerPlayer;
        this.blackTime = this.timePerPlayer;
        this.intervalId = null;
        this.isPaused = false;
    }

    /**
     * Resets both clocks to the configured (or newly provided) time per player.
     * @param {number} [timePerPlayer=this.timePerPlayer]
     */
    reset(timePerPlayer = this.timePerPlayer) {
        this.stop();
        this.timePerPlayer = timePerPlayer;
        this.whiteTime = this.timePerPlayer;
        this.blackTime = this.timePerPlayer;
        this.isPaused = false;
        this.emitTick();
    }

    /**
     * Starts the 1-second timer loop if not already running.
     * @param {Function} getActiveColor - Returns 'white' or 'black'.
     * @param {Function} shouldPause - Returns true when countdown should skip a tick (e.g. promotion or game over).
     */
    start(getActiveColor, shouldPause = () => false) {
        this.stop();

        this.intervalId = setInterval(() => {
            if (this.isPaused || shouldPause()) return;

            const activeColor = getActiveColor();
            if (activeColor === 'white') {
                this.whiteTime = Math.max(0, this.whiteTime - 1);
                this.emitTick();

                if (this.whiteTime <= 0) {
                    this.stop();
                    if (typeof this.onTimeout === 'function') {
                        this.onTimeout('white');
                    }
                }
            } else if (activeColor === 'black') {
                this.blackTime = Math.max(0, this.blackTime - 1);
                this.emitTick();

                if (this.blackTime <= 0) {
                    this.stop();
                    if (typeof this.onTimeout === 'function') {
                        this.onTimeout('black');
                    }
                }
            }
        }, 1000);
    }

    /**
     * Stops the interval timer.
     */
    stop() {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    /**
     * Formats seconds into MM:SS.
     * @param {number} totalSeconds
     * @returns {string}
     */
    static formatTime(totalSeconds) {
        const safe = Math.max(0, Math.floor(totalSeconds));
        const minutes = Math.floor(safe / 60);
        const seconds = safe % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    emitTick() {
        if (typeof this.onTick === 'function') {
            this.onTick({
                whiteTime: this.whiteTime,
                blackTime: this.blackTime
            });
        }
    }
}