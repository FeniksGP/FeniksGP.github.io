import { Board } from './Board.js';
import { Pawn } from './pieces/Pawn.js';
import { Rook } from './pieces/Rook.js';
import { Knight } from './pieces/Knight.js';
import { Bishop } from './pieces/Bishop.js';
import { Queen } from './pieces/Queen.js';
import { King } from './pieces/King.js';

const rootStyles = getComputedStyle(document.documentElement);

export class Game {
    constructor(containerId) {
        this.board = new Board(containerId);
        this.selectedPiece = null;
        this.selectedSquare = null;
        
        // Pamięć na potrzeby bicia w przelocie (en passant)
        this.lastTwoStepPawn = null; 

        this.setupPieces();
        this.initListeners();
    }

    getPieceLetter(PieceClass) {
        const name = PieceClass.name.toLowerCase();
        if (name === 'knight') return 'n';
        if (name === 'rook') return 'r';
        if (name === 'bishop') return 'b';
        if (name === 'queen') return 'q';
        if (name === 'king') return 'k';
        return 'p';
    }

    setupRow(rowIdx, color, pieceClasses, filePrefix) {
        for (let colIdx = 0; colIdx < 8; colIdx++) {
            let PieceClass = pieceClasses[colIdx];
            let imgName = filePrefix + this.getPieceLetter(PieceClass) + '.png';
            
            let piece = new PieceClass(colIdx, rowIdx, color, `src/class/img/${imgName}`);
            let square = this.board.squares[rowIdx][colIdx];
            
            square.piece = piece;
            square.element.innerHTML = piece.render();
        }
    }

    setupPieces() {
        const backRowPieces = [Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook];

        // 1. Czarne figury
        this.setupRow(0, 'black', backRowPieces, 'b');

        // 2. Czarne pionki
        for (let col = 0; col < 8; col++) {
            let blackPawn = new Pawn(col, 1, 'black', 'src/class/img/bp.png');
            let square = this.board.squares[1][col];
            square.piece = blackPawn;
            square.element.innerHTML = blackPawn.render();
        }

        // 3. Białe pionki
        for (let col = 0; col < 8; col++) {
            let whitePawn = new Pawn(col, 6, 'white', 'src/class/img/wp.png');
            let square = this.board.squares[6][col];
            square.piece = whitePawn;
            square.element.innerHTML = whitePawn.render();
        }

        // 4. Białe figury
        this.setupRow(7, 'white', backRowPieces, 'w');
    }

    // Pokazywanie kropek/podpowiedzi na legalnych polach
showValidMoves() {
    this.board.squares.forEach((row, rowIndex) => {
        row.forEach((colIndex, square) => { // upewnij się, że masz poprawną strukturę pętli
            // iterujemy po wszystkich polach planszy
        });
    });
}

    initListeners() {
        this.board.squares.forEach((row, rowIndex) => {
            row.forEach((square, colIndex) => {
                square.element.addEventListener('click', () => {

                    // 1. Klikamy, żeby zaznaczyć figurę
                    if (!this.selectedPiece && square.piece) {
                        this.selectedPiece = square.piece;
                        this.selectedSquare = square;
                        square.element.style.backgroundColor = rootStyles.getPropertyValue('--primary-accent').trim();; // Zaznaczenie wybranej figury

                        // --- SPRAWDZAMY WSZYSTKIE POLA I DODAJEMY KROPKI ---
                        this.board.squares.forEach((rRow, rIndex) => {
                            rRow.forEach((targetSquare, cIndex) => {
                                if (this.selectedPiece.isValidMove(rIndex, cIndex, this.board, this.lastTwoStepPawn)) {
                                    // Tworzymy kropkę lub znacznik na wolnym/bitym polu
                                    const dot = document.createElement('div');
                                    dot.classList.add('move-dot');
                                    targetSquare.element.appendChild(dot);
                                }
                            });
                        });
                    }

                    // 2. Klikamy drugie pole (ruch lub zmiana zaznaczenia)
                    else if (this.selectedPiece) {

                        // Najpierw czyścimy stare kropki ze wszystkich pól
                        this.clearDots();
                        // --- DODAJ TEN LOG ---
    console.log("Próba ruchu. Ostatni pionek o 2 pola:", this.lastTwoStepPawn);
    console.log("Kliknięto pole:", rowIndex, colIndex);

                        if (this.selectedPiece.isValidMove(rowIndex, colIndex, this.board, this.lastTwoStepPawn)) {

                            // Bicie w przelocie (en passant)
                            if (this.selectedPiece.constructor.name === 'Pawn' &&
                                this.selectedPiece.x !== colIndex &&
                                !square.piece) {
                                const capturedRow = this.selectedPiece.y;
                                const capturedCol = colIndex;
                                this.board.squares[capturedRow][capturedCol].piece = null;
                                this.board.squares[capturedRow][capturedCol].element.innerHTML = "";
                            }

                            // Zwykłe bicie
                            if (square.piece) {
                                square.element.innerHTML = "";
                            }

                            // Przeniesienie figury
                            square.piece = this.selectedPiece;
                            square.element.innerHTML = this.selectedPiece.render();

                            this.selectedSquare.piece = null;
                            this.selectedSquare.element.innerHTML = "";
                            this.selectedSquare.element.style.backgroundColor = "";

                            // Najpierw aktualizujemy współrzędne figury na planszy
                            this.selectedPiece.x = colIndex;
                            this.selectedPiece.y = rowIndex;

                            // Następnie sprawdzamy czy to był skok o 2 pola (do en passant)
                            if (this.selectedPiece.constructor.name === 'Pawn' && Math.abs(rowIndex - this.selectedSquare.y) === 2) {
                                this.lastTwoStepPawn = this.selectedPiece;
                            } else {
                                this.lastTwoStepPawn = null;
                            }

                            this.selectedPiece = null;
                            this.selectedSquare = null;

                            console.log("Ruch wykonany!");
                        } else {
                            // Jeśli kliknięto nielegalne pole lub puste miejsce, odznaczamy
                            this.selectedSquare.element.style.backgroundColor = "";
                            this.selectedPiece = null;
                            this.selectedSquare = null;
                            console.log("Anulowano zaznaczenie.");
                        }
                    }
                });
            });
        });
    }

    // Pomocnicza metoda do usuwania kropek z planszy
    clearDots() {
        this.board.squares.forEach(row => {
            row.forEach(square => {
                const dots = square.element.querySelectorAll('.move-dot');
                dots.forEach(dot => dot.remove());
            });
        });
    }
}