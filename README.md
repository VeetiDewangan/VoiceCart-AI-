# VoiceCart AI - Multilingual Smart Voice Grocery Assistant

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Production%20Live-brightgreen?style=for-the-badge&logo=vercel)](https://voice-cart-ai-ten.vercel.app/)
[![Python Venv](https://img.shields.io/badge/Python-3.12%20%7C%20venv-blue?style=for-the-badge&logo=python)](requirements.txt)

**Live Vercel Application**: [https://voice-cart-ai-ten.vercel.app/](https://voice-cart-ai-ten.vercel.app/)

VoiceCart AI is a web-based, voice-activated shopping list assistant designed for seamless hands-free grocery management. Built with vanilla JavaScript, the Web Speech API, and a custom multilingual NLP intent engine, VoiceCart AI allows users to add, update, reduce, and remove shopping cart items using natural voice commands in English, Hindi (Devanagari & Hinglish), Spanish, and French.

---

## Live Demo & Production Links

- **Vercel Production App**: [https://voice-cart-ai-ten.vercel.app/](https://voice-cart-ai-ten.vercel.app/)
- **Vercel Deployment Preview**: [https://voice-cart-ai-git-main-veetidewangan.vercel.app/](https://voice-cart-ai-git-main-veetidewangan.vercel.app/)
- **GitHub Repository**: [https://github.com/VeetiDewangan/VoiceCart-AI](https://github.com/VeetiDewangan/VoiceCart-AI)

---

## Project Setup & Compact Architecture

This project is configured with a compact, isolated structure:
- **`venv/`**: Local Python virtual environment contained entirely within the project directory.
- **`requirements.txt`**: Minimal, lightweight dependencies (`Flask`, `gunicorn`, `Werkzeug`).
- **`vercel.json`**: Vercel configuration for 1-click Vercel cloud deployment.
- **`.gitignore`**: Excludes build artifacts and virtual environment binaries to keep the repository lightweight.

---

## Key Features

### Multilingual Voice Engine & Disjoint Intent Classifier
- **Direct Intent Recognition**: Classifies spoken commands into `ADD`, `REMOVE`, `REDUCE`, and `SET_QTY` intents without fall-through errors or accidental additions.
- **Multilingual Recognition**: Full voice input and UI localization support for English (India/US), Hindi (हिन्दी), Spanish (Español), and French (Français).
- **Dynamic UI Language Synchronization**: Switching languages instantly translates product titles, speech synthesis (TTS) feedback, and category headers.

### Smart Quantity Reduction & Item Removal
- **Voice Item Removal**: Speak commands like `"remove milk"`, `"दूध हटाओ"`, or `"10 लीटर दूध हटा दो"` to immediately remove items from the cart.
- **Step Reduction & Exact Quantity Overwriting**:
  - Say `"दूध कम करो"` or `"reduce milk"` to decrease item quantity step-by-step (e.g., 3 L → 2 L → 1 L).
  - Say `"दूध 1 लीटर करो"` or `"reduce bananas to 2 dozen"` to set quantity directly to the target value.

### Fractional & Regional Unit Parsing
- Parses natural spoken quantities across languages:
  - **Fractions**: `half kg`, `1/2 kg`, `quarter kg`, `1/4 kg`, `1 1/2 doz`, `half a dozen`, `500g`, `250g`.
  - **Hindi Units**: `आधा किलो`, `पाव किलो`, `डेढ़ किलो`, `ढाई किलो`, `आधा लीटर`, `एक दर्जन`, `दो दर्जन`.

### Catalog Validation & Product Search
- **Strict Store Inventory Matching**: Only catalog items are added; unlisted items trigger out-of-stock audio alerts and toast notifications.
- **Live Search & Price Filters**: Filter catalog items by keyword, brand, or budget (e.g., *Under ₹100*, *Under ₹200*).

### AI Smart Insights & 1-Click Recipe Kits
- **Health Substitutes & Predictions**: Suggests lactose-free alternatives (e.g., Almond Milk) and weekly staples (e.g., Atta).
- **1-Click Recipe Kits**: Adds full ingredient bundles for recipes like *Paneer Butter Masala* or *Poha*.

---

## Tech Stack

- **Frontend**: HTML5, CSS3 (Glassmorphism, Flexbox/Grid), JavaScript (ES6+ Vanilla).
- **Voice & Speech**: Web Speech API (`webkitSpeechRecognition` & `SpeechSynthesis`).
- **Audio & State**: Web Audio API (synthesized chime FX), `localStorage` state persistence.
- **Backend & Cloud**: Python Flask (`server.py`), Vercel Static/Edge Cloud (`vercel.json`).

---

## Repository Structure

```
.
├── index.html       # Web UI layout & floating microphone component
├── styles.css       # Glassmorphism styling and CSS animations
├── app.js           # NLP engine, multilingual voice parser, and state logic
├── products.js      # Product database, recipe kits, and tag dictionary
├── server.py        # Python Flask web server for local execution
├── requirements.txt # Python dependencies for virtual environment
├── vercel.json      # Vercel deployment configuration
├── .gitignore       # Compact git exclusion rules
└── README.md        # Project documentation & technical approach
```

---

## Getting Started

### Local Setup (Using Isolated Virtual Environment)

1. Open a terminal in the project directory:
   ```bash
   python -m venv venv
   ```

2. Activate the virtual environment & install requirements:
   - **Windows**:
     ```cmd
     .\venv\Scripts\activate
     pip install -r requirements.txt
     ```
   - **Linux / macOS**:
     ```bash
     source venv/bin/activate
     pip install -r requirements.txt
     ```

3. Launch the local Flask server:
   ```bash
   python server.py
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:8888
   ```

---

## Live Vercel Deployment

This project is deployed live on Vercel:
- **Production URL**: [https://voice-cart-ai-ten.vercel.app/](https://voice-cart-ai-ten.vercel.app/)

---

## Brief Write-Up of Approach

VoiceCart AI uses an event-driven architecture pairing the Web Speech API with a client-side NLP parsing engine. Spoken input is split across multi-item conjunctions (`and`, `,`, `aur`) into discrete sub-phrases. A disjoint intent classifier evaluates each sub-phrase for `REMOVE`, `REDUCE`, `SET_QTY`, or `ADD` operations using Unicode-safe regex patterns—eliminating ASCII word-boundary limitations for Devanagari Hindi script.

Quantity expressions (e.g., *half kg*, *500g*, *1 1/2 doz*, *आधा लीटर*) are converted into normalized numeric and display values. Items are matched against a structured catalog using fuzzy token overlap and tag dictionaries (`products.js`). 

Validations enforce non-fallthrough execution: removal and reduction commands scan active cart items directly (`removeCartItemByDirectScan`) and never trigger accidental additions. State changes automatically sync with `localStorage`, trigger Web Audio API chimes, and update Text-To-Speech confirmations in the active language.
