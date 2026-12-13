import { Board } from './Board.js';
import { StandardPosition } from './StandardPosition.js';
import { TurnManager } from './TurnManager.js';
import { ChessClock, DEFAULT_TIME_PER_PLAYER } from './ChessClock.js';
import { Queen } from './pieces/Queen.js';
import { Rook } from './pieces/Rook.js';
import { Bishop } from './pieces/Bishop.js';
import { Knight } from './pieces/Knight.js';
import { isKingInCheck } from './CheckRules.js';

// Standard material values used to compute point advantage and sort captured pieces (king excluded)
const PIECE_VALUES = {
    Pawn: 1,
    Knight: 3,
    Bishop: 3,
    Rook: 5,
    Queen: 9
};

export class Game {
    /**
     * Initializes a new chess game instance.
     * @param {string|HTMLElement} container - DOM element or ID where the board will be rendered.
     * @param {Object} [positionStrategy=new StandardPosition()] - Strategy providing initial piece layout.
     * @param {number} [timePerPlayer=DEFAULT_TIME_PER_PLAYER] - Starting clock time per player in seconds (defaults to 600).
     * @param {Object|null} [multiplayer=null] - Active MultiplayerManager instance or null for local play.
     */
    constructor(
        container,
        positionStrategy = new StandardPosition(),
        timePerPlayer = DEFAULT_TIME_PER_PLAYER,
        multiplayer = null
    ) {
        const boardElement = typeof container === 'string'
            ? document.getElementById(container)
            : container;

        // Create the board model and render its squares in the DOM
        this.board = new Board(boardElement);
        // Store the strategy used to set up starting pieces
        this.positionStrategy = positionStrategy;
        // Track whose turn it currently is ('white' starts first)
        this.turnManager = new TurnManager('white');

        // Store configurable starting time per player (can be overridden via settings)
        this.timePerPlayer = timePerPlayer;
        // Store optional multiplayer manager
        this.multiplayer = multiplayer;

        // Track currently selected piece and its starting square/coordinates
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.selectedRow = null;
        this.selectedCol = null;

        // Track captured pieces separately by color for the side panels
        this.capturedWhite = [];
        this.capturedBlack = [];

        // Stores a pawn that just moved two squares forward (enables en passant on the next move)
        this.lastTwoStepPawn = null;
        // Blocks board interactions while the pawn promotion modal is open
        this.isPromoting = false;
        // Blocks further moves once the game ends (checkmate, stalemate, timeout, etc.)
        this.isGameOver = false;

        // Reference to the square currently holding a king in check (for highlight cleanup)
        this.checkedSquare = null;

        // Initialize chess clock with configurable per-player time
        this.clock = new ChessClock({
            timePerPlayer: this.timePerPlayer,
            onTick: () => this.updateClocks(),
            onTimeout: (loserColor) => this.handleTimeout(loserColor)
        });

        // Populate starting pieces, reset UI indicators, start clocks, and attach click listeners
        this.setupPieces();
        this.initListeners();
    }

    /**
     * Places initial pieces onto the board according to the active position strategy.
     */
    setupPieces() {
        // Reset captured lists at the start of a match
        this.capturedWhite = [];
        this.capturedBlack = [];

        // Retrieve piece descriptors (class, coordinates, color, image path)
        const pieces = this.positionStrategy.getInitialPieces();

        pieces.forEach(p => {
            // Instantiate the piece at its starting (x = col, y = row) position
            let piece = new p.PieceClass(p.x, p.y, p.color, p.image);
            // Note: board.squares is indexed as [row][col] -> [y][x]
            let square = this.board.squares[p.y][p.x];

            // Attach piece to the logical square model and render its HTML inside the DOM element
            square.piece = piece;
            square.element.innerHTML = piece.render();
        });

        // Initialize advantage indicators, captured piece panels, and player clocks
        this.updateMaterialAdvantage();
        this.updateCapturedPanels();
        this.clock.reset(this.timePerPlayer);
        this.updateClocks();
        this.clock.start(
            () => this.turnManager.currentTurn,
            () => this.isGameOver || this.isPromoting
        );
    }

    /**
     * Updates the #clock-white and #clock-black DOM elements and highlights the active player's clock.
     */
    updateClocks() {
        const whiteClockEl = document.getElementById('clock-white');
        const blackClockEl = document.getElementById('clock-black');

        if (whiteClockEl) {
            whiteClockEl.textContent = ChessClock.formatTime(this.clock.whiteTime);
            whiteClockEl.classList.toggle(
                'active-clock',
                !this.isGameOver && this.turnManager.currentTurn === 'white'
            );
        }

        if (blackClockEl) {
            blackClockEl.textContent = ChessClock.formatTime(this.clock.blackTime);
            blackClockEl.classList.toggle(
                'active-clock',
                !this.isGameOver && this.turnManager.currentTurn === 'black'
            );
        }
    }

    /**
     * Checks whether the given color lacks sufficient material to force checkmate
     * even against the worst possible play (FIDE timeout-vs-insufficient-material rule).
     * @param {string} color - 'white' or 'black'.
     * @returns {boolean} True if the player cannot deliver checkmate with remaining pieces.
     */
    hasInsufficientMaterial(color) {
        const pieces = [];

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board.squares[r][c].piece;
                if (!piece || piece.color !== color) continue;

                const name = piece.constructor.name;
                if (name !== 'King') {
                    pieces.push({ name, row: r, col: c });
                }
            }
        }

        // Bare king cannot checkmate
        if (pieces.length === 0) {
            return true;
        }

        // King + single Bishop or King + single Knight cannot checkmate
        if (pieces.length === 1 && (pieces[0].name === 'Bishop' || pieces[0].name === 'Knight')) {
            return true;
        }

        return false;
    }

    /**
     * Ends the game when a player's clock reaches 00:00.
     * Awards a draw if the opponent does not have sufficient mating material.
     * @param {string} loserColor - 'white' or 'black'.
     */
    handleTimeout(loserColor) {
        if (this.isGameOver) return;

        const winnerColor = loserColor === 'white' ? 'black' : 'white';
        this.updateClocks();

        if (this.hasInsufficientMaterial(winnerColor)) {
            this.showGameOver(
                'Remis (brak materiału)',
                'Koniec czasu, ale przeciwnik nie ma jak zamatować',
                'Remis!'
            );
            return;
        }

        const winnerText = loserColor === 'white' ? 'Wygrywa: Czarne' : 'Wygrywa: Białe';
        const loserText = loserColor === 'white' ? 'Przegrywa: Białe' : 'Przegrywa: Czarne';

        this.showGameOver(winnerText, loserText, 'Koniec czasu!');
    }

    /**
     * Records a captured piece and refreshes the side panels with captured piece icons.
     * @param {Object} piece - The captured piece instance (contains .color and .image).
     */
    recordCapturedPiece(piece) {
        if (!piece) return;

        if (piece.color === 'white') {
            this.capturedWhite.push(piece);
        } else if (piece.color === 'black') {
            this.capturedBlack.push(piece);
        }

        this.updateCapturedPanels();
    }

    /**
     * Renders captured piece images inside #captured-left (black pieces)
     * and #captured-right (white pieces), sorted from highest to lowest value.
     */
    updateCapturedPanels() {
        const leftPanel = document.getElementById('captured-left');
        const rightPanel = document.getElementById('captured-right');
        if (!leftPanel || !rightPanel) return;

        const sortByValue = (a, b) =>
            (PIECE_VALUES[b.constructor.name] || 0) - (PIECE_VALUES[a.constructor.name] || 0);

        const renderList = (container, pieces) => {
            container.innerHTML = '';
            [...pieces].sort(sortByValue).forEach(piece => {
                const img = document.createElement('img');
                img.src = piece.image;
                img.alt = `${piece.color} ${piece.constructor.name}`;
                img.classList.add('captured-piece-icon');
                container.appendChild(img);
            });
        };

        renderList(leftPanel, this.capturedBlack);
        renderList(rightPanel, this.capturedWhite);
    }

    /**
     * Updates the advantage slots (+N) for white and black.
     * Shows "+diff" only on the leading player's side; leaves both empty on a draw (0).
     */
    updateMaterialAdvantage() {
        const whiteAdvEl = document.getElementById("advantage-white");
        const blackAdvEl = document.getElementById("advantage-black");
        if (!whiteAdvEl || !blackAdvEl) return;

        let whiteScore = 0;
        let blackScore = 0;

        // Sum material value of all pieces currently on the board
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board.squares[r][c].piece;
                if (!piece) continue;

                const value = PIECE_VALUES[piece.constructor.name] || 0;
                if (piece.color === "white") {
                    whiteScore += value;
                } else if (piece.color === "black") {
                    blackScore += value;
                }
            }
        }

        const diff = whiteScore - blackScore;

        // Clear both slots first so draws and side changes stay clean
        whiteAdvEl.textContent = "";
        blackAdvEl.textContent = "";

        if (diff > 0) {
            whiteAdvEl.textContent = `+${diff}`;
        } else if (diff < 0) {
            blackAdvEl.textContent = `+${Math.abs(diff)}`;
        }
    }

    /**
     * Simulates a move in memory to verify it does not leave the moving player's king in check.
     * Always restores the original board state before returning.
     * @param {Object} piece - The piece being tested.
     * @param {number} targetRow - Destination row index (0-7).
     * @param {number} targetCol - Destination column index (0-7).
     * @returns {boolean} True if the move is safe for the player's own king.
     */
    isMoveSafe(piece, targetRow, targetCol) {
        // Save original coordinates and square references so we can roll back later
        const originalRow = piece.y;
        const originalCol = piece.x;
        const targetSquare = this.board.squares[targetRow][targetCol];
        const originalSquare = this.board.squares[originalRow][originalCol];

        // Temporarily store any piece sitting on the target square (captured piece or null)
        const capturedPiece = targetSquare.piece;

        // Handle simulated en passant capture: the captured pawn is on originalRow, targetCol
        let enPassantCapturedPiece = null;
        let enPassantSquare = null;
        if (typeof piece.isEnPassantMove === 'function' && piece.isEnPassantMove(targetCol, targetSquare)) {
            enPassantSquare = this.board.squares[originalRow][targetCol];
            enPassantCapturedPiece = enPassantSquare.piece;
            enPassantSquare.piece = null;
        }

        // Apply the temporary move on the logical board model only (no DOM changes)
        targetSquare.piece = piece;
        originalSquare.piece = null;
        piece.x = targetCol;
        piece.y = targetRow;

        // Check if the moving player's king is under attack after this hypothetical move
        const isSafe = !isKingInCheck(this.board, piece.color);

        // Revert piece positions and restore any temporarily removed pieces
        originalSquare.piece = piece;
        targetSquare.piece = capturedPiece;
        piece.x = originalCol;
        piece.y = originalRow;

        if (enPassantSquare) {
            enPassantSquare.piece = enPassantCapturedPiece;
        }

        return isSafe;
    }

    /**
     * Searches the 8x8 board for the king of a given color.
     * @param {string} color - 'white' or 'black'.
     * @returns {Object|null} The square object containing the king, or null if not found.
     */
    findKingSquare(color) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const square = this.board.squares[r][c];
                // Match by class name 'King' and piece color
                if (square.piece && square.piece.constructor.name === 'King' && square.piece.color === color) {
                    return square;
                }
            }
        }
        return null;
    }

    /**
     * Evaluates whether either king is currently in check and updates visual highlights.
     */
    updateCheckStatus() {
        // Clear previous check highlight before re-evaluating
        if (this.checkedSquare) {
            this.checkedSquare.element.style.backgroundColor = "";
            this.checkedSquare = null;
        }

        // Check both white and black kings for threats
        ['white', 'black'].forEach(color => {
            if (isKingInCheck(this.board, color)) {
                const kingSquare = this.findKingSquare(color);
                if (kingSquare) {
                    // Highlight the threatened king's square in red
                    kingSquare.element.style.backgroundColor = "red";
                    this.checkedSquare = kingSquare;
                    console.log(`SZACH! Król (${color}) jest pod ostrzałem!`);
                }
            }
        });
    }

    /**
     * Checks whether the given color has at least one legal and safe move on the board.
     * @param {string} color - 'white' or 'black'.
     * @returns {boolean} True if at least one legal move exists.
     */
    hasAnyLegalMove(color) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board.squares[r][c].piece;
                if (!piece || piece.color !== color) continue;

                for (let tr = 0; tr < 8; tr++) {
                    for (let tc = 0; tc < 8; tc++) {
                        if (
                            piece.isValidMove(tr, tc, this.board, this.lastTwoStepPawn) &&
                            this.isMoveSafe(piece, tr, tc)
                        ) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    /**
     * Checks if the game has ended by checkmate or stalemate for the side whose turn it is now.
     * @param {string} colorToCheck - Color to test for available legal moves ('white' or 'black').
     */
    checkGameStatus(colorToCheck) {
        if (this.isGameOver) return;

        if (this.hasAnyLegalMove(colorToCheck)) {
            return;
        }

        const inCheck = isKingInCheck(this.board, colorToCheck);
        const winnerColor = colorToCheck === 'white' ? 'Czarne' : 'Białe';
        const loserColor = colorToCheck === 'white' ? 'Białe' : 'Czarne';

        if (inCheck) {
            this.showGameOver(
                `Wygrywa: ${winnerColor}`,
                `Przegrywa: ${loserColor}`,
                "Szach-mat!"
            );
        } else {
            this.showGameOver(
                "Remis (pat)",
                "Brak legalnych ruchów",
                "Pat!"
            );
        }
    }

    /**
     * Displays the game-over modal with winner/loser info, stops clocks, and locks board interaction.
     * @param {string} winnerText - Text describing the winner or draw result.
     * @param {string} loserText - Text describing the loser or reason.
     * @param {string} headingText - Modal title.
     */
    showGameOver(winnerText, loserText, headingText = "Koniec gry") {
        this.isGameOver = true;
        this.clock.stop();
        this.updateClocks();
        this.clearDots();

        const modal = document.getElementById("game-over-modal");
        const titleEl = document.getElementById("game-over-title");
        const winnerEl = document.getElementById("game-over-winner");
        const loserEl = document.getElementById("game-over-loser");

        if (titleEl) titleEl.textContent = headingText;
        if (winnerEl) winnerEl.textContent = winnerText;
        if (loserEl) loserEl.textContent = loserText;
        if (modal) modal.classList.remove("hidden");
    }

    /**
     * Attaches click event handlers to every square on the board to handle selection and moves.
     */
    initListeners() {
        this.board.squares.forEach((row, rowIndex) => {
            row.forEach((square, colIndex) => {
                square.element.addEventListener('click', () => {
                    // Ignore clicks once the game ends or while a promotion modal is active
                    if (this.isGameOver || this.isPromoting) return;

                    // In multiplayer, only allow moving pieces when it's this player's turn
                    if (this.multiplayer && this.turnManager.currentTurn !== this.multiplayer.myColor) {
                        return;
                    }

                    // Phase 1: No piece selected yet -> allow selecting only a piece of the active turn
                    if (
                        !this.selectedPiece &&
                        square.piece &&
                        this.turnManager.isPlayerTurn(square.piece.color)
                    ) {
                        this.selectedPiece = square.piece;
                        this.selectedSquare = square;
                        this.selectedRow = rowIndex;
                        this.selectedCol = colIndex;

                        // Highlight selected square in yellow unless it's currently highlighted for check
                        if (square !== this.checkedSquare) {
                            square.element.style.backgroundColor = "yellow";
                        }

                        // Render visual move-indicator dots on all legal and safe target squares
                        this.board.squares.forEach((rRow, rIndex) => {
                            rRow.forEach((targetSquare, cIndex) => {
                                if (this.selectedPiece.isValidMove(rIndex, cIndex, this.board, this.lastTwoStepPawn) &&
                                    this.isMoveSafe(this.selectedPiece, rIndex, cIndex)) {
                                    const dot = document.createElement('div');
                                    dot.classList.add('move-dot');
                                    targetSquare.element.appendChild(dot);
                                }
                            });
                        });
                    }

                    // Phase 2: A piece is already selected -> attempt move or cancel selection
                    else if (this.selectedPiece) {
                        // Always remove move-indicator dots once a second square is clicked
                        this.clearDots();

                        // Verify that the move obeys piece movement rules and keeps the own king safe
                        if (this.selectedPiece.isValidMove(rowIndex, colIndex, this.board, this.lastTwoStepPawn) &&
                            this.isMoveSafe(this.selectedPiece, rowIndex, colIndex)) {

                            this.executeMove(this.selectedRow, this.selectedCol, rowIndex, colIndex);

                        } else {
                            // Invalid target square: unhighlight (unless in check) and deselect the piece
                            if (this.selectedSquare !== this.checkedSquare) {
                                this.selectedSquare.element.style.backgroundColor = "";
                            }
                        }

                        // Reset selection state
                        this.selectedPiece = null;
                        this.selectedSquare = null;
                        this.selectedRow = null;
                        this.selectedCol = null;
                    }
                });
            });
        });
    }

    /**
     * Executes a validated move (both local clicks and remote multiplayer moves).
     */
    executeMove(startRow, startCol, targetRow, targetCol, promotionLetter = null, isRemote = false, remoteClocks = null) {
        const originSquare = this.board.squares[startRow][startCol];
        const targetSquare = this.board.squares[targetRow][targetCol];
        const piece = originSquare.piece;
        if (!piece) return;

        // Handle en passant: record and remove the adjacent captured pawn from its starting row
        if (typeof piece.isEnPassantMove === 'function' &&
            piece.isEnPassantMove(targetCol, targetSquare)) {
            const capturedPawn = this.board.squares[startRow][targetCol].piece;
            this.recordCapturedPiece(capturedPawn);
            this.board.squares[startRow][targetCol].piece = null;
            this.board.squares[startRow][targetCol].element.innerHTML = "";
        }

        // Record standard capture and clear existing DOM content on the target square
        if (targetSquare.piece) {
            this.recordCapturedPiece(targetSquare.piece);
            targetSquare.element.innerHTML = "";
        }

        // Update internal coordinates on the moved piece
        piece.x = targetCol;
        piece.y = targetRow;

        // Restore previous square background (keep red if it was a checked king's square)
        if (originSquare === this.checkedSquare) {
            originSquare.element.style.backgroundColor = "red";
        } else {
            originSquare.element.style.backgroundColor = "";
        }

        // Move piece in the board model and re-render it in the destination DOM square
        targetSquare.piece = piece;
        targetSquare.element.innerHTML = piece.render();

        // Empty the origin square in both model and DOM
        originSquare.piece = null;
        originSquare.element.innerHTML = "";

        // Update two-step pawn tracker for en passant
        if (typeof piece.afterMove === 'function') {
            this.lastTwoStepPawn = piece.afterMove(targetRow, startRow, this.board);
        } else {
            this.lastTwoStepPawn = null;
        }

        const isPromotionMove =
            typeof piece.canPromote === 'function' &&
            piece.canPromote(targetRow);

        // Trigger pawn promotion if the pawn reached the last rank
        if (isPromotionMove) {
            if (isRemote && promotionLetter) {
                this.applyPromotionPiece(targetSquare, targetRow, targetCol, piece.color, promotionLetter, remoteClocks);
            } else {
                this.handlePromotion(targetSquare, targetRow, targetCol, piece.color, startRow, startCol);
            }
            return;
        }

        // Sync clocks if the move came from the remote opponent
        if (isRemote && remoteClocks) {
            this.clock.whiteTime = remoteClocks.whiteTime;
            this.clock.blackTime = remoteClocks.blackTime;
        }

        // Refresh check highlight, material advantage, turn, clocks, and game status
        this.updateCheckStatus();
        this.updateMaterialAdvantage();
        const nextTurn = this.turnManager.switchTurn();
        this.updateClocks();
        this.checkGameStatus(nextTurn);

        // Send move to opponent if this was a local move in multiplayer
        if (!isRemote && this.multiplayer) {
            this.multiplayer.sendMove({
                fromRow: startRow,
                fromCol: startCol,
                toRow: targetRow,
                toCol: targetCol,
                promotion: null,
                clocks: {
                    whiteTime: this.clock.whiteTime,
                    blackTime: this.clock.blackTime
                }
            });
        }
    }

    /**
     * Applies a move received from the remote opponent via MultiplayerManager.
     */
    applyRemoteMove(moveData) {
        if (this.isGameOver) return;
        this.clearDots();
        this.executeMove(
            moveData.fromRow,
            moveData.fromCol,
            moveData.toRow,
            moveData.toCol,
            moveData.promotion,
            true,
            moveData.clocks
        );
    }

    /**
     * Replaces a pawn with the promoted piece for remote multiplayer moves.
     */
    applyPromotionPiece(square, row, col, color, letter, remoteClocks = null) {
        const pieceMap = { q: Queen, r: Rook, b: Bishop, n: Knight };
        const PieceClass = pieceMap[letter] || Queen;
        const prefix = color === 'white' ? 'w' : 'b';
        const imgPath = `src/class/img/${prefix}${letter}.png`;

        const promotedPiece = new PieceClass(col, row, color, imgPath);
        square.piece = promotedPiece;
        square.element.innerHTML = promotedPiece.render();

        if (remoteClocks) {
            this.clock.whiteTime = remoteClocks.whiteTime;
            this.clock.blackTime = remoteClocks.blackTime;
        }

        const nextTurn = this.turnManager.switchTurn();
        this.updateClocks();
        this.updateMaterialAdvantage();
        this.updateCheckStatus();
        this.checkGameStatus(nextTurn);
    }

    /**
     * Opens the promotion modal and replaces the promoting pawn with the chosen piece.
     * @param {Object} square - Board square where promotion occurs.
     * @param {number} row - Row index of the promotion square.
     * @param {number} col - Column index of the promotion square.
     * @param {string} color - Color of the promoting piece ('white' or 'black').
     * @param {number} startRow - Origin row of the promoting pawn (for multiplayer sync).
     * @param {number} startCol - Origin col of the promoting pawn (for multiplayer sync).
     */
    handlePromotion(square, row, col, color, startRow, startCol) {
        // Pause normal board clicks until a promotion option is selected
        this.isPromoting = true;
        const modal = document.getElementById('promotion-modal');
        const optionsContainer = document.getElementById('promotion-options');
        optionsContainer.innerHTML = '';

        // Filename prefix matches piece color ('w' for white, 'b' for black)
        const prefix = color === 'white' ? 'w' : 'b';
        const availablePieces = [
            { PieceClass: Queen, letter: 'q' },
            { PieceClass: Rook, letter: 'r' },
            { PieceClass: Bishop, letter: 'b' },
            { PieceClass: Knight, letter: 'n' }
        ];

        // Create clickable option icons for each eligible promotion piece
        availablePieces.forEach(({ PieceClass, letter }) => {
            const imgPath = `src/class/img/${prefix}${letter}.png`;
            const img = document.createElement('img');
            img.src = imgPath;

            img.addEventListener('click', () => {
                // Replace the pawn with the selected promoted piece in model and DOM
                const promotedPiece = new PieceClass(col, row, color, imgPath);
                square.piece = promotedPiece;
                square.element.innerHTML = promotedPiece.render();

                // Hide modal and re-enable board clicks
                modal.classList.add('hidden');
                this.isPromoting = false;

                // Switch turn after promotion is completed, then update clocks, advantage, check, and status
                const nextTurn = this.turnManager.switchTurn();
                this.updateClocks();
                this.updateMaterialAdvantage();
                this.updateCheckStatus();
                this.checkGameStatus(nextTurn);

                // Send promotion move to opponent in multiplayer
                if (this.multiplayer) {
                    this.multiplayer.sendMove({
                        fromRow: startRow,
                        fromCol: startCol,
                        toRow: row,
                        toCol: col,
                        promotion: letter,
                        clocks: {
                            whiteTime: this.clock.whiteTime,
                            blackTime: this.clock.blackTime
                        }
                    });
                }
            });

            optionsContainer.appendChild(img);
        });

        // Show the promotion modal to the user
        modal.classList.remove('hidden');
    }

    /**
     * Removes all legal-move dot indicators from the board DOM.
     */
    clearDots() {
        this.board.squares.forEach(row => {
            row.forEach(square => {
                const dots = square.element.querySelectorAll('.move-dot');
                dots.forEach(dot => dot.remove());
            });
        });
    }
}