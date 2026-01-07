# South Indian Style Astrological Chart Frontend

This is a simple HTML/CSS/JavaScript implementation of a South Indian style astrological chart.

## Chart Layout

The chart follows the traditional South Indian style where:
- **Pisces (12th house)** starts at the **top-right**
- Houses proceed **clockwise** from there
- **Aries (1st house)** is on the **right middle upper**
- The **center panel** displays Name, DOB, Longitude, and Latitude

### House Positions (Starting from Pisces 12, going clockwise):

1. **Pisces (12)** - Top Right
2. **Aries (1)** - Right Middle Upper
3. **Taurus (2)** - Right Middle Lower
4. **Gemini (3)** - Bottom Right
5. **Cancer (4)** - Bottom Middle Right
6. **Leo (5)** - Bottom Middle Left
7. **Virgo (6)** - Bottom Left
8. **Libra (7)** - Left Middle Lower
9. **Scorpio (8)** - Left Middle Upper
10. **Sagittarius (9)** - Top Left
11. **Capricorn (10)** - Top Middle Left
12. **Aquarius (11)** - Top Middle Right

## Usage

### Basic Usage

Simply open `index.html` in a web browser to see the chart structure.

### JavaScript API

The chart provides a JavaScript API for integration with backend:

```javascript
// Update chart information
window.chartAPI.updateChartInfo('John Doe', '1990-01-01', '77.5946', '12.9716');

// Place a planet in a house (by house number)
window.chartAPI.placePlanet(1, 'Sun');

// Place a planet by sign name
const houseNumber = window.chartAPI.findHouseBySign('Aries');
window.chartAPI.placePlanet(houseNumber, 'Moon');

// Remove a planet
window.chartAPI.removePlanet(1, 'Sun');

// Clear all planets
window.chartAPI.clearPlanets();

// Access chart data
console.log(window.chartAPI.chartData);
```

### Backend Integration

When you receive planet data from your backend, you can place them like this:

```javascript
// Example: Backend returns planets with their signs
const backendData = {
    planets: {
        Sun: { sign: 'Aries', ... },
        Moon: { sign: 'Taurus', ... },
        // ... etc
    }
};

// Place each planet
Object.keys(backendData.planets).forEach(planetName => {
    const planetData = backendData.planets[planetName];
    const houseNumber = window.chartAPI.findHouseBySign(planetData.sign);
    if (houseNumber) {
        window.chartAPI.placePlanet(houseNumber, planetName);
    }
});
```

## Files

- `index.html` - Main HTML structure
- `style.css` - Chart styling and layout
- `chart.js` - Chart logic and planet placement functions

## Next Steps

After you upload your plan for planet placement, we can integrate the backend API (`/compute` endpoint) to:
1. Fetch planet positions from the backend
2. Calculate which house each planet belongs to
3. Display planets in their respective houses
4. Update the center panel with user input details

## Layout Structure

The chart uses a 4x4 CSS Grid:
- **Grid Layout**: 4 columns × 4 rows
- **Center Panel**: Spans columns 2-3 and rows 2-3
- **12 Houses**: Positioned around the center panel
- **Border**: Orange border matching traditional charts


