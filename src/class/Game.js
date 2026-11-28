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
        this.selectedRow = null;
        this.selectedCol = null;
        
        this.lastTwoStepPawn = null; 
        this.isPromoting = false; // Blokada planszy podczas wyboru figury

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

        this.setupRow(0, 'black', backRowPieces, 'b');

        for (let col = 0; col < 8; col++) {
            let blackPawn = new Pawn(col, 1, 'black', 'src/class/img/bp.png');
            let square = this.board.squares[1][col];
            square.piece = blackPawn;
            square.element.innerHTML = blackPawn.render();
        }

        for (let col = 0; col < 8; col++) {
            let whitePawn = new Pawn(col, 6, 'white', 'src/class/img/wp.png');
            let square = this.board.squares[6][col];
            square.piece = whitePawn;
            square.element.innerHTML = whitePawn.render();
        }

        this.setupRow(7, 'white', backRowPieces, 'w');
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
                            
                            // Zapisanie skoku o 2 pola
                            if (this.selectedPiece.constructor.name === 'Pawn' && Math.abs(rowIndex - this.selectedRow) === 2) {
                                this.lastTwoStepPawn = this.selectedPiece;
                            } else {
                                this.lastTwoStepPawn = null;
                            }

                            // Aktualizacja współrzędnych
                            this.selectedPiece.x = colIndex;
                            this.selectedPiece.y = rowIndex;

                            // --- SPRAWDZENIE PROMOCJI PIONKA ---
                            const isPawn = this.selectedPiece.constructor.name === 'Pawn';
                            const reachedEnd = (this.selectedPiece.color === 'white' && rowIndex === 0) ||
                                               (this.selectedPiece.color === 'black' && rowIndex === 7);

                            if (isPawn && reachedEnd) {
                                this.handlePromotion(square, rowIndex, colIndex, this.selectedPiece.color);
                            }
                            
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