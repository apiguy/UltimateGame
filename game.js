const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOver');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const finalScoreElement = document.getElementById('finalScore');

canvas.width = 800;
canvas.height = 600;

let gameRunning = false;
let score = 0;
let lives = 3;
let asteroids = [];
let particles = [];

const paddleWidth = 15;
const paddleHeight = 100;
const paddleSpeed = 8;

const leftPaddle = {
    x: 30,
    y: canvas.height / 2 - paddleHeight / 2,
    dy: 0,
    color: '#0ff'
};

const rightPaddle = {
    x: canvas.width - 30 - paddleWidth,
    y: canvas.height / 2 - paddleHeight / 2,
    dy: 0,
    color: '#f0f'
};

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 8,
    dx: 5,
    dy: 3,
    speed: 5,
    maxSpeed: 12,
    trail: []
};

const keys = {};

class Asteroid {
    constructor(x, y, radius, dx, dy, size = 'large') {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.dx = dx;
        this.dy = dy;
        this.size = size;
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.vertices = this.generateVertices();
    }

    generateVertices() {
        const vertices = [];
        const numVertices = 8 + Math.floor(Math.random() * 5);
        for (let i = 0; i < numVertices; i++) {
            const angle = (i / numVertices) * Math.PI * 2;
            const variance = 0.8 + Math.random() * 0.4;
            vertices.push({
                x: Math.cos(angle) * this.radius * variance,
                y: Math.sin(angle) * this.radius * variance
            });
        }
        return vertices;
    }

    update() {
        this.x += this.dx;
        this.y += this.dy;
        this.rotation += this.rotationSpeed;

        // Wrap around screen edges
        if (this.x < -this.radius) this.x = canvas.width + this.radius;
        if (this.x > canvas.width + this.radius) this.x = -this.radius;
        if (this.y < -this.radius) this.y = canvas.height + this.radius;
        if (this.y > canvas.height + this.radius) this.y = -this.radius;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.vertices[0].x, this.vertices[0].y);
        for (let i = 1; i < this.vertices.length; i++) {
            ctx.lineTo(this.vertices[i].x, this.vertices[i].y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    }

    split() {
        const fragments = [];
        if (this.size === 'large') {
            for (let i = 0; i < 2; i++) {
                const angle = Math.random() * Math.PI * 2;
                fragments.push(new Asteroid(
                    this.x,
                    this.y,
                    this.radius / 2,
                    Math.cos(angle) * 2,
                    Math.sin(angle) * 2,
                    'medium'
                ));
            }
        } else if (this.size === 'medium') {
            for (let i = 0; i < 2; i++) {
                const angle = Math.random() * Math.PI * 2;
                fragments.push(new Asteroid(
                    this.x,
                    this.y,
                    this.radius / 2,
                    Math.cos(angle) * 3,
                    Math.sin(angle) * 3,
                    'small'
                ));
            }
        }
        return fragments;
    }
}

class Particle {
    constructor(x, y, dx, dy, color, life = 30) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.color = color;
        this.life = life;
        this.maxLife = life;
    }

    update() {
        this.x += this.dx;
        this.y += this.dy;
        this.dx *= 0.98;
        this.dy *= 0.98;
        this.life--;
        return this.life > 0;
    }

    draw() {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - 2, this.y - 2, 4, 4);
        ctx.restore();
    }
}

function createExplosion(x, y, color = '#fff') {
    for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 * i) / 20;
        const speed = 2 + Math.random() * 4;
        particles.push(new Particle(
            x, y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            color,
            30 + Math.random() * 20
        ));
    }
}

function spawnAsteroid() {
    const edge = Math.floor(Math.random() * 4);
    let x, y, dx, dy;

    switch(edge) {
        case 0: // top
            x = Math.random() * canvas.width;
            y = -30;
            dx = (Math.random() - 0.5) * 2;
            dy = Math.random() * 2 + 0.5;
            break;
        case 1: // right
            x = canvas.width + 30;
            y = Math.random() * canvas.height;
            dx = -(Math.random() * 2 + 0.5);
            dy = (Math.random() - 0.5) * 2;
            break;
        case 2: // bottom
            x = Math.random() * canvas.width;
            y = canvas.height + 30;
            dx = (Math.random() - 0.5) * 2;
            dy = -(Math.random() * 2 + 0.5);
            break;
        case 3: // left
            x = -30;
            y = Math.random() * canvas.height;
            dx = Math.random() * 2 + 0.5;
            dy = (Math.random() - 0.5) * 2;
            break;
    }

    asteroids.push(new Asteroid(x, y, 30 + Math.random() * 20, dx, dy, 'large'));
}

function updateBall() {
    // Add to trail
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 10) {
        ball.trail.shift();
    }

    ball.x += ball.dx;
    ball.y += ball.dy;

    // Bounce off top and bottom walls
    if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
        ball.dy = -ball.dy;
        createExplosion(ball.x, ball.y, '#ff0');
    }

    // Check if ball goes out of bounds (miss)
    if (ball.x < -ball.radius) {
        lives--;
        createExplosion(10, ball.y, '#f00');
        resetBall();
        updateUI();
        if (lives <= 0) {
            endGame();
        }
    } else if (ball.x > canvas.width + ball.radius) {
        lives--;
        createExplosion(canvas.width - 10, ball.y, '#f00');
        resetBall();
        updateUI();
        if (lives <= 0) {
            endGame();
        }
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() - 0.5) * ball.speed;
    ball.trail = [];
}

function checkBallPaddleCollision(paddle) {
    if (ball.x - ball.radius < paddle.x + paddleWidth &&
        ball.x + ball.radius > paddle.x &&
        ball.y - ball.radius < paddle.y + paddleHeight &&
        ball.y + ball.radius > paddle.y) {

        // Calculate hit position for angle
        const paddleCenter = paddle.y + paddleHeight / 2;
        const hitPosition = (ball.y - paddleCenter) / (paddleHeight / 2);

        // Reverse X direction and add angle based on hit position
        ball.dx = Math.abs(ball.dx) * (paddle.x < canvas.width / 2 ? 1 : -1);
        ball.dy = hitPosition * 5;

        // Increase speed slightly
        const currentSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
        if (currentSpeed < ball.maxSpeed) {
            ball.dx *= 1.05;
            ball.dy *= 1.05;
        }

        createExplosion(ball.x, ball.y, paddle.color);
        return true;
    }
    return false;
}

function checkBallAsteroidCollision(asteroid) {
    const dx = ball.x - asteroid.x;
    const dy = ball.y - asteroid.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < ball.radius + asteroid.radius) {
        // Bounce ball off asteroid
        const normalX = dx / distance;
        const normalY = dy / distance;

        const relativeVelocity = ball.dx * normalX + ball.dy * normalY;

        if (relativeVelocity < 0) {
            ball.dx -= 2 * relativeVelocity * normalX;
            ball.dy -= 2 * relativeVelocity * normalY;
        }

        createExplosion(asteroid.x, asteroid.y, '#ff0');

        // Score based on asteroid size
        score += asteroid.size === 'large' ? 20 : asteroid.size === 'medium' ? 50 : 100;
        updateUI();

        return true;
    }
    return false;
}

function updatePaddles() {
    // Left paddle controls
    if (keys['w'] || keys['W']) leftPaddle.dy = -paddleSpeed;
    else if (keys['s'] || keys['S']) leftPaddle.dy = paddleSpeed;
    else leftPaddle.dy = 0;

    // Right paddle controls
    if (keys['ArrowUp']) rightPaddle.dy = -paddleSpeed;
    else if (keys['ArrowDown']) rightPaddle.dy = paddleSpeed;
    else rightPaddle.dy = 0;

    // Update positions
    leftPaddle.y += leftPaddle.dy;
    rightPaddle.y += rightPaddle.dy;

    // Keep paddles on screen
    leftPaddle.y = Math.max(0, Math.min(canvas.height - paddleHeight, leftPaddle.y));
    rightPaddle.y = Math.max(0, Math.min(canvas.height - paddleHeight, rightPaddle.y));
}

function drawPaddle(paddle) {
    ctx.fillStyle = paddle.color;
    ctx.shadowColor = paddle.color;
    ctx.shadowBlur = 10;
    ctx.fillRect(paddle.x, paddle.y, paddleWidth, paddleHeight);
    ctx.shadowBlur = 0;
}

function drawBall() {
    // Draw trail
    ball.trail.forEach((point, index) => {
        ctx.save();
        ctx.globalAlpha = index / ball.trail.length * 0.5;
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(point.x, point.y, ball.radius * (index / ball.trail.length), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    // Draw ball
    ctx.fillStyle = '#ff0';
    ctx.shadowColor = '#ff0';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawBackground() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Center line
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 15]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function updateUI() {
    scoreElement.textContent = `Score: ${score}`;
    livesElement.textContent = `Lives: ${lives}`;
}

function gameLoop() {
    if (!gameRunning) return;

    drawBackground();

    // Update and draw paddles
    updatePaddles();
    drawPaddle(leftPaddle);
    drawPaddle(rightPaddle);

    // Update and draw ball
    updateBall();
    drawBall();

    // Check ball-paddle collisions
    checkBallPaddleCollision(leftPaddle);
    checkBallPaddleCollision(rightPaddle);

    // Update and draw asteroids
    for (let i = asteroids.length - 1; i >= 0; i--) {
        const asteroid = asteroids[i];
        asteroid.update();
        asteroid.draw();

        // Check ball-asteroid collision
        if (checkBallAsteroidCollision(asteroid)) {
            const fragments = asteroid.split();
            asteroids.splice(i, 1);
            asteroids.push(...fragments);
        }
    }

    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        if (!particles[i].update()) {
            particles.splice(i, 1);
        } else {
            particles[i].draw();
        }
    }

    // Spawn new asteroids occasionally
    if (Math.random() < 0.005 && asteroids.length < 8) {
        spawnAsteroid();
    }

    requestAnimationFrame(gameLoop);
}

function startGame() {
    gameRunning = true;
    score = 0;
    lives = 3;
    asteroids = [];
    particles = [];
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    updateUI();

    // Reset ball
    resetBall();

    // Spawn initial asteroids
    for (let i = 0; i < 4; i++) {
        setTimeout(() => spawnAsteroid(), i * 1000);
    }

    gameLoop();
}

function endGame() {
    gameRunning = false;
    finalScoreElement.textContent = `Final Score: ${score}`;
    gameOverScreen.style.display = 'block';
}

function resetGame() {
    startGame();
}

// Event listeners
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Initial canvas clear
ctx.fillStyle = '#000';
ctx.fillRect(0, 0, canvas.width, canvas.height);