import { Piece } from './Piece.js';

export class Knight extends Piece {
    constructor(x, y, color, image) {
        super(x, y, color, image);
    }

    isValidMove(targetRow, targetCol, board) {
        const rowDiff = Math.abs(targetRow - this.y);
        const colDiff = Math.abs(targetCol - this.x);

        // 1. Sprawdzenie, czy ruch ma kształt litery "L" (2+1 lub 1+2)
        const isLShape = (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
        if (!isLShape) {
            return false;
        }

        // 2. Sprawdzenie pola docelowego (puste lub wróg)
        const targetSquare = board.squares[targetRow][targetCol];
        if (!targetSquare.piece || targetSquare.piece.color !== this.color) {
            return true;
        }

        // Jeśli stoi tam nasza własna figura -> ruch nielegalny
        return false;
    }
}