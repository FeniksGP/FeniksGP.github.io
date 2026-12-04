import { Board } from './Board.js';
import { StandardPosition } from './StandardPosition.js';
import { Queen } from './pieces/Queen.js';
import { Rook } from './pieces/Rook.js';
import { Bishop } from './pieces/Bishop.js';
import { Knight } from './pieces/Knight.js';

export class Game {
    constructor(containerId, positionStrategy = new StandardPosition()) {
        this.board = new Board(containerId);
        this.positionStrategy = positionStrategy; // Pozwala wstrzyknąć dowolny układ początkowy
        
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.selectedRow = null;
        this.selectedCol = null;
        
        this.lastTwoStepPawn = null; 
        this.isPromoting = false; // Blokada planszy podczas wyboru figury

        this.setupPieces();
        this.initListeners();
    }

    setupPieces() {
        // Gra pobiera listę figur i współrzędnych bezpośrednio z wybranej strategii (np. StandardPosition)
        const pieces = this.positionStrategy.getInitialPieces();

        pieces.forEach(p => {
            let piece = new p.PieceClass(p.x, p.y, p.color, p.image);
            let square = this.board.squares[p.y][p.x];
            
            square.piece = piece;
            square.element.innerHTML = piece.render();
        });
    }

    initListeners() {
        this.board.squares.forEach((row, rowIndex) => {
            row.forEach((square, colIndex) => {
                square.element.addEventListener('click', () => {
                    // Jeśli trwa wybór promocji, ignorujemy kliknięcia w planszę
                    if (this.isPromoting) return;
                    
                    // 1. Zaznaczanie figury
                    if (!this.selectedPiece && square.piece) {
                        this.selectedPiece = square.piece;
                        this.selectedSquare = square;
                        this.selectedRow = rowIndex;
                        this.selectedCol = colIndex;
                        square.element.style.backgroundColor = "yellow";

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
                    
                    // 2. Wykonanie ruchu
                    else if (this.selectedPiece) {
                        this.clearDots();

                        if (this.selectedPiece.isValidMove(rowIndex, colIndex, this.board, this.lastTwoStepPawn)) {
                            
                            // Bicie w przelocie (en passant) - obsługa delegowana do metody figury
                            if (typeof this.selectedPiece.isEnPassantMove === 'function' && 
                                this.selectedPiece.isEnPassantMove(colIndex, square)) {
                                const capturedRow = this.selectedPiece.y;
                                const capturedCol = colIndex;
                                this.board.squares[capturedRow][capturedCol].piece = null;
                                this.board.squares[capturedRow][capturedCol].element.innerHTML = "";
                            }

                            // Zwykłe bicie
                            if (square.piece) {
                                square.element.innerHTML = "";
                            }

                            // Aktualizacja współrzędnych figury przed wywołaniem afterMove,
                            // żeby figura (np. Król przy roszadzie) wiedziała, na jakiej nowej pozycji się znajduje
                            this.selectedPiece.x = colIndex;
                            this.selectedPiece.y = rowIndex;

                            // Przeniesienie figury na planszy wizualnej i logicznej
                            square.piece = this.selectedPiece;
                            square.element.innerHTML = this.selectedPiece.render();
                            
                            this.selectedSquare.piece = null;
                            this.selectedSquare.element.innerHTML = ""; 
                            this.selectedSquare.element.style.backgroundColor = ""; 
                            
                            // Wywołanie afterMove z pełnym kontekstem (rząd, kolumna, plansza) dla roszady, wieży i pionków
                            if (typeof this.selectedPiece.afterMove === 'function') {
                                this.lastTwoStepPawn = this.selectedPiece.afterMove(rowIndex, colIndex, this.board);
                            } else {
                                this.lastTwoStepPawn = null;
                            }

                            // Sprawdzenie promocji pionka - delegowane do figury
                            if (typeof this.selectedPiece.canPromote === 'function' && 
                                this.selectedPiece.canPromote(rowIndex)) {
                                this.handlePromotion(square, rowIndex, colIndex, this.selectedPiece.color);
                            }
                            
                            // Reset zaznaczenia
                            this.selectedPiece = null;
                            this.selectedSquare = null;
                            this.selectedRow = null;
                            this.selectedCol = null;
                            
                        } else {
                            this.selectedSquare.element.style.backgroundColor = "";
                            this.selectedPiece = null;
                            this.selectedSquare = null;
                            this.selectedRow = null;
                            this.selectedCol = null;
                        }
                    }
                });
            });
        });
    }

    handlePromotion(square, row, col, color) {
        this.isPromoting = true;
        const modal = document.getElementById('promotion-modal');
        const optionsContainer = document.getElementById('promotion-options');
        optionsContainer.innerHTML = ''; // Czyścimy poprzednie ikony

        const prefix = color === 'white' ? 'w' : 'b';
        const availablePieces = [
            { PieceClass: Queen, letter: 'q' },
            { PieceClass: Rook, letter: 'r' },
            { PieceClass: Bishop, letter: 'b' },
            { PieceClass: Knight, letter: 'n' }
        ];

        availablePieces.forEach(({ PieceClass, letter }) => {
            const imgPath = `src/class/img/${prefix}${letter}.png`;
            const img = document.createElement('img');
            img.src = imgPath;

            img.addEventListener('click', () => {
                // Tworzymy wybraną figurę w miejscu pionka
                const promotedPiece = new PieceClass(col, row, color, imgPath);
                square.piece = promotedPiece;
                square.element.innerHTML = promotedPiece.render();

                // Zamykamy okienko i odblokowujemy grę
                modal.classList.add('hidden');
                this.isPromoting = false;
            });

            optionsContainer.appendChild(img);
        });

        modal.classList.remove('hidden');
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