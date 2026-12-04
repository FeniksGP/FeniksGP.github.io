import { Piece } from './Piece.js';

export class Pawn extends Piece {
    constructor(x, y, color, image) {
        super(x, y, color, image);
    }

    isValidMove(targetRow, targetCol, board, lastTwoStepPawn) {
        const direction = this.color === 'white' ? -1 : 1;
        const startRow = this.color === 'white' ? 6 : 1;

        const rowDiff = targetRow - this.y;
        const colDiff = targetCol - this.x;

        const targetSquare = board.squares[targetRow][targetCol];

        // 1. Ruch w przód (bez bicia)
        if (colDiff === 0) {
            if (rowDiff === direction && !targetSquare.piece) return true;
            if (this.y === startRow && rowDiff === direction * 2 && !targetSquare.piece) {
                const intermediateRow = this.y + direction;
                if (!board.squares[intermediateRow][this.x].piece) return true;
            }
        }

        // 2. Bicie po skosie
        if (Math.abs(colDiff) === 1 && rowDiff === direction) {
            if (targetSquare.piece && targetSquare.piece.color !== this.color) {
                return true;
            }

            // --- SPRAWDZENIE EN PASSANT ---
            if (!targetSquare.piece && lastTwoStepPawn) {
                if (lastTwoStepPawn.color !== this.color &&
                    lastTwoStepPawn.y === this.y &&
                    lastTwoStepPawn.x === targetCol) {
                    return true;
                }
            }
        }

        return false;
    }

    // --- NOWE METODY POMOCNICZE (Przeniesione z Game.js) ---

    // 1. Sprawdzenie czy pionek dotarł do końca planszy (promocja)
    canPromote(targetRow) {
        return (this.color === 'white' && targetRow === 0) || 
               (this.color === 'black' && targetRow === 7);
    }

    // 2. Sprawdzenie czy ruch to bicie w przelocie (en passant)
    isEnPassantMove(targetCol, targetSquare) {
        return this.x !== targetCol && !targetSquare.piece;
    }

    // 3. Akcja po wykonaniu ruchu (np. zwrócenie informacji o skoku o 2 pola)
    afterMove(targetRow) {
        if (Math.abs(targetRow - this.y) === 2) {
            return this; // Zwracamy ten pionek jako ostatni, który wykonał podwójny skok
        }
        return null;
    }

    showMoves() {}
    move() {}
}