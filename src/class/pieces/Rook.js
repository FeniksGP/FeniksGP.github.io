import { Piece } from './Piece.js';

export class Rook extends Piece {
    constructor(x, y, color, image) {
        super(x, y, color, image);
        // Flaga potrzebna później do roszady - na starcie wieża się jeszcze nie ruszyła
        this.hasMoved = false; 
    }

    isValidMove(targetRow, targetCol, board) {
        // 1. Sprawdzenie, czy ruch odbywa się wyłącznie w linii prostej (pionowo lub poziomo)
        // Jeśli zmienia się jednocześnie rząd i kolumna, ruch jest na skos (nielegalny dla wieży)
        if (this.x !== targetCol && this.y !== targetRow) {
            return false;
        }

        // 2. Sprawdzenie, czy nie kliknęliśmy w pole, na którym wieża już stoi
        if (this.x === targetCol && this.y === targetRow) {
            return false;
        }

        // 3. Sprawdzanie przeszkód na drodze (wieża nie może przeskakiwać innych figur)
        // Ustalamy kierunek kroku: 1 (w prawo/w dół), -1 (w lewo/w górę) lub 0 (bez zmian w tej osi)
        const stepRow = Math.sign(targetRow - this.y);
        const stepCol = Math.sign(targetCol - this.x);

        let currentRow = this.y + stepRow;
        let currentCol = this.x + stepCol;

        // Idziemy pole po polu aż do pola docelowego (ale go nie sprawdzamy w tej pętli)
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

        // W przeciwnym razie (na polu stoi nasza własna figura) -> ruch nielegalny
        return false;
    }

    // Metoda wywoływana automatycznie przez Game.js po wykonaniu ruchu
    afterMove() {
        this.hasMoved = true; // Zapisujemy, że wieża wykonała już ruch (blokuje roszadę)
        return null; // Zwracamy null, bo wieża nie robi skoku o 2 pola jak pionek (lastTwoStepPawn)
    }
}