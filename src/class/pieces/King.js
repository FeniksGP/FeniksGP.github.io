import { Piece } from './Piece.js';

export class King extends Piece {
    constructor(x, y, color, image) {
        super(x, y, color, image);
        this.hasMoved = false;
    }

    isValidMove(targetRow, targetCol, board) {
        const rowDiff = Math.abs(targetRow - this.y);
        const colDiff = Math.abs(targetCol - this.x);
        const opponentColor = this.color === 'white' ? 'black' : 'white';

        // 1. Zwykły ruch króla (o 1 pole w dowolnym kierunku)
        if (rowDiff <= 1 && colDiff <= 1) {
            if (rowDiff === 0 && colDiff === 0) return false;

            const targetSquare = board.squares[targetRow][targetCol];
            if (!targetSquare.piece || targetSquare.piece.color !== this.color) {
                // Sprawdzamy, czy pole docelowe nie jest atakowane (król nie może wejść w szach)
                if (isSquareAttacked(targetRow, targetCol, board, opponentColor)) {
                    return false;
                }
                return true;
            }
        }

        // 2. ROSZADA (Castling)
        // Król nie ruszył się i rusza się o 2 pola w poziomie w tym samym rzędzie
        if (!this.hasMoved && rowDiff === 0 && colDiff === 2) {
            // Król nie może robić roszady, jeśli aktualnie jest w szachu!
            if (isSquareAttacked(this.y, this.x, board, opponentColor)) {
                return false;
            }

            const rookCol = targetCol > this.x ? 7 : 0; // Wieża po prawej (7) lub po lewej (0)
            const rookSquare = board.squares[this.y][rookCol];

            // Sprawdzamy, czy na odpowiedniej pozycji stoi wieża i czy się nie ruszyła
            if (rookSquare.piece && 
                rookSquare.piece.constructor.name === 'Rook' && 
                !rookSquare.piece.hasMoved) {

                // Sprawdzamy, czy pola pomiędzy królem a wieżą są puste
                const step = Math.sign(targetCol - this.x);
                let currentCol = this.x + step;

                while (currentCol !== rookCol) {
                    if (board.squares[this.y][currentCol].piece !== null) {
                        return false; // Przeszkoda między królem a wieżą
                    }
                    currentCol += step;
                }

                // Sprawdzamy, czy pole, przez które król "przechodzi", nie jest bite
                const passingCol = this.x + step;
                if (isSquareAttacked(this.y, passingCol, board, opponentColor)) {
                    return false; // Pole pośrednie jest atakowane!
                }

                // Sprawdzamy pole docelowe króla
                if (isSquareAttacked(targetRow, targetCol, board, opponentColor)) {
                    return false; // Pole docelowe jest atakowane!
                }

                return true; // Wszystkie warunki roszady spełnione!
            }
        }

        return false;
    }

    afterMove(targetRow, targetCol, board) {
        this.hasMoved = true;

        // --- DODATEK DO ROSZADY: Fizyczne przestawienie wieży ---
        // Jeśli ruch był roszadą (przesunięcie o 2 pola w poziomie)
        const colDiff = Math.abs(targetCol - this.x);
        if (colDiff === 2) {
            const isKingside = targetCol > this.x;
            const rookOldCol = isKingside ? 7 : 0;
            const rookNewCol = isKingside ? targetCol - 1 : targetCol + 1;

            const rookSquareOld = board.squares[this.y][rookOldCol];
            const rookSquareNew = board.squares[this.y][rookNewCol];

            // Przenosimy wieżę
            const rook = rookSquareOld.piece;
            rookSquareOld.piece = null;
            rookSquareOld.element.innerHTML = "";

            rookSquareNew.piece = rook;
            rookSquareNew.element.innerHTML = rook.render();
            rook.x = rookNewCol;
            rook.y = this.y;
            rook.hasMoved = true;
        }

        return null;
    }
}