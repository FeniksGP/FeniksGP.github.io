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

        // 2. Bicie po skosie (standardowe lub en passant)
        if (Math.abs(colDiff) === 1 && rowDiff === direction) {
            
            // A) Standardowe bicie (na polu stoi figura przeciwnika)
            if (targetSquare.piece && targetSquare.piece.color !== this.color) {
                return true;
            }

            // B) Bicie w przelocie (en passant) - pole jest puste, ale pasuje lastTwoStepPawn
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

    showMoves() {}
    move() {}
}