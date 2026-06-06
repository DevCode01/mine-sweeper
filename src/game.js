/**
 * Mine Sweeper — pure JavaScript game engine
 * No dependencies, no frameworks, no AI.
 */

const DIFFICULTIES = {
  easy:   { rows: 9,  cols: 9,  mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard:   { rows: 16, cols: 30, mines: 99 },
};

class Minesweeper {
  constructor(difficulty = 'medium') {
    this.difficulty = difficulty;
    this.config = DIFFICULTIES[difficulty];
    this.board = [];
    this.rows = this.config.rows;
    this.cols = this.config.cols;
    this.totalMines = this.config.mines;
    this.flagCount = 0;
    this.revealedCount = 0;
    this.gameOver = false;
    this.firstClick = true;
    this.timer = 0;
    this.timerInterval = null;
  }

  /** Create a fresh board with no mines yet */
  initBoard() {
    this.board = [];
    for (let r = 0; r < this.rows; r++) {
      const row = [];
      for (let c = 0; c < this.cols; c++) {
        row.push({ mine: false, revealed: false, flagged: false, adjacent: 0 });
      }
      this.board.push(row);
    }
    this.flagCount = 0;
    this.revealedCount = 0;
    this.gameOver = false;
    this.firstClick = true;
    this.stopTimer();
    this.timer = 0;
  }

  /** Place mines avoiding the first-click cell and its neighbours */
  placeMines(safeRow, safeCol) {
    const safeSet = new Set();
    const safeZone = [
      [safeRow, safeCol],
      [safeRow - 1, safeCol - 1], [safeRow - 1, safeCol], [safeRow - 1, safeCol + 1],
      [safeRow, safeCol - 1],                     [safeRow, safeCol + 1],
      [safeRow + 1, safeCol - 1], [safeRow + 1, safeCol], [safeRow + 1, safeCol + 1],
    ];
    for (const [r, c] of safeZone) {
      if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
        safeSet.add(`${r},${c}`);
      }
    }

    const cells = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!safeSet.has(`${r},${c}`)) {
          cells.push([r, c]);
        }
      }
    }

    // Shuffle and pick mines
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }

    for (let i = 0; i < Math.min(this.totalMines, cells.length); i++) {
      const [r, c] = cells[i];
      this.board[r][c].mine = true;
    }

    // If we couldn't place all mines (unlikely for typical sizes), fill remaining
    let placed = Math.min(this.totalMines, cells.length);
    if (placed < this.totalMines) {
      for (let r = 0; r < this.rows && placed < this.totalMines; r++) {
        for (let c = 0; c < this.cols && placed < this.totalMines; c++) {
          if (!this.board[r][c].mine && !safeSet.has(`${r},${c}`)) {
            this.board[r][c].mine = true;
            placed++;
          }
        }
      }
    }

    this.totalMines = placed; // actual mine count
    this.calculateAdjacency();
  }

  /** Count adjacent mines for each cell */
  calculateAdjacency() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c].mine) continue;
        let count = 0;
        for (const [dr, dc] of this.neighbours(r, c)) {
          if (this.board[dr][dc].mine) count++;
        }
        this.board[r][c].adjacent = count;
      }
    }
  }

  *neighbours(r, c) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
          yield [nr, nc];
        }
      }
    }
  }

  /** Reveal a cell. Returns 'boom', 'win', or 'ok' */
  reveal(row, col) {
    if (this.gameOver) return 'ok';
    const cell = this.board[row][col];
    if (cell.revealed || cell.flagged) return 'ok';

    // First click: place mines safely
    if (this.firstClick) {
      this.placeMines(row, col);
      this.firstClick = false;
      this.startTimer();
    }

    if (cell.mine) {
      this.revealAllMines();
      this.gameOver = true;
      this.stopTimer();
      return 'boom';
    }

    this.floodFill(row, col);

    // Check win condition
    const safeCells = this.rows * this.cols - this.totalMines;
    if (this.revealedCount >= safeCells) {
      this.gameOver = true;
      this.stopTimer();
      this.flagAllMines();
      return 'win';
    }

    return 'ok';
  }

  /** BFS flood fill for cells with 0 adjacent mines */
  floodFill(row, col) {
    const queue = [[row, col]];
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      const cell = this.board[r][c];
      if (cell.revealed || cell.flagged || cell.mine) continue;
      cell.revealed = true;
      this.revealedCount++;
      if (cell.adjacent === 0) {
        for (const [nr, nc] of this.neighbours(r, c)) {
          if (!this.board[nr][nc].revealed) {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }

  /** Toggle flag on a cell */
  toggleFlag(row, col) {
    if (this.gameOver) return;
    const cell = this.board[row][col];
    if (cell.revealed) return;

    if (this.firstClick) {
      this.placeMines(row, col);
      this.firstClick = false;
      this.startTimer();
    }

    cell.flagged = !cell.flagged;
    this.flagCount += cell.flagged ? 1 : -1;
  }

  /** Reveal all mines on game over */
  revealAllMines() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c].mine) {
          this.board[r][c].revealed = true;
        }
      }
    }
  }

  /** Auto-flag remaining mines on win */
  flagAllMines() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c].mine && !this.board[r][c].flagged) {
          this.board[r][c].flagged = true;
          this.flagCount++;
        }
      }
    }
  }

  startTimer() {
    this.timer = 0;
    this.timerInterval = setInterval(() => {
      this.timer++;
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  getState() {
    return {
      board: this.board,
      rows: this.rows,
      cols: this.cols,
      totalMines: this.totalMines,
      flagCount: this.flagCount,
      revealedCount: this.revealedCount,
      gameOver: this.gameOver,
      won: this.gameOver && this.revealedCount >= this.rows * this.cols - this.totalMines,
      timer: this.timer,
    };
  }
}

// Export for both browser and Node
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Minesweeper;
}

/* ═══════════════════════════════════
   UI Controller — renders and manages the DOM
   ═══════════════════════════════════ */

const UI = {
  game: null,
  boardEl: null,
  mineCounterEl: null,
  timerEl: null,
  resetBtn: null,
  msgEl: null,
  mode: 'reveal',
  difficulty: 'medium',

  init() {
    this.boardEl = document.getElementById('board');
    this.mineCounterEl = document.getElementById('mine-counter');
    this.timerEl = document.getElementById('timer');
    this.resetBtn = document.getElementById('reset-btn');
    this.msgEl = document.getElementById('game-over-msg') || this.createMsgEl();

    // Event listeners
    this.resetBtn.addEventListener('click', () => this.newGame());

    document.querySelectorAll('input[name="mode"]').forEach(el => {
      el.addEventListener('change', () => { this.mode = el.value; });
    });

    document.getElementById('difficulty').addEventListener('change', (e) => {
      this.difficulty = e.target.value;
    });

    document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'r' || e.key === 'R') this.mode = 'reveal';
      if (e.key === 'f' || e.key === 'F') this.mode = 'flag';
    });

    this.newGame();
  },

  createMsgEl() {
    const el = document.createElement('div');
    el.id = 'game-over-msg';
    document.getElementById('game-container').after(el);
    return el;
  },

  newGame() {
    this.game = new Minesweeper(this.difficulty);
    this.game.initBoard();
    this.render();
    this.msgEl.textContent = '';
    this.msgEl.className = '';
  },

  render() {
    const state = this.game.getState();
    this.boardEl.innerHTML = '';
    this.boardEl.style.gridTemplateColumns = `repeat(${state.cols}, 32px)`;

    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = document.createElement('button');
        cell.className = 'cell';
        cell.dataset.row = r;
        cell.dataset.col = c;

        cell.addEventListener('click', () => this.onClick(r, c));
        cell.addEventListener('contextmenu', (e) => { e.preventDefault(); this.onRightClick(r, c); });

        this.boardEl.appendChild(cell);
      }
    }

    this.updateDisplay();
  },

  updateDisplay() {
    const state = this.game.getState();

    // Update cells
    const cells = this.boardEl.querySelectorAll('.cell');
    let idx = 0;
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cellData = state.board[r][c];
        const el = cells[idx++];
        el.className = 'cell';

        if (cellData.revealed) {
          el.classList.add('revealed');
          if (cellData.mine) {
            el.classList.add(state.gameOver && !state.won ? 'mine-exploded' : 'mine-shown');
            el.textContent = '💣';
          } else {
            const n = cellData.adjacent;
            el.classList.add(`n${n}`);
            el.textContent = n > 0 ? n : '';
          }
        } else if (cellData.flagged) {
          el.classList.add('flagged');
          // If game over and it's not actually a mine, show wrong flag
          if (state.gameOver && !cellData.mine) {
            el.textContent = '❌';
          } else {
            el.textContent = '🚩';
          }
        } else {
          el.textContent = '';
        }
      }
    }

    // Update counters
    this.mineCounterEl.textContent = String(state.totalMines - state.flagCount)
      .padStart(3, '0').slice(-3);
    this.timerEl.textContent = String(state.timer).padStart(3, '0').slice(-3);

    // Reset button face
    if (state.gameOver) {
      this.resetBtn.textContent = state.won ? '😎' : '💀';
      this.msgEl.textContent = state.won ? '🎉 You won!' : '💥 Game Over';
      this.msgEl.className = state.won ? 'win' : 'lose';
    } else {
      this.resetBtn.textContent = '🙂';
    }
  },

  onClick(row, col) {
    if (this.mode === 'flag') {
      this.game.toggleFlag(row, col);
    } else {
      const result = this.game.reveal(row, col);
      if (result === 'boom') {
        // Show the mine that exploded
        const state = this.game.getState();
        this.render();
        this.updateDisplay();
        return;
      }
    }
    this.updateDisplay();
  },

  onRightClick(row, col) {
    this.game.toggleFlag(row, col);
    this.updateDisplay();
  },
};

// Auto-start when DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => UI.init());
  } else {
    UI.init();
  }
}
