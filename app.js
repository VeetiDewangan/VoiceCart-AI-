// VoiceCart AI - Multilingual Direct-Scan Voice Shopping Engine (Unicode Devanagari Supported)

document.addEventListener('DOMContentLoaded', () => {
  let rawList = JSON.parse(localStorage.getItem('voicecart_items')) || [
    { id: 'item-1', name: 'Nagpur Sweet Oranges', category: 'Produce', numericQty: 0.5, displayQty: '1/2 kg', price: 80, unit: 'kg', checked: false },
    { id: 'item-2', name: 'Amul Taaza Toned Milk', category: 'Dairy & Eggs', numericQty: 3, displayQty: '3 L', price: 56, unit: 'L', checked: false }
  ];

  let shoppingList = rawList.map(item => {
    const catItem = PRODUCTS_DATA.find(p => p.name.toLowerCase() === item.name.toLowerCase());
    if (catItem) {
      return {
        ...item,
        hindiName: catItem.hindiName || item.hindiName || item.name,
        spanishName: catItem.spanishName || item.spanishName || item.name,
        frenchName: catItem.frenchName || item.frenchName || item.name,
        tags: catItem.tags || []
      };
    }
    return item;
  });
  
  let currentLanguage = 'hi-IN'; 
  let speechSynthEnabled = true;
  let isListening = false;
  let maxPriceFilter = null;
  let recognition = null;
  let preferredVoice = null;

  // DOM References
  const micBtn = document.getElementById('micBtn');
  const micTranscript = document.getElementById('micTranscript');
  const transcriptText = document.getElementById('transcriptText');
  const shoppingListContainer = document.getElementById('shoppingListContainer');
  const totalItemCount = document.getElementById('totalItemCount');
  const totalPrice = document.getElementById('totalPrice');
  const productGrid = document.getElementById('productGrid');
  const searchInput = document.getElementById('searchInput');
  const langSelect = document.getElementById('langSelect');
  const speechToggle = document.getElementById('speechToggle');
  const aiSuggestionsContainer = document.getElementById('aiSuggestionsContainer');
  const recipeKitsContainer = document.getElementById('recipeKitsContainer');
  const clearAllBtn = document.getElementById('clearAllBtn');

  // Sync initial language state with dropdown value
  if (langSelect) {
    currentLanguage = langSelect.value;
  }

  function getLocalizedProductName(product) {
    if (!product) return '';
    if (currentLanguage === 'hi-IN') return product.hindiName || product.name;
    if (currentLanguage === 'es-ES') return product.spanishName || product.name;
    if (currentLanguage === 'fr-FR') return product.frenchName || product.name;
    return product.name;
  }

  // Load SpeechSynthesis Voices
  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    
    if (currentLanguage === 'hi-IN') {
      preferredVoice = voices.find(v => v.lang === 'hi-IN' || v.lang.includes('hi') || v.name.includes('Hindi') || v.name.includes('हिन्दी')) ||
                       voices.find(v => v.lang.includes('IN')) || voices[0];
    } else if (currentLanguage === 'es-ES') {
      preferredVoice = voices.find(v => v.lang.includes('es')) || voices[0];
    } else if (currentLanguage === 'fr-FR') {
      preferredVoice = voices.find(v => v.lang.includes('fr')) || voices[0];
    } else {
      preferredVoice = voices.find(v => v.lang === currentLanguage || v.lang.includes('IN') || v.lang.includes('US')) || voices[0];
    }
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  // Sound FX (Web Audio API)
  function playSound(type) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'add') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === 'remove') {
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'listen') {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'error') {
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.setValueAtTime(160, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch (e) {
      console.log('Audio FX error:', e);
    }
  }

  // Text-To-Speech Output
  function speak(text) {
    if (!speechSynthEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentLanguage;
    loadVoices();
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.rate = 0.92;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  }

  // Toast Notification
  function showToast(message, icon = '✨') {
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  // Local Storage Save
  function saveState() {
    localStorage.setItem('voicecart_items', JSON.stringify(shoppingList));
    renderShoppingList();
    renderAISuggestions();
  }

  // Speech Recognition Setup
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = currentLanguage;

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add('listening');
      micTranscript.style.display = 'flex';
      transcriptText.innerText = currentLanguage === 'hi-IN' ?
        'सुन रहे हैं... बोलिए "दूध हटा दो", "दूध कम करो", या "दूध 1 लीटर करो"' :
        'Listening... Speak "remove milk", "reduce milk" or "change milk to 1 L"';
      playSound('listen');
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      const display = finalTranscript || interim;
      if (display) {
        transcriptText.innerText = `"${display}"`;
      }

      if (finalTranscript) {
        processVoiceCommand(finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech Recognition error:', event.error);
      micTranscript.style.display = 'none';
      micBtn.classList.remove('listening');
      isListening = false;
      if (event.error === 'not-allowed') {
        showToast('Microphone access denied. Please allow microphone permissions.', '⚠️');
      }
    };

    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove('listening');
      setTimeout(() => {
        if (!isListening) micTranscript.style.display = 'none';
      }, 3000);
    };
  }

  // Mic Button Click Handler
  micBtn.addEventListener('click', () => {
    if (!SpeechRecognition) {
      const promptCmd = prompt(
        'Type voice command (e.g. "दूध हटा दो", "दूध कम करो", "remove milk", "reduce bananas"):',
        currentLanguage === 'hi-IN' ? 'दूध हटा दो' : 'remove milk'
      );
      if (promptCmd) {
        micTranscript.style.display = 'flex';
        transcriptText.innerText = `"${promptCmd}"`;
        processVoiceCommand(promptCmd);
      }
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      recognition.lang = currentLanguage;
      try {
        recognition.start();
      } catch (err) {
        recognition.stop();
        setTimeout(() => recognition.start(), 200);
      }
    }
  });

  // Language Selector Listener
  langSelect.addEventListener('change', (e) => {
    currentLanguage = e.target.value;
    if (recognition) recognition.lang = currentLanguage;
    loadVoices();
    renderProductGrid();
    renderShoppingList();
    renderAISuggestions();

    const langName = e.target.options[e.target.selectedIndex].text;
    showToast(`Language switched to ${langName}`, '🌐');
    
    if (currentLanguage === 'hi-IN') {
      speak("हिंदी भाषा सक्रिय है");
    } else if (currentLanguage === 'es-ES') {
      speak("Idioma cambiado a Español");
    } else if (currentLanguage === 'fr-FR') {
      speak("Langue changée en Français");
    } else {
      speak(`Language switched to ${langName}`);
    }
  });

  // Speech Output Toggle
  speechToggle.addEventListener('click', () => {
    speechSynthEnabled = !speechSynthEnabled;
    speechToggle.innerText = speechSynthEnabled ? '🔊 Voice Feedback: ON' : '🔇 Voice Feedback: OFF';
    speechToggle.style.background = speechSynthEnabled ? '#ecfdf5' : '#fef2f2';
    speechToggle.style.color = speechSynthEnabled ? '#047857' : '#b91c1c';
    speechToggle.style.borderColor = speechSynthEnabled ? '#a7f3d0' : '#fca5a5';
  });

  // Multilingual Fraction Parser
  function parseFractionQuantity(subPhrase) {
    const text = subPhrase.toLowerCase();
    
    if (/ek darjan|1 darjan|ek dozen|एक दर्जन|आधा दर्जन|aadha darjan|1\/2 doz|half dozen|half doz|2 dozen|2 doz|two dozen|do darjan|दो दर्जन|3 dozen|3 doz|three dozen|4 dozen|4 doz|four dozen/.test(text)) {
      if (text.includes('aadha') || text.includes('half') || text.includes('आधा')) {
        return { numericQty: 0.5, displayQty: '1/2 doz', defaultUnit: 'doz' };
      }
      if (text.includes('2 dozen') || text.includes('2 doz') || text.includes('two dozen') || text.includes('do darjan') || text.includes('दो दर्जन')) {
        return { numericQty: 2, displayQty: '2 doz', defaultUnit: 'doz' };
      }
      if (text.includes('3 dozen') || text.includes('3 doz') || text.includes('three dozen') || text.includes('teen darjan') || text.includes('तीन दर्जन')) {
        return { numericQty: 3, displayQty: '3 doz', defaultUnit: 'doz' };
      }
      if (text.includes('4 dozen') || text.includes('4 doz') || text.includes('four dozen') || text.includes('char darjan') || text.includes('चार दर्जन')) {
        return { numericQty: 4, displayQty: '4 doz', defaultUnit: 'doz' };
      }
      return { numericQty: 1, displayQty: '1 doz', defaultUnit: 'doz' };
    }

    if (/half a kg|half kg|half kilo|1\/2 kg|aadha kilo|aadha kg|आधा किलो|आधा कजी|आधा केजी/.test(text)) {
      return { numericQty: 0.5, displayQty: '1/2 kg', defaultUnit: 'kg' };
    }
    if (/quarter kg|1\/4 kg|paav kg|paav kilo|पाव किलो|पाव केजी|पाव कजी/.test(text)) {
      return { numericQty: 0.25, displayQty: '1/4 kg', defaultUnit: 'kg' };
    }
    if (/three quarter kg|3\/4 kg|pau kilo|पौने एक किलो/.test(text)) {
      return { numericQty: 0.75, displayQty: '3/4 kg', defaultUnit: 'kg' };
    }
    if (/one and a half kg|1\.5 kg|1 1\/2 kg|dedh kilo|डेढ़ किलो/.test(text)) {
      return { numericQty: 1.5, displayQty: '1 1/2 kg', defaultUnit: 'kg' };
    }
    if (/two and a half kg|2\.5 kg|2 1\/2 kg|dhai kilo|ढाई किलो/.test(text)) {
      return { numericQty: 2.5, displayQty: '2 1/2 kg', defaultUnit: 'kg' };
    }
    if (/500g|500 g|500 grams|500 gram|५०० ग्राम|500 ग्राम/.test(text)) {
      return { numericQty: 0.5, displayQty: '500g', defaultUnit: 'g' };
    }
    if (/250g|250 g|250 grams|250 gram|२५० ग्राम|250 ग्राम/.test(text)) {
      return { numericQty: 0.25, displayQty: '250g', defaultUnit: 'g' };
    }
    if (/half l|half litre|half liter|1\/2 l|1\/2 litre|aadha litre|आधा लीटर/.test(text)) {
      return { numericQty: 0.5, displayQty: '1/2 L', defaultUnit: 'L' };
    }
    if (/एक किलो|1 किलो|1 केजी|ek kilo|one kg|one kilo/.test(text)) {
      return { numericQty: 1, displayQty: '1 kg', defaultUnit: 'kg' };
    }
    if (/दो किलो|2 किलो|2 केजी|do kilo|two kg|two kilo/.test(text)) {
      return { numericQty: 2, displayQty: '2 kg', defaultUnit: 'kg' };
    }
    if (/तीन किलो|3 किलो|3 केजी|teen kilo|three kg|three kilo/.test(text)) {
      return { numericQty: 3, displayQty: '3 kg', defaultUnit: 'kg' };
    }
    if (/एक लीटर|1 लीटर|ek litre|one litre|one liter|1 l/.test(text)) {
      return { numericQty: 1, displayQty: '1 L', defaultUnit: 'L' };
    }
    if (/दो लीटर|2 लीटर|do litre|two litres|two liters|2 l/.test(text)) {
      return { numericQty: 2, displayQty: '2 L', defaultUnit: 'L' };
    }
    if (/तीन लीटर|3 लीटर|teen litre|three litres|three liters|3 l/.test(text)) {
      return { numericQty: 3, displayQty: '3 L', defaultUnit: 'L' };
    }

    const wordToNum = { 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'paanch': 5 };
    const wordNumMatch = text.match(/\b(one|two|three|four|five|ek|do|teen|char|paanch)\s*(kg|kilo|kilos|g|gram|l|litre|litres|liter|liters|doz|dozen|darjan|दर्जन|लीटर|किलो)?\b/i);
    if (wordNumMatch && wordToNum[wordNumMatch[1].toLowerCase()]) {
      const num = wordToNum[wordNumMatch[1].toLowerCase()];
      const unitStr = wordNumMatch[2] ? wordNumMatch[2].toUpperCase() : '';
      return {
        numericQty: num,
        displayQty: unitStr ? `${num} ${unitStr}` : `${num}`,
        defaultUnit: unitStr
      };
    }

    const digitMatch = text.match(/(\d+(?:\.\d+)?|[०-९]+)\s*(kg|kilo|kilos|g|gram|grams|l|litre|litres|liter|liters|ml|doz|dozen|packet|packets|pkt|box|pcs|pieces|किलो|ग्राम|लीटर|दर्जन)?/i);
    if (digitMatch) {
      const num = parseFloat(digitMatch[1]);
      const unitStr = digitMatch[2] ? digitMatch[2].toUpperCase() : '';
      return {
        numericQty: isNaN(num) ? 1 : num,
        displayQty: unitStr ? `${num} ${unitStr}` : `${num}`,
        defaultUnit: unitStr
      };
    }

    return { numericQty: 1, displayQty: '1', defaultUnit: '' };
  }

  // Clean sub-phrase to extract pure item key
  function extractCleanItemName(subPhrase) {
    let clean = subPhrase
      .replace(/(?:no reduce|reduce to|reduce|decrease|lower|cut|kam kar do|kam karo|ghatao|ghata do|kam|घटाओ|घटा दो|कम करो|कम कर दो|कम)/gi, '')
      .replace(/(?:change quantity of|change quantity|update quantity of|update quantity|set quantity of|set quantity|make quantity|change to|update to|set to|make|change|update|set|increase|badhao|badha do|cambiar|modifier|बढ़ाओ|बढ़ा दो)/gi, '')
      .replace(/(?:remove|delete|take off|take out|cancel|drop|clear|don't want|dont want|hatao|hata do|nikalo|nikal do|mat lo|quitar|eliminar|supprimer|enlever|हटाओ|हटा दो|निकालो|निकाल दो|हटाएं|हटाए|निकालें|निकाल दे|मत लो|मत लाओ)/gi, '')
      .replace(/(?:add karo|add|kar do|करो|कर दो|कीजिये|लाओ|ला दो|चाहिए|खरीदना है|डालो|डाल दो|ले आओ|chahiye|bhi|do)/gi, '')
      .replace(/(?:why|does|do|is|are|why is|why does|what|where|how|tell me|do you have|is there|available|in stock|not available|please|kyun|kyu|hai|kya|milega|mil sakta hai|ka|ki|ke)/gi, '')
      .replace(/(\d+(?:\.\d+)?|[०-९]+)\s*(kg|kilo|kilos|g|gram|grams|l|litre|litres|liter|liters|ml|doz|dozen|packet|packets|pkt|box|pcs|pieces|pack of|bottles of|bags of|pouch of|किलो|ग्राम|लीटर|दर्जन)?/gi, '')
      .replace(/(?:ek darjan|1 darjan|ek dozen|darjan|dozen|doz|two dozen|2 dozen|2 doz|3 dozen|3 doz|4 dozen|4 doz|एक दर्जन|आधा दर्जन|दर्जन|दो दर्जन|तीन दर्जन|चार दर्जन|half a kg|half kg|half kilo|1\/2 kg|aadha kilo|aadha kg|quarter kg|1\/4 kg|3\/4 kg|one and a half kg|1\.5 kg|1 1\/2 kg|two and a half kg|2\.5 kg|500g|500 grams|250g|250 grams|half l|half litre|1\/2 l|आधा किलो|पाव किलो|डेढ़ किलो|ढाई किलो|आधा लीटर|एक लीटर|एक किलो|दो किलो|तीन किलो|दो लीटर|तीन लीटर|५०० ग्राम|२५० ग्राम|ek kilo|1 kilo)/gi, '')
      .replace(/\b(to|into|in|for|ki|ka|se|of)\b/gi, '')
      .trim();

    if ((!clean || clean.length < 2) && (subPhrase.includes('दूध') || subPhrase.includes('doodh') || subPhrase.includes('milk'))) {
      clean = 'milk';
    }
    if ((!clean || clean.length < 2) && (subPhrase.includes('केले') || subPhrase.includes('kela') || subPhrase.includes('banana'))) {
      clean = 'banana';
    }

    return clean;
  }

  // Smart Catalog Matching Helper
  function findCatalogProduct(cleanKey) {
    if (!cleanKey || cleanKey.length < 2) return null;
    const keyLower = cleanKey.toLowerCase().trim();

    return PRODUCTS_DATA.find(p => {
      const pName = p.name.toLowerCase();
      const pHindi = (p.hindiName || '').toLowerCase();
      const pSpanish = (p.spanishName || '').toLowerCase();
      const pFrench = (p.frenchName || '').toLowerCase();

      if (pName.includes(keyLower) || keyLower.includes(pName)) return true;
      if (pHindi.includes(keyLower) || keyLower.includes(pHindi)) return true;
      if (pSpanish.includes(keyLower) || keyLower.includes(pSpanish)) return true;
      if (pFrench.includes(keyLower) || keyLower.includes(pFrench)) return true;

      const tokens = keyLower.split(/\s+/);
      if (tokens.some(t => t.length > 2 && (pName.includes(t) || pHindi.includes(t) || p.tags.some(tag => tag.toLowerCase() === t)))) {
        return true;
      }

      return p.tags.some(tag => tag.toLowerCase().includes(keyLower) || keyLower.includes(tag.toLowerCase()));
    });
  }

  function detectCommandIntent(text) {
    const t = text.toLowerCase();
    
    if (/(?:remove|delete|take off|take out|cancel|drop|clear|don't want|dont want|hatao|hata do|nikalo|nikal do|mat lo|quitar|eliminar|supprimer|enlever|\bhata\b|हटाओ|हटा दो|निकालो|निकाल दो|हटाएं|हटाए|निकालें|निकाल दे|मत लो|मत लाओ)/i.test(t)) {
      return 'REMOVE';
    }

    if (/(?:no reduce|reduce to|reduce|decrease|lower|cut|kam kar do|kam karo|ghatao|ghata do|kam|reducer|घटाओ|घटा दो|कम करो|कम कर दो|कम|घटाएं|कम कीजिए)/i.test(t)) {
      return 'REDUCE';
    }

    if (/(?:change quantity|update quantity|set quantity|change to|update to|set to|make quantity|badhao|badha do|cambiar|modifier|बढ़ाओ|बढ़ा दो|बदलो|मात्रा बदलो|कीजिये)/i.test(t)) {
      return 'SET_QTY';
    }

    return 'ADD';
  }

  function removeCartItemByDirectScan(subPhrase, matchedCatalogItem) {
    const subLower = subPhrase.toLowerCase().trim();
    let removedItemName = null;

    shoppingList = shoppingList.filter(item => {
      const iName = item.name.toLowerCase();
      const iHindi = (item.hindiName || '').toLowerCase();
      const iSpanish = (item.spanishName || '').toLowerCase();
      const iFrench = (item.frenchName || '').toLowerCase();

      const matchesCatalog = matchedCatalogItem && item.name.toLowerCase() === matchedCatalogItem.name.toLowerCase();
      
      const matchesName = subLower.includes(iName) || iName.split(' ').some(w => w.length > 2 && subLower.includes(w));
      
      const matchesHindi = iHindi && (subLower.includes(iHindi) || iHindi.split(' ').some(w => w.length > 1 && subLower.includes(w)));
      
      const matchesSpanish = iSpanish && subLower.includes(iSpanish);
      const matchesFrench = iFrench && subLower.includes(iFrench);
      
      const matchesTag = (item.tags || []).some(t => {
        const tagLower = t.toLowerCase();
        return tagLower.length >= 2 && subLower.includes(tagLower);
      });

      if (matchesCatalog || matchesName || matchesHindi || matchesSpanish || matchesFrench || matchesTag) {
        removedItemName = getLocalizedProductName(item);
        return false; 
      }
      return true;
    });

    return removedItemName;
  }

  // DIRECT SHOPPING LIST SCANNING REDUCER / SETTER (Unicode Devanagari Aware)
  function reduceOrSetCartItemByDirectScan(subPhrase, matchedCatalogItem, parsedQtyObj, isReduceIntent) {
    const subLower = subPhrase.toLowerCase().trim();

    let targetItem = shoppingList.find(item => {
      const iName = item.name.toLowerCase();
      const iHindi = (item.hindiName || '').toLowerCase();
      const iSpanish = (item.spanishName || '').toLowerCase();

      const matchesCatalog = matchedCatalogItem && item.name.toLowerCase() === matchedCatalogItem.name.toLowerCase();
      const matchesName = subLower.includes(iName) || iName.split(' ').some(w => w.length > 2 && subLower.includes(w));
      const matchesHindi = iHindi && (subLower.includes(iHindi) || iHindi.split(' ').some(w => w.length > 1 && subLower.includes(w)));
      const matchesTag = (item.tags || []).some(t => {
        const tagLower = t.toLowerCase();
        return tagLower.length >= 2 && subLower.includes(tagLower);
      });

      return matchesCatalog || matchesName || matchesHindi || matchesTag;
    });

    if (targetItem) {
      const hasExplicitNumber = /(\d+|एक|दो|तीन|चार|one|two|three|four|1\/2|half|आधा)/.test(subLower);

      if (hasExplicitNumber && parsedQtyObj.numericQty > 0) {
        // STRICTLY SET TO TARGET QUANTITY!
        targetItem.numericQty = parsedQtyObj.numericQty;
        targetItem.displayQty = parsedQtyObj.displayQty !== '1' ? parsedQtyObj.displayQty : targetItem.unit;
      } else if (isReduceIntent) {
        // DECREASE BY STEP (e.g. 3 L -> 2 L -> 1 L)
        const step = (targetItem.unit === 'kg' || targetItem.unit === 'L' || targetItem.unit === 'doz') ? 1 : 0.5;
        targetItem.numericQty -= step;

        if (targetItem.numericQty <= 0) {
          const removedName = getLocalizedProductName(targetItem);
          shoppingList = shoppingList.filter(i => i.id !== targetItem.id);
          return { action: 'removed', name: removedName };
        } else {
          targetItem.displayQty = `${targetItem.numericQty} ${targetItem.unit}`;
        }
      }

      return { action: 'updated', name: getLocalizedProductName(targetItem), displayQty: targetItem.displayQty };
    }

    return null;
  }


  function processVoiceCommand(text) {
    const rawText = text.toLowerCase().trim();
    console.log('Processing Command:', rawText);

    // Language switch voice commands
    if (rawText.includes('spanish') || rawText.includes('español')) {
      langSelect.value = 'es-ES';
      langSelect.dispatchEvent(new Event('change'));
      return;
    }
    if (rawText.includes('french') || rawText.includes('français')) {
      langSelect.value = 'fr-FR';
      langSelect.dispatchEvent(new Event('change'));
      return;
    }
    if (rawText.includes('hindi') || rawText.includes('हिंदी')) {
      langSelect.value = 'hi-IN';
      langSelect.dispatchEvent(new Event('change'));
      return;
    }
    if (rawText.includes('english')) {
      langSelect.value = 'en-IN';
      langSelect.dispatchEvent(new Event('change'));
      return;
    }

    // Clear List Command
    if (rawText.includes('clear list') || rawText.includes('delete all') || rawText.includes('empty list') || rawText.includes('saaf karo') || rawText.includes('sab hatao') || rawText.includes('सब हटाओ') || rawText.includes('लिस्ट साफ करो')) {
      clearShoppingList();
      return;
    }

    // SEARCH INTENT GUARD
    const isSearchIntent = /^(find|search|search for|look for|where is|show me|dhoondho|dikhao|ढूंढो|दिखाओ|खोजो)\b/.test(rawText) ||
                           (rawText.includes('find') && !rawText.includes('add') && !rawText.includes('जोड़ो')) ||
                           (rawText.includes('search') && !rawText.includes('add') && !rawText.includes('जोड़ो')) ||
                           (rawText.includes('ढूंढो') || rawText.includes('दिखाओ') || rawText.includes('खोजो'));

    if (isSearchIntent) {
      let searchQuery = rawText
        .replace(/^(find|search for|search|look for|where is|show me|dhoondho|dikhao|ढूंढो|दिखाओ|खोजो)\s*/g, '')
        .replace(/(?:under|below|less than|max|kam|कम)\s*(?:₹|rupees|rs\.?|रुपये)?\s*\d+/g, '')
        .trim();

      const priceFilterMatch = rawText.match(/(?:under|below|less than|max|kam|कम)\s*(?:₹|rupees|rs\.?|रुपये)?\s*(\d+)/);
      if (priceFilterMatch) {
        maxPriceFilter = parseFloat(priceFilterMatch[1]);
      } else {
        maxPriceFilter = null;
      }

      searchInput.value = searchQuery;
      renderProductGrid();

      const searchFeedback = currentLanguage === 'hi-IN' ?
        (searchQuery ? `"${searchQuery}" खोजा जा रहा है` : `₹${maxPriceFilter} से कम वाले उत्पाद दिखाए जा रहे हैं`) :
        (searchQuery ? `Searching for ${searchQuery}` : `Filtering products under ₹${maxPriceFilter}`);

      speak(searchFeedback);
      showToast(searchFeedback, '🔍');
      return; 
    }

    // MULTI-ITEM SENTENCE SPLITTING
    const itemSubPhrases = rawText
      .split(/\s*(?:,\s*|\s+and\s+|\s+&\s+|\s+plus\s+|\s+also\s+|\s+along with\s+|\s+aur\s+|\s+tatha\s+|\s+और\s+|\s+तथा\s+)\s*/)
      .filter(phrase => phrase.trim().length > 0);

    let itemsAdded = [];
    let itemsRemoved = [];
    let itemsUpdated = [];
    let itemsUnavailable = [];

    itemSubPhrases.forEach(subPhrase => {
      const intent = detectCommandIntent(subPhrase);
      const parsedQtyObj = parseFractionQuantity(subPhrase);
      let cleanItemKey = extractCleanItemName(subPhrase);
      let matchedCatalogItem = findCatalogProduct(cleanItemKey || subPhrase);

      if (intent === 'REMOVE') {
        const removedName = removeCartItemByDirectScan(subPhrase, matchedCatalogItem);
        if (removedName) {
          itemsRemoved.push(removedName);
        } else {
          const nameToDisplay = matchedCatalogItem ? getLocalizedProductName(matchedCatalogItem) : capitalize(cleanItemKey || subPhrase);
          const notInCartMsg = currentLanguage === 'hi-IN' ? `${nameToDisplay} लिस्ट में नहीं है` : `${nameToDisplay} is not in your list`;
          itemsUnavailable.push(notInCartMsg);
        }
      } else if (intent === 'REDUCE' || intent === 'SET_QTY') {
        const updatedInfo = reduceOrSetCartItemByDirectScan(subPhrase, matchedCatalogItem, parsedQtyObj, intent === 'REDUCE');
        if (updatedInfo) {
          if (updatedInfo.action === 'removed') {
            itemsRemoved.push(updatedInfo.name);
          } else {
            itemsUpdated.push(`${updatedInfo.name} (${updatedInfo.displayQty})`);
          }
        } else {
          const nameToDisplay = matchedCatalogItem ? getLocalizedProductName(matchedCatalogItem) : capitalize(cleanItemKey || subPhrase);
          const notInCartMsg = currentLanguage === 'hi-IN' ? `${nameToDisplay} लिस्ट में नहीं है` : `${nameToDisplay} is not in your list`;
          itemsUnavailable.push(notInCartMsg);
        }
      } else {
        if (matchedCatalogItem) {
          executeAddItem({
            name: matchedCatalogItem.name,
            hindiName: matchedCatalogItem.hindiName,
            spanishName: matchedCatalogItem.spanishName,
            frenchName: matchedCatalogItem.frenchName,
            category: matchedCatalogItem.category,
            price: matchedCatalogItem.price,
            unit: matchedCatalogItem.unit,
            numericQty: parsedQtyObj.numericQty,
            displayQty: parsedQtyObj.displayQty !== '1' ? parsedQtyObj.displayQty : matchedCatalogItem.unit
          });
          itemsAdded.push(`${parsedQtyObj.displayQty !== '1' ? parsedQtyObj.displayQty + ' ' : ''}${getLocalizedProductName(matchedCatalogItem)}`);
        } else {
          itemsUnavailable.push(capitalize(cleanItemKey || subPhrase));
        }
      }
    });

    // Provide Voice & Visual Feedback
    if (itemsAdded.length > 0) {
      playSound('add');
      saveState();
      const feedbackMsg = currentLanguage === 'hi-IN' ?
        `${itemsAdded.join(', ')} सूची में जोड़ा गया` :
        `Added ${itemsAdded.join(', ')} to your list`;
      showToast(feedbackMsg, '🛒');
      speak(feedbackMsg);
    }
    
    if (itemsRemoved.length > 0) {
      playSound('remove');
      saveState();
      const feedbackMsg = currentLanguage === 'hi-IN' ?
        `${itemsRemoved.join(', ')} सूची से हटाया गया` :
        `Removed ${itemsRemoved.join(', ')} from your list`;
      showToast(feedbackMsg, '🗑️');
      speak(feedbackMsg);
    }

    if (itemsUpdated.length > 0) {
      playSound('add');
      saveState();
      const feedbackMsg = currentLanguage === 'hi-IN' ?
        `${itemsUpdated.join(', ')} की मात्रा बदल दी गई` :
        `Updated quantity for ${itemsUpdated.join(', ')}`;
      showToast(feedbackMsg, '📉');
      speak(feedbackMsg);
    }

    if (itemsUnavailable.length > 0 && itemsAdded.length === 0 && itemsRemoved.length === 0 && itemsUpdated.length === 0) {
      playSound('error');
      const unavailMsg = itemsUnavailable.join(', ');
      showToast(unavailMsg, '❌');
      speak(unavailMsg);
    }
  }

  function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Execute Add Item
  function executeAddItem(item) {
    const existingIndex = shoppingList.findIndex(i => i.name.toLowerCase() === item.name.toLowerCase());
    if (existingIndex > -1) {
      shoppingList[existingIndex].numericQty += item.numericQty;
      shoppingList[existingIndex].displayQty = `${shoppingList[existingIndex].numericQty} ${item.unit}`;
    } else {
      shoppingList.push({
        id: 'item-' + Date.now() + Math.random().toString(36).substr(2, 4),
        name: item.name,
        hindiName: item.hindiName || item.name,
        spanishName: item.spanishName || item.name,
        frenchName: item.frenchName || item.name,
        category: item.category || 'General',
        price: item.price || 60,
        unit: item.unit || 'unit',
        numericQty: item.numericQty || 1,
        displayQty: item.displayQty || `${item.numericQty} ${item.unit}`,
        checked: false
      });
    }
  }

  function clearShoppingList() {
    if (shoppingList.length === 0) return;
    shoppingList = [];
    playSound('remove');
    saveState();
    const msg = currentLanguage === 'hi-IN' ? 'शॉपिंग लिस्ट खाली कर दी गई' : 'Shopping list cleared!';
    showToast(msg, '🧹');
    speak(msg);
  }

  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', clearShoppingList);
  }

  // Render Shopping List UI
  function renderShoppingList() {
    if (shoppingList.length === 0) {
      shoppingListContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🛒</div>
          <p style="font-weight: 700; color: #1e1b4b;">${currentLanguage === 'hi-IN' ? 'आपकी लिस्ट खाली है!' : 'Your shopping list is empty!'}</p>
          <p style="font-size: 0.85rem; margin-top: 0.25rem;">${currentLanguage === 'hi-IN' ? 'माइक दबाएं और कहें <strong>"दूध कम करो"</strong> या <strong>"दूध हटाओ"</strong>' : 'Tap the mic or say <strong>"reduce milk"</strong> or <strong>"remove milk"</strong>'}</p>
        </div>
      `;
      totalItemCount.innerText = '0';
      totalPrice.innerText = '₹0';
      return;
    }

    const grouped = {};
    let grandTotal = 0;
    let countTotal = 0;

    shoppingList.forEach(item => {
      const cat = item.category || 'General';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(item);

      if (!item.checked) {
        grandTotal += (item.price * (item.numericQty || 1));
        countTotal += 1;
      }
    });

    totalItemCount.innerText = countTotal;
    totalPrice.innerText = `₹${grandTotal.toFixed(0)}`;

    let html = '';
    for (const [category, items] of Object.entries(grouped)) {
      html += `
        <div class="category-group">
          <div class="category-header">
            <span>${category}</span>
            <span style="opacity: 0.7; font-size: 0.75rem;">${items.length} item${items.length > 1 ? 's' : ''}</span>
          </div>
      `;

      items.forEach(item => {
        const displayName = getLocalizedProductName(item);
        html += `
          <div class="list-item ${item.checked ? 'checked' : ''}" data-id="${item.id}">
            <input type="checkbox" class="item-check-input" ${item.checked ? 'checked' : ''} onchange="toggleItemCheck('${item.id}')" />
            <div class="item-info">
              <div class="item-name">${displayName}</div>
              <div class="item-meta">Qty: <strong>${item.displayQty}</strong> • ₹${(item.price * item.numericQty).toFixed(0)}</div>
            </div>
            <div class="qty-controls">
              <button class="btn-qty" onclick="updateQty('${item.id}', -0.5)">-</button>
              <span class="qty-val" style="font-size:0.75rem;">${item.displayQty}</span>
              <button class="btn-qty" onclick="updateQty('${item.id}', 0.5)">+</button>
            </div>
            <button class="btn-delete-item" onclick="deleteItem('${item.id}')" title="Delete item">✕</button>
          </div>
        `;
      });

      html += `</div>`;
    }

    shoppingListContainer.innerHTML = html;
  }


  window.toggleItemCheck = (id) => {
    const item = shoppingList.find(i => i.id === id);
    if (item) {
      item.checked = !item.checked;
      saveState();
    }
  };

  window.updateQty = (id, delta) => {
    const item = shoppingList.find(i => i.id === id);
    if (item) {
      item.numericQty = Math.max(0.25, item.numericQty + delta);
      item.displayQty = `${item.numericQty} ${item.unit}`;
      saveState();
    }
  };

  window.deleteItem = (id) => {
    const item = shoppingList.find(i => i.id === id);
    if (item) {
      shoppingList = shoppingList.filter(i => i.id !== id);
      playSound('remove');
      saveState();
      showToast(`Removed ${item.name}`, '🗑️');
    }
  };

  // Render Smart AI Suggestions
  function renderAISuggestions() {
    let suggestionsHtml = '';

    const hasRegularMilk = shoppingList.some(i => i.name.toLowerCase().includes('toned milk'));
    if (hasRegularMilk) {
      suggestionsHtml += `
        <div class="ai-suggestion-box">
          <div class="ai-header">
            <span>💡 ${currentLanguage === 'hi-IN' ? 'हेल्थ विकल्प' : 'Smart Health Substitute'}</span>
            <span class="ai-sub-badge">AI Pick</span>
          </div>
          <div class="ai-text">
            ${currentLanguage === 'hi-IN' ? 'आपने अमूल दूध जोड़ा है। लैक्टोज-मुक्त विकल्प के लिए <strong>एपिकेमिया बादाम दूध</strong> आज़माएं!' : 'You added Amul Toned Milk. Try Epigamia Almond Milk for lactose-free, lower calories!'}
          </div>
          <button class="ai-action-btn" onclick="addSuggestedProduct('Epigamia Unsweetened Almond Milk')">
            + ${currentLanguage === 'hi-IN' ? 'बादाम दूध बदलें (₹195)' : 'Swap for 1 L Almond Milk (₹195)'}
          </button>
        </div>
      `;
    }

    suggestionsHtml += `
      <div class="ai-suggestion-box" style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border-color: #93c5fd;">
        <div class="ai-header" style="color: #1e40af;">
          <span>🔄 ${currentLanguage === 'hi-IN' ? 'कम स्टॉक पूर्वानुमान' : 'Low Stock Prediction'}</span>
          <span class="ai-sub-badge" style="background: #bfdbfe; color: #1e3a8a;">Weekly</span>
        </div>
        <div class="ai-text" style="color: #1e3a8a;">
          ${currentLanguage === 'hi-IN' ? 'आपके पास <strong>आशीर्वाद आटा</strong> कम होने वाला है। अभी मंगाएं?' : 'You usually run low on Aashirvaad Atta & Brown Eggs. Replenish now?'}
        </div>
        <button class="ai-action-btn" style="background: #2563eb;" onclick="addSuggestedProduct('Aashirvaad Shuddha Chakki Atta')">
          + ${currentLanguage === 'hi-IN' ? '५ किलो आटा जोड़ें (₹260)' : 'Add 5 kg Atta (₹260)'}
        </button>
      </div>
    `;

    suggestionsHtml += `
      <div class="ai-suggestion-box" style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border-color: #6ee7b7;">
        <div class="ai-header" style="color: #065f46;">
          <span>🌱 ${currentLanguage === 'hi-IN' ? 'ताज़ा सीज़न ऑफर' : 'Fresh Seasonal Deal'}</span>
          <span class="ai-sub-badge" style="background: #a7f3d0; color: #064e3b;">FRESH</span>
        </div>
        <div class="ai-text" style="color: #064e3b;">
          ${currentLanguage === 'hi-IN' ? '<strong>नागपुर मीठे संतरे</strong> और <strong>शिमला सेब</strong> ताज़ा सीज़न में हैं!' : 'Nagpur Sweet Oranges & Shimla Apples are fresh in season!'}
        </div>
        <button class="ai-action-btn" style="background: #10b981;" onclick="addSuggestedProduct('Nagpur Sweet Oranges')">
          + ${currentLanguage === 'hi-IN' ? 'आधा किलो संतरा जोड़ें (₹40)' : 'Add 1/2 kg Oranges (₹40)'}
        </button>
      </div>
    `;

    aiSuggestionsContainer.innerHTML = suggestionsHtml;

    if (recipeKitsContainer) {
      let kitHtml = '';
      RECIPE_KITS.forEach(kit => {
        let title = kit.title;
        let desc = kit.description;

        if (currentLanguage === 'hi-IN') {
          title = kit.hindiTitle || kit.title;
          desc = kit.descriptionHindi || kit.description;
        } else if (currentLanguage === 'es-ES') {
          title = kit.spanishTitle || kit.title;
          desc = kit.descriptionSpanish || kit.description;
        } else if (currentLanguage === 'fr-FR') {
          title = kit.frenchTitle || kit.title;
          desc = kit.descriptionFrench || kit.description;
        }

        kitHtml += `
          <div class="recipe-kit-card">
            <div class="kit-header">
              <span class="kit-title">${kit.icon} ${title}</span>
              <span class="ai-sub-badge">${kit.badge}</span>
            </div>
            <div class="kit-desc">${desc}</div>
            <button class="ai-action-btn" style="width: 100%; justify-content: center;" onclick="addRecipeKit('${kit.id}')">
              + ${currentLanguage === 'hi-IN' ? 'कॉम्बो जोड़ें' : (currentLanguage === 'es-ES' ? 'Añadir Combo' : (currentLanguage === 'fr-FR' ? 'Ajouter Kit' : 'Add All Kit Ingredients'))}
            </button>
          </div>
        `;
      });
      recipeKitsContainer.innerHTML = kitHtml;
    }
  }

  window.addSuggestedProduct = (productName) => {
    const item = PRODUCTS_DATA.find(p => p.name === productName);
    if (item) {
      executeAddItem({
        name: item.name,
        hindiName: item.hindiName,
        spanishName: item.spanishName,
        frenchName: item.frenchName,
        category: item.category,
        price: item.price,
        unit: item.unit,
        numericQty: 1,
        displayQty: `1 ${item.unit}`
      });
      playSound('add');
      saveState();
      const addedMsg = `${getLocalizedProductName(item)} ${currentLanguage === 'hi-IN' ? 'जोड़ा गया' : 'added'}`;
      showToast(addedMsg, '🛒');
      speak(addedMsg);
    }
  };

  window.addRecipeKit = (kitId) => {
    const kit = RECIPE_KITS.find(k => k.id === kitId);
    if (kit) {
      kit.items.forEach(i => {
        executeAddItem({
          name: i.name,
          category: i.category,
          price: i.price,
          unit: 'unit',
          numericQty: 1,
          displayQty: `1 unit`
        });
      });
      playSound('add');
      saveState();
      const kitMsg = currentLanguage === 'hi-IN' ? `${kit.hindiTitle} जोड़ा गया!` : `Added ${kit.title} Combo!`;
      speak(kitMsg);
      showToast(kitMsg, '🥘');
    }
  };

  // Render Homepage & Search Product Grid
  function renderProductGrid() {
    const query = searchInput.value.toLowerCase().trim();
    
    let filtered = PRODUCTS_DATA.filter(product => {
      const matchesQuery = !query ||
        product.name.toLowerCase().includes(query) ||
        (product.hindiName && product.hindiName.toLowerCase().includes(query)) ||
        (product.spanishName && product.spanishName.toLowerCase().includes(query)) ||
        (product.frenchName && product.frenchName.toLowerCase().includes(query)) ||
        product.category.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.tags.some(tag => tag.toLowerCase().includes(query) || query.includes(tag.toLowerCase()));

      const matchesPrice = !maxPriceFilter || product.price <= maxPriceFilter;

      return matchesQuery && matchesPrice;
    });

    if (filtered.length === 0) {
      productGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">🔍</div>
          <p style="font-weight: 700;">${currentLanguage === 'hi-IN' ? `"${query}" के लिए कोई उत्पाद नहीं मिला` : `No items found matching "${query}"`}</p>
          <p style="font-size: 0.85rem; margin-top: 0.25rem;">${currentLanguage === 'hi-IN' ? 'संतरा, पनीर, दूध, सेब या चाय खोजें।' : 'Try searching for "oranges", "paneer", "milk", or "apples".'}</p>
        </div>
      `;
      return;
    }

    let html = '';
    filtered.forEach(p => {
      const mainTitle = getLocalizedProductName(p);
      const subTitle = (currentLanguage === 'hi-IN' || currentLanguage === 'es-ES' || currentLanguage === 'fr-FR') ?
        `<div style="font-size:0.78rem; color:#64748b; font-weight:600; margin-top:2px;">${p.name}</div>` : '';

      html += `
        <div class="product-card">
          <div class="product-img-wrapper">
            <img src="${p.image}" alt="${mainTitle}" class="product-img" loading="lazy" />
            ${p.organic ? '<span class="badge-tag">ORGANIC</span>' : ''}
            ${p.inSeason ? '<span class="badge-tag seasonal" style="top:30px;">SEASONAL</span>' : ''}
          </div>
          <div class="product-details">
            <span class="product-category">${p.category} • ${p.brand}</span>
            <div class="product-name" style="font-size:1rem; font-weight:800; color:#1e1b4b;">${mainTitle}</div>
            ${subTitle}
            <div class="product-footer">
              <div>
                <span class="product-price">₹${p.price}</span>
                <span class="product-unit">/${p.unit}</span>
              </div>
              <button class="btn-add-item" onclick="addSuggestedProduct('${p.name}')" title="Add to list">+</button>
            </div>
          </div>
        </div>
      `;
    });

    productGrid.innerHTML = html;
  }

  searchInput.addEventListener('input', renderProductGrid);

  window.filterByPrice = (maxPrice, element) => {
    document.querySelectorAll('.btn-filter-price').forEach(b => b.classList.remove('active'));
    if (maxPriceFilter === maxPrice) {
      maxPriceFilter = null;
    } else {
      maxPriceFilter = maxPrice;
      if (element) element.classList.add('active');
    }
    renderProductGrid();
  };

  // Voice Example Chip Click
  window.triggerVoiceExample = (cmdText) => {
    micTranscript.style.display = 'flex';
    transcriptText.innerText = `"${cmdText}"`;
    processVoiceCommand(cmdText);
  };

  // Initial Renders
  renderProductGrid();
  renderShoppingList();
  renderAISuggestions();
});
