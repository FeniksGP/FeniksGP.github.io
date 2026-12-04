import { Piece } from './Piece.js';

export class Bishop extends Piece {
    constructor(x, y, color, image) {
        super(x, y, color, image);
    }

    isValidMove(targetRow, targetCol, board) {
        // 1. Sprawdzenie, czy nie kliknęliśmy w pole, na którym goniec już stoi
        if (this.x === targetCol && this.y === targetRow) {
            return false;
        }

        // 2. Sprawdzenie, czy ruch odbywa się idealnie po skosie (przekątnej)
        // Na przekątnej zmiana w pionie (rowDiff) musi być równa zmianie w poziomie (colDiff)
        const rowDiff = Math.abs(targetRow - this.y);
        const colDiff = Math.abs(targetCol - this.x);

        if (rowDiff !== colDiff) {
            return false;
        }

        // 3. Sprawdzanie przeszkód na drodze (goniec nie może przeskakiwać innych figur)
        // Ustalamy kierunek po skosie: (1, 1), (1, -1), (-1, 1) lub (-1, -1)
        const stepRow = Math.sign(targetRow - this.y);
        const stepCol = Math.sign(targetCol - this.x);

        let currentRow = this.y + stepRow;
        let currentCol = this.x + stepCol;

        // Idziemy po skosie pole po polu aż do pola docelowego
        while (currentRow !== targetRow || currentCol !== targetCol) {
            if (board.squares[currentRow][currentCol].piece !== null) {
                // Na drodze stoi jakaś figura - ruch zablokowany!
                return false;
            }
            currentRow += stepRow;
            currentCol += stepCol;
        }

        // 4. Sprawdzenie pola docelowego (czy jest puste, czy stoi na nim wróg)
        const targetSquare = board.squares[targetRow][targetCol];
        
        // Jeśli pole jest puste LUB stoi na nim figura innego koloru (bicie) -> ruch poprawny!
        if (!targetSquare.piece || targetSquare.piece.color !== this.color) {
            return true;
        }

        // W przeciwnym razie (stoi tam nasza własna figura) -> ruch nielegalny
        return false;
    }
}