// API Configuration
const API_BASE_URL = 'http://localhost:8001'; // Update this if your backend runs on different port

// Form submission handler
document.getElementById('birthForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    
    // Show loading state
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline';
    submitBtn.disabled = true;
    
    try {
        // Get form values
        const formData = {
            name: document.getElementById('name').value.trim(),
            date: document.getElementById('date').value,
            time: document.getElementById('time').value,
            timezone: document.getElementById('timezone').value,
            latitude: parseFloat(document.getElementById('latitude').value),
            longitude: parseFloat(document.getElementById('longitude').value)
        };
        
        // Parse date and time
        const [year, month, day] = formData.date.split('-').map(Number);
        const [hour, minute] = formData.time.split(':').map(Number);
        
        // Prepare request payload
        const requestPayload = {
            year: year,
            month: month,
            day: day,
            hour: hour,
            minute: minute,
            second: 0,
            tz: formData.timezone,
            lat: formData.latitude,
            lon: formData.longitude
        };
        
        // Call backend API
        const response = await fetch(`${API_BASE_URL}/compute`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestPayload)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Failed to compute chart');
        }
        
        const chartData = await response.json();
        
        // Hide form, show chart first (so chart can be initialized)
        document.getElementById('formSection').style.display = 'none';
        document.getElementById('chartSection').style.display = 'block';
        
        // Small delay to ensure DOM is ready
        await new Promise(resolve => setTimeout(resolve, 50));
        
        // Process and display chart
        await displayChart(chartData, formData);
        
    } catch (error) {
        console.error('Error computing chart:', error);
        alert('Error generating chart: ' + error.message + '\n\nPlease check:\n1. Backend is running on ' + API_BASE_URL + '\n2. All fields are filled correctly\n3. Coordinates are valid');
    } finally {
        // Reset button state
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
        submitBtn.disabled = false;
    }
});

// Display chart with data from backend
async function displayChart(backendData, formData) {
    // Initialize chart if not already initialized (chart might be hidden)
    const chartContainer = document.getElementById('chartContainer');
    if (!chartContainer || chartContainer.children.length === 0) {
        window.chartAPI.initChart();
    }
    
    // Update center panel and info
    const dobString = `${formData.date} ${formData.time}`;
    window.chartAPI.updateChartInfo(
        formData.name,
        dobString,
        formData.longitude.toString(),
        formData.latitude.toString()
    );
    
    // Clear existing planets
    window.chartAPI.clearPlanets();
    
    // Clear ascendant highlighting
    window.chartAPI.clearAscendant();
    
    // Get ascendant sign
    const ascendantSign = backendData.ascendant?.sign;
    if (ascendantSign) {
        // Highlight ascendant house
        const ascendantHouse = window.chartAPI.findHouseBySign(ascendantSign);
        if (ascendantHouse) {
            window.chartAPI.setAscendant(ascendantHouse);
        }
    }
    
    // Place planets based on their signs from backend
    const planets = backendData.planets || {};
    Object.keys(planets).forEach(planetName => {
        const planetData = planets[planetName];
        // Use sign_manual as primary, fallback to sign_flag
        const sign = planetData.sign_manual || planetData.sign_flag;
        
        if (sign) {
            const houseNumber = window.chartAPI.findHouseBySign(sign);
            if (houseNumber) {
                // Add retrograde indicator if planet is retrograde
                let displayName = planetName;
                if (planetData.retrograde) {
                    displayName = planetName + ' (R)';
                }
                window.chartAPI.placePlanet(houseNumber, displayName);
            }
        }
    });
    
    // Update chart info panel
    document.getElementById('chartName').textContent = formData.name;
    document.getElementById('chartDob').textContent = dobString;
    document.getElementById('chartLongitude').textContent = formData.longitude.toString();
    document.getElementById('chartLatitude').textContent = formData.latitude.toString();
}

// Show form again
function showForm() {
    document.getElementById('formSection').style.display = 'block';
    document.getElementById('chartSection').style.display = 'none';
}

// Set default date to today
document.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('date');
    if (dateInput && !dateInput.value) {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        dateInput.value = `${year}-${month}-${day}`;
    }
});

