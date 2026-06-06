# 💣 Mine Sweeper

A classic Minesweeper game built with vanilla HTML, CSS, and JavaScript. No frameworks, no dependencies — just clean, functional code.

## Features

- **Three difficulty levels**: Easy (9×9, 10 mines), Medium (16×16, 40 mines), Hard (30×16, 99 mines)
- **First-click safe**: You'll never lose on the first move
- **Flood fill**: Revealing an empty cell automatically uncovers all adjacent safe cells
- **Flag mode**: Right-click or toggle flag mode to mark suspected mines 🚩
- **Keyboard shortcuts**: Press `R` for reveal mode, `F` for flag mode
- **Live timer**: Tracks your solving time
- **Mine counter**: Shows remaining mines (total − flags placed)
- **Win detection**: Auto-flags all mines when you win
- **Responsive design**: Works on desktop and mobile

## How to Play

1. **Open** `index.html` in any modern browser
2. **Click** a cell to reveal it
3. **Right-click** (or use flag mode) to place a flag on suspected mines
4. **Numbers** tell you how many mines are adjacent to that cell
5. **Clear** all safe cells to win!

## Getting Started

```bash
git clone https://github.com/DevCode01/mine-sweeper.git
cd mine-sweeper
open index.html   # or double-click in your file manager
```

No build tools, no server, no `npm install` — just open and play.

## Project Structure

```
mine-sweeper/
├── index.html       # Entry point
├── src/
│   ├── game.js      # Game engine + UI controller
│   └── style.css    # Dark-themed styles
├── .gitignore
└── README.md
```

## Difficulty Reference

| Level  | Grid   | Mines | Time |
|--------|--------|-------|------|
| Easy   | 9×9    | 10    | ~1 min  |
| Medium | 16×16  | 40    | ~5 min  |
| Hard   | 30×16  | 99    | ~15 min |

## License

MIT
