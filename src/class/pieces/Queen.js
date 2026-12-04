import { Piece } from './Piece.js';

export class Queen extends Piece {
    constructor(x, y, color, image) {
        super(x, y, color, image);
    }

    isValidMove(targetRow, targetCol, board) {
        // 1. Sprawdzenie, czy to ruch w linii prostej (wieża) lub po skosie (goniec)
        const rowDiff = Math.abs(targetRow - this.y);
        const colDiff = Math.abs(targetCol - this.x);

        const isStraight = (this.x === targetCol || this.y === targetRow);
        const isDiagonal = (rowDiff === colDiff);

        if (!isStraight && !isDiagonal) {
            return false;
        }

        // Sprawdzenie, czy nie kliknięciew to samo pole
        if (this.x === targetCol && this.y === targetRow) {
            return false;
        }

        // 2. Sprawdzanie przeszkód na drodze (hetman nie może przeskakiwać)
        const stepRow = Math.sign(targetRow - this.y);
        const stepCol = Math.sign(targetCol - this.x);

        let currentRow = this.y + stepRow;
        let currentCol = this.x + stepCol;

        while (currentRow !== targetRow || currentCol !== targetCol) {
            if (board.squares[currentRow][currentCol].piece !== null) {
                return false; // Na drodze stoi przeszkoda
            }
            currentRow += stepRow;
            currentCol += stepCol;
        }

        // 3. Sprawdzenie pola docelowego
        const targetSquare = board.squares[targetRow][targetCol];
        if (!targetSquare.piece || targetSquare.piece.color !== this.color) {
            return true;
        }

        return false;
    }
}