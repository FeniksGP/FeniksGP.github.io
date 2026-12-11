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

        // 1. Forward movement (without capturing)
        if (colDiff === 0) {
            if (rowDiff === direction && !targetSquare.piece) return true;
            if (this.y === startRow && rowDiff === direction * 2 && !targetSquare.piece) {
                const intermediateRow = this.y + direction;
                if (!board.squares[intermediateRow][this.x].piece) return true;
            }
        }

        // 2. Diagonal capture
        if (Math.abs(colDiff) === 1 && rowDiff === direction) {
            if (targetSquare.piece && targetSquare.piece.color !== this.color) {
                return true;
            }

            // --- EN PASSANT CHECK ---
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

    // --- HELPER METHODS ---

    // 1. Check if the pawn reached the back rank (promotion)
    canPromote(targetRow) {
        return (this.color === 'white' && targetRow === 0) ||
               (this.color === 'black' && targetRow === 7);
    }

    // 2. Check if the move is an en passant capture
    isEnPassantMove(targetCol, targetSquare) {
        return this.x !== targetCol && !targetSquare.piece;
    }

    // 3. Post-move action (return this pawn if it moved two squares forward)
    afterMove(targetRow, startRow) {
        if (Math.abs(targetRow - startRow) === 2) {
            return this;
        }
        return null;
    }

    showMoves() {}
    move() {}
}