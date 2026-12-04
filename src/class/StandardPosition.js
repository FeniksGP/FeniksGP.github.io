import { Pawn } from './pieces/Pawn.js';
import { Rook } from './pieces/Rook.js';
import { Knight } from './pieces/Knight.js';
import { Bishop } from './pieces/Bishop.js';
import { Queen } from './pieces/Queen.js';
import { King } from './pieces/King.js';

export class StandardPosition {
    getInitialPieces() {
        const pieces = [];
        const backRow = [Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook];

        // 1. Czarne figury bazowe (rząd 0)
        backRow.forEach((PieceClass, col) => {
            const letter = this.getPieceLetter(PieceClass);
            pieces.push({
                PieceClass,
                x: col,
                y: 0,
                color: 'black',
                image: `src/class/img/b${letter}.png`
            });
        });

        // 2. Czarne pionki (rząd 1)
        for (let col = 0; col < 8; col++) {
            pieces.push({
                PieceClass: Pawn,
                x: col,
                y: 1,
                color: 'black',
                image: `src/class/img/bp.png`
            });
        }

        // 3. Białe pionki (rząd 6)
        for (let col = 0; col < 8; col++) {
            pieces.push({
                PieceClass: Pawn,
                x: col,
                y: 6,
                color: 'white',
                image: `src/class/img/wp.png`
            });
        }

        // 4. Białe figury bazowe (rząd 7)
        backRow.forEach((PieceClass, col) => {
            const letter = this.getPieceLetter(PieceClass);
            pieces.push({
                PieceClass,
                x: col,
                y: 7,
                color: 'white',
                image: `src/class/img/w${letter}.png`
            });
        });

        return pieces;
    }

    getPieceLetter(PieceClass) {
        const name = PieceClass.name.toLowerCase();
        if (name === 'knight') return 'n';
        if (name === 'rook') return 'r';
        if (name === 'bishop') return 'b';
        if (name === 'queen') return 'q';
        if (name === 'king') return 'k';
        return 'p';
    }
}