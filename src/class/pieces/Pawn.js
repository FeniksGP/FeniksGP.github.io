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
            if (rowDiff === direction && !targetSquare.piece) {
                return true;
            }
            if (this.y === startRow && rowDiff === direction * 2 && !targetSquare.piece) {
                const intermediateRow = this.y + direction;
                if (!board.squares[intermediateRow][this.x].piece) {
                    return true;
                }
            }
        }

        // 2. Standardowe bicie po skosie
        if (Math.abs(colDiff) === 1 && rowDiff === direction) {
            if (targetSquare.piece && targetSquare.piece.color !== this.color) {
                return true;
            }

            // 3. BICIE W PRZELOCIE (EN PASSANT)
            if (!targetSquare.piece && lastTwoStepPawn) {
                // Sprawdzamy czy obok nas stoi pionek, który wykonał skok o 2 pola w poprzedniej turze
                if (lastTwoStepPawn.color !== this.color &&
                    lastTwoStepPawn.y === this.y &&
                    lastTwoStepPawn.x === targetCol) {
                    return true;
                }
            }
        }

        return false;
    }

    showMoves() {}
    move() {}
}