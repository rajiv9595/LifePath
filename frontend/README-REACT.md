# LifePath - React Frontend

This is the React + Vite version of the LifePath Vedic Astrology Chart application with enhanced UI and graphics.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### 3. Make sure Backend is Running

The frontend expects the backend to be running on `http://localhost:8001`

Start the backend:
```bash
cd backend
uvicorn main:app --reload
```

## 📦 Features

- ✨ **Modern React UI** - Built with React 18 and Vite
- 🎨 **Beautiful Animations** - Powered by Framer Motion
- 🌟 **Enhanced Graphics** - Modern gradients, shadows, and effects
- 📱 **Responsive Design** - Works perfectly on all devices
- ⚡ **Fast Development** - Hot module replacement with Vite
- 🎯 **Same Functionality** - All original chart features preserved

## 🏗️ Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx          # Animated header component
│   │   ├── BirthForm.jsx       # Enhanced form with animations
│   │   ├── Chart.jsx           # Chart component with graphics
│   │   └── ChartDisplay.jsx    # Chart display wrapper
│   ├── styles/
│   │   ├── index.css           # Global styles
│   │   ├── App.css             # App container styles
│   │   ├── Header.css          # Header styles with animations
│   │   ├── BirthForm.css       # Form styles with effects
│   │   ├── Chart.css           # Chart styles with graphics
│   │   └── ChartDisplay.css    # Chart display styles
│   ├── App.jsx                  # Main app component
│   └── main.jsx                 # Entry point
├── package.json                 # Dependencies
├── vite.config.js               # Vite configuration
└── index-react.html             # HTML template
```

## 🎨 UI Enhancements

### Visual Features:
- **Gradient Backgrounds** - Beautiful purple gradient throughout
- **Animated Header** - Rotating radial gradient effect
- **Glowing Effects** - Ascendant house with golden glow animation
- **Smooth Transitions** - All interactions have smooth animations
- **Hover Effects** - Interactive elements respond to user interaction
- **Glass Morphism** - Backdrop blur effects on panels
- **Shimmer Animations** - Shimmer effect on form container

### Chart Enhancements:
- **Enhanced Borders** - Thicker, more prominent borders
- **Hover Scale** - Houses scale on hover for better UX
- **Planet Badges** - Styled planet indicators with gradients
- **Ascendant Glow** - Pulsing golden glow on ascendant house
- **Center Panel** - Rotating gradient background effect

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🔧 Configuration

### Backend URL

The backend URL is hardcoded in `src/App.jsx`. To change it:

```javascript
const response = await fetch('http://localhost:8001/compute', {
  // ...
})
```

### Port Configuration

Default port is 3000. To change it, update `vite.config.js`:

```javascript
server: {
  port: 3000,  // Change this
}
```

## 📝 Migration Notes

The React version maintains 100% compatibility with the original functionality:

- ✅ Same chart layout (Pisces starts top-left)
- ✅ Same ascendant highlighting
- ✅ Same planet placement logic
- ✅ Same backend API integration
- ✅ Same form validation

All enhancements are visual only - the core logic remains unchanged.

## 🎯 Next Steps

You can further enhance by:
- Adding more animations
- Adding chart export functionality
- Adding more chart types (D9, D10, etc.)
- Adding interactive planet tooltips
- Adding chart history/saving

## 📄 License

Same as main project.


