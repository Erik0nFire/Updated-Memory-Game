let moves = 0;
let time = 0;
let timerInterval = null;
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let currentSize = 4;

const emojis = ['🍎', '🍌', '🍇', '🍉', '🍒', '🍓', '🍍', '🥝', '🥑', '🌽', '🥕', '🍆', '🥔', '🥦', '🍄', '🥜', '🌰', '🍞'];

const gridContainer = document.getElementById('game-grid');
const moveDisplay = document.getElementById('move-count');
const timeDisplay = document.getElementById('time-count');
const globalMoveDisplay = document.getElementById('global-move-count');
const gameOverScreen = document.getElementById('game-over');

/**
 * @param {number} size 
 * @param {boolean} reset 
 */
function startGame(size, reset = false) {
    if (reset) {
        sessionStorage.removeItem('memoryGameState');
    }

    moves = 0;
    time = 0;
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    currentSize = size;
    clearInterval(timerInterval);
    
    moveDisplay.textContent = moves;
    timeDisplay.textContent = time;
    updateGlobalMovesDisplay();
    
    gameOverScreen.classList.add('hidden');
    gridContainer.innerHTML = '';
    gridContainer.className = size === 6 ? 'grid-6x6' : 'grid-4x4';
    
    const numPairs = (size * size) / 2;
    const selectedEmojis = emojis.slice(0, numPairs);
    const gameCards = [...selectedEmojis, ...selectedEmojis];
    
    shuffle(gameCards);
    startTimer();

    gameCards.forEach(emoji => {
        createCardElement(emoji);
    });
    
    saveGameState(); 
}

function createCardElement(emoji, isFlipped = false, isMatched = false) {
    const card = document.createElement('div');
    card.classList.add('card');
    
    if (isFlipped) card.classList.add('flipped');
    if (isMatched) {
        card.classList.add('flipped', 'matched');
    }

    card.dataset.value = emoji;
    card.textContent = emoji;

    if (!isMatched) {
        card.addEventListener('click', flipCard);
    }

    gridContainer.appendChild(card);
}

function flipCard() {
    if (lockBoard || this.classList.contains('flipped')) return;

    this.classList.add('flipped');

    if (!firstCard) {
        firstCard = this;
    } else {
        secondCard = this;
        incrementMoves();
        checkForMatch();
    }
    saveGameState();
}

function checkForMatch() {
    const isMatch = firstCard.dataset.value === secondCard.dataset.value;
    isMatch ? disableCards() : unflipCards();
}

function disableCards() {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');

    resetBoard();
    checkForWin();
    saveGameState();
}

function unflipCards() {
    lockBoard = true;

    setTimeout(() => {
        if(firstCard && secondCard) {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');
            resetBoard();
            saveGameState();
        }
    }, 1000);
}

function resetBoard() {
    [firstCard, secondCard, lockBoard] = [null, null, false];
}

function incrementMoves() {
    moves++;
    moveDisplay.textContent = moves;
    let globalMoves = parseInt(localStorage.getItem('totalGlobalMoves')) || 0;
    globalMoves++;
    localStorage.setItem('totalGlobalMoves', globalMoves);
    updateGlobalMovesDisplay();
}

function updateGlobalMovesDisplay() {
    const globalMoves = localStorage.getItem('totalGlobalMoves') || 0;
    if(globalMoveDisplay) {
        globalMoveDisplay.textContent = globalMoves;
    }
}

function startTimer() {
    timerInterval = setInterval(() => {
        time++;
        timeDisplay.textContent = time;
        saveGameState(); 
    }, 1000);
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function checkForWin() {
    const allCards = document.querySelectorAll('.card');
    const matchedCards = document.querySelectorAll('.matched');

    if (allCards.length === matchedCards.length) {
        clearInterval(timerInterval);
        document.getElementById('final-moves').textContent = moves;
        document.getElementById('final-time').textContent = time;
        gameOverScreen.classList.remove('hidden');
        sessionStorage.removeItem('memoryGameState'); 
    }
}


function saveGameState() {
    const cards = [];
    const cardElements = document.querySelectorAll('.card');
    
    cardElements.forEach(card => {
        cards.push({
            emoji: card.dataset.value,
            isFlipped: card.classList.contains('flipped'),
            isMatched: card.classList.contains('matched')
        });
    });

    const gameState = {
        moves: moves,
        time: time,
        size: currentSize,
        cards: cards
    };

    sessionStorage.setItem('memoryGameState', JSON.stringify(gameState));
}

function restoreGame() {
    const savedState = JSON.parse(sessionStorage.getItem('memoryGameState'));
    
    if (!savedState) return false;

    moves = savedState.moves;
    time = savedState.time;
    currentSize = savedState.size;
    
    moveDisplay.textContent = moves;
    timeDisplay.textContent = time;
    updateGlobalMovesDisplay();

    gridContainer.innerHTML = '';
    gridContainer.className = currentSize === 6 ? 'grid-6x6' : 'grid-4x4';

    savedState.cards.forEach(cardData => {
        createCardElement(cardData.emoji, cardData.isFlipped, cardData.isMatched);
    });

    startTimer();
    return true;
}


window.onload = () => {
    if (!restoreGame()) {
        startGame(4);
    }
};

window.addEventListener('storage', (e) => {
    if (e.key === 'totalGlobalMoves') {
        updateGlobalMovesDisplay();
    }
});