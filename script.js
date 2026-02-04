const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const startButton = document.getElementById('start-button');
const restartButton = document.getElementById('restart-button');
const gameOverMessage = document.getElementById('game-over-message');

const grid = 20; // Size of each grid cell
const canvasSize = 400;
const tileCount = canvasSize / grid; // Number of cells in a row/column

let snake = [{ x: grid * 5, y: grid * 5 }]; // Snake starts at (5,5)
let dx = grid; // Horizontal velocity
let dy = 0; // Vertical velocity
let food = getRandomFoodPosition();
let score = 0;
let gameLoop;
let changingDirection = false; // Prevent rapid 180-degree turns
let gameSpeed = 150; // Milliseconds, lower is faster
let gameStarted = false;
let isGameOver = false;

// --- Game Setup & Controls ---

function initializeGame() {
    snake = [{ x: grid * 5, y: grid * 5 }];
    dx = grid;
    dy = 0;
    food = getRandomFoodPosition();
    score = 0;
    scoreDisplay.textContent = score;
    changingDirection = false;
    isGameOver = false;
    gameOverMessage.style.display = 'none';
    startButton.style.display = 'none'; // Hide start button once game begins
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(main, gameSpeed);
}

startButton.addEventListener('click', () => {
    if (!gameStarted) {
        gameStarted = true;
        initializeGame();
    }
});

restartButton.addEventListener('click', () => {
    initializeGame();
});

document.addEventListener('keydown', changeDirection);

function changeDirection(event) {
    if (changingDirection || isGameOver) return;
    changingDirection = true;

    const keyPressed = event.key;
    const goingUp = dy === -grid;
    const goingDown = dy === grid;
    const goingRight = dx === grid;
    const goingLeft = dx === -grid;

    if ((keyPressed === 'ArrowLeft' || keyPressed.toLowerCase() === 'a') && !goingRight) {
        dx = -grid;
        dy = 0;
    } else if ((keyPressed === 'ArrowUp' || keyPressed.toLowerCase() === 'w') && !goingDown) {
        dx = 0;
        dy = -grid;
    } else if ((keyPressed === 'ArrowRight' || keyPressed.toLowerCase() === 'd') && !goingLeft) {
        dx = grid;
        dy = 0;
    } else if ((keyPressed === 'ArrowDown' || keyPressed.toLowerCase() === 's') && !goingUp) {
        dx = 0;
        dy = grid;
    }
}

// --- Game Logic ---

function main() {
    if (isGameOver) {
        clearInterval(gameLoop);
        gameOverMessage.style.display = 'block';
        return;
    }

    changingDirection = false; // Allow direction change for next frame
    clearCanvas();
    drawFood();
    advanceSnake();
    drawSnake();
    checkCollision();
}

function advanceSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head); // Add new head

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreDisplay.textContent = score;
        food = getRandomFoodPosition();
        // Increase speed slightly every 50 points
        if (score % 50 === 0 && gameSpeed > 50) {
            gameSpeed -= 10;
            clearInterval(gameLoop);
            gameLoop = setInterval(main, gameSpeed);
        }
    } else {
        snake.pop(); // Remove tail if no food eaten
    }
}

function checkCollision() {
    const head = snake[0];

    // Wall collision
    if (head.x < 0 || head.x >= canvasSize || head.y < 0 || head.y >= canvasSize) {
        isGameOver = true;
        return;
    }

    // Self collision
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            isGameOver = true;
            return;
        }
    }
}

// --- Drawing ---

function clearCanvas() {
    ctx.fillStyle = '#1abc9c'; // Background color
    ctx.fillRect(0, 0, canvasSize, canvasSize);
}

function drawSnake() {
    ctx.fillStyle = '#2ecc71'; // Snake color
    ctx.strokeStyle = '#27ae60'; // Snake border color
    snake.forEach((part) => {
        ctx.fillRect(part.x, part.y, grid, grid);
        ctx.strokeRect(part.x, part.y, grid, grid);
    });
}

function drawFood() {
    ctx.fillStyle = '#e74c3c'; // Food color
    ctx.strokeStyle = '#c0392b'; // Food border color
    ctx.fillRect(food.x, food.y, grid, grid);
    ctx.strokeRect(food.x, food.y, grid, grid);
}

// --- Utility ---

function getRandomFoodPosition() {
    let newFoodPosition;
    while (true) {
        newFoodPosition = {
            x: Math.floor(Math.random() * tileCount) * grid,
            y: Math.floor(Math.random() * tileCount) * grid,
        };
        // Ensure food doesn't spawn on the snake
        let collisionWithSnake = false;
        for (let i = 0; i < snake.length; i++) {
            if (newFoodPosition.x === snake[i].x && newFoodPosition.y === snake[i].y) {
                collisionWithSnake = true;
                break;
            }
        }
        if (!collisionWithSnake) break;
    }
    return newFoodPosition;
}

// Initial prompt to start the game or instructions
ctx.fillStyle = '#ecf0f1';
ctx.font = '20px Arial';
ctx.textAlign = 'center';
ctx.fillText("Click 'Start Game' to Begin!", canvasSize / 2, canvasSize / 2 - 20);
ctx.fillText('Use Arrow Keys or W,A,S,D', canvasSize / 2, canvasSize / 2 + 10);
ctx.fillText('to control the snake.', canvasSize / 2, canvasSize / 2 + 40);
