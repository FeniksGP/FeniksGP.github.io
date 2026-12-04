import { Piece } from './Piece.js';
import { isSquareAttacked } from '../CheckRules.js'; 
// Pomocnicza funkcja sprawdzająca, czy pole (row, col) jest atakowane przez dany kolor
function isSquareAttacked(row, col, board, attackerColor) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board.squares[r][c].piece;
            if (piece && piece.color === attackerColor) {
                // Specjalne sprawdzenie dla pionka (bije po skosie, nawet gdy pole jest puste)
                if (piece.constructor.name === 'Pawn') {
                    const direction = piece.color === 'white' ? -1 : 1;
                    const rowDiff = row - piece.y;
                    const colDiff = Math.abs(col - piece.x);
                    if (rowDiff === direction && colDiff === 1) {
                        return true;
                    }
                } 
                // Dla pozostałych figur pytamy o ich isValidMove
                else {
                    if (piece.isValidMove(row, col, board, null)) {
                        return true;
                    }
                }
            }
        }
    }
    return false;
}

export class King extends Piece {
    constructor(x, y, color, image) {
        super(x, y, color, image);
        this.hasMoved = false; // Flaga niezbędna do roszady
    }

    isValidMove(targetRow, targetCol, board) {
        const rowDiff = Math.abs(targetRow - this.y);
        const colDiff = Math.abs(targetCol - this.x);
        const opponentColor = this.color === 'white' ? 'black' : 'white';

        // 1. Zwykły ruch króla: o 1 pole w dowolnym kierunku
        if (rowDiff <= 1 && colDiff <= 1) {
            if (rowDiff === 0 && colDiff === 0) return false;

            const targetSquare = board.squares[targetRow][targetCol];
            if (!targetSquare.piece || targetSquare.piece.color !== this.color) {
                // Król nie może wejść na pole atakowane przez przeciwnika
                if (isSquareAttacked(targetRow, targetCol, board, opponentColor)) {
                    return false;
                }
                return true;
            }
        }

        // 2. Roszada (Castling)
        if (!this.hasMoved && rowDiff === 0 && colDiff === 2) {
            // Król nie może robić roszady, jeśli aktualnie jest w szachu
            if (isSquareAttacked(this.y, this.x, board, opponentColor)) {
                return false;
            }

            const rookCol = targetCol > this.x ? 7 : 0; 
            const rookSquare = board.squares[this.y][rookCol];

            // Sprawdzamy czy na pozycji wieży stoi wieża i czy się nie ruszyła
            if (rookSquare.piece && 
                rookSquare.piece.constructor.name === 'Rook' && 
                !rookSquare.piece.hasMoved) {

                // Sprawdzamy, czy pola pomiędzy królem a wieżą są puste
                const step = Math.sign(targetCol - this.x);
                let currentCol = this.x + step;

                while (currentCol !== rookCol) {
                    if (board.squares[this.y][currentCol].piece !== null) {
                        return false; 
                    }
                    currentCol += step;
                }

                // Sprawdzamy, czy pole, przez które król "przechodzi", nie jest bite
                const passingCol = this.x + step;
                if (isSquareAttacked(this.y, passingCol, board, opponentColor)) {
                    return false; 
                }

                // Sprawdzamy pole docelowe króla
                if (isSquareAttacked(targetRow, targetCol, board, opponentColor)) {
                    return false; 
                }

                return true; 
            }
        }

        return false;
    }

    // Metoda wywoływana automatycznie przez Game.js po wykonaniu ruchu
   afterMove(targetRow, targetCol, board) {
        this.hasMoved = true;
        console.log("Król wykonał ruch. Jego nowa kolumna (this.x):", this.x);

        // Jeśli król wykonał ruch roszady
        if (this.x === 6 || this.x === 2) {
            console.log("Wykryto warunek roszady! Przesuwam wieżę...");
            const isKingside = this.x === 6;
            const rookOldCol = isKingside ? 7 : 0;
            const rookNewCol = isKingside ? 5 : 3;

            const rookSquareOld = board.squares[this.y][rookOldCol];
            const rookSquareNew = board.squares[this.y][rookNewCol];

            const rook = rookSquareOld.piece;
            if (rook) {
                rookSquareOld.piece = null;
                rookSquareOld.element.innerHTML = "";

                rookSquareNew.piece = rook;
                rookSquareNew.element.innerHTML = rook.render();
                rook.x = rookNewCol;
                rook.y = this.y;
                rook.hasMoved = true;
                console.log("Wieża została pomyślnie przestawiona!");
            } else {
                console.log("BŁĄD: Nie znaleziono wieży na starej pozycji:", rookOldCol);
            }
        }

        return null;
    }
}