import { Board } from './Board.js';
import { Pawn } from './pieces/Pawn.js';
import { Rook } from './pieces/Rook.js';
import { Knight } from './pieces/Knight.js';
import { Bishop } from './pieces/Bishop.js';
import { Queen } from './pieces/Queen.js';
import { King } from './pieces/King.js';

export class Game {
    constructor(containerId) {
        this.board = new Board(containerId);
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.selectedRow = null; // <--- Dodane zapamiętywanie rzędu
        this.selectedCol = null; // <--- Dodane zapamiętywanie kolumny
        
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

    initListeners() {
        this.board.squares.forEach((row, rowIndex) => {
            row.forEach((square, colIndex) => {
                square.element.addEventListener('click', () => {
                    
                    // 1. Klikamy, żeby zaznaczyć figurę
                    if (!this.selectedPiece && square.piece) {
                        this.selectedPiece = square.piece;
                        this.selectedSquare = square;
                        this.selectedRow = rowIndex; // <--- Zapisujemy rząd
                        this.selectedCol = colIndex; // <--- Zapisujemy kolumnę
                        square.element.style.backgroundColor = "yellow";

                        // --- SPRAWDZAMY WSZYSTKIE POLA I DODAJEMY KROPKI ---
                        this.board.squares.forEach((rRow, rIndex) => {
                            rRow.forEach((targetSquare, cIndex) => {
                                if (this.selectedPiece.isValidMove(rIndex, cIndex, this.board, this.lastTwoStepPawn)) {
                                    const dot = document.createElement('div');
                                    dot.classList.add('move-dot');
                                    targetSquare.element.appendChild(dot);
                                }
                            });
                        });
                    }
                    
                    // 2. Klikamy drugie pole (ruch lub zmiana zaznaczenia)
                    else if (this.selectedPiece) {
                        
                        this.clearDots();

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
                            
                            // Sprawdzamy czy to był skok o 2 pola używając zapisanego rzędu (this.selectedRow)
                            if (this.selectedPiece.constructor.name === 'Pawn' && Math.abs(rowIndex - this.selectedRow) === 2) {
                                this.lastTwoStepPawn = this.selectedPiece;
                            } else {
                                this.lastTwoStepPawn = null;
                            }

                            // Aktualizujemy współrzędne figury
                            this.selectedPiece.x = colIndex;
                            this.selectedPiece.y = rowIndex;
                            
                            this.selectedPiece = null;
                            this.selectedSquare = null;
                            this.selectedRow = null;
                            this.selectedCol = null;
                            
                            console.log("Ruch wykonany!");
                        } else {
                            this.selectedSquare.element.style.backgroundColor = "";
                            this.selectedPiece = null;
                            this.selectedSquare = null;
                            this.selectedRow = null;
                            this.selectedCol = null;
                            console.log("Anulowano zaznaczenie.");
                        }
                    }
                });
            });
        });
    }

    clearDots() {
        this.board.squares.forEach(row => {
            row.forEach(square => {
                const dots = square.element.querySelectorAll('.move-dot');
                dots.forEach(dot => dot.remove());
            });
        });
    }
}