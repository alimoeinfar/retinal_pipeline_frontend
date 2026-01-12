# Retinal Pipeline Frontend

React + Vite + Tailwind CSS frontend for the Retinal Pipeline web application.

## Features

- Modern, responsive UI
- Drag-and-drop file upload
- Real-time progress tracking via WebSocket
- Video player for results
- Image gallery with lightbox
- JSON data visualization as tables
- Download individual or all files

## Setup

```bash
# Install dependencies
npm install
```

## Development

```bash
# Start dev server (with HMR)
npm run dev
```

Visit http://localhost:5173

## Build for Production

```bash
# Build
npm run build

# Preview production build
npm run preview
```

Output in `dist/` directory.

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── FileUpload.jsx         # File upload with drag-and-drop
│   │   ├── PipelineProgress.jsx   # Progress tracking
│   │   ├── StageCard.jsx          # Individual stage display
│   │   ├── ResultsView.jsx        # Results container
│   │   ├── VideoPlayer.jsx        # Video player component
│   │   ├── ImageGallery.jsx       # Image grid with lightbox
│   │   └── JsonTable.jsx          # JSON to table converter
│   ├── services/
│   │   └── api.js                 # API client
│   ├── App.jsx                    # Main app component
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **Lucide React** - Icon library

