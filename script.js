const wordsDatabase = {
    easy: ["cat", "code", "dark", "mind", "text", "pure", "void", "zero", "byte", "key", "web", "link", "user", "data"],
    medium: ["matrix", "shadow", "system", "future", "binary", "kernel", "cyber", "vector", "source", "object", "design"],
    hard: ["algorithm", "javascript", "monochrome", "encryption", "interface", "responsive", "developer", "terminal"]
};

let playerIdentity = "GUEST";
let currentDifficulty = 'easy';
let score = 0;
let wordsSpawned = 0;
let activeWords = [];
let gameInterval;
let spawnTimeout;
const maxWordsInRound = 10;
let fallingSpeed = 1.0;

const mainFrame = document.getElementById('main-frame');
const gameArea = document.getElementById('game-area');
const authScreen = document.getElementById('auth-screen');
const menuScreen = document.getElementById('menu-screen');
const endScreen = document.getElementById('end-screen');
const gameInput = document.getElementById('game-input');
const scoreDisplay = document.getElementById('score');
const countDisplay = document.getElementById('word-count');
const finalStats = document.getElementById('final-stats');
const welcomeBanner = document.getElementById('welcome-banner');
const usernameInput = document.getElementById('username-input');

// --- SLOW MOTION HIGH DENSITY CYAN BLUE & PINK COSMIC CORE ---
const canvas = document.getElementById('galaxy-canvas');
const ctx = canvas.getContext('2d');
let starfield = [];
let spinSpeed = 0.0006; 
let TargetSpinSpeed = 0.0006;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const totalStars = 400; 

for (let i = 0; i < totalStars; i++) {
    let maxRadius = Math.max(canvas.width, canvas.height) * 0.95;
    
    let radius = Math.random() * maxRadius;
    let baseAngle = Math.random() * Math.PI * 2;
    
    let sizeRoll = Math.random();
    let size = 0.8;
    if (sizeRoll > 0.94) {
        size = Math.random() * 2.0 + 2.5; // Big anchor stars
    } else if (sizeRoll > 0.70) {
        size = Math.random() * 1.2 + 1.2; 
    }

    // Assigning variations of neon blue, pink, and bright highlight tones
    let colorsPool = ['#00f0ff', '#ff007f', '#00a8ff', '#ff66b2', '#ffffff'];
    let colorSelected = colorsPool[Math.floor(Math.random() * colorsPool.length)];

    starfield.push({
        radius: radius,
        baseAngle: baseAngle,
        size: size,
        color: colorSelected,
        opacity: Math.random() * 0.6 + 0.4,
        speedModifier: (1 - (radius / maxRadius) * 0.4) 
    });
}

function animateGalaxySpiral() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.15)"; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    spinSpeed += (TargetSpinSpeed - spinSpeed) * 0.03;
    
    let centerX = canvas.width / 2;
    let centerY = canvas.height / 2;

    for (let i = 0; i < starfield.length; i++) {
        let s = starfield[i];
        
        s.baseAngle += spinSpeed * s.speedModifier; 
        
        let x = centerX + Math.cos(s.baseAngle) * s.radius;
        let y = centerY + Math.sin(s.baseAngle) * s.radius;

        ctx.beginPath();
        ctx.globalAlpha = s.opacity;
        ctx.fillStyle = s.color;
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1.0;
    requestAnimationFrame(animateGalaxySpiral);
}
animateGalaxySpiral();

// --- GAME INTERACTIVE CONTROLS ---
window.addEventListener('DOMContentLoaded', () => usernameInput.focus());

function registerUser() {
    const enteredName = usernameInput.value.trim();
    playerIdentity = enteredName === "" ? "OPERATOR" : enteredName.toUpperCase();
    welcomeBanner.innerHTML = `WELCOME, <span>${playerIdentity}</span> // SECURE_CONN`;
    authScreen.classList.add('hidden');
    menuScreen.classList.remove('hidden');
}

usernameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') registerUser(); });

function setDifficulty(level) {
    currentDifficulty = level;
    document.querySelectorAll('.difficulty-container .btn').forEach(btn => {
        btn.classList.remove('active');
        if(btn.innerText.toLowerCase() === level) btn.classList.add('active');
    });
    fallingSpeed = level === 'easy' ? 1.0 : level === 'medium' ? 1.8 : 2.6; 
    TargetSpinSpeed = level === 'easy' ? 0.0005 : level === 'medium' ? 0.0010 : 0.0018;
}

function startGame() {
    menuScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
    gameInput.removeAttribute('disabled');
    gameInput.setAttribute('placeholder', 'DECRYPT INCOMING CYBER CODES...');
    gameInput.value = '';
    gameInput.focus();

    score = 0;
    wordsSpawned = 0;
    activeWords = [];
    scoreDisplay.innerText = score;
    countDisplay.innerText = `0/${maxWordsInRound}`;

    gameInterval = setInterval(updateGame, 1000 / 60);
    spawnWordLoop();
}

function spawnWordLoop() {
    if (wordsSpawned < maxWordsInRound) {
        spawnWord();
        let spawnDelay = currentDifficulty === 'easy' ? 2400 : currentDifficulty === 'medium' ? 1700 : 1200;
        spawnTimeout = setTimeout(spawnWordLoop, spawnDelay);
    }
}

function spawnWord() {
    wordsSpawned++;
    countDisplay.innerText = `${wordsSpawned}/${maxWordsInRound}`;

    const wordList = wordsDatabase[currentDifficulty];
    const randomWord = wordList[Math.floor(Math.random() * wordList.length)];

    const wordElement = document.createElement('div');
    wordElement.className = 'word';
    wordElement.innerText = randomWord;

    gameArea.appendChild(wordElement);
    const maxX = gameArea.clientWidth - wordElement.clientWidth - 20;
    const randomX = Math.max(15, Math.floor(Math.random() * maxX));
    
    wordElement.style.left = `${randomX}px`;
    wordElement.style.top = `0px`;

    activeWords.push({ element: wordElement, text: randomWord, y: 0 });
}

function updateGame() {
    for (let i = activeWords.length - 1; i >= 0; i--) {
        let wordObj = activeWords[i];
        wordObj.y += fallingSpeed;
        wordObj.element.style.top = `${wordObj.y}px`;

        if (wordObj.y > gameArea.clientHeight - 35) {
            wordObj.element.remove();
            activeWords.splice(i, 1);
            
            triggerGlitchAndWarp(); 
            checkGameCompletion();
        }
    }
}

function triggerGlitchAndWarp() {
    mainFrame.classList.add('glitch-active');
    spinSpeed = -0.010; // Slow motion counter-shudder warp
    setTimeout(() => {
        mainFrame.classList.remove('glitch-active');
    }, 250);
}

gameInput.addEventListener('input', () => {
    const typedText = gameInput.value.toLowerCase();
    
    for (let i = 0; i < activeWords.length; i++) {
        let wordObj = activeWords[i];
        
        if (wordObj.text.toLowerCase().startsWith(typedText)) {
            wordObj.element.innerHTML = `<span class="typed">${wordObj.text.substring(0, typedText.length)}</span>${wordObj.text.substring(typedText.length)}`;
        } else {
            wordObj.element.innerHTML = wordObj.text;
        }

        if (typedText === wordObj.text.toLowerCase()) {
            createBlastEffect(wordObj.element);
            wordObj.element.remove();
            activeWords.splice(i, 1);
            gameInput.value = '';
            
            score += 10;
            scoreDisplay.innerText = score;
            
            checkGameCompletion();
            break;
                }
            }
        });

function createBlastEffect(element) {
    const rect = element.getBoundingClientRect();
    const areaRect = gameArea.getBoundingClientRect();
    const centerX = rect.left - areaRect.left + (rect.width / 2);
    const centerY = rect.top - areaRect.top + (rect.height / 2);

    let particlesColors = ['#ff007f', '#00f0ff', '#ffffff'];

    for (let i = 0; i < 18; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${centerX}px`;
        particle.style.top = `${centerY}px`;
        particle.style.background = particlesColors[Math.floor(Math.random() * particlesColors.length)];
        particle.style.boxShadow = `0 0 8px ${particle.style.background}`;

        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 70 + 20;
        particle.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
        particle.style.setProperty('--y', `${Math.sin(angle) * distance}px`);

        gameArea.appendChild(particle);
        setTimeout(() => particle.remove(), 450);
    }
}

function checkGameCompletion() {
    if (wordsSpawned >= maxWordsInRound && activeWords.length === 0) {
        endGame();
    }
}

function endGame() {
    clearInterval(gameInterval);
    clearTimeout(spawnTimeout);
    gameInput.setAttribute('disabled', 'true');
    gameInput.setAttribute('placeholder', 'SIMULATION OVER.');
    gameInput.value = '';
    
    finalStats.innerText = `${playerIdentity} ENGAGEMENT SCORE: ${score} / ${maxWordsInRound * 10}`;
    endScreen.classList.remove('hidden');
}

function showMenu() {
    endScreen.classList.add('hidden');
    menuScreen.classList.remove('hidden');
}