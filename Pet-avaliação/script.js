document.addEventListener('DOMContentLoaded', () => {
    
    const petImage = document.getElementById('pet-image');
    const petNameEl = document.getElementById('pet-name');
    const petLevelEl = document.getElementById('pet-level');
    const speechBubble = document.getElementById('speech-bubble');

    const hungerBar = document.getElementById('hunger-bar');
    const hungerText = document.getElementById('hunger-text');
    const happinessBar = document.getElementById('happiness-bar');
    const happinessText = document.getElementById('happiness-text');
    const energyBar = document.getElementById('energy-bar');
    const energyText = document.getElementById('energy-text');
    const hygieneBar = document.getElementById('hygiene-bar');
    const hygieneText = document.getElementById('hygiene-text');
    const healthBar = document.getElementById('health-bar');
    const healthText = document.getElementById('health-text');

    const feedBtn = document.getElementById('feed-btn');
    const playBtn = document.getElementById('play-btn');
    const cleanBtn = document.getElementById('clean-btn');
    const sleepBtn = document.getElementById('sleep-btn');
    const petBtn = document.getElementById('pet-btn');
    const customizeBtn = document.getElementById('customize-btn');
    const miniGameBtn = document.getElementById('mini-game-btn');

    const customizeModal = document.getElementById('customize-modal');
    const petNameInput = document.getElementById('pet-name-input');
    const petTypeSelect = document.getElementById('pet-type');
    const backgroundThemeSelect = document.getElementById('background-theme');
    const savePetBtn = document.getElementById('save-pet-btn');

    const miniGameModal = document.getElementById('mini-game-modal');
    const miniGameCanvas = document.getElementById('mini-game-canvas');
    const miniGameScoreEl = document.getElementById('mini-game-score');
    const startGameBtn = document.getElementById('start-game-btn');
    const closeGameBtn = document.getElementById('close-game-btn');

    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    const closeMessageBtn = document.getElementById('close-message-btn');

    
    let pet = {
        name: 'Buddy',
        type: 'cat',
        hunger: 100,
        happiness: 100,
        energy: 100,
        hygiene: 100,
        health: 100,
        level: 1,
        experience: 0,
        age: 0, 
        feedCount: 0,
        playCount: 0,
        cleanCount: 0,
        sleepCount: 0
    };

    const decayRates = {
        hunger: 0.5,
        happiness: 0.3,
        energy: 0.8,
        hygiene: 0.2,
        health: 0.1
    };

    const actionEffects = {
        feed: { hunger: +30, happiness: +10, energy: -5, hygiene: -5, experience: +10 },
        play: { hunger: -10, happiness: +30, energy: -20, hygiene: -10, experience: +15 },
        clean: { hunger: -5, happiness: +10, energy: -5, hygiene: +40, experience: +10 },
        sleep: { hunger: -10, happiness: +10, energy: +50, hygiene: -5, experience: +10 },
        pet: { happiness: +15, energy: -5, experience: +5 }
    };

    const petImages = {
        cat: { happy: './pet/gato-felix.webp', sad: './pet/gato_chora.svg' },
        dog: { happy: './pet/cachorro-feliz.jpg', sad: './pet/cachorro-triste.jpg' }
    };

    let gameInterval = null;
    let isDarkMode = false;

    let miniGameState = {
        score: 0,
        ball: { x: 150, y: 100, radius: 10, dx: 3, dy: -3 },
        paddle: { x: 130, width: 40, height: 10 },
        isPlaying: false
    };

    function showMessage(message) {
        messageText.textContent = message;
        messageBox.style.display = 'flex';
    }

    function hideMessage() {
        messageBox.style.display = 'none';
    }

    function clamp(value, min, max) {
        return Math.max(min, Math.min(value, max));
    }

    function getStatusColor(percentage) {
        if (percentage > 70) return '#4caf50';
        if (percentage > 30) return '#ffeb3b';
        return '#f44336';
    }

    function updateUI() {
        
        hungerBar.style.width = `${pet.hunger}%`;
        hungerText.textContent = `${Math.round(pet.hunger)}%`;
        hungerBar.style.backgroundColor = getStatusColor(pet.hunger);

        happinessBar.style.width = `${pet.happiness}%`;
        happinessText.textContent = `${Math.round(pet.happiness)}%`;
        happinessBar.style.backgroundColor = getStatusColor(pet.happiness);

        energyBar.style.width = `${pet.energy}%`;
        energyText.textContent = `${Math.round(pet.energy)}%`;
        energyBar.style.backgroundColor = getStatusColor(pet.energy);

        hygieneBar.style.width = `${pet.hygiene}%`;
        hygieneText.textContent = `${Math.round(pet.hygiene)}%`;
        hygieneBar.style.backgroundColor = getStatusColor(pet.hygiene);

        healthBar.style.width = `${pet.health}%`;
        healthText.textContent = `${Math.round(pet.health)}%`;
        healthBar.style.backgroundColor = getStatusColor(pet.health);

        const isSad = pet.hunger <= 50 || pet.happiness <= 50 || pet.energy <= 50 || pet.hygiene <= 50 || pet.health <= 50;
        const ageStage = pet.age < 7 ? 'baby' : 'happy';
        petImage.src = isSad ? petImages[pet.type].sad : petImages[pet.type][ageStage];
        petImage.classList.toggle('happy-pet', pet.happiness > 70 && !isSad);

        petNameEl.textContent = pet.name;
        petLevelEl.textContent = `Nível: ${pet.level}`;
    }

    function applyActionEffects(effects, action) {
        for (const stat in effects) {
            if (pet.hasOwnProperty(stat)) {
                pet[stat] = clamp(pet[stat] + effects[stat], 0, 100);
            }
        }
        if (action) {
            pet[`${action}Count`] = (pet[`${action}Count`] || 0) + 1;
        }
        if (pet.experience >= 100) {
            pet.level += 1;
            pet.experience = 0;
            showMessage(`${pet.name} subiu para o nível ${pet.level}!`);
        }
        updateUI();
    }

    function timeProgression() {
        pet.hunger = clamp(pet.hunger - decayRates.hunger, 0, 100);
        pet.happiness = clamp(pet.happiness - decayRates.happiness, 0, 100);
        pet.energy = clamp(pet.energy - decayRates.energy, 0, 100);
        pet.hygiene = clamp(pet.hygiene - decayRates.hygiene, 0, 100);
        pet.health = clamp(pet.health - (pet.hunger <= 0 || pet.hygiene <= 0 ? decayRates.health : 0), 0, 100);
        pet.age += 1 / (24 * 60 * 60); 
        
        if (Math.random() < 0.01) {
            showMessage(`${pet.name} encontrou um brinquedo!`);
            applyActionEffects({ happiness: +10 });
        }

        const isSad = pet.hunger <= 50 || pet.happiness <= 50 || pet.energy <= 50 || pet.hygiene <= 50 || pet.health <= 50;
        if (pet.health <= 20) {
            speechBubble.textContent = '😷';
            speechBubble.style.display = 'flex';
        } else if (pet.energy <= 20) {
            speechBubble.textContent = '😴';
            speechBubble.style.display = 'flex';
        } else if (isSad) {
            speechBubble.textContent = '🥺';
            speechBubble.style.display = 'flex';
        } else if (pet.happiness > 70) {
            speechBubble.textContent = pet.type === 'cat' ? '😺' : '🐶';
            speechBubble.style.display = 'flex';
        } else {
            speechBubble.textContent = '😊';
            speechBubble.style.display = 'flex';
        }

        if (pet.hunger <= 20 && Notification.permission === 'granted') {
            new Notification(`${pet.name} está com fome!`);
        }

        updateUI();
        checkPetStatus();
    }

    function checkPetStatus() {
        if (pet.hunger <= 0) {
            showMessage(`${pet.name} está faminto! Alimente-o logo!`);
            pet.happiness = clamp(pet.happiness - 0.5, 0, 100);
        }
        if (pet.happiness <= 0) {
            showMessage(`${pet.name} está muito triste! Brinque com ele!`);
            pet.energy = clamp(pet.energy - 0.5, 0, 100);
        }
        if (pet.energy <= 0) {
            showMessage(`${pet.name} está exausto! Ele precisa dormir!`);
            pet.happiness = clamp(pet.happiness - 0.5, 0, 100);
        }
        if (pet.hygiene <= 0) {
            showMessage(`${pet.name} está sujo! Dê um banho nele!`);
            pet.happiness = clamp(pet.happiness - 0.5, 0, 100);
        }
        if (pet.health <= 0) {
            showMessage(`${pet.name} está muito doente! Cuide dele!`);
            clearInterval(gameInterval);
        }
    }


    function handleFeed() {
        if (pet.hunger > 90) {
            showMessage(`${pet.name} não está com fome agora.`);
            return;
        }
        applyActionEffects(actionEffects.feed, 'feed');
        document.getElementById('feed-sound').play();
        showMessage(`${pet.name} comeu e está mais feliz!`);
    }

    function handlePlay() {
        if (pet.energy < 20) {
            showMessage(`${pet.name} está muito cansado para brincar.`);
            return;
        }
        applyActionEffects(actionEffects.play, 'play');
        document.getElementById('play-sound').play();
        showMessage(`${pet.name} se divertiu muito!`);
    }

    function handleClean() {
        if (pet.hygiene > 90) {
            showMessage(`${pet.name} já está limpo.`);
            return;
        }
        applyActionEffects(actionEffects.clean, 'clean');
        document.getElementById('clean-sound').play();
        showMessage(`${pet.name} está limpinho e cheiroso!`);
    }

    function handleSleep() {
        if (pet.energy > 80) {
            showMessage(`${pet.name} não está com sono agora.`);
            return;
        }
        applyActionEffects(actionEffects.sleep, 'sleep');
        document.getElementById('sleep-sound').play();
        showMessage(`${pet.name} tirou uma boa soneca!`);
    }

    function handlePet() {
        if (pet.happiness > 90) {
            showMessage(`${pet.name} já está muito feliz!`);
            return;
        }
        applyActionEffects(actionEffects.pet, 'pet');
        showMessage(`${pet.name} adorou o carinho!`);
    }

    function handleCustomize() {
        petNameInput.value = pet.name; 
        petTypeSelect.value = pet.type; 
        backgroundThemeSelect.value = document.querySelector('.game-container').classList.contains('park') ? 'park' :
                                      document.querySelector('.game-container').classList.contains('beach') ? 'beach' : 'space';
        customizeModal.style.display = 'flex';
    }

    function handleMiniGame() {
        miniGameModal.style.display = 'flex';
        miniGameState.score = 0;
        miniGameScoreEl.textContent = miniGameState.score;
    }

    function startMiniGame() {
        miniGameState.isPlaying = true;
        startGameBtn.disabled = true;
        const ctx = miniGameCanvas.getContext('2d');
        function gameLoop() {
            if (!miniGameState.isPlaying) return;
            ctx.clearRect(0, 0, miniGameCanvas.width, miniGameCanvas.height);
            
            ctx.beginPath();
            ctx.arc(miniGameState.ball.x, miniGameState.ball.y, miniGameState.ball.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#ff9800';
            ctx.fill();
            
            ctx.fillStyle = '#2196f3';
            ctx.fillRect(miniGameState.paddle.x, miniGameCanvas.height - 20, miniGameState.paddle.width, miniGameState.paddle.height);
            
            miniGameState.ball.x += miniGameState.ball.dx;
            miniGameState.ball.y += miniGameState.ball.dy;
            
            if (miniGameState.ball.x + miniGameState.ball.radius > miniGameCanvas.width || miniGameState.ball.x - miniGameState.ball.radius < 0) {
                miniGameState.ball.dx = -miniGameState.ball.dx;
            }
            if (miniGameState.ball.y - miniGameState.ball.radius < 0) {
                miniGameState.ball.dy = -miniGameState.ball.dy;
            }
            
            if (
                miniGameState.ball.y + miniGameState.ball.radius > miniGameCanvas.height - 20 &&
                miniGameState.ball.x > miniGameState.paddle.x &&
                miniGameState.ball.x < miniGameState.paddle.x + miniGameState.paddle.width
            ) {
                miniGameState.ball.dy = -miniGameState.ball.dy;
                miniGameState.score += 1;
                miniGameScoreEl.textContent = miniGameState.score;
            }
            
            if (miniGameState.ball.y + miniGameState.ball.radius > miniGameCanvas.height) {
                miniGameState.isPlaying = false;
                startGameBtn.disabled = false;
                pet.happiness = clamp(pet.happiness + miniGameState.score, 0, 100);
                showMessage(`Fim do jogo! Pontuação: ${miniGameState.score}.`);
                updateUI();
                return;
            }
            requestAnimationFrame(gameLoop);
        }
        miniGameCanvas.addEventListener('mousemove', (e) => {
            const rect = miniGameCanvas.getContext('2d').canvas.getBoundingClientRect();
            miniGameState.paddle.x = e.clientX - rect.left - miniGameState.paddle.width / 2;
        });
        miniGameCanvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const rect = miniGameCanvas.getContext('2d').canvas.getBoundingClientRect();
            miniGameState.paddle.x = e.touches[0].clientX - rect.left - miniGameState.paddle.width / 2;
        }, { passive: false });
        gameLoop();
    }

    function toggleDarkMode() {
        isDarkMode = !isDarkMode;
        document.body.classList.toggle('dark-mode', isDarkMode);
        document.querySelector('.game-container').classList.toggle('dark-mode', isDarkMode);
    }

    
    function saveGame() {
        localStorage.setItem('petState', JSON.stringify(pet));
    }

    function loadGame() {
        const savedPet = localStorage.getItem('petState');
        if (savedPet) {
            pet = JSON.parse(savedPet);
            updateUI();
        }
    }

    
    function initializeGame() {
        loadGame();
        handleCustomize(); 
        gameInterval = setInterval(timeProgression, 1000);

        if (Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        let touchStartX = 0;
        petImage.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        });
        petImage.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            if (Math.abs(touchEndX - touchStartX) > 50) {
                handlePet();
            }
        });
    }

    feedBtn.addEventListener('click', handleFeed);
    playBtn.addEventListener('click', handlePlay);
    cleanBtn.addEventListener('click', handleClean);
    sleepBtn.addEventListener('click', handleSleep);
    petBtn.addEventListener('click', handlePet);
    customizeBtn.addEventListener('click', handleCustomize);
    miniGameBtn.addEventListener('click', handleMiniGame);

    savePetBtn.addEventListener('click', () => {
        pet.name = petNameInput.value || 'Buddy';
        pet.type = petTypeSelect.value;
        const theme = backgroundThemeSelect.value;
        document.querySelector('.game-container').classList.remove('park', 'beach', 'space');
        document.querySelector('.game-container').classList.add(theme);
        customizeModal.style.display = 'none';
        updateUI();
        saveGame();
    });

    closeGameBtn.addEventListener('click', () => {
        miniGameState.isPlaying = false;
        miniGameModal.style.display = 'none';
    });

    closeMessageBtn.addEventListener('click', hideMessage);
    messageBox.addEventListener('click', (e) => {
        if (e.target === messageBox) hideMessage();
    });

    window.addEventListener('beforeunload', saveGame);

    initializeGame();
});