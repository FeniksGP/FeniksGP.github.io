// Pomocnicza funkcja sprawdzająca, czy konkretne pole (row, col) jest atakowane przez dany kolor
export function isSquareAttacked(row, col, board, attackerColor) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board.squares[r][c].piece;
            if (piece && piece.color === attackerColor) {
                // Specjalne sprawdzenie dla pionka (bije po skosie)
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

// Funkcja sprawdzająca, czy król danego koloru jest aktualnie w szachu
export function isKingInCheck(board, kingColor) {
    // 1. Znajdujemy pozycję króla danego koloru na planszy
    let kingRow = -1;
    let kingCol = -1;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board.squares[r][c].piece;
            if (piece && piece.constructor.name === 'King' && piece.color === kingColor) {
                kingRow = r;
                kingCol = c;
                break;
            }
        }
        if (kingRow !== -1) break;
    }

    if (kingRow === -1) return false; // Na wszelki wypadek (brak króla)

    // 2. Sprawdzamy, czy pole, na którym stoi król, jest atakowane przez przeciwnika
    const opponentColor = kingColor === 'white' ? 'black' : 'white';
    return isSquareAttacked(kingRow, kingCol, board, opponentColor);
}