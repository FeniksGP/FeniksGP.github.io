export class MultiplayerManager {
    constructor({ onMoveReceived, onGameStart, onStatusChange, onDisconnect }) {
        this.peer = null;
        this.conn = null;
        this.myColor = null; // 'white' (Host) oder 'black' (Gast)
        this.onMoveReceived = onMoveReceived;
        this.onGameStart = onGameStart;
        this.onStatusChange = onStatusChange;
        this.onDisconnect = onDisconnect;
    }

    hostGame(timePerPlayer) {
        this.disconnect();
        const roomId = 'SCHACH-' + Math.random().toString(36).substring(2, 6).toUpperCase();
        this.myColor = 'white';
        this.peer = new Peer(roomId);

        this.peer.on('open', (id) => {
            this.onStatusChange?.(`Raum erstellt! ID zum Teilen: ${id}`);
        });

        this.peer.on('connection', (connection) => {
            this.conn = connection;
            this.setupConnection(timePerPlayer);
        });

        this.peer.on('error', (err) => {
            this.onStatusChange?.(`Fehler: ${err.type}`);
        });
    }

    joinGame(roomId) {
        this.disconnect();
        this.myColor = 'black';
        this.peer = new Peer();

        this.peer.on('open', () => {
            this.onStatusChange?.('Verbinde mit Raum...');
            this.conn = this.peer.connect(roomId.trim().toUpperCase());
            this.setupConnection();
        });

        this.peer.on('error', (err) => {
            this.onStatusChange?.(`Verbindung fehlgeschlagen: ${err.type}`);
        });
    }

    setupConnection(hostTimePerPlayer = null) {
        this.conn.on('open', () => {
            if (this.myColor === 'white') {
                // Host schickt dem Gast die gewählte Bedenkzeit
                this.conn.send({ type: 'START', timePerPlayer: hostTimePerPlayer });
                this.onGameStart?.(this.myColor, hostTimePerPlayer);
            }
        });

        this.conn.on('data', (data) => {
            if (data.type === 'START' && this.myColor === 'black') {
                this.onGameStart?.(this.myColor, data.timePerPlayer);
            } else if (data.type === 'MOVE') {
                this.onMoveReceived?.(data.payload);
            }
        });

        this.conn.on('close', () => {
            this.onStatusChange?.('Gegner hat die Verbindung getrennt.');
            this.onDisconnect?.();
        });
    }

    sendMove(moveData) {
        if (this.conn && this.conn.open) {
            this.conn.send({ type: 'MOVE', payload: moveData });
        }
    }

    disconnect() {
        if (this.conn) {
            this.conn.close();
            this.conn = null;
        }
        if (this.peer) {
            this.peer.destroy();
            this.peer = null;
        }
    }
}