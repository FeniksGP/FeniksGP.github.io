# EnChess

EnChess is a chess game for two players that runs in the web browser. Both players use the same computer. It is built with plain HTML, CSS and JavaScript, without any frameworks, and has a winter theme with falling snow.

**Open the game:** https://feniksgp.github.io/

## Features

- Movement rules for all six chess pieces
- Special moves: castling, en passant and pawn promotion
- Check (the king's square turns red), checkmate and stalemate
- Turns, starting with White
- Dots that show the legal moves of the selected piece
- A chess clock for each player
- Captured pieces shown beside the board
- Piece value advantage (for example `+3`) for the player who is ahead

## How to play

1. Click **Play**, then **Play locally**.
2. White moves first. Click one of your pieces. Its square turns yellow and dots show where it can move.
3. Click a square with a dot to move. If you click any other square, the selection is cancelled, and you can choose again.
4. Players take turns until the game ends.
5. Click **Powrót do menu** (Back to menu) to return to the main menu.

### How the game ends

The messages in the game are currently in Polish.

| Message | Meaning |
|---|---|
| Szach-mat! | Checkmate. The player who gave checkmate wins. |
| Pat! | Stalemate. The game is a draw. |
| Koniec czasu! | Time is up. The other player wins. |
| Remis (brak materiału) | Time is up, but the opponent does not have enough pieces to checkmate, so it is a draw. |

### Piece values

| Pawn | Knight | Bishop | Rook | Queen |
|---|---|---|---|---|
| 1 | 3 | 3 | 5 | 9 |

## Project structure

```
index.html          Page layout and pop-up windows
main.js             Starts a game and returns to the menu
style.css           Main styles
src/class/          Game logic: board, turns, clock, check rules
src/class/pieces/   One class for each chess piece
src/class/img/      Piece images
src/tags/           Custom HTML elements: menu and snow effect
src/css/            Theme colours and element styles
```

## Current limitations

- Online play is not available yet.
- Theme options in the settings are not available yet.
- The clock is set to 30 seconds per player for testing.
- A normal king move to the `c` or `g` column can wrongly move another piece as if the player were castling.
- Draws by repetition or by the fifty-move rule are not detected.
