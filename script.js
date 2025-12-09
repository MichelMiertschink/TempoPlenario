// --- Elementos DOM ---
const countdownEl = document.getElementById('countdown');
const startStopBtn = document.getElementById('startStopBtn');
const resetBtn = document.getElementById('resetBtn');
const totalTimeInput = document.getElementById('totalTimeInput');
const setTimeBtn = document.getElementById('setTimeBtn');
const sirenSound = document.getElementById('sirenSound');
const currentClockEl = document.getElementById('currentClock');
const mainContainer = document.getElementById('mainContainer');

// --- Variáveis de Controle ---
let totalTimeSeconds = 300;
let timeLeft = totalTimeSeconds;
let timerInterval = null;
let clockInterval = null;
let isRunning = false;
let oneMinuteWarningIssued = false;

// --- Funções do Relógio ---

function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    currentClockEl.textContent = `${hours}:${minutes}:${seconds}`;
}

function startClock() {
    if (!clockInterval) {
        updateClock();
        clockInterval = setInterval(updateClock, 1000);
    }
}

// --- Funções Auxiliares do Cronômetro ---

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');
    return `${formattedMinutes}:${formattedSeconds}`;
}

function updateDisplay() {
    countdownEl.textContent = formatTime(timeLeft);
}

function playSiren(tempo) {
    sirenSound.currentTime = 1;
    sirenSound.play();
    setTimeout(() => {
        if (!sirenSound.paused) {
            sirenSound.pause();
        }
    }, tempo);
}

function startWarning() {
    countdownEl.classList.add('blinking');
    playSiren(1000);
    if (minutes === 00 && seconds === 59) {
        playSiren(1000)}
    oneMinuteWarningIssued = true;
}

function stopWarning() {
    countdownEl.classList.remove('blinking');
}

function enterFullscreenMode() {
    mainContainer.classList.add('fullscreen');
}

function exitFullscreenMode() {
    mainContainer.classList.remove('fullscreen');
}

// --- Lógica Principal do Cronômetro ---

function tick() {
    if (timeLeft > 0) {
        timeLeft--;
        updateDisplay();

        if (timeLeft === 60 && !oneMinuteWarningIssued) {
            startWarning();
        }

        if (timeLeft === 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            isRunning = false;
            startStopBtn.textContent = 'Tempo Esgotado';
            startStopBtn.disabled = true;
            stopWarning();
            exitFullscreenMode();
        }

    } else if (timeLeft === 0 && isRunning) {
        clearInterval(timerInterval);
        timerInterval = null;
        isRunning = false;
        startStopBtn.textContent = 'Tempo Esgotado';
        startStopBtn.disabled = true;
        stopWarning();
        exitFullscreenMode();
    }
}

/**
 * Função unificada para Iniciar/Parar que será chamada pelos botões e pelo atalho.
 */
function toggleTimer() {
    if (startStopBtn.disabled) return; // Não faz nada se o tempo estiver esgotado

    if (isRunning) {
        // Parar o cronômetro
        clearInterval(timerInterval);
        timerInterval = null;
        isRunning = false;
        startStopBtn.textContent = 'Continuar';
        stopWarning();
        exitFullscreenMode();
    } else {
        // Iniciar ou Continuar o cronômetro
        if (timeLeft > 0) {
            isRunning = true;
            startStopBtn.textContent = 'Pausar';
            timerInterval = setInterval(tick, 1000);

            enterFullscreenMode();
            
            if (timeLeft <= 60) {
                if (!oneMinuteWarningIssued) { 
                     startWarning();
                } else {
                    countdownEl.classList.add('blinking');
                }
            }
        }
    }
}


// --- Manipuladores de Evento ---

setTimeBtn.addEventListener('click', () => {
    const minutes = parseFloat(totalTimeInput.value, 10);
    if (minutes > 0) {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
            isRunning = false;
            startStopBtn.textContent = 'Iniciar';
            exitFullscreenMode();
        }
        
        totalTimeSeconds = minutes * 60;
        timeLeft = totalTimeSeconds;
        oneMinuteWarningIssued = false;
        stopWarning();
        updateDisplay();
        startStopBtn.disabled = false;
    } else {
        alert("O tempo total deve ser no mínimo 1 minuto.");
    }
});

// O botão agora chama a função unificada toggleTimer()
startStopBtn.addEventListener('click', toggleTimer); 

resetBtn.addEventListener('click', () => {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    isRunning = false;
    timeLeft = totalTimeSeconds;
    oneMinuteWarningIssued = false;

    updateDisplay();
    startStopBtn.textContent = 'Iniciar';
    startStopBtn.disabled = false;
    stopWarning();
    exitFullscreenMode();
});


// ⌨️ NOVO: Manipulador de Eventos de Teclado
document.addEventListener('keydown', (event) => {
    // Verifica se a tecla pressionada é a Barra de Espaço (keyCode 32 ou key ' ')
    if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault(); // Impede que a Barra de Espaço role a página
        
        // Verifica se o usuário não está digitando no input de tempo
        const activeElement = document.activeElement;
        if (activeElement !== totalTimeInput) {
            toggleTimer();
        }
    }
    // Opcional: Adicionar atalho para 'R' de Reset
    if (event.key === 'r' || event.key === 'R') {
        resetBtn.click();
    }
});


// --- Inicialização ---
startClock();
updateDisplay();