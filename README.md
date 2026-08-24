# VoiceCart AI - Multilingual Smart Voice Grocery Assistant

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Live%20Demo-black?style=for-the-badge&logo=vercel)](https://voice-cart-ai-ten.vercel.app/)
[![Python Venv](https://img.shields.io/badge/Python-3.12%20%7C%20venv-blue?style=for-the-badge&logo=python)](requirements.txt)

VoiceCart AI is a voice-activated grocery shopping assistant that runs entirely in the browser. You can add, update, reduce, and remove items from your cart just by speaking — in English, Hindi (Devanagari and Hinglish), Spanish, or French. No typing needed.

---

## Project Setup

The project is kept intentionally simple with no build tools or heavy frameworks:

- **`venv/`** — Local Python virtual environment, fully self-contained inside the project folder.
- **`requirements.txt`** — Only three dependencies: Flask, gunicorn, and Werkzeug.
- **`vercel.json`** — Configuration for deploying to Vercel with a single click.
- **`.gitignore`** — Keeps the repo clean by excluding venv binaries and build artifacts.

---

## Features

### Multilingual Voice Engine

The voice engine classifies spoken commands into four intents — `ADD`, `REMOVE`, `REDUCE`, and `SET_QTY` — without any fall-through logic, so commands are never misinterpreted. It supports English (India and US), Hindi, Spanish, and French, and switching languages updates product names, TTS feedback, and category headers on the fly.

### Quantity Reduction and Item Removal

You can remove an item by saying something like "remove milk" or "doodh hatao". To reduce quantity step by step, say "reduce milk" and it will decrease one unit at a time (3L to 2L to 1L). If you want to set an exact amount, say "doodh 1 litre karo" or "reduce bananas to 2 dozen" and it will jump straight to that value.

### Fractional and Regional Unit Parsing

The parser understands natural quantity expressions across languages, including:
- English fractions: `half kg`, `1/2 kg`, `quarter kg`, `500g`, `1 1/2 doz`, `half a dozen`
- Hindi units: `aadha kilo`, `paav kilo`, `dedh kilo`, `dhai kilo`, `aadha litre`, `ek darjan`

### Catalog Validation and Search

Only items that exist in the store catalog can be added. If you ask for something not in stock, you get an audio alert and a toast notification. The catalog also supports live keyword search and price filters (under Rs.100, under Rs.200).

### Smart Suggestions and Recipe Kits

The app suggests health-based substitutes (like almond milk instead of regular milk) and predicts weekly staples based on what you normally buy. There are also one-click recipe kits that add all the ingredients for a dish like Paneer Butter Masala or Poha at once.

---

## Tech Stack

- **Frontend** — HTML5, CSS3 (Glassmorphism, Flexbox/Grid), Vanilla JavaScript (ES6+)
- **Voice and Speech** — Web Speech API (webkitSpeechRecognition and SpeechSynthesis)
- **Audio and State** — Web Audio API for chime effects, localStorage for cart persistence
- **Backend and Deployment** — Python Flask for local dev, Vercel for cloud hosting

---

## Repository Structure

```
.
├── index.html       # UI layout and floating microphone component
├── styles.css       # Glassmorphism styling and animations
├── app.js           # NLP engine, voice parser, and state management
├── products.js      # Product catalog, recipe kits, and tag dictionary
├── server.py        # Flask server for running locally
├── requirements.txt # Python dependencies
├── vercel.json      # Vercel deployment config
├── .gitignore       # Git exclusion rules
└── README.md        # This file
```

---

## Getting Started (Local)

1. Create and activate a virtual environment:

   **Windows:**
   ```cmd
   python -m venv venv
   .\venv\Scripts\activate
   pip install -r requirements.txt
   ```

   **Linux / macOS:**
   ```bash
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. Start the local server:
   ```bash
   python server.py
   ```

3. Open your browser and go to:
   ```
   http://localhost:8888
   ```

---

## Deploying to Vercel

1. Log in to your [Vercel Dashboard](https://vercel.com/new).
2. Click **Add New Project** and import this repository.
3. Vercel reads `vercel.json` automatically and deploys everything.

Live Demo: [https://voice-cart-ai-ten.vercel.app/](https://voice-cart-ai-ten.vercel.app/)

---

## How It Works

Spoken input is first split on conjunctions like "and", ",", or "aur" so you can say multiple items in one command. Each resulting phrase is then classified by the intent engine using Unicode-safe regex patterns, which is important for correctly handling Devanagari script where standard ASCII word boundaries don't apply.

Quantities are normalized before matching — so "half kg", "500g", and "aadha kilo" all resolve to the same value. Products are matched against the catalog using fuzzy token overlap with a tag dictionary in `products.js`.

The removal and reduction logic scans the active cart directly, so there's no risk of accidentally adding an item when you meant to remove it. Every state change is saved to localStorage, plays a chime, and triggers a spoken confirmation in whichever language is active.
