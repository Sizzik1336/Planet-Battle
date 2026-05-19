// Game State
let gameState = {
    turn: 1,
    playerName: 'Player 1',
    credits: 5000,
    power: 100,
    defense: 50,
    planets: [
        { id: 1, name: 'Homeworld', resources: 100 }
    ],
    allies: [],
    allianceRequests: [],
    currentOpponent: null,
    inBattle: false,
    defending: false
};

// Opponents AI
const opponents = [
    { id: 1, name: 'Nexus Prime', basePower: 50, baseDefense: 30 },
    { id: 2, name: 'Void Lord', basePower: 75, baseDefense: 45 },
    { id: 3, name: 'Cyber Sentinel', basePower: 100, baseDefense: 60 },
    { id: 4, name: 'Stellar Tyrant', basePower: 125, baseDefense: 75 },
    { id: 5, name: 'Cosmic Overlord', basePower: 150, baseDefense: 90 }
];

// Power-ups Available
const powerups = [
    { id: 1, name: '⚡ Power Boost', cost: 500, effect: 'power', value: 30, description: 'Increase attack power by 30' },
    { id: 2, name: '🛡️ Shield Upgrade', cost: 500, effect: 'defense', value: 20, description: 'Increase defense by 20' },
    { id: 3, name: '💰 Resource Multiplier', cost: 1000, effect: 'resources', value: 1.5, description: 'Multiply planet resources by 1.5x' },
    { id: 4, name: '🚀 Fleet Expansion', cost: 750, effect: 'fleetSize', value: 10, description: 'Increase fleet size by 10' },
    { id: 5, name: '🏰 Fortress', cost: 800, effect: 'fortress', value: 25, description: 'Add fortress defense +25' },
    { id: 6, name: '🍀 Luck Charm', cost: 600, effect: 'luck', value: 15, description: 'Increase critical hit chance by 15%' }
];

// Planet Names Pool
const planetNames = [
    'Zephyr', 'Vortex', 'Nexus', 'Aurora', 'Titan', 'Cipher', 'Inferno', 'Phantom',
    'Zenith', 'Nebula', 'Obsidian', 'Quantum', 'Prism', 'Vertex', 'Void', 'Echo',
    'Horizon', 'Catalyst', 'Silhouette', 'Paradox'
];

// Initialize game
function startGame() {
    document.getElementById('mainMenu').classList.remove('active');
    document.getElementById('gameScreen').classList.add('active');
    updateDisplay();
}

function backToMenu() {
    if (confirm('Leave the game? Progress will not be saved unless you click Save Game.')) {
        document.getElementById('gameScreen').classList.remove('active');
        document.getElementById('mainMenu').classList.add('active');
    }
}

// Update all displays
function updateDisplay() {
    updatePlayerStats();
    updatePlanetsList();
    updateOpponentsList();
    updateAlliesList();
    updatePowerupsList();
    updateTurnInfo();
}

function updatePlayerStats() {
    document.getElementById('playerName').textContent = gameState.playerName;
    document.getElementById('playerCredits').textContent = gameState.credits;
    document.getElementById('playerPower').textContent = gameState.power;
    document.getElementById('playerDefense').textContent = gameState.defense;
}

function updateTurnInfo() {
    document.getElementById('turnNumber').textContent = gameState.turn;
}

function updatePlanetsList() {
    const list = document.getElementById('planetsList');
    list.innerHTML = '';
    gameState.planets.forEach((planet, index) => {
        const div = document.createElement('div');
        div.className = 'planet-item';
        div.innerHTML = `
            <div class="planet-name">🪐 ${planet.name}</div>
            <div class="planet-resources">Resources: ${planet.resources}</div>
        `;
        div.onclick = () => selectPlanet(index);
        list.appendChild(div);
    });
}

function selectPlanet(index) {
    document.querySelectorAll('.planet-item').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.planet-item')[index].classList.add('selected');
}

function updateOpponentsList() {
    const list = document.getElementById('playersList');
    list.innerHTML = '';
    opponents.forEach(opp => {
        const power = opp.basePower + (gameState.turn * 5);
        const defense = opp.baseDefense + (gameState.turn * 3);
        const div = document.createElement('div');
        div.className = 'list-item';
        div.innerHTML = `
            <div class="list-item-name">${opp.name}</div>
            <div class="list-item-stat">⚡ Power: ${power} | 🛡️ Defense: ${defense}</div>
            <button onclick="selectOpponent(${opp.id})" class="btn btn-small" style="width: 100%; margin-top: 8px;">Battle</button>
        `;
        list.appendChild(div);
    });
}

function selectOpponent(oppId) {
    const opponent = opponents.find(o => o.id === oppId);
    gameState.currentOpponent = {
        ...opponent,
        power: opponent.basePower + (gameState.turn * 5),
        defense: opponent.baseDefense + (gameState.turn * 3),
        health: 100
    };
    gameState.inBattle = true;
    gameState.defending = false;
    displayBattleInfo();
    document.querySelector('.battle-controls').style.display = 'flex';
}

function displayBattleInfo() {
    const info = document.getElementById('battleInfo');
    const opp = gameState.currentOpponent;
    info.innerHTML = `
        <div class="opponent-display">⚔️ OPPONENT: ${opp.name}</div>
        <div class="opponent-stats">
            ⚡ Power: ${opp.power} | 🛡️ Defense: ${opp.defense}
        </div>
        <p style="margin-top: 20px; color: #00ffff;">Choose your action!</p>
    `;
}

function attackOpponent() {
    if (!gameState.inBattle) return;
    
    const opp = gameState.currentOpponent;
    const baseDamage = gameState.power + Math.random() * 50;
    const actualDamage = Math.max(1, baseDamage - (opp.defense * 0.3));
    
    opp.health -= actualDamage;
    
    if (opp.health <= 0) {
        endBattleVictory();
    } else {
        opponentAttack();
    }
}

function defendMode() {
    if (!gameState.inBattle) return;
    
    gameState.defending = true;
    const info = document.getElementById('battleInfo');
    info.innerHTML = `
        <div class="opponent-display">⚔️ DEFENDING AGAINST: ${gameState.currentOpponent.name}</div>
        <p style="color: #00ffff; margin-top: 20px;">Defense boosted! Enemy attack incoming...</p>
    `;
    
    setTimeout(() => {
        opponentAttack();
    }, 1500);
}

function opponentAttack() {
    const opp = gameState.currentOpponent;
    const baseDamage = opp.power + Math.random() * 40;
    const defenseBonus = gameState.defending ? gameState.defense * 0.5 : gameState.defense * 0.3;
    const actualDamage = Math.max(1, baseDamage - defenseBonus);
    
    gameState.credits -= Math.floor(actualDamage);
    gameState.defending = false;
    
    if (gameState.credits <= 0) {
        endBattleDefeat();
    } else {
        displayBattleInfo();
    }
}

function endBattleVictory() {
    gameState.inBattle = false;
    document.querySelector('.battle-controls').style.display = 'none';
    
    const reward = 1000 + (gameState.currentOpponent.id * 200);
    gameState.credits += reward;
    gameState.power += 10;
    
    const info = document.getElementById('battleInfo');
    info.innerHTML = `
        <div class="battle-result victory">
            ✨ VICTORY! ✨<br>
            Defeated: ${gameState.currentOpponent.name}<br>
            Rewards: +${reward} credits, +10 power
        </div>
        <p style="margin-top: 20px; color: #00ff88;">Ready for your next battle!</p>
    `;
    
    updatePlayerStats();
    setTimeout(() => {
        gameState.currentOpponent = null;
        displayBattleInfo();
    }, 3000);
}

function endBattleDefeat() {
    gameState.inBattle = false;
    document.querySelector('.battle-controls').style.display = 'none';
    gameState.power = Math.max(50, gameState.power - 15);
    
    const info = document.getElementById('battleInfo');
    info.innerHTML = `
        <div class="battle-result defeat">
            ☠️ DEFEAT ☠️<br>
            Lost to: ${gameState.currentOpponent.name}<br>
            Penalty: -15 power, -500 credits
        </div>
        <p style="margin-top: 20px; color: #ff0055;">Regroup and try again!</p>
    `;
    
    gameState.credits = Math.max(0, gameState.credits - 500);
    updatePlayerStats();
    
    setTimeout(() => {
        gameState.currentOpponent = null;
        displayBattleInfo();
    }, 3000);
}

function endBattle() {
    gameState.inBattle = false;
    gameState.defending = false;
    gameState.currentOpponent = null;
    document.querySelector('.battle-controls').style.display = 'none';
    document.getElementById('battleInfo').innerHTML = '<p>Select an opponent to begin battle</p>';
}

// Colonization
function openColonizeMenu() {
    if (gameState.credits < 1000) {
        alert('You need 1000 credits to colonize a planet!');
        return;
    }
    
    const modal = document.getElementById('colonizeModal');
    const container = document.getElementById('colonizePlanets');
    container.innerHTML = '';
    
    for (let i = 0; i < 3; i++) {
        const planetName = planetNames[Math.floor(Math.random() * planetNames.length)];
        const div = document.createElement('div');
        div.className = 'planet-selection-item';
        div.innerHTML = `
            <div class="planet-selection-item-name">${planetName}</div>
            <button onclick="colonizePlanet('${planetName}')" class="btn btn-primary full-width">Colonize</button>
        `;
        container.appendChild(div);
    }
    
    modal.style.display = 'flex';
}

function colonizePlanet(name) {
    gameState.credits -= 1000;
    gameState.planets.push({
        id: gameState.planets.length + 1,
        name: name,
        resources: 50
    });
    closeColonizeModal();
    updateDisplay();
    alert(`Successfully colonized ${name}!`);
}

function closeColonizeModal() {
    document.getElementById('colonizeModal').style.display = 'none';
}

// Power-ups
function updatePowerupsList() {
    const grid = document.getElementById('powerupsList');
    grid.innerHTML = '';
    
    powerups.forEach(pu => {
        const div = document.createElement('div');
        div.className = 'powerup-card';
        div.innerHTML = `
            <div class="powerup-name">${pu.name}</div>
            <div class="powerup-cost">💰 ${pu.cost} credits</div>
            <button onclick="showPowerupDetails(${pu.id})" class="btn btn-small" style="width: 100%; margin-top: 8px;">Info</button>
        `;
        grid.appendChild(div);
    });
}

function showPowerupDetails(puId) {
    const pu = powerups.find(p => p.id === puId);
    document.getElementById('powerupTitle').textContent = pu.name;
    document.getElementById('powerupDescription').textContent = pu.description;
    document.getElementById('powerupCost').textContent = `Cost: ${pu.cost} credits`;
    
    window.selectedPowerup = pu;
    document.getElementById('powerupModal').style.display = 'flex';
}

function buyPowerup() {
    const pu = window.selectedPowerup;
    
    if (gameState.credits < pu.cost) {
        alert('Insufficient credits!');
        return;
    }
    
    gameState.credits -= pu.cost;
    
    if (pu.effect === 'power') {
        gameState.power += pu.value;
    } else if (pu.effect === 'defense') {
        gameState.defense += pu.value;
    } else if (pu.effect === 'resources') {
        gameState.planets.forEach(p => p.resources *= pu.value);
    }
    
    closePowerupModal();
    updateDisplay();
    alert(`Purchased: ${pu.name}`);
}

function closePowerupModal() {
    document.getElementById('powerupModal').style.display = 'none';
}

// Alliances
function updateAlliesList() {
    const allyDiv = document.getElementById('alliesList');
    const reqDiv = document.getElementById('requestsList');
    
    allyDiv.innerHTML = '';
    reqDiv.innerHTML = '';
    
    if (gameState.allies.length === 0) {
        allyDiv.innerHTML = '<p style="color: #00ff88; font-size: 0.9em;">No allies yet</p>';
    } else {
        gameState.allies.forEach(ally => {
            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
                <div class="list-item-name">✅ ${ally}</div>
                <button onclick="breakAlliance('${ally}')" class="btn btn-danger" style="width: 100%; margin-top: 8px; font-size: 0.75em;">Break Alliance</button>
            `;
            allyDiv.appendChild(div);
        });
    }
    
    if (gameState.allianceRequests.length === 0) {
        reqDiv.innerHTML = '<p style="color: #00ff88; font-size: 0.9em;">No pending requests</p>';
    } else {
        gameState.allianceRequests.forEach(req => {
            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
                <div class="list-item-name">❓ ${req}</div>
                <div style="display: flex; gap: 5px; margin-top: 8px;">
                    <button onclick="respondToAlliance('${req}', true)" class="btn btn-primary" style="flex: 1; font-size: 0.75em;">Accept</button>
                    <button onclick="respondToAlliance('${req}', false)" class="btn btn-danger" style="flex: 1; font-size: 0.75em;">Deny</button>
                </div>
            `;
            reqDiv.appendChild(div);
        });
    }
}

function respondToAlliance(player, accept) {
    if (accept) {
        gameState.allies.push(player);
        alert(`Alliance formed with ${player}!`);
    } else {
        alert(`Denied alliance with ${player}`);
    }
    
    gameState.allianceRequests = gameState.allianceRequests.filter(r => r !== player);
    updateDisplay();
}

function breakAlliance(player) {
    if (confirm(`Break alliance with ${player}?`)) {
        gameState.allies = gameState.allies.filter(a => a !== player);
        updateDisplay();
    }
}

// Tab Switching
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');
}

// End Turn
function endTurn() {
    gameState.turn++;
    
    // Generate resources from planets
    gameState.planets.forEach(planet => {
        gameState.credits += planet.resources;
    });
    
    // Simulate AI alliance requests
    if (Math.random() > 0.5 && gameState.allianceRequests.length < 2) {
        const aiNames = ['Nexus Prime', 'Void Lord', 'Cyber Sentinel'];
        const newRequest = aiNames[Math.floor(Math.random() * aiNames.length)];
        if (!gameState.allianceRequests.includes(newRequest)) {
            gameState.allianceRequests.push(newRequest);
        }
    }
    
    updateDisplay();
    alert(`Turn ${gameState.turn} started! Generated ${gameState.planets.length * 50} resources.`);
}

// Save/Load Game
function saveGame() {
    localStorage.setItem('planetBattleGame', JSON.stringify(gameState));
    alert('Game saved!');
}

function loadGame() {
    const saved = localStorage.getItem('planetBattleGame');
    if (saved) {
        gameState = JSON.parse(saved);
        document.getElementById('mainMenu').classList.remove('active');
        document.getElementById('gameScreen').classList.add('active');
        updateDisplay();
        alert('Game loaded!');
    } else {
        alert('No saved game found!');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('Planet Battle initialized!');
});
