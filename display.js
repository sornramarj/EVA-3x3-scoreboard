document.addEventListener('DOMContentLoaded', () => {
    // อ้างอิง Element
    const gameTimerDisplay = document.getElementById('game-timer-display');
    const scoreADisplay = document.getElementById('scoreA');
    const scoreBDisplay = document.getElementById('scoreB');
    const foulsADisplay = document.getElementById('foulsA');
    const foulsBDisplay = document.getElementById('foulsB');
    const teamANameDisplay = document.getElementById('teamANameDisplay');
    const teamBNameDisplay = document.getElementById('teamBNameDisplay');
    const fullscreenButton = document.getElementById('fullscreen-btn');
    const gameClockContainer = document.getElementById('game-clock-container'); // [ใหม่] อ้างอิงกรอบนาฬิกา

    // ฟังก์ชันอัปเดต UI
    const updateDisplayFromData = (data) => {
        if (!data) return;
        const minutes = Math.floor(data.gameTime / 60).toString().padStart(2, '0');
        const seconds = (data.gameTime % 60).toString().padStart(2, '0');
        gameTimerDisplay.textContent = `${minutes}:${seconds}`;
        scoreADisplay.textContent = data.scoreA;
        scoreBDisplay.textContent = data.scoreB;
        foulsADisplay.textContent = data.foulsA;
        foulsBDisplay.textContent = data.foulsB;
        teamANameDisplay.textContent = data.teamAName;
        teamBNameDisplay.textContent = data.teamBName;
        teamANameDisplay.style.color = data.teamAColor;
        teamBNameDisplay.style.color = data.teamBColor;

        // --- [ใหม่] Logic การเปลี่ยนสีนาฬิกา ---
        if (data.isGameRunning) {
            gameClockContainer.classList.add('timer-running');
        } else {
            gameClockContainer.classList.remove('timer-running');
        }
    };

    // โหลดและรอฟังการเปลี่ยนแปลง
    const initialData = JSON.parse(localStorage.getItem('scoreboardState'));
    updateDisplayFromData(initialData);

    window.addEventListener('storage', (event) => {
        if (event.key === 'scoreboardState') {
            const newData = JSON.parse(event.newValue);
            updateDisplayFromData(newData);
        }
    });

    // Logic การทำงานของปุ่ม Fullscreen
    fullscreenButton.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
        } else {
            document.exitFullscreen();
        }
    });
});