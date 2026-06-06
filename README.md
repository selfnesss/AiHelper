# Colorroom Studio

Colorroom Studio is a web service for selecting interior color palettes. A user describes the room, mood, furniture, materials, and restrictions in simple words, and the service turns that brief into a practical color scheme for walls, furniture, texture, accent color, and textile.

The project was created as a portfolio case for digital product and interface design. The main goal is to show a calm, useful, human-looking product instead of a typical futuristic AI landing page.

Live demo: [aihousehelper.ru](https://aihousehelper.ru/)

## What The Product Does

- Turns a short interior brief into a structured palette.
- Shows 3, 4, or 5 colors depending on the selected scheme size.
- Compares several palette directions: balanced, warmer, cooler, and more graphic.
- Adapts one palette for different rooms: living room, bedroom, and kitchen.
- Explains how to use the selected colors in real interiors.
- Gives proportions, material suggestions, and practical rules for applying the palette.
- Keeps the interface visual and product-like: colors are shown as working swatches, not abstract decorations.

## Key Features

- Interactive brief field for client wishes.
- AI-assisted palette generation through a backend API.
- Fallback local palette logic when the interface needs an immediate response.
- Hover interactions for color strips.
- Color count selector: 3, 4, or 5 colors.
- Responsive layout for desktop and mobile.
- Static production build served by the same Node server.

## Tech Stack

- React
- Vite
- Node.js HTTP server
- OpenAI-compatible chat completion API
- CSS with responsive layouts and custom visual system

## Project Structure

```text
AiHelper/
├── src/
│   ├── App.jsx          # Main product interface and palette logic
│   ├── App.css          # Visual design, responsive layout, interactions
│   ├── index.css        # Global CSS variables and base styles
│   └── assets/          # Visual assets
├── server.js            # API endpoint and static file server
├── scripts/dev.sh       # Starts frontend and API together
├── package.json         # Scripts and dependencies
└── vite.config.js       # Vite configuration
```

## Running Locally

Install dependencies:

```bash
npm install
```

Start the frontend and backend together:

```bash
npm run dev
```

The site will be available at:

```text
http://127.0.0.1:5173/
```

The API server runs on:

```text
http://localhost:3001/
```

## Environment Variables

Create a local `.env` file in the project root:

```bash
APP_AI_KEY=your_api_key
APP_AI_BASE_URL=https://your-provider.example/api/v1
APP_AI_MODEL=your-model-name
PORT=3001
```

Do not commit `.env` to GitHub. It contains private credentials.

## Available Scripts

```bash
npm run dev
```

Starts the Vite frontend and the API server together.

```bash
npm run build
```

Creates a production build in `dist/`.

```bash
npm run server
```

Starts only the Node server.

```bash
npm run lint
```

Runs ESLint checks.

## API

The project exposes one palette endpoint:

```text
POST /api/palette
```

Request body:

```json
{
  "brief": "I want a calm bright living room with warm furniture and green accents.",
  "room": "Living room",
  "colorCount": 5
}
```

Response format:

```json
{
  "name": "Palette name",
  "mood": "calm, natural, light",
  "match": 93,
  "colors": {
    "wall": "#eef0e6",
    "furniture": "#c9b89d",
    "wood": "#8b755f",
    "accent": "#6f8173",
    "textile": "#2f443a"
  },
  "materials": ["ash", "boucle", "matte metal"],
  "advice": "Why these colors work together.",
  "rules": ["Rule 1", "Rule 2", "Rule 3"]
}
```

## Design Direction

The visual style is intentionally calm and non-futuristic. The interface uses neutral colors, editorial spacing, color strips, specification-like sections, and practical product language. The focus is on interior work, not on AI aesthetics.

## Deployment

Build the project:

```bash
npm run build
```

Then serve `dist/` with `server.js` or any static hosting setup. The included Node server can serve both the frontend build and the `/api/palette` endpoint.
