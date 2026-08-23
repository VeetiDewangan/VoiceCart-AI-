# VoiceCart AI - Voice-Powered Smart Shopping Assistant

**VoiceCart AI** is a voice-activated shopping list manager with Natural Language Processing (NLP), multi-item phrase parsing, fractional quantity handling, smart AI recommendations, product image catalog, and regional localization.

---

## 🌟 Features

- **🎙️ Multi-Item Voice Recognition**: Speak multiple items in a single sentence (e.g., *"Add 2 kg apples, 1 L milk and 500g paneer"*).
- **⚖️ Fractional Quantity Parsing**: Supports spoken fractional quantities like *"half kg oranges"*, *"1/2 kg"*, *"500g"*, *"1/2 doz"*, *"1 1/2 kg"*.
- **🛑 Catalog-Only Validation**: Strictly matches items against available store inventory. Unlisted items trigger a clear out-of-stock audio & visual alert.
- **💡 AI Smart Suggestions**: Health substitute recommendations, replenishment predictions, seasonal deals, and 1-click Desi recipe combo kits.
- **🇮🇳 Localized Pricing & Units**: Native support for Indian Rupees (₹ INR) and regional grocery units (`kg`, `g`, `L`, `ml`, `doz`).
- **🔊 Speech Feedback (TTS)**: Built-in voice confirmation and Web Audio API soft chimes for hands-free operations.
- **🌐 Multilingual Voice Control**: English (India), Hindi, English (US), Spanish, and French voice input support.

---

## 📁 Repository Structure

```
d:/PROJECTS/Unthinkable/
├── index.html       # Responsive web interface & floating mic bar
├── styles.css       # Vibrant UI, glassmorphic cards, and mic animations
├── app.js           # Core Web Speech API, NLP parser engine & state logic
├── products.js      # Product database with Unsplash images & substitute links
├── server.py        # Python HTTP server for local hosting (Port 8888)
└── README.md        # Technical project documentation
```

---

## 🚀 How to Run Locally

1. Open a terminal in the project directory:
   ```bash
   cd d:/PROJECTS/Unthinkable
   ```
2. Start the local server:
   ```bash
   python server.py
   ```
3. Open your browser and navigate to:
   ```
   http://localhost:8888
   ```
4. Click the 🎙️ **Microphone** button or use voice command chips to test.

---

## 📝 Technical Approach Summary (<200 words)

> **VoiceCart AI** combines the native Browser **Web Speech API** for real-time speech-to-text with a client-side **NLP Parsing Engine**. Sentences are tokenized across conjunctions (`and`, `,`, `plus`, `aur`) into discrete item sub-phrases. Quantity expressions—including complex fractions (*half kg*, *500g*, *1 1/2 doz*)—are mapped into exact numeric and display formats.
>
> Items are validated against a structured product catalog (`products.js`) equipped with high-resolution Unsplash image assets, INR pricing, and substitute mappings. Valid products are auto-categorized into Dairy, Produce, Bakery, Beverages, Pantry, and Snacks, maintaining origin-scoped state via `localStorage`. Out-of-catalog items trigger immediate out-of-stock voice alerts. The user experience is enhanced with a vibrant UI, Web Audio API sound synthesis, and Text-to-Speech confirmations.
