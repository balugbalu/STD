# Spicy Truth or Dare 18+

A modern, interactive party game built with React, Vite, TypeScript, and Express. This project lets players enjoy a playful Truth or Dare experience with optional AI-generated card packs, multilingual prompts, and a polished game flow for adult audiences.

## What this repository is for

This repo contains the full web app for Spicy Truth or Dare 18+, including:

- a responsive game UI for hosting truth-or-dare sessions
- score, lives, and game-state progression
- AI-powered card pack generation using the Gemini API
- a lightweight Express server for API endpoints and local development

> This project is intended for adults aged 18+ and should be used in a consensual, respectful, and safe environment.

## Features

- Interactive setup and game screens
- Truth and dare card decks
- Score tracking and game-over flow
- AI-generated card packs with multilingual content
- Local development server with Vite + Express

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- UI motion: Motion
- Backend: Express, Node.js
- AI integration: Google Gemini API
- Deployment: GitHub Pages via `gh-pages`

## Getting started

### Prerequisites

- Node.js 18+ recommended
- npm

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/balugbalu/STD.git
   cd STD
   ```
2. Install dependencies
   ```bash
   npm install
   ```
3. Create a local environment file
   ```bash
   cp .env.example .env.local
   ```
4. Set your Gemini API key in `.env.local`
   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

### Run locally

```bash
npm run dev
```

Then open the local URL printed in the terminal.

## Environment variables

- `GEMINI_API_KEY`: required for AI card generation

## Build

```bash
npm run build
```

## Deployment to GitHub Pages

This project is configured to publish the Vite build to GitHub Pages.

```bash
npm run deploy
```

The deployment publishes the contents of the `dist` folder to the `gh-pages` branch.

## Contributing

1. Create a feature branch
2. Make your changes
3. Open a pull request

Please follow the repository's pull request template when submitting changes.

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.
