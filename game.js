const game = document.getElementById("game");
const bird = document.getElementById("bird");
const readyUI = document.getElementById("ready");
const gameOverUI = document.getElementById("gameover");
const scoreUI = document.getElementById("score");
const highScoreUI = document.getElementById("highscore");

const jumpBtn = document.getElementById("jumpBtn");
const btnDay = document.getElementById("toggleDay");
const btnParticles = document.getElementById("toggleParticles");
const btnDifficulty = document.getElementById("toggleDifficulty");

/* Sounds */
const flapSound = new Audio("assets/flap.mp3");
const hitSound = new Audio("assets/flappy-bird-hit-sound.mp3");
const dieSound = new Audio("assets/die.mp3");

/* Toggles */
let particlesOn = true;
let difficultyOn = true;

/* Scores */
let highScore = localStorage.getItem("flappyBest") || 0;
highScoreUI.textContent = "BEST: " + highScore;

/* Game State */
let birdY = 260;
let velocity = 0;
let gravity = 0.45;
let jump = -8;
let pipeSpeed = 2;
let pipeGap = 160;
let pipes = [];
let score = 0;
let running = false;
let frame = 0;

/* BUTTONS */
btnDay.onclick = () => {
    game.classList.toggle("night");
};

btnParticles.onclick = () => {
    particlesOn = !particlesOn;
    btnParticles.textContent = `🔥 Particles: ${particlesOn ? "ON" : "OFF"}`;
};

btnDifficulty.onclick = () => {
    difficultyOn = !difficultyOn;
    btnDifficulty.textContent = `⚡ Difficulty: ${difficultyOn ? "ON" : "OFF"}`;
};

/* INPUT */
function jumpAction() {
    if (!running) startGame();
    velocity = jump;
    flapSound.currentTime = 0;
    flapSound.play();
}

game.onclick = jumpAction;
jumpBtn.onclick = jumpAction;
document.onkeydown = e => e.code === "Space" && jumpAction();

/* START */
function startGame() {
    readyUI.style.display = "none";
    gameOverUI.style.display = "none";
    pipes.forEach(p => { p.top.remove(); p.bottom.remove(); });
    pipes = [];
    birdY = 260;
    velocity = 0;
    score = 0;
    gravity = 0.45;
    pipeGap = 160;
    pipeSpeed = 2;
    scoreUI.textContent = "0";
    running = true;
}

/* END */
function endGame() {
    if (!running) return;
    running = false;
    gameOverUI.style.display = "block";
    dieSound.play();
    if (particlesOn) createParticles();
}

/* PIPE */
function createPipe() {
    const topHeight = Math.random() * 200 + 50;

    const top = document.createElement("div");
    const bottom = document.createElement("div");

    top.className = bottom.className = "pipe";

    top.style.height = topHeight + "px";
    top.style.left = "360px";
    top.style.top = "0";

    bottom.style.height = (600 - topHeight - pipeGap) + "px";
    bottom.style.left = "360px";
    bottom.style.bottom = "0";

    game.append(top, bottom);
    pipes.push({ top, bottom, passed: false });
}

/* COLLISION FIXED */
function hit(pipe) {
    const b = bird.getBoundingClientRect();
    const t = pipe.top.getBoundingClientRect();
    const bt = pipe.bottom.getBoundingClientRect();

    return (
        (b.right > t.left && b.left < t.right && b.top < t.bottom) ||
        (b.right > bt.left && b.left < bt.right && b.bottom > bt.top)
    );
}

/* PARTICLES */
function createParticles() {
    for (let i = 0; i < 18; i++) {
        const p = document.createElement("div");
        p.className = "particle";
        p.style.left = bird.offsetLeft + "px";
        p.style.top = bird.offsetTop + "px";
        game.appendChild(p);

        let vx = (Math.random() - 0.5) * 6;
        let vy = (Math.random() - 0.5) * 6;
        let life = 30;

        function anim() {
            if (life-- <= 0) return p.remove();
            p.style.left = p.offsetLeft + vx + "px";
            p.style.top = p.offsetTop + vy + "px";
            requestAnimationFrame(anim);
        }
        anim();
    }
}

/* LOOP */
function loop() {
    if (running) {
        velocity += gravity;
        birdY += velocity;
        bird.style.top = birdY + "px";
        bird.style.transform = `rotate(${velocity * 3}deg)`;

        if (birdY < 0 || birdY > 574) endGame();

        if (frame % 120 === 0) createPipe();

        pipes.forEach((pipe, i) => {
            let x = pipe.top.offsetLeft - pipeSpeed;
            pipe.top.style.left = x + "px";
            pipe.bottom.style.left = x + "px";

            if (!pipe.passed && x < 80) {
                pipe.passed = true;
                score++;
                scoreUI.textContent = score;

                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem("flappyBest", highScore);
                    highScoreUI.textContent = "BEST: " + highScore;
                }

                if (difficultyOn) {
                    pipeSpeed += 0.05;
                    pipeGap = Math.max(120, pipeGap - 2);
                    gravity = Math.min(0.7, gravity + 0.01);
                }
            }

            if (hit(pipe)) {
                hitSound.play();
                endGame();
            }

            if (x < -60) {
                pipe.top.remove();
                pipe.bottom.remove();
                pipes.splice(i, 1);
            }
        });
    }

    frame++;
    requestAnimationFrame(loop);
}

loop();

/* PWA */
if ("serviceWorker" in navigator) 
    {navigator.serviceWorker.register("service-worker.js");
    }