// 获取 DOM 元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

// 游戏配置
const config = {
    gridSize: 20,
    snakeColor: '#4CAF50',
    foodColor: '#f44336',
    headColor: '#2E7D32',
    borderColor: '#666',
    speed: 150 // 毫秒
};

// 游戏状态
let gameState = {
    snake: [],
    food: {},
    direction: 'right',
    nextDirection: 'right',
    score: 0,
    isRunning: false,
    gameLoop: null
};

// 初始化游戏
function initGame() {
    // 初始化蛇的位置
    const centerX = Math.floor(canvas.width / (2 * config.gridSize)) * config.gridSize;
    const centerY = Math.floor(canvas.height / (2 * config.gridSize)) * config.gridSize;
    
    gameState.snake = [
        { x: centerX, y: centerY },
        { x: centerX - config.gridSize, y: centerY },
        { x: centerX - config.gridSize * 2, y: centerY }
    ];
    
    gameState.direction = 'right';
    gameState.nextDirection = 'right';
    gameState.score = 0;
    scoreElement.textContent = '0';
    
    // 生成第一个食物
    generateFood();
    
    // 绘制初始状态
    drawGame();
}

// 生成食物
function generateFood() {
    const maxX = Math.floor(canvas.width / config.gridSize);
    const maxY = Math.floor(canvas.height / config.gridSize);
    
    let newFood;
    let isOnSnake;
    
    do {
        isOnSnake = false;
        newFood = {
            x: Math.floor(Math.random() * maxX) * config.gridSize,
            y: Math.floor(Math.random() * maxY) * config.gridSize
        };
        
        // 检查食物是否在蛇身上
        for (let segment of gameState.snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                isOnSnake = true;
                break;
            }
        }
    } while (isOnSnake);
    
    gameState.food = newFood;
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制蛇
    gameState.snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? config.headColor : config.snakeColor;
        ctx.fillRect(segment.x, segment.y, config.gridSize, config.gridSize);
        
        // 绘制边框
        ctx.strokeStyle = config.borderColor;
        ctx.strokeRect(segment.x, segment.y, config.gridSize, config.gridSize);
    });
    
    // 绘制食物
    ctx.fillStyle = config.foodColor;
    ctx.fillRect(gameState.food.x, gameState.food.y, config.gridSize, config.gridSize);
    
    // 为食物添加一些样式
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(gameState.food.x, gameState.food.y, config.gridSize, config.gridSize);
}

// 更新游戏状态
function updateGame() {
    // 更新方向
    gameState.direction = gameState.nextDirection;
    
    // 获取蛇头
    const head = { ...gameState.snake[0] };
    
    // 根据方向移动蛇头
    switch (gameState.direction) {
        case 'up':
            head.y -= config.gridSize;
            break;
        case 'down':
            head.y += config.gridSize;
            break;
        case 'left':
            head.x -= config.gridSize;
            break;
        case 'right':
            head.x += config.gridSize;
            break;
    }
    
    // 检查是否吃到食物
    const ateFood = head.x === gameState.food.x && head.y === gameState.food.y;
    
    // 检查游戏是否结束
    if (checkGameOver(head)) {
        endGame();
        return;
    }
    
    // 将新的头部添加到蛇身
    gameState.snake.unshift(head);
    
    // 如果吃到食物，增加分数并生成新食物
    if (ateFood) {
        gameState.score += 10;
        scoreElement.textContent = gameState.score.toString();
        generateFood();
    } else {
        // 否则移除尾部
        gameState.snake.pop();
    }
    
    // 绘制更新后的游戏
    drawGame();
}

// 检查游戏是否结束
function checkGameOver(head) {
    // 检查是否撞墙
    if (head.x < 0 || head.x >= canvas.width || 
        head.y < 0 || head.y >= canvas.height) {
        return true;
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < gameState.snake.length; i++) {
        if (head.x === gameState.snake[i].x && head.y === gameState.snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 开始游戏
function startGame() {
    if (gameState.isRunning) return;
    
    gameState.isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    resetBtn.disabled = false;
    
    // 启动游戏循环
    gameState.gameLoop = setInterval(updateGame, config.speed);
}

// 暂停游戏
function pauseGame() {
    if (!gameState.isRunning) return;
    
    gameState.isRunning = false;
    clearInterval(gameState.gameLoop);
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    // 在画布上显示暂停文本
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
}

// 重置游戏
function resetGame() {
    // 停止游戏循环
    gameState.isRunning = false;
    clearInterval(gameState.gameLoop);
    
    // 重置按钮状态
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    resetBtn.disabled = true;
    
    // 重新初始化游戏
    initGame();
}

// 结束游戏
function endGame() {
    gameState.isRunning = false;
    clearInterval(gameState.gameLoop);
    
    // 重置按钮状态
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    resetBtn.disabled = false;
    
    // 在画布上显示游戏结束文本
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 30);
    ctx.font = '20px Arial';
    ctx.fillText(`最终得分: ${gameState.score}`, canvas.width / 2, canvas.height / 2 + 10);
}

// 处理键盘输入
function handleKeyPress(e) {
    // 只有在游戏运行时才处理方向键
    if (!gameState.isRunning && e.key !== ' ' && e.key.toLowerCase() !== 'enter') {
        return;
    }
    
    switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
            // 防止蛇直接回头
            if (gameState.direction !== 'down') {
                gameState.nextDirection = 'up';
            }
            break;
        case 's':
        case 'arrowdown':
            if (gameState.direction !== 'up') {
                gameState.nextDirection = 'down';
            }
            break;
        case 'a':
        case 'arrowleft':
            if (gameState.direction !== 'right') {
                gameState.nextDirection = 'left';
            }
            break;
        case 'd':
        case 'arrowright':
            if (gameState.direction !== 'left') {
                gameState.nextDirection = 'right';
            }
            break;
        case ' ':
            // 空格键暂停/继续
            if (gameState.isRunning) {
                pauseGame();
            } else if (!startBtn.disabled) {
                startGame();
            }
            break;
        case 'enter':
            // 回车键开始/重置
            if (startBtn.disabled) {
                resetGame();
            } else {
                startGame();
            }
            break;
    }
}

// 添加事件监听器
function setupEventListeners() {
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    resetBtn.addEventListener('click', resetGame);
    document.addEventListener('keydown', handleKeyPress);
    
    // 添加触摸屏控制支持
    let touchStartX = 0;
    let touchStartY = 0;
    
    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        e.preventDefault();
    }, { passive: false });
    
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    canvas.addEventListener('touchend', (e) => {
        if (!gameState.isRunning) return;
        
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const dx = touchEndX - touchStartX;
        const dy = touchEndY - touchStartY;
        
        // 判断滑动方向
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平滑动
            if (dx > 0 && gameState.direction !== 'left') {
                gameState.nextDirection = 'right';
            } else if (dx < 0 && gameState.direction !== 'right') {
                gameState.nextDirection = 'left';
            }
        } else {
            // 垂直滑动
            if (dy > 0 && gameState.direction !== 'up') {
                gameState.nextDirection = 'down';
            } else if (dy < 0 && gameState.direction !== 'down') {
                gameState.nextDirection = 'up';
            }
        }
        
        e.preventDefault();
    }, { passive: false });
}

// 初始化游戏
function initialize() {
    setupEventListeners();
    initGame();
}

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', initialize);