document.addEventListener('DOMContentLoaded', () => {
    // --- อ้างอิง Element ---
    const minutesInput = document.getElementById('game-minutes');
    const secondsInput = document.getElementById('game-seconds');
    const scoreADisplay = document.getElementById('scoreA');
    const scoreBDisplay = document.getElementById('scoreB');
    const foulsADisplay = document.getElementById('foulsA');
    const foulsBDisplay = document.getElementById('foulsB');
    const teamANameInput = document.getElementById('teamAName');
    const teamBNameInput = document.getElementById('teamBName');
    const startStopButton = document.getElementById('start-stop-timer');
    const buzzer = document.getElementById('buzzer');
    const teamAColorInput = document.getElementById('teamAColor');
    const teamBColorInput = document.getElementById('teamBColor');
    const timeoutAButton = document.getElementById('timeoutA');
    const timeoutBButton = document.getElementById('timeoutB');

    // --- ตัวแปรจัดการสถานะ ---
    let gameState = {};
    let gameTimerInterval;

    const defaultState = {
        gameTime: 600,
        scoreA: 0, scoreB: 0,
        foulsA: 0, foulsB: 0,
        teamAName: "TEAM A", teamBName: "TEAM B",
        teamAColor: "#3498db", teamBColor: "#e74c3c",
        timeoutAUsed: false, timeoutBUsed: false,
        isGameRunning: false, isOvertime: false,
        overtimeStartScore: 0,
        gameEnded: false,
    };

    // --- ฟังก์ชันหลัก ---
    const saveState = () => localStorage.setItem('scoreboardState', JSON.stringify(gameState));

    const loadState = () => {
        const savedState = JSON.parse(localStorage.getItem('scoreboardState'));
        gameState = { ...defaultState, ...savedState };
    };

    const updateDisplay = () => {
        minutesInput.value = Math.floor(gameState.gameTime / 60).toString().padStart(2, '0');
        secondsInput.value = (gameState.gameTime % 60).toString().padStart(2, '0');
        scoreADisplay.textContent = gameState.scoreA;
        scoreBDisplay.textContent = gameState.scoreB;
        foulsADisplay.textContent = gameState.foulsA;
        foulsBDisplay.textContent = gameState.foulsB;
        teamANameInput.value = gameState.teamAName;
        teamBNameInput.value = gameState.teamBName;
        teamANameInput.style.color = gameState.teamAColor;
        teamBNameInput.style.color = gameState.teamBColor;
        teamAColorInput.value = gameState.teamAColor;
        teamBColorInput.value = gameState.teamBColor;
        timeoutAButton.disabled = gameState.timeoutAUsed;
        timeoutBButton.disabled = gameState.timeoutBUsed;
        startStopButton.textContent = gameState.isGameRunning ? 'Stop' : 'Start';
        gameState.isGameRunning ? startStopButton.classList.add('running') : startStopButton.classList.remove('running');
        const inputs = document.querySelectorAll('.time-input, .team-name-input, .color-picker');
        inputs.forEach(input => input.disabled = gameState.isGameRunning);
        saveState();
    };
    
    const playBuzzer = (callback) => {
        buzzer.currentTime = 0;
        buzzer.play().catch(e => console.error("Error playing sound:", e));
        buzzer.onended = () => { if (callback) callback(); };
    };

    const handleGameTimer = () => {
        if (gameState.gameTime > 0) {
            gameState.gameTime--;
            updateDisplay();
        } else {
            stopTimer();
            playBuzzer(() => {
                if (gameState.scoreA === gameState.scoreB) {
                    gameState.isOvertime = true;
                    gameState.overtimeStartScore = gameState.scoreA;
                    alert("OVERTIME! First to score 2 points wins (or reach 21).");
                } else {
                    alert("Game Over!");
                    gameState.gameEnded = true;
                }
            });
        }
    };
    
    const startTimer = () => {
        if (gameState.isGameRunning || gameState.gameEnded) return;
        gameState.gameTime = (parseInt(minutesInput.value) * 60) + parseInt(secondsInput.value);
        gameState.isGameRunning = true;
        gameTimerInterval = setInterval(handleGameTimer, 1000);
        updateDisplay();
    };

    const stopTimer = () => {
        gameState.isGameRunning = false;
        clearInterval(gameTimerInterval);
        updateDisplay();
    };
    
    const resetGame = () => {
        stopTimer();
        gameState = { ...defaultState };
        updateDisplay();
    };

    const updateScore = (team, points) => {
        if (gameState.gameEnded) return;
        if (team === 'A') gameState.scoreA += points;
        else gameState.scoreB += points;
        if (gameState.scoreA < 0) gameState.scoreA = 0;
        if (gameState.scoreB < 0) gameState.scoreB = 0;
        if (gameState.scoreA >= 21 || gameState.scoreB >= 21) {
            stopTimer();
            const winner = gameState.scoreA > gameState.scoreB ? gameState.teamAName : gameState.teamBName;
            playBuzzer(() => {
                alert(`${winner} WINS BY REACHING 21 POINTS!`);
            });
            gameState.isOvertime = false;
            gameState.gameEnded = true;
            updateDisplay();
            return;
        }
        if (gameState.isOvertime) {
            if (gameState.scoreA >= gameState.overtimeStartScore + 2 || gameState.scoreB >= gameState.overtimeStartScore + 2) {
                stopTimer();
                const winner = gameState.scoreA > gameState.scoreB ? gameState.teamAName : gameState.teamBName;
                playBuzzer(() => {
                    alert(`${winner} WINS!`);
                });
                gameState.isOvertime = false;
                gameState.gameEnded = true;
            }
        }
        updateDisplay();
    };
    
    const updateFouls = (team, value) => {
        if (gameState.gameEnded) return;
        if (team === 'A') gameState.foulsA += value;
        else gameState.foulsB += value;
        if (gameState.foulsA < 0) gameState.foulsA = 0;
        if (gameState.foulsB < 0) gameState.foulsB = 0;
        updateDisplay();
    };

    // --- Event Listeners ---
    startStopButton.addEventListener('click', () => gameState.isGameRunning ? stopTimer() : startTimer());
    document.getElementById('reset-game-timer').addEventListener('click', resetGame);
    document.addEventListener('keydown', (e) => { if (e.code === 'Space' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); startStopButton.click(); }});
    teamANameInput.addEventListener('change', (e) => { gameState.teamAName = e.target.value.toUpperCase(); saveState(); });
    teamBNameInput.addEventListener('change', (e) => { gameState.teamBName = e.target.value.toUpperCase(); saveState(); });
    teamAColorInput.addEventListener('input', (e) => { gameState.teamAColor = e.target.value; teamANameInput.style.color = gameState.teamAColor; saveState(); });
    teamBColorInput.addEventListener('input', (e) => { gameState.teamBColor = e.target.value; teamBNameInput.style.color = gameState.teamBColor; saveState(); });
    document.querySelectorAll('.add-one, .add-two, .remove-one').forEach(btn => btn.addEventListener('click', (e) => {
        const team = e.target.dataset.team;
        let points = 0;
        if (e.target.classList.contains('add-one')) points = 1;
        if (e.target.classList.contains('add-two')) points = 2;
        if (e.target.classList.contains('remove-one')) points = -1;
        updateScore(team, points);
    }));
    document.querySelectorAll('.add-foul, .remove-foul').forEach(btn => btn.addEventListener('click', (e) => {
        const team = e.target.dataset.team;
        const value = e.target.classList.contains('add-foul') ? 1 : -1;
        updateFouls(team, value);
    }));
    [timeoutAButton, timeoutBButton].forEach(btn => btn.addEventListener('click', (e) => {
        if (gameState.gameEnded) return;
        stopTimer();
        if (e.target.dataset.team === 'A') gameState.timeoutAUsed = true;
        else gameState.timeoutBUsed = true;
        updateDisplay();
    }));

    // --- [ใหม่] เพิ่ม Event Listener ให้ปุ่มเปิดหน้า Display ---
    document.getElementById('open-display-window').addEventListener('click', () => {
        window.open('display.html', '_blank');
    });

    // --- เริ่มต้น ---
    loadState();
    updateDisplay();
});