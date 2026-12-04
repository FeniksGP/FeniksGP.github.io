import { Board } from './Board.js';
import { StandardPosition } from './StandardPosition.js';
import { Queen } from './pieces/Queen.js';
import { Rook } from './pieces/Rook.js';
import { Bishop } from './pieces/Bishop.js';
import { Knight } from './pieces/Knight.js';
import { isKingInCheck } from './CheckRules.js';

export class Game {
    constructor(containerId, positionStrategy = new StandardPosition()) {
        this.board = new Board(containerId);
        this.positionStrategy = positionStrategy;
        
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.selectedRow = null;
        this.selectedCol = null;
        
        this.lastTwoStepPawn = null; 
        this.isPromoting = false;
        
        this.checkedSquare = null; // Przechowuje referencję do pola z szachowanym królem

        this.setupPieces();
        this.initListeners();
    }

    setupPieces() {
        const pieces = this.positionStrategy.getInitialPieces();

        pieces.forEach(p => {
            let piece = new p.PieceClass(p.x, p.y, p.color, p.image);
            let square = this.board.squares[p.y][p.x];
            
            square.piece = piece;
            square.element.innerHTML = piece.render();
        });
    }

    // Symuluje ruch w pamięci, żeby sprawdzić, czy nie odsłania on własnego króla na szach
    isMoveSafe(piece, targetRow, targetCol) {
        const originalRow = piece.y;
        const originalCol = piece.x;
        const targetSquare = this.board.squares[targetRow][targetCol];
        const originalSquare = this.board.squares[originalRow][originalCol];
        
        const capturedPiece = targetSquare.piece;

        // Obsługa ewentualnego bicia w przelocie podczas symulacji
        let enPassantCapturedPiece = null;
        let enPassantSquare = null;
        if (typeof piece.isEnPassantMove === 'function' && piece.isEnPassantMove(targetCol, targetSquare)) {
            enPassantSquare = this.board.squares[originalRow][targetCol];
            enPassantCapturedPiece = enPassantSquare.piece;
            enPassantSquare.piece = null;
        }

        // Wykonujemy symulowany ruch tylko na logice (bez odświeżania HTML)
        targetSquare.piece = piece;
        originalSquare.piece = null;
        piece.x = targetCol;
        piece.y = targetRow;

        // Sprawdzamy, czy po takim ruchu nasz król jest w szachu
        const isSafe = !isKingInCheck(this.board, piece.color);

        // Cofamy symulację do stanu wyjściowego
        originalSquare.piece = piece;
        targetSquare.piece = capturedPiece;
        piece.x = originalCol;
        piece.y = originalRow;

        if (enPassantSquare) {
            enPassantSquare.piece = enPassantCapturedPiece;
        }

        return isSafe;
    }

    // Znajduje pozycję króla danego koloru i zwraca jego obiekt Square
    findKingSquare(color) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const square = this.board.squares[r][c];
                if (square.piece && square.piece.constructor.name === 'King' && square.piece.color === color) {
                    return square;
                }
            }
        }
        return null;
    }

    // Sprawdza stan szachu po wykonanym ruchu i aktualizuje czerwone podświetlenie
    updateCheckStatus() {
        // Najpierw zdejmujemy stare podświetlenie szachu
        if (this.checkedSquare) {
            this.checkedSquare.element.style.backgroundColor = "";
            this.checkedSquare = null;
        }

        // Sprawdzamy, czy którykolwiek król jest w szachu (sprawdzamy oba kolory)
        ['white', 'black'].forEach(color => {
            if (isKingInCheck(this.board, color)) {
                const kingSquare = this.findKingSquare(color);
                if (kingSquare) {
                    kingSquare.element.style.backgroundColor = "red";
                    this.checkedSquare = kingSquare;
                    console.log(`SZACH! Król (${color}) jest pod ostrzałem!`);
                }
            }
        });
    }

    initListeners() {
        this.board.squares.forEach((row, rowIndex) => {
            row.forEach((square, colIndex) => {
                square.element.addEventListener('click', () => {
                    if (this.isPromoting) return;
                    
                    // 1. Zaznaczanie figury
                    if (!this.selectedPiece && square.piece) {
                        this.selectedPiece = square.piece;
                        this.selectedSquare = square;
                        this.selectedRow = rowIndex;
                        this.selectedCol = colIndex;
                        
                        // Jeśli to nie jest pole szachowane, ustawiamy żółte tło. 
                        // Jeśli król stoi na szachu, priorytet może mieć czerwony (lub żółty ramkowy).
                        if (square !== this.checkedSquare) {
                            square.element.style.backgroundColor = "yellow";
                        }

                        // Pokazujemy kropki tylko dla ruchów legalnych ORAZ bezpiecznych dla króla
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
                    
                    // 2. Wykonanie ruchu
                    else if (this.selectedPiece) {
                        this.clearDots();

                        // Sprawdzamy, czy ruch jest zgodny z zasadami figury i nie naraża własnego króla
                        if (this.selectedPiece.isValidMove(rowIndex, colIndex, this.board, this.lastTwoStepPawn) &&
                            this.isMoveSafe(this.selectedPiece, rowIndex, colIndex)) {
                            
                            // Bicie w przelocie (en passant)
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

                            // Aktualizacja współrzędnych figury przed wywołaniem afterMove
                            this.selectedPiece.x = colIndex;
                            this.selectedPiece.y = rowIndex;

                            // Przywracamy domyślny kolor staremu polu (czyszcząc żółte zaznaczenie, ale dbając o szach)
                            if (this.selectedSquare === this.checkedSquare) {
                                this.selectedSquare.element.style.backgroundColor = "red";
                            } else {
                                this.selectedSquare.element.style.backgroundColor = "";
                            }

                            // Przeniesienie figury na planszy
                            square.piece = this.selectedPiece;
                            square.element.innerHTML = this.selectedPiece.render();
                            
                            this.selectedSquare.piece = null;
                            this.selectedSquare.element.innerHTML = ""; 
                            
                            // Wywołanie afterMove (roszada, flagi hasMoved, dwukrok pionka)
                            if (typeof this.selectedPiece.afterMove === 'function') {
                                this.lastTwoStepPawn = this.selectedPiece.afterMove(rowIndex, colIndex, this.board);
                            } else {
                                this.lastTwoStepPawn = null;
                            }

                            // Sprawdzenie promocji pionka
                            if (typeof this.selectedPiece.canPromote === 'function' && 
                                this.selectedPiece.canPromote(rowIndex)) {
                                this.handlePromotion(square, rowIndex, colIndex, this.selectedPiece.color);
                            }

                            // Aktualizujemy stan szachów i podświetlenia na planszy
                            this.updateCheckStatus();
                            
                            // Reset zaznaczenia
                            this.selectedPiece = null;
                            this.selectedSquare = null;
                            this.selectedRow = null;
                            this.selectedCol = null;
                            
                        } else {
                            if (this.selectedSquare !== this.checkedSquare) {
                                this.selectedSquare.element.style.backgroundColor = "";
                            }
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
        optionsContainer.innerHTML = '';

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
                const promotedPiece = new PieceClass(col, row, color, imgPath);
                square.piece = promotedPiece;
                square.element.innerHTML = promotedPiece.render();

                modal.classList.add('hidden');
                this.isPromoting = false;
                
                // Sprawdzamy szach po zakończeniu promocji
                this.updateCheckStatus();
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
    updateMaterialScore() {
    const values = {
        'Pawn': 1,
        'Knight': 3,
        'Bishop': 3,
        'Rook': 5,
        'Queen': 9,
        'King': 0
    };

    let whiteScore = 0;
    let blackScore = 0;

    // Przeszukujemy całą planszę i liczymy punkty
    this.board.squares.forEach(row => {
        row.forEach(square => {
            if (square.piece) {
                const pieceName = square.piece.constructor.name;
                const points = values[pieceName] || 0;
                
                if (square.piece.color === 'white') {
                    whiteScore += points;
                } else {
                    blackScore += points;
                }
            }
        });
    });

    // Obliczamy różnicę z perspektywy białych (lub ogólną)
    const diff = whiteScore - blackScore;
    const scoreElement = document.getElementById('material-score');
    
    if (scoreElement) {
        if (diff > 0) {
            scoreElement.innerText = `Białe z przodu: +${diff} pkt`;
            scoreElement.style.color = "#2e7d32"; // Delikatna zieleń dla białych
        } else if (diff < 0) {
            scoreElement.innerText = `Czarne z przodu: +${Math.abs(diff)} pkt`;
            scoreElement.style.color = "#c62828"; // Delikatna czerwień dla czarnych
        } else {
            scoreElement.innerText = `Bilans: Równowaga (0)`;
            scoreElement.style.color = "#333";
        }
    }
}
}