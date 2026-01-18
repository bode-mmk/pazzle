class PuzzleGame {
    constructor() {
        this.gridSize = 5;
        this.board = [];
        this.gameStarted = false;
        this.currentMode = 'black';
        this.history = [];

        this.initElements();
        this.initBoard();
        this.attachEventListeners();
    }

    initElements() {
        this.boardElement = document.getElementById('board');
        this.historyElement = document.getElementById('history');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.blackBtn = document.getElementById('blackBtn');
        this.pinkBtn = document.getElementById('pinkBtn');
        this.blueBtn = document.getElementById('blueBtn');
    }

    initBoard() {
        this.board = [];
        this.boardElement.innerHTML = '';

        for (let row = 0; row < this.gridSize; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.gridSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell black';
                cell.dataset.row = row;
                cell.dataset.col = col;

                this.board[row][col] = {
                    state: 'black',
                    disabled: false,
                    element: cell
                };

                this.boardElement.appendChild(cell);
            }
        }
    }

    attachEventListeners() {
        this.boardElement.addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                this.handleCellClick(e.target);
            }
        });

        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());

        this.blackBtn.addEventListener('click', () => this.setMode('black'));
        this.pinkBtn.addEventListener('click', () => this.setMode('pink'));
        this.blueBtn.addEventListener('click', () => this.setMode('blue'));
    }

    setMode(mode) {
        if (this.gameStarted) return;

        this.currentMode = mode;

        [this.blackBtn, this.pinkBtn, this.blueBtn].forEach(btn => {
            btn.classList.remove('active');
        });

        if (mode === 'black') this.blackBtn.classList.add('active');
        if (mode === 'pink') this.pinkBtn.classList.add('active');
        if (mode === 'blue') this.blueBtn.classList.add('active');
    }

    handleCellClick(cellElement) {
        const row = parseInt(cellElement.dataset.row);
        const col = parseInt(cellElement.dataset.col);

        if (!this.gameStarted) {
            this.setupCell(row, col);
        } else {
            this.playMove(row, col);
        }
    }

    setupCell(row, col) {
        const cell = this.board[row][col];

        if (this.currentMode === 'black') {
            cell.state = 'black';
            cell.disabled = true;
            cell.element.className = 'cell black disabled';
        } else {
            cell.state = this.currentMode;
            cell.disabled = false;
            cell.element.className = `cell ${this.currentMode}`;
        }
    }

    playMove(row, col) {
        const cell = this.board[row][col];

        if (cell.disabled) {
            return;
        }

        const affectedCells = this.getAffectedCells(row, col);
        const beforeState = this.getBoardStateString();

        affectedCells.forEach(({ r, c }) => {
            const targetCell = this.board[r][c];
            if (!targetCell.disabled) {
                this.toggleCell(r, c);
            }
        });

        const afterState = this.getBoardStateString();
        this.addHistory(row, col, beforeState, afterState);
    }

    getAffectedCells(row, col) {
        const cells = [];

        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const r = row + dr;
                const c = col + dc;

                if (r >= 0 && r < this.gridSize && c >= 0 && c < this.gridSize) {
                    cells.push({ r, c });
                }
            }
        }

        return cells;
    }

    toggleCell(row, col) {
        const cell = this.board[row][col];

        if (cell.state === 'pink') {
            cell.state = 'blue';
            cell.element.className = 'cell blue';
        } else if (cell.state === 'blue') {
            cell.state = 'pink';
            cell.element.className = 'cell pink';
        }
    }

    getBoardStateString() {
        let state = '';
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const cell = this.board[row][col];
                if (cell.disabled) {
                    state += '■';
                } else if (cell.state === 'pink') {
                    state += 'P';
                } else if (cell.state === 'blue') {
                    state += 'B';
                } else {
                    state += '・';
                }
            }
            state += '\n';
        }
        return state;
    }

    addHistory(row, col, beforeState, afterState) {
        this.history.push({ row, col, beforeState, afterState, time: new Date() });

        const entry = document.createElement('div');
        entry.className = 'history-entry';
        entry.innerHTML = `
            <strong>クリック位置:</strong> (${row + 1}, ${col + 1})<br>
            <strong>変更前:</strong><br><pre style="margin: 5px 0; font-size: 12px;">${beforeState}</pre>
            <strong>変更後:</strong><br><pre style="margin: 5px 0; font-size: 12px;">${afterState}</pre>
        `;

        this.historyElement.appendChild(entry);
        this.historyElement.scrollTop = this.historyElement.scrollHeight;
    }

    startGame() {
        this.gameStarted = true;
        this.startBtn.disabled = true;

        [this.blackBtn, this.pinkBtn, this.blueBtn].forEach(btn => {
            btn.disabled = true;
            btn.style.opacity = '0.5';
            btn.style.cursor = 'not-allowed';
        });

        this.addHistory(-1, -1, 'ゲーム開始', this.getBoardStateString());
    }

    resetGame() {
        this.gameStarted = false;
        this.currentMode = 'black';
        this.history = [];

        this.initBoard();
        this.historyElement.innerHTML = '';
        this.startBtn.disabled = false;

        [this.blackBtn, this.pinkBtn, this.blueBtn].forEach(btn => {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.classList.remove('active');
        });

        this.blackBtn.classList.add('active');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PuzzleGame();
});
