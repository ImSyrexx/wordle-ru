# Wordle (Russian)

Classic Wordle for the M5Stack Cardputer running Bruce. Guess the hidden
5-letter Russian word in 6 tries.

## Features

- Built-in dictionary of Russian 5-letter words (baked into the script — edit
  the `WORDS` array).
- Custom 5×7 Cyrillic font, because Bruce's built-in font can't draw Cyrillic.
- On-screen letter picker: the Cardputer keyboard is Latin-only, so letters are
  entered by moving a cursor across the grid on the right.
- Standard Wordle coloring with correct handling of repeated letters:
  - **green** — letter is in the right spot;
  - **yellow** — letter is in the word but in the wrong spot;
  - **gray** — letter is not in the word.
- Tiles are revealed one by one, like the original.

## Controls

| Key | Action |
|-----|--------|
| `;` `,` `.` `/` (arrows) | move the cursor across the letter grid |
| `Enter` | pick a letter / press `<` (delete) or `OK` (submit) |
| `` ` `` | exit |

After a win or loss, press `Enter` to start a new game.

## Install

Copy `wordle_ru.js` to the Cardputer's storage and launch it from the Bruce
menu → Scripts. No SD card required.

## Configuration

- **Custom words:** edit the `WORDS` array at the top of the file. Words must be
  exactly 5 letters, uppercase, and use only letters from `ALPHA` (32 letters,
  no "Ё").
- **Tile / grid sizes:** constants `BX, BY, TW, TH, TG` (the board) and
  `PX, PY, PCOLS, PCW, PCH` (the letter picker).
