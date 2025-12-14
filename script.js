const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const canvasWidth = canvas.width;
const canvasHeight = canvas.height;

let score = 0;
let highScore = localStorage.getItem('velocityShiftHigh') || 0;
let gameRunning = false;
let gameOver = false;

const lanesX = [50, 150, 250, 350];
let laneSwitchSpeed = 10;

// ===== IMAGE SOURCES =====
const imageSources = {
    playerCar: 'assets/player-car.png',
    car1: 'assets/car1.png',
    car2: 'assets/car2.png',
    car3: 'assets/car3.png',
    car4: 'assets/car4.png',
    cone: 'assets/cone.png',
    brigade: 'assets/barigade.png',
    road: 'assets/road.png',
    crash: 'assets/car-crash.png',
    logo: 'assets/logo.png',
    dududu: 'assets/dududu.png',
    dududa: 'assets/dududa.png',
    dududi: 'assets/dududi.png',
    dududo: 'assets/dududo.png'
};

const images = {};
let imagesLoaded = 0;
const totalImages = Object.keys(imageSources).length;

for (let key in imageSources) {
    images[key] = new Image();
    images[key].src = imageSources[key];
    images[key].onload = () => {
        imagesLoaded++;
        if (imagesLoaded === totalImages) console.log('All images loaded');
    };
}

// ===== PLAYER SETUP =====
let player = {
    lane: 1,
    x: lanesX[1] - 25,
    targetX: lanesX[1] - 25,
    y: canvasHeight - 120,
    width: 50,
    height: 100,
    img: images.playerCar
};

// ===== GAME VARIABLES =====
let traffic = [];
let obstacles = [];
let roadY = 0;
let roadSpeed = 5;
let maxRoadSpeed = 15;
let minRoadSpeed = 2;
let acceleration = 0.5;

// ===== DOM ELEMENTS =====
const speedometer = document.getElementById('speedometer');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const carsContainer = document.getElementById('cars-container');

// ===== CAR SELECTION =====
let selectedCar = 'playerCar';
const carOptions = ['dududu', 'dududa', 'dududi', 'dududo'];

carOptions.forEach(name => {
    const img = document.createElement('img');
    img.src = `assets/${name}.png`;
    img.addEventListener('click', () => {
        selectedCar = name;
        player.img = images[selectedCar];
        document.querySelectorAll('#cars-container img').forEach(i => i.classList.remove('selected'));
        img.classList.add('selected');
        startBtn.style.display = 'inline-block';
    });
    carsContainer.appendChild(img);
});

// ===== START & RESTART BUTTONS =====
startBtn.addEventListener('click', () => {
    startBtn.style.display = 'none';
    gameRunning = true;
    spawnInitialTraffic();
    update();
});

restartBtn.addEventListener('click', () => {
    resetGame();
});

// ===== RESET GAME =====
function resetGame() {
    score = 0;
    player.lane = 1;
    player.x = lanesX[1] - player.width / 2;
    player.targetX = player.x;
    traffic = [];
    obstacles = [];
    roadSpeed = 5;
    gameOver = false;
    restartBtn.style.display = 'none';
    spawnInitialTraffic();
    update();
}

// ===== SPAWN INITIAL TRAFFIC & OBSTACLES =====
function spawnInitialTraffic() {
    for (let i = 0; i < 3; i++) {
        traffic.push({
            img: images['car' + (Math.floor(Math.random() * 4) + 1)],
            lane: Math.floor(Math.random() * 4),
            y: -150 * i,
            width: 50,
            height: 100
        });
    }
    for (let i = 0; i < 2; i++) {
        obstacles.push({
            img: images.cone,
            lane: Math.floor(Math.random() * 4),
            y: -200 * i,
            width: 40,
            height: 60
        });
        obstacles.push({
            img: images.brigade,
            lane: Math.floor(Math.random() * 4),
            y: -300 * i,
            width: 50,
            height: 80
        });
    }
}

// ===== KEYBOARD CONTROLS =====
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;

    // Left/Right
    if ((e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') && player.lane > 0) player.lane--;
    if ((e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') && player.lane < lanesX.length - 1) player.lane++;

    // Accelerate / Brake
    if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') roadSpeed = Math.min(roadSpeed + acceleration, maxRoadSpeed);
    if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') roadSpeed = Math.max(roadSpeed - acceleration, minRoadSpeed);

    player.targetX = lanesX[player.lane] - player.width / 2;
});

// ===== SPAWN NEW TRAFFIC & OBSTACLES =====
function spawnObjects() {
    if (Math.random() < 0.015) {
        traffic.push({
            img: images['car' + (Math.floor(Math.random() * 4) + 1)],
            lane: Math.floor(Math.random() * 4),
            y: -120,
            width: 50,
            height: 100
        });
    }
    if (Math.random() < 0.007) {
        obstacles.push({
            img: images.cone,
            lane: Math.floor(Math.random() * 4),
            y: -80,
            width: 40,
            height: 60
        });
    }
    if (Math.random() < 0.004) {
        obstacles.push({
            img: images.brigade,
            lane: Math.floor(Math.random() * 4),
            y: -100,
            width: 50,
            height: 80
        });
    }
}

// ===== COLLISION DETECTION =====
function isColliding(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

// ===== DRAW ROAD =====
function drawRoad() {
    roadY += roadSpeed;
    if (roadY >= canvasHeight) roadY = 0;
    ctx.drawImage(images.road, 0, roadY - canvasHeight, canvasWidth, canvasHeight);
    ctx.drawImage(images.road, 0, roadY, canvasWidth, canvasHeight);
}

// ===== SHOW CRASH OVERLAY =====
function showCrash() {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const crashWidth = 200;
    const crashHeight = 200;
    ctx.drawImage(images.crash, canvasWidth/2 - crashWidth/2, canvasHeight/2 - crashHeight/2, crashWidth, crashHeight);
}

// ===== GAME LOOP =====
function update() {
    if (!gameRunning || gameOver) return;

    ctx.clearRect(0,0,canvasWidth,canvasHeight);

    // Increase speed slightly over time
    roadSpeed = Math.min(Math.max(roadSpeed + score*0.0005, minRoadSpeed), maxRoadSpeed);

    drawRoad();
    spawnObjects();

    // Smooth lane movement
    if (player.x < player.targetX) {
        player.x += laneSwitchSpeed;
        if (player.x > player.targetX) player.x = player.targetX;
    } else if (player.x > player.targetX) {
        player.x -= laneSwitchSpeed;
        if (player.x < player.targetX) player.x = player.targetX;
    }

    ctx.drawImage(player.img, player.x, player.y, player.width, player.height);

    // Traffic
    traffic.forEach((t,i)=>{
        t.y += roadSpeed;
        ctx.drawImage(t.img, lanesX[t.lane]-t.width/2, t.y, t.width, t.height);

        if (isColliding(player, {x: lanesX[t.lane]-t.width/2, y: t.y, width: t.width, height: t.height})) {
            gameOver = true;
            showCrash();
            restartBtn.style.display = 'inline-block';
            if (score > highScore) localStorage.setItem('velocityShiftHigh', score);
        }

        if (t.y > canvasHeight) traffic.splice(i,1);
    });

    // Obstacles
    obstacles.forEach((obs,i)=>{
        obs.y += roadSpeed;
        ctx.drawImage(obs.img, lanesX[obs.lane]-obs.width/2, obs.y, obs.width, obs.height);

        if (isColliding(player, {x: lanesX[obs.lane]-obs.width/2, y: obs.y, width: obs.width, height: obs.height})) {
            gameOver = true;
            showCrash();
            restartBtn.style.display = 'inline-block';
            if (score > highScore) localStorage.setItem('velocityShiftHigh', score);
        }

        if (obs.y > canvasHeight) obstacles.splice(i,1);
    });

    score++;
    highScore = Math.max(score, highScore);
    document.getElementById('score').textContent = "Score: " + score;
    document.getElementById('highscore').textContent = "High Score: " + highScore;
    speedometer.textContent = Math.floor(roadSpeed*10) + " km/h";

    if (!gameOver) requestAnimationFrame(update);
}
function drawPreStartScene() {
    // Draw the road slowly
    ctx.clearRect(0,0,canvasWidth,canvasHeight);
    roadY += 1; // slow scroll for visual effect
    if (roadY >= canvasHeight) roadY = 0;
    ctx.drawImage(images.road, 0, roadY - canvasHeight, canvasWidth, canvasHeight);
    ctx.drawImage(images.road, 0, roadY, canvasWidth, canvasHeight);

    // Draw some traffic cars
    traffic.forEach(t=>{
        ctx.drawImage(t.img, lanesX[t.lane]-t.width/2, t.y, t.width, t.height);
    });

    // Draw some obstacles
    obstacles.forEach(obs=>{
        ctx.drawImage(obs.img, lanesX[obs.lane]-obs.width/2, obs.y, obs.width, obs.height);
    });

    
}

// Call on page load after images are ready
window.onload = () => {
    spawnInitialTraffic(); // populate traffic and obstacles for pre-start scene
    drawPreStartScene();
};