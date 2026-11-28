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

            // --- SPRAWDZENIE EN PASSANT Z LOGAMI ---
            if (!targetSquare.piece && lastTwoStepPawn) {
                console.log("Test En Passant:", {
                    'lastTwoStepPawn': lastTwoStepPawn,
                    'kolor przeciwnika OK?': lastTwoStepPawn.color !== this.color,
                    'ten sam rząd (y)?': lastTwoStepPawn.y === this.y,
                    'ta sama kolumna (x)?': lastTwoStepPawn.x === targetCol
                });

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