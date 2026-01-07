// Zodiac signs in order (starting from Aries)
const SIGNS = [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];

// South Indian chart layout
// Starting from Pisces (12th house) at top-left, going right then down
// Layout: [house number, sign index in SIGNS array]
const SOUTH_INDIAN_LAYOUT = [
    { house: 12, signIndex: 11 }, // Pisces - Top Left
    { house: 1, signIndex: 0 },   // Aries - Top Middle Left
    { house: 2, signIndex: 1 },   // Taurus - Top Middle Right
    { house: 3, signIndex: 2 },   // Gemini - Top Right
    { house: 4, signIndex: 3 },   // Cancer - Right Middle Upper
    { house: 5, signIndex: 4 },   // Leo - Right Middle Lower
    { house: 6, signIndex: 5 },   // Virgo - Bottom Right
    { house: 7, signIndex: 6 },   // Libra - Bottom Middle Right
    { house: 8, signIndex: 7 },   // Scorpio - Bottom Middle Left
    { house: 9, signIndex: 8 },   // Sagittarius - Bottom Left
    { house: 10, signIndex: 9 },  // Capricorn - Left Middle Lower
    { house: 11, signIndex: 10 }  // Aquarius - Left Middle Upper
];

// Chart data structure
let chartData = {
    name: "",
    dob: "",
    longitude: "",
    latitude: "",
    houses: {}
};

// Initialize the chart
function initChart() {
    const container = document.getElementById('chartContainer');
    container.innerHTML = ''; // Clear container
    
    // Create center panel first
    createCenterPanel(container);
    
    // Create all 12 houses
    SOUTH_INDIAN_LAYOUT.forEach(({ house, signIndex }) => {
        createHouse(container, house, SIGNS[signIndex], signIndex);
    });
}

// Create center panel
function createCenterPanel(container) {
    const centerPanel = document.createElement('div');
    centerPanel.className = 'center-panel';
    centerPanel.id = 'centerPanel';
    
    centerPanel.innerHTML = `
        <h3>Rasi D1</h3>
        <div class="info-item">
            <span class="info-label">Name:</span>
            <span id="centerName">-</span>
        </div>
        <div class="info-item">
            <span class="info-label">DOB:</span>
            <span id="centerDOB">-</span>
        </div>
        <div class="info-item">
            <span class="info-label">LONG:</span>
            <span id="centerLONG">-</span>
        </div>
        <div class="info-item">
            <span class="info-label">LAT:</span>
            <span id="centerLAT">-</span>
        </div>
    `;
    
    container.appendChild(centerPanel);
}

// Create a house cell
function createHouse(container, houseNumber, signName, signIndex) {
    const house = document.createElement('div');
    house.className = 'house';
    house.setAttribute('data-house', houseNumber);
    
    // Ascendant label (initially hidden)
    const ascLabel = document.createElement('div');
    ascLabel.className = 'asc-label';
    ascLabel.textContent = 'Asc';
    ascLabel.style.display = 'none';
    ascLabel.id = `asc-label-${houseNumber}`;
    
    const houseNumberDiv = document.createElement('div');
    houseNumberDiv.className = 'house-number';
    houseNumberDiv.textContent = houseNumber;
    
    const signNameDiv = document.createElement('div');
    signNameDiv.className = 'sign-name';
    signNameDiv.textContent = signName;
    
    const planetsDiv = document.createElement('div');
    planetsDiv.className = 'planets';
    planetsDiv.id = `planets-house-${houseNumber}`;
    
    house.appendChild(ascLabel);
    house.appendChild(houseNumberDiv);
    house.appendChild(signNameDiv);
    house.appendChild(planetsDiv);
    
    container.appendChild(house);
    
    // Initialize empty house data
    chartData.houses[houseNumber] = {
        sign: signName,
        signIndex: signIndex,
        planets: []
    };
}

// Place a planet in a house
function placePlanet(houseNumber, planetName) {
    if (!chartData.houses[houseNumber]) {
        console.error(`House ${houseNumber} does not exist`);
        return;
    }
    
    const planetsContainer = document.getElementById(`planets-house-${houseNumber}`);
    if (!planetsContainer) {
        console.error(`Planets container for house ${houseNumber} not found`);
        return;
    }
    
    // Check if planet already exists
    if (chartData.houses[houseNumber].planets.includes(planetName)) {
        console.warn(`Planet ${planetName} already in house ${houseNumber}`);
        return;
    }
    
    // Add planet badge
    const planetBadge = document.createElement('div');
    planetBadge.className = 'planet';
    planetBadge.textContent = planetName;
    planetBadge.setAttribute('data-planet', planetName);
    planetsContainer.appendChild(planetBadge);
    
    // Update chart data
    chartData.houses[houseNumber].planets.push(planetName);
}

// Remove a planet from a house
function removePlanet(houseNumber, planetName) {
    if (!chartData.houses[houseNumber]) {
        return;
    }
    
    const planetsContainer = document.getElementById(`planets-house-${houseNumber}`);
    if (!planetsContainer) {
        return;
    }
    
    // Remove from DOM
    const planetBadge = planetsContainer.querySelector(`[data-planet="${planetName}"]`);
    if (planetBadge) {
        planetBadge.remove();
    }
    
    // Update chart data
    const index = chartData.houses[houseNumber].planets.indexOf(planetName);
    if (index > -1) {
        chartData.houses[houseNumber].planets.splice(index, 1);
    }
}

// Clear all planets from chart
function clearPlanets() {
    for (let houseNumber = 1; houseNumber <= 12; houseNumber++) {
        const planetsContainer = document.getElementById(`planets-house-${houseNumber}`);
        if (planetsContainer) {
            planetsContainer.innerHTML = '';
        }
        if (chartData.houses[houseNumber]) {
            chartData.houses[houseNumber].planets = [];
        }
    }
}

// Update chart information
function updateChartInfo(name, dob, longitude, latitude) {
    chartData.name = name;
    chartData.dob = dob;
    chartData.longitude = longitude;
    chartData.latitude = latitude;
    
    // Update center panel (only update if elements exist)
    const centerName = document.getElementById('centerName');
    const centerDOB = document.getElementById('centerDOB');
    const centerLONG = document.getElementById('centerLONG');
    const centerLAT = document.getElementById('centerLAT');
    
    if (centerName) centerName.textContent = name || '-';
    if (centerDOB) centerDOB.textContent = dob || '-';
    if (centerLONG) centerLONG.textContent = longitude || '-';
    if (centerLAT) centerLAT.textContent = latitude || '-';
}

// Find which house a planet should be in based on its sign
// This will be used when placing planets from backend data
function findHouseBySign(signName) {
    for (let houseNumber = 1; houseNumber <= 12; houseNumber++) {
        if (chartData.houses[houseNumber] && chartData.houses[houseNumber].sign === signName) {
            return houseNumber;
        }
    }
    return null;
}

// Initialize chart on page load (chart will be initialized when form is submitted)
document.addEventListener('DOMContentLoaded', () => {
    // Chart will be initialized when needed (when form is submitted)
    // This prevents errors when chart container is hidden initially
    console.log('Chart scripts loaded');
});

// Set ascendant house (highlight and show label)
function setAscendant(houseNumber) {
    // Clear previous ascendant
    clearAscendant();
    
    const house = document.querySelector(`.house[data-house="${houseNumber}"]`);
    if (house) {
        house.classList.add('ascendant-house');
        const ascLabel = document.getElementById(`asc-label-${houseNumber}`);
        if (ascLabel) {
            ascLabel.style.display = 'block';
        }
        chartData.ascendantHouse = houseNumber;
    }
}

// Clear ascendant highlighting
function clearAscendant() {
    document.querySelectorAll('.house').forEach(house => {
        house.classList.remove('ascendant-house');
    });
    document.querySelectorAll('.asc-label').forEach(label => {
        label.style.display = 'none';
    });
    chartData.ascendantHouse = null;
}

// Export functions for use with backend integration
if (typeof window !== 'undefined') {
    window.chartAPI = {
        initChart,
        placePlanet,
        removePlanet,
        clearPlanets,
        updateChartInfo,
        findHouseBySign,
        setAscendant,
        clearAscendant,
        chartData
    };
}

