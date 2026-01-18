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
        const beforeState = this.getBoardState();

        affectedCells.forEach(({ r, c }) => {
            const targetCell = this.board[r][c];
            if (!targetCell.disabled) {
                this.toggleCell(r, c);
            }
        });

        const afterState = this.getBoardState();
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

    getBoardState() {
        const state = [];
        for (let row = 0; row < this.gridSize; row++) {
            state[row] = [];
            for (let col = 0; col < this.gridSize; col++) {
                const cell = this.board[row][col];
                state[row][col] = {
                    state: cell.state,
                    disabled: cell.disabled
                };
            }
        }
        return state;
    }

    createBoardHTML(boardState, clickedRow = -1, clickedCol = -1) {
        const boardDiv = document.createElement('div');
        boardDiv.className = 'history-board';

        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const cell = document.createElement('div');
                const cellData = boardState[row][col];
                cell.className = `history-cell ${cellData.state}`;
                if (cellData.disabled) {
                    cell.classList.add('disabled');
                }
                if (row === clickedRow && col === clickedCol) {
                    cell.classList.add('clicked');
                }
                boardDiv.appendChild(cell);
            }
        }

        return boardDiv;
    }

    addHistory(row, col, beforeState, afterState) {
        this.history.push({ row, col, beforeState, afterState, time: new Date() });

        const entry = document.createElement('div');
        entry.className = 'history-entry';

        if (row === -1 && col === -1) {
            const clickInfo = document.createElement('div');
            clickInfo.className = 'history-click-info';
            clickInfo.textContent = 'ゲーム開始';
            entry.appendChild(clickInfo);

            const boardContainer = document.createElement('div');
            boardContainer.className = 'history-boards';

            const afterContainer = document.createElement('div');
            afterContainer.className = 'history-board-container';
            const afterLabel = document.createElement('div');
            afterLabel.className = 'history-board-label';
            afterLabel.textContent = '初期状態:';
            afterContainer.appendChild(afterLabel);
            afterContainer.appendChild(this.createBoardHTML(afterState));
            boardContainer.appendChild(afterContainer);

            entry.appendChild(boardContainer);
        } else {
            const clickInfo = document.createElement('div');
            clickInfo.className = 'history-click-info';
            clickInfo.textContent = `クリック位置: (${row + 1}, ${col + 1})`;
            entry.appendChild(clickInfo);

            const boardsContainer = document.createElement('div');
            boardsContainer.className = 'history-boards';

            const beforeContainer = document.createElement('div');
            beforeContainer.className = 'history-board-container';
            const beforeLabel = document.createElement('div');
            beforeLabel.className = 'history-board-label';
            beforeLabel.textContent = '変更前:';
            beforeContainer.appendChild(beforeLabel);
            beforeContainer.appendChild(this.createBoardHTML(beforeState, row, col));
            boardsContainer.appendChild(beforeContainer);

            const afterContainer = document.createElement('div');
            afterContainer.className = 'history-board-container';
            const afterLabel = document.createElement('div');
            afterLabel.className = 'history-board-label';
            afterLabel.textContent = '変更後:';
            afterContainer.appendChild(afterLabel);
            afterContainer.appendChild(this.createBoardHTML(afterState, row, col));
            boardsContainer.appendChild(afterContainer);

            entry.appendChild(boardsContainer);
        }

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

        this.addHistory(-1, -1, null, this.getBoardState());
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
