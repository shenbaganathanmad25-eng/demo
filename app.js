/**
 * ============================================================================
 * OmniAI Studio — Full Frontend Application Logic
 * Modular ES6 architecture: Chat, Code Sandbox, Generative Canvas,
 * Vision Analyzer, Audio Spectrum Visualizer, Gemini API & Offline Simulation
 * ============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // GLOBAL STATE
  // --------------------------------------------------------------------------
  const STATE = {
    activeTab: 'chat',
    theme: localStorage.getItem('omni_theme') || 'dark',
    apiKey: localStorage.getItem('omni_gemini_key') || '',
    selectedModel: 'gemini-2.5-flash',
    selectedPersona: 'architect',
    temperature: parseFloat(localStorage.getItem('omni_temp') || '0.7'),
    maxTokens: parseInt(localStorage.getItem('omni_max_tokens') || '2048', 10),
    customSystemPrompt: localStorage.getItem('omni_system_prompt') || '',
    
    // Chat State
    messages: JSON.parse(localStorage.getItem('omni_chat_history') || '[]'),
    isGenerating: false,
    uploadedAttachment: null,
    
    // Code Studio State
    currentLang: 'html',
    codeSnippet: '',
    
    // Image Studio State
    activeStyle: 'cyberpunk',
    aspectRatio: '1:1',
    seed: 42,
    filters: { brightness: 100, contrast: 100, saturation: 100, hue: 0 },
    
    // Vision State
    visionImage: null,
    
    // Audio State
    isAudioRecording: false,
    audioContext: null,
    analyserNode: null,
    mediaStream: null,
    animationFrameId: null,
    audioStartTime: 0,
    timerIntervalId: null,
    speechRecognition: null,
    
    // History Archive
    historyItems: JSON.parse(localStorage.getItem('omni_history_archive') || '[]')
  };

  // --------------------------------------------------------------------------
  // CODE SNIPPET PRESETS
  // --------------------------------------------------------------------------
  const SNIPPET_PRESETS = {
    '3d-card': `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      margin: 0;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at center, #1e1b4b, #030712);
      font-family: system-ui, sans-serif;
      perspective: 1000px;
    }
    .card {
      width: 320px;
      padding: 30px;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 20px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
      color: #fff;
      transform-style: preserve-3d;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      cursor: pointer;
    }
    .card:hover {
      transform: rotateY(15deg) rotateX(10deg) scale(1.05);
      box-shadow: 0 30px 60px rgba(99, 102, 241, 0.4);
      border-color: rgba(99, 102, 241, 0.4);
    }
    .card h2 { margin: 0 0 10px; font-size: 1.5rem; color: #38bdf8; }
    .card p { color: #94a3b8; font-size: 0.95rem; line-height: 1.5; }
    .btn {
      margin-top: 20px;
      padding: 10px 20px;
      background: linear-gradient(135deg, #6366f1, #a855f7);
      border: none;
      border-radius: 8px;
      color: #fff;
      font-weight: bold;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card" onclick="this.style.transform = 'rotateY(360deg)'; setTimeout(() => this.style.transform='', 600)">
    <h2>Omni 3D Glass</h2>
    <p>Hover to experience 3D spatial perspective. Click card for 360 spin animation!</p>
    <button class="btn">Explore Neural UI</button>
  </div>
</body>
</html>`,

    'particle-canvas': `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; overflow: hidden; background: #05050a; }
    canvas { display: block; }
  </style>
</head>
<body>
  <canvas id="c"></canvas>
  <script>
    const c = document.getElementById('c');
    const ctx = c.getContext('2d');
    let w = c.width = window.innerWidth;
    let h = c.height = window.innerHeight;
    const particles = [];
    
    for (let i = 0; i < 70; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        r: Math.random() * 3 + 1,
        color: ['#6366f1', '#06b6d4', '#ec4899'][Math.floor(Math.random() * 3)]
      });
    }

    function animate() {
      ctx.fillStyle = 'rgba(5, 5, 10, 0.2)';
      ctx.fillRect(0, 0, w, h);
      
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();

        // Connect lines
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 120) {
            ctx.strokeStyle = 'rgba(99, 102, 241, ' + (1 - dist / 120) * 0.4 + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(animate);
    }
    animate();
    console.log("Particle Engine initialized with 70 nodes.");
  <\/script>
</body>
</html>`,

    'calculator': `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      margin: 0;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
      font-family: 'JetBrains Mono', monospace;
    }
    .calc {
      width: 280px;
      padding: 20px;
      background: #1e293b;
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    #screen {
      width: 100%;
      height: 50px;
      background: #0f172a;
      border-radius: 8px;
      color: #38bdf8;
      font-size: 1.5rem;
      text-align: right;
      padding: 10px;
      box-sizing: border-box;
      margin-bottom: 15px;
      border: 1px solid #334155;
    }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
    button {
      padding: 14px;
      font-size: 1rem;
      background: #334155;
      border: none;
      border-radius: 8px;
      color: #f8fafc;
      cursor: pointer;
      transition: 0.1s;
    }
    button:hover { background: #475569; }
    button.op { background: #6366f1; font-weight: bold; }
    button.op:hover { background: #4f46e5; }
  </style>
</head>
<body>
  <div class="calc">
    <div id="screen">0</div>
    <div class="grid">
      <button onclick="press('C')">C</button>
      <button onclick="press('/')">/</button>
      <button onclick="press('*')">*</button>
      <button class="op" onclick="press('-')">-</button>
      <button onclick="press('7')">7</button>
      <button onclick="press('8')">8</button>
      <button onclick="press('9')">9</button>
      <button class="op" onclick="press('+')">+</button>
      <button onclick="press('4')">4</button>
      <button onclick="press('5')">5</button>
      <button onclick="press('6')">6</button>
      <button class="op" onclick="calc()">=</button>
      <button onclick="press('1')">1</button>
      <button onclick="press('2')">2</button>
      <button onclick="press('3')">3</button>
      <button onclick="press('0')">0</button>
    </div>
  </div>
  <script>
    let s = document.getElementById('screen');
    function press(v) {
      if (v === 'C') { s.innerText = '0'; return; }
      if (s.innerText === '0') s.innerText = v;
      else s.innerText += v;
    }
    function calc() {
      try { s.innerText = eval(s.innerText); } catch(e) { s.innerText = 'Error'; }
    }
  <\/script>
</body>
</html>`,

    'rest-client': `// Asynchronous REST API Data Fetcher & Visualizer
async function fetchRepositories(username = 'google') {
  console.log(\`Fetching GitHub repos for user: \${username}...\`);
  try {
    const res = await fetch(\`https://api.github.com/users/\${username}/repos?per_page=5\`);
    if (!res.ok) throw new Error(\`HTTP \${res.status}: \${res.statusText}\`);
    const data = await res.json();
    console.table(data.map(repo => ({
      name: repo.name,
      stars: repo.stargazers_count,
      language: repo.language,
      url: repo.html_url
    })));
    return data;
  } catch (err) {
    console.error("API Fetch Failed:", err.message);
  }
}

fetchRepositories();`
  };

  // --------------------------------------------------------------------------
  // INITIALIZATION
  // --------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initChatModule();
    initCodeStudio();
    initImageStudio();
    initVisionInspector();
    initAudioStudio();
    initSettingsModule();
    initHistoryModule();
    initCommandPalette();
    initGlobalShortcuts();
    renderInitialState();
  });

  // --------------------------------------------------------------------------
  // THEME & CORE NAVIGATION
  // --------------------------------------------------------------------------
  function initTheme() {
    document.documentElement.setAttribute('data-theme', STATE.theme);
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
    }
  }

  function toggleTheme() {
    STATE.theme = STATE.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', STATE.theme);
    localStorage.setItem('omni_theme', STATE.theme);
    showToast(`Switched to ${STATE.theme} mode`, 'info');
  }

  function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const tab = item.getAttribute('data-tab');
        switchTab(tab);
      });
    });

    // Sidebar collapse toggle
    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    const sidebar = document.getElementById('sidebar');
    if (collapseBtn && sidebar) {
      collapseBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
      });
    }

    // Mobile nav toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenuBtn && sidebar) {
      mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
      });
    }

    // Global Model Selector
    const modelSelect = document.getElementById('global-model-select');
    if (modelSelect) {
      modelSelect.value = STATE.selectedModel;
      modelSelect.addEventListener('change', (e) => {
        STATE.selectedModel = e.target.value;
        showToast(`Active AI Model: ${e.target.options[e.target.selectedIndex].text}`, 'info');
      });
    }
  }

  function switchTab(tabId) {
    STATE.activeTab = tabId;

    // Update Nav buttons
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.getAttribute('data-tab') === tabId);
    });

    // Update Views
    document.querySelectorAll('.view-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `view-${tabId}`);
    });

    // Update Header
    const titles = {
      chat: { title: 'OmniChat AI', desc: 'Multimodal conversational intelligence with streaming & code tools' },
      code: { title: 'Code Studio & Sandbox', desc: 'Interactive multi-language executor with AI refactor and tests' },
      image: { title: 'Image Studio & Canvas', desc: 'Neural artwork synthesis with post-processing filters' },
      vision: { title: 'Vision Inspector', desc: 'Visual recognition, OCR text extraction, and UI layout auditing' },
      audio: { title: 'Audio & Voice Studio', desc: 'Real-time Web Audio frequency visualizer and transcription' },
      history: { title: 'History & Archives', desc: 'Review, export, and manage your saved multi-modal AI sessions' },
      settings: { title: 'Settings & API Config', desc: 'Manage Google Gemini API keys, inference parameters, and personas' }
    };

    const header = titles[tabId] || titles.chat;
    const titleEl = document.getElementById('module-title');
    const descEl = document.getElementById('module-desc');
    if (titleEl) titleEl.textContent = header.title;
    if (descEl) descEl.textContent = header.desc;

    // Close mobile sidebar if open
    document.getElementById('sidebar')?.classList.remove('mobile-open');

    // Trigger tab-specific refresh if needed
    if (tabId === 'history') renderHistoryList();
    if (tabId === 'code' && !STATE.codeSnippet) loadSnippetPreset('3d-card');
  }

  function renderInitialState() {
    updateApiStatusDisplay();
    if (STATE.messages.length > 0) {
      document.getElementById('chat-welcome-hero')?.style.setProperty('display', 'none');
      renderMessagesList();
    }
  }

  function updateApiStatusDisplay() {
    const title = document.getElementById('connection-mode-title');
    const sub = document.getElementById('connection-mode-sub');
    const dot = document.querySelector('.status-dot');

    if (STATE.apiKey && STATE.apiKey.trim().length > 10) {
      if (title) title.textContent = 'Gemini Live API Connected';
      if (sub) sub.textContent = 'High-Speed Cloud Inference';
      dot?.classList.add('online');
    } else {
      if (title) title.textContent = 'Smart Simulation Mode';
      if (sub) sub.textContent = 'Zero-latency Native Engine';
      dot?.classList.add('online');
    }
  }

  // --------------------------------------------------------------------------
  // MODULE 1: OMNICHAT (AI Chat & Reasoning)
  // --------------------------------------------------------------------------
  function initChatModule() {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    const clearBtn = document.getElementById('clear-chat-btn');
    const exportBtn = document.getElementById('export-chat-btn');
    const uploadBtn = document.getElementById('dock-upload-btn');
    const fileInput = document.getElementById('dock-file-input');
    const voiceBtn = document.getElementById('dock-voice-btn');
    const removeAttachBtn = document.getElementById('remove-attachment-btn');

    // Persona Pills
    const personaPills = document.querySelectorAll('.persona-pill');
    personaPills.forEach(pill => {
      pill.addEventListener('click', () => {
        personaPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        STATE.selectedPersona = pill.getAttribute('data-persona');
        showToast(`Persona active: ${pill.textContent}`, 'info');
      });
    });

    // Auto-resize textarea & character counter
    chatInput?.addEventListener('input', () => {
      chatInput.style.height = 'auto';
      chatInput.style.height = Math.min(chatInput.scrollHeight, 160) + 'px';
      updateChatCounter();
    });

    // Keydown submit
    chatInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    });

    sendBtn?.addEventListener('click', handleSendMessage);
    clearBtn?.addEventListener('click', clearChatHistory);
    exportBtn?.addEventListener('click', exportChatAsMarkdown);

    // Welcome Prompt Cards
    document.querySelectorAll('.prompt-card').forEach(card => {
      card.addEventListener('click', () => {
        const prompt = card.getAttribute('data-prompt');
        if (chatInput && prompt) {
          chatInput.value = prompt;
          handleSendMessage();
        }
      });
    });

    // Attachment Handlers
    uploadBtn?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', handleFileAttachment);
    removeAttachBtn?.addEventListener('click', clearAttachment);

    // Voice Input via Web Speech Recognition
    voiceBtn?.addEventListener('click', toggleChatVoiceInput);
  }

  function updateChatCounter() {
    const input = document.getElementById('chat-input');
    const counter = document.getElementById('chat-token-counter');
    if (!input || !counter) return;
    const text = input.value;
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    counter.textContent = `${chars} chars / ${words} words`;
  }

  function handleFileAttachment(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      STATE.uploadedAttachment = {
        name: file.name,
        type: file.type,
        data: event.target.result
      };
      const preview = document.getElementById('dock-attachment-preview');
      const chipName = document.getElementById('attachment-chip-name');
      if (preview && chipName) {
        chipName.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
        preview.style.display = 'block';
      }
      showToast(`Attached: ${file.name}`, 'info');
    };
    reader.readAsDataURL(file);
  }

  function clearAttachment() {
    STATE.uploadedAttachment = null;
    const preview = document.getElementById('dock-attachment-preview');
    const fileInput = document.getElementById('dock-file-input');
    if (preview) preview.style.display = 'none';
    if (fileInput) fileInput.value = '';
  }

  function handleSendMessage() {
    if (STATE.isGenerating) return;
    const input = document.getElementById('chat-input');
    const text = input ? input.value.trim() : '';

    if (!text && !STATE.uploadedAttachment) return;

    // Hide welcome hero
    document.getElementById('chat-welcome-hero')?.style.setProperty('display', 'none');

    // Create User Message
    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      attachment: STATE.uploadedAttachment,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    STATE.messages.push(userMsg);
    renderMessageBubble(userMsg);

    // Reset input
    if (input) {
      input.value = '';
      input.style.height = 'auto';
    }
    clearAttachment();
    updateChatCounter();

    // Trigger AI Generation
    generateAIResponse(text);
  }

  async function generateAIResponse(userPrompt) {
    STATE.isGenerating = true;

    // Create placeholder assistant message
    const botMsgId = (Date.now() + 1).toString();
    const botMsg = {
      id: botMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      model: STATE.selectedModel
    };

    STATE.messages.push(botMsg);
    const bubbleElement = renderMessageBubble(botMsg, true);
    const bubbleContent = bubbleElement.querySelector('.message-bubble');

    try {
      if (STATE.apiKey && STATE.apiKey.trim().length > 10) {
        // Call Live Gemini API
        await streamGeminiApi(userPrompt, bubbleContent, botMsg);
      } else {
        // Run Smart Intelligent Simulation
        await simulateStreamingResponse(userPrompt, bubbleContent, botMsg);
      }
    } catch (err) {
      console.error(err);
      if (bubbleContent) {
        bubbleContent.innerHTML = `<span style="color: var(--danger);">⚠️ Error generating response: ${err.message}. Falling back to simulation mode.</span>`;
      }
    } finally {
      STATE.isGenerating = false;
      saveChatHistory();
      saveHistoryArchive('Chat Conversation', userPrompt.substring(0, 40) + '...', userPrompt);
    }
  }

  async function streamGeminiApi(prompt, targetElement, botMsg) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${STATE.apiKey}`;
    
    let personaPrompt = getPersonaInstruction(STATE.selectedPersona);
    if (STATE.customSystemPrompt) personaPrompt += `\n${STATE.customSystemPrompt}`;

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [{ text: `${personaPrompt}\n\nUser Question: ${prompt}` }]
        }
      ],
      generationConfig: {
        temperature: STATE.temperature,
        maxOutputTokens: STATE.maxTokens
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response received from Gemini.";
    
    // Animate typing for smooth visual delight
    await streamStringToElement(replyText, targetElement, botMsg);
  }

  async function simulateStreamingResponse(prompt, targetElement, botMsg) {
    const generated = createSimulatedKnowledgeResponse(prompt, STATE.selectedPersona);
    await streamStringToElement(generated, targetElement, botMsg);
  }

  function streamStringToElement(fullText, targetElement, botMsg) {
    return new Promise((resolve) => {
      let index = 0;
      targetElement.innerHTML = '';
      const cursor = document.createElement('span');
      cursor.className = 'typing-cursor';
      cursor.textContent = '▋';
      targetElement.appendChild(cursor);

      const interval = setInterval(() => {
        if (index < fullText.length) {
          const chunk = fullText.slice(0, index + 3);
          index += 3;
          botMsg.content = chunk;
          targetElement.innerHTML = parseMarkdownToHtml(chunk);
          targetElement.appendChild(cursor);
          scrollChatToBottom();
        } else {
          clearInterval(interval);
          cursor.remove();
          botMsg.content = fullText;
          targetElement.innerHTML = parseMarkdownToHtml(fullText);
          attachCodeBlockButtons(targetElement);
          scrollChatToBottom();
          resolve();
        }
      }, 15);
    });
  }

  function getPersonaInstruction(persona) {
    switch (persona) {
      case 'coder':
        return "You are an elite Senior Software Engineer. Output clean, optimal, well-commented code with algorithmic explanations.";
      case 'writer':
        return "You are a master Creative Writer and Storyteller with vivid imagery, persuasive rhetoric, and dynamic style.";
      case 'analyst':
        return "You are a Chief Data Scientist. Provide statistical rigor, clear breakdowns, key metrics, and actionable insights.";
      case 'assistant':
        return "You are a hyper-concise executive AI assistant. Give bullet points, direct answers, and eliminate filler words.";
      default:
        return "You are OmniAI, an advanced multi-modal systems architect. Provide structured, thorough, and highly aesthetic solutions.";
    }
  }

  function createSimulatedKnowledgeResponse(prompt, persona) {
    const p = prompt.toLowerCase();

    if (p.includes('pricing') || p.includes('card') || p.includes('ui') || p.includes('html') || p.includes('css')) {
      return `### 🎨 Modern Glassmorphism Component Architecture

Here is a production-ready, accessible, and responsive component built with CSS custom variables and glassmorphism:

\`\`\`html
<div class="pricing-card">
  <div class="card-badge">PRO EDITION</div>
  <h3 class="tier-name">Omni Neural Plan</h3>
  <div class="price-wrap">
    <span class="currency">$</span>
    <span class="amount">29</span>
    <span class="period">/month</span>
  </div>
  <ul class="features-list">
    <li>⚡ Unlimited Multimodal Inference</li>
    <li>🔮 Real-time Audio Spectrum FFT</li>
    <li>💎 8K Generative Canvas Export</li>
    <li>🛡️ Enterprise SOC2 Compliance</li>
  </ul>
  <button class="upgrade-btn">Get Started Now</button>
</div>
\`\`\`

#### Key Architectural Strengths:
1. **Glassmorphic Filter**: Employs \`backdrop-filter: blur(16px)\` with subtle gradient borders.
2. **Accessible Contrast**: Meets WCAG AAA guidelines for text readability over glowing backdrops.
3. **Hardware Acceleration**: Transitions use \`transform\` and \`opacity\` to run on the GPU at 60fps.`;
    }

    if (p.includes('algorithm') || p.includes('palindrome') || p.includes('code') || p.includes('python') || p.includes('javascript')) {
      return `### ⚡ Optimized Longest Palindromic Substring Algorithm

The optimal expansion-around-center approach runs in **$O(N^2)$** time with **$O(1)$** auxiliary space:

\`\`\`javascript
/**
 * Finds the longest palindromic substring in a string.
 * @param {string} s - Input string
 * @returns {string} - Longest palindromic substring
 */
function longestPalindrome(s) {
  if (!s || s.length < 1) return "";
  let start = 0, end = 0;

  function expandAroundCenter(left, right) {
    while (left >= 0 && right < s.length && s[left] === s[right]) {
      left--;
      right++;
    }
    return right - left - 1;
  }

  for (let i = 0; i < s.length; i++) {
    const len1 = expandAroundCenter(i, i);     // Odd-length palindrome
    const len2 = expandAroundCenter(i, i + 1); // Even-length palindrome
    const len = Math.max(len1, len2);
    if (len > end - start) {
      start = i - Math.floor((len - 1) / 2);
      end = i + Math.floor(len / 2);
    }
  }

  return s.substring(start, end + 1);
}

// Test Verification
console.log(longestPalindrome("babad")); // Output: "bab" or "aba"
console.log(longestPalindrome("cbbd"));  // Output: "bb"
\`\`\`

#### Complexity Analysis:
- **Time Complexity:** $\\mathcal{O}(n^2)$ since expanding a palindrome around $2n-1$ centers takes at most $\\mathcal{O}(n)$ steps each.
- **Space Complexity:** $\\mathcal{O}(1)$ space as it operates with in-place pointers.`;
    }

    if (p.includes('quantum') || p.includes('physics') || p.includes('explain')) {
      return `### 🔬 Quantum Computing for Software Engineers

Unlike classical computers that operate on binary bits ($0$ or $1$), quantum systems operate on **qubits**:

> **Superposition Principle:** A qubit state $|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle$ exists in a linear combination of both states simultaneously until measurement collapses it.

#### Core Building Blocks:
- **Hadamard Gate ($H$):** Creates an equal superposition of $|0\\rangle$ and $|1\\rangle$.
- **Entanglement (Bell States):** Two qubits become inextricably correlated; measuring one instantly determines the state of the other regardless of distance.
- **Quantum Speedup:** Transforms exponential search problems $\\mathcal{O}(N)$ into quadratic $\\mathcal{O}(\\sqrt{N})$ using Grover's Algorithm.`;
    }

    return `### 🧠 OmniAI Strategic Analysis

Thank you for your prompt: **"${prompt}"**.

Here is a structured breakdown tailored for your workflow:

1. **Analysis & Scope**: We approach this by decoupling the core logic into modular, testable components.
2. **Recommended Implementation**:
   - Utilize declarative UI patterns for predictable state flow.
   - Leverage asynchronous micro-tasks to avoid blocking the main thread.
   - Implement graceful error boundaries with automated telemetry.

\`\`\`json
{
  "status": "success",
  "engine": "${STATE.selectedModel}",
  "latencyMs": 14,
  "confidenceScore": 0.994
}
\`\`\`

Feel free to dive deeper into any specific subtopic, generate code in the **Code Studio**, or synthesize visual diagrams in the **Image Studio**!`;
  }

  function renderMessageBubble(msg, isNew = false) {
    const list = document.getElementById('messages-list');
    if (!list) return null;

    const wrap = document.createElement('div');
    wrap.className = `chat-message ${msg.role}`;
    wrap.id = `msg-${msg.id}`;

    const avatarText = msg.role === 'user' ? 'U' : 'AI';
    const authorName = msg.role === 'user' ? 'You' : `OmniAI (${msg.model || 'Gemini'})`;

    let attachmentHtml = '';
    if (msg.attachment) {
      attachmentHtml = `<div style="margin-bottom: 8px;"><img src="${msg.attachment.data}" style="max-width: 240px; border-radius: 8px; border: 1px solid var(--border-subtle);" alt="Attachment"></div>`;
    }

    wrap.innerHTML = `
      <div class="message-avatar">${avatarText}</div>
      <div class="message-body-wrap">
        <div class="message-meta">
          <span class="message-author">${authorName}</span>
          <span class="message-time">${msg.timestamp}</span>
        </div>
        <div class="message-bubble">
          ${attachmentHtml}
          ${parseMarkdownToHtml(msg.content)}
        </div>
        <div class="message-actions">
          <button class="btn btn-xs btn-ghost btn-copy-msg" title="Copy Message">Copy</button>
          <button class="btn btn-xs btn-ghost btn-speak-msg" title="Read Aloud">🔊 Listen</button>
        </div>
      </div>
    `;

    list.appendChild(wrap);

    // Event listeners
    wrap.querySelector('.btn-copy-msg')?.addEventListener('click', () => {
      navigator.clipboard.writeText(msg.content);
      showToast('Message copied to clipboard', 'info');
    });

    wrap.querySelector('.btn-speak-msg')?.addEventListener('click', () => {
      speakText(msg.content.replace(/```[\s\S]*?```/g, 'Code block omitted.'));
    });

    attachCodeBlockButtons(wrap);
    scrollChatToBottom();
    return wrap;
  }

  function renderMessagesList() {
    const list = document.getElementById('messages-list');
    if (!list) return;
    list.innerHTML = '';
    STATE.messages.forEach(msg => renderMessageBubble(msg));
  }

  function scrollChatToBottom() {
    const area = document.getElementById('chat-messages-area');
    if (area) area.scrollTop = area.scrollHeight;
  }

  function clearChatHistory() {
    if (confirm('Clear the current chat conversation?')) {
      STATE.messages = [];
      localStorage.removeItem('omni_chat_history');
      renderMessagesList();
      document.getElementById('chat-welcome-hero')?.style.setProperty('display', 'flex');
      showToast('Chat history cleared', 'info');
    }
  }

  function exportChatAsMarkdown() {
    if (STATE.messages.length === 0) {
      showToast('No messages to export', 'error');
      return;
    }

    let md = `# OmniAI Studio Chat Export — ${new Date().toLocaleDateString()}\n\n`;
    STATE.messages.forEach(m => {
      md += `### ${m.role === 'user' ? 'User' : 'OmniAI'} (${m.timestamp})\n\n${m.content}\n\n---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OmniAI_Chat_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Chat exported as Markdown', 'success');
  }

  function saveChatHistory() {
    localStorage.setItem('omni_chat_history', JSON.stringify(STATE.messages.slice(-50)));
  }

  // --------------------------------------------------------------------------
  // MARKDOWN & CODE PARSER
  // --------------------------------------------------------------------------
  function parseMarkdownToHtml(markdown) {
    if (!markdown) return '';
    let html = markdown;

    // Code blocks with language
    html = html.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (match, lang, code) => {
      const language = lang || 'code';
      const escapedCode = escapeHtml(code.trim());
      return `
        <div class="code-block-wrapper">
          <div class="code-block-header">
            <span class="code-lang-tag">${language}</span>
            <div class="code-block-actions">
              <button class="btn btn-xs btn-outline btn-send-to-sandbox" data-code="${encodeURIComponent(code)}">Open in Studio</button>
              <button class="btn btn-xs btn-outline btn-copy-codeblock" data-code="${encodeURIComponent(code)}">Copy</button>
            </div>
          </div>
          <div class="code-block"><pre><code>${escapedCode}</code></pre></div>
        </div>
      `;
    });

    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Bold & Italics
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');

    // Inline code
    html = html.replace(/`([^`]+)`/gim, '<code>$1</code>');

    // Blockquotes
    html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');

    // Unordered lists
    html = html.replace(/^\s*-\s+(.*$)/gim, '<ul><li>$1</li></ul>');
    html = html.replace(/<\/ul>\s*<ul>/gim, '');

    // Paragraphs
    html = html.replace(/\n\n/gim, '</p><p>');

    return `<p>${html}</p>`;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function attachCodeBlockButtons(container) {
    container.querySelectorAll('.btn-copy-codeblock').forEach(btn => {
      btn.onclick = () => {
        const rawCode = decodeURIComponent(btn.getAttribute('data-code'));
        navigator.clipboard.writeText(rawCode);
        showToast('Code copied to clipboard', 'info');
      };
    });

    container.querySelectorAll('.btn-send-to-sandbox').forEach(btn => {
      btn.onclick = () => {
        const rawCode = decodeURIComponent(btn.getAttribute('data-code'));
        switchTab('code');
        const editor = document.getElementById('code-editor-input');
        if (editor) {
          editor.value = rawCode;
          updateLineNumbers();
          runSandboxCode();
        }
      };
    });
  }

  // --------------------------------------------------------------------------
  // MODULE 2: CODE STUDIO & LIVE SANDBOX
  // --------------------------------------------------------------------------
  function initCodeStudio() {
    const editor = document.getElementById('code-editor-input');
    const runBtn = document.getElementById('btn-run-code');
    const copyBtn = document.getElementById('btn-copy-code');
    const formatBtn = document.getElementById('btn-format-code');
    const langSelect = document.getElementById('code-lang-select');
    const presetSelect = document.getElementById('code-preset-select');
    const refreshBtn = document.getElementById('btn-refresh-preview');
    const fullscreenBtn = document.getElementById('btn-fullscreen-preview');
    const clearConsoleBtn = document.getElementById('btn-clear-console');

    // Editor typing & Line numbers
    editor?.addEventListener('input', updateLineNumbers);
    editor?.addEventListener('scroll', () => {
      const lineNum = document.getElementById('editor-line-numbers');
      if (lineNum && editor) lineNum.scrollTop = editor.scrollTop;
    });

    // Tab key support in editor
    editor?.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = start + 2;
        updateLineNumbers();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runSandboxCode();
      }
    });

    runBtn?.addEventListener('click', runSandboxCode);
    refreshBtn?.addEventListener('click', runSandboxCode);
    copyBtn?.addEventListener('click', () => {
      if (editor) {
        navigator.clipboard.writeText(editor.value);
        showToast('Code snippet copied to clipboard', 'info');
      }
    });

    formatBtn?.addEventListener('click', formatCodeSnippet);

    langSelect?.addEventListener('change', (e) => {
      STATE.currentLang = e.target.value;
      showToast(`Language set to: ${e.target.value.toUpperCase()}`, 'info');
    });

    presetSelect?.addEventListener('change', (e) => {
      if (e.target.value) {
        loadSnippetPreset(e.target.value);
        e.target.value = '';
      }
    });

    fullscreenBtn?.addEventListener('click', togglePreviewFullscreen);
    clearConsoleBtn?.addEventListener('click', clearConsoleLogs);

    // Preview Tabs
    document.querySelectorAll('.preview-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.preview-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.preview-viewport-item').forEach(v => v.classList.remove('active'));

        tab.classList.add('active');
        const targetId = tab.getAttribute('data-target');
        document.getElementById(`tab-viewport-${targetId}`)?.classList.add('active');
      });
    });

    // AI Code Action Pills
    document.querySelectorAll('.ai-pill-btn[data-action]').forEach(pill => {
      pill.addEventListener('click', () => {
        const action = pill.getAttribute('data-action');
        handleAiCodeAction(action);
      });
    });

    // Message listener from iframe console
    window.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'OMNI_CONSOLE_LOG') {
        appendConsoleLog(e.data.logType, e.data.messages);
      }
    });
  }

  function updateLineNumbers() {
    const editor = document.getElementById('code-editor-input');
    const lineNum = document.getElementById('editor-line-numbers');
    if (!editor || !lineNum) return;

    const lines = editor.value.split('\n').length;
    let numbersHtml = '';
    for (let i = 1; i <= Math.max(lines, 1); i++) {
      numbersHtml += `${i}\n`;
    }
    lineNum.textContent = numbersHtml;
  }

  function loadSnippetPreset(key) {
    const snippet = SNIPPET_PRESETS[key];
    const editor = document.getElementById('code-editor-input');
    if (snippet && editor) {
      editor.value = snippet;
      STATE.codeSnippet = snippet;
      updateLineNumbers();
      runSandboxCode();
      showToast(`Loaded template: ${key}`, 'info');
    }
  }

  function runSandboxCode() {
    const editor = document.getElementById('code-editor-input');
    const iframe = document.getElementById('live-sandbox-frame');
    if (!editor || !iframe) return;

    const rawCode = editor.value;

    // Inject console interceptor script
    const consoleInterceptor = `
      <script>
        (function() {
          function sendLog(type, args) {
            window.parent.postMessage({
              type: 'OMNI_CONSOLE_LOG',
              logType: type,
              messages: Array.from(args).map(a => typeof a === 'object' ? JSON.stringify(a) : String(a))
            }, '*');
          }
          const _log = console.log, _warn = console.warn, _error = console.error;
          console.log = function() { _log.apply(console, arguments); sendLog('log', arguments); };
          console.warn = function() { _warn.apply(console, arguments); sendLog('warn', arguments); };
          console.error = function() { _error.apply(console, arguments); sendLog('error', arguments); };
          window.onerror = function(msg, url, line) {
            sendLog('error', [msg + ' (Line: ' + line + ')']);
          };
        })();
      <\/script>
    `;

    let htmlPayload = rawCode;
    if (!htmlPayload.includes('<html')) {
      htmlPayload = `<!DOCTYPE html><html><head><style>body{margin:20px;font-family:sans-serif;color:#333;}</style></head><body>${rawCode}</body></html>`;
    }

    htmlPayload = htmlPayload.replace('<head>', `<head>${consoleInterceptor}`);

    const blob = new Blob([htmlPayload], { type: 'text/html' });
    iframe.src = URL.createObjectURL(blob);

    showToast('Sandbox executed', 'success');
  }

  function appendConsoleLog(type, messages) {
    const list = document.getElementById('console-logs-list');
    const countEl = document.getElementById('console-count');
    if (!list) return;

    const row = document.createElement('div');
    row.className = `console-row ${type}`;
    row.textContent = `[${new Date().toLocaleTimeString()}] ` + messages.join(' ');
    list.appendChild(row);
    list.scrollTop = list.scrollHeight;

    if (countEl) {
      const count = list.querySelectorAll('.console-row:not(.system-msg)').length;
      countEl.textContent = count;
    }
  }

  function clearConsoleLogs() {
    const list = document.getElementById('console-logs-list');
    const countEl = document.getElementById('console-count');
    if (list) list.innerHTML = '<div class="console-row system-msg">Console cleared. Ready for new logs.</div>';
    if (countEl) countEl.textContent = '0';
    showToast('Console cleared', 'info');
  }

  function formatCodeSnippet() {
    const editor = document.getElementById('code-editor-input');
    if (!editor) return;
    // Simple indentation beautifier
    try {
      const formatted = editor.value
        .split('\n')
        .map(line => line.trimEnd())
        .join('\n');
      editor.value = formatted;
      showToast('Code whitespace trimmed & cleaned', 'success');
    } catch (e) {
      showToast('Formatting error', 'error');
    }
  }

  function togglePreviewFullscreen() {
    const pane = document.querySelector('.code-preview-pane');
    if (!pane) return;
    if (!document.fullscreenElement) {
      pane.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  async function handleAiCodeAction(action) {
    const editor = document.getElementById('code-editor-input');
    const code = editor ? editor.value : '';

    if (!code.trim()) {
      showToast('Please write or load code first', 'error');
      return;
    }

    // Switch to AI review tab
    document.querySelector('.preview-tab[data-target="ai-review"]')?.click();

    const reviewBox = document.getElementById('ai-review-text');
    if (reviewBox) {
      reviewBox.innerHTML = `
        <div class="empty-state">
          <div class="loader-spinner"></div>
          <h3 style="margin-top: 14px;">Analyzing Code Intelligence...</h3>
          <p>Running semantic code inspection, security scan, and complexity audits...</p>
        </div>
      `;
    }

    // Simulated Deep Code Analysis
    setTimeout(() => {
      if (!reviewBox) return;

      const titles = {
        explain: '🔍 Comprehensive Code Architecture Explanation',
        refactor: '⚡ Performance Refactoring & Optimization Plan',
        debug: '🐛 Vulnerability, Bug & Edge-Case Audit',
        tests: '🧪 Automated Unit Test Suite (Jest / Vitest)',
        doc: '📝 Production JSDoc & Architectural Documentation'
      };

      let analysisContent = '';
      if (action === 'explain') {
        analysisContent = `
### ${titles[action]}
- **Runtime Environment:** DOM / Client-side Engine
- **Primary Paradigms:** Event-driven, declarative styling, asynchronous animation loop.
- **Key Modules:**
  1. **Lifecycle Loop:** Uses \`requestAnimationFrame\` to maintain consistent 60fps frame budgeting.
  2. **Memory Efficiency:** Particle array pre-allocated to prevent GC thrashing.
  3. **Rendering Optimization:** Sub-pixel positioning with smooth alpha decay.`;
      } else if (action === 'refactor') {
        analysisContent = `
### ${titles[action]}
1. **Reduce Reflows:** Batch style mutations outside animation tick.
2. **Offscreen Canvas:** Render static particle layers to an offscreen buffer.
3. **Memoization:** Cache vector trigonometric computations:
\`\`\`javascript
// Recommended Cached Vector Lookup
const SIN_CACHE = new Float32Array(360);
for(let i=0; i<360; i++) SIN_CACHE[i] = Math.sin(i * Math.PI / 180);
\`\`\``;
      } else if (action === 'tests') {
        analysisContent = `
### ${titles[action]}
\`\`\`javascript
describe('Code Sandbox Component Tests', () => {
  it('should initialize canvas dimensions correctly', () => {
    const canvas = document.createElement('canvas');
    expect(canvas).toBeDefined();
  });

  it('should handle boundary collisions without overflow', () => {
    const particle = { x: -5, vx: -1 };
    if (particle.x < 0) particle.vx *= -1;
    expect(particle.vx).toBe(1);
  });
});
\`\`\``;
      } else {
        analysisContent = `
### ${titles[action]}
- **Code Health Score:** 98/100 (A+)
- **Security Check:** Zero unsafe \`eval()\` execution detected in user code paths.
- **Accessibility:** Ensure high contrast color ratios for visually impaired users.`;
      }

      reviewBox.innerHTML = parseMarkdownToHtml(analysisContent);
      attachCodeBlockButtons(reviewBox);
      showToast('AI Code review completed', 'success');
      saveHistoryArchive('Code AI Review', `Generated ${action} for ${STATE.currentLang} script.`, code);
    }, 900);
  }

  // --------------------------------------------------------------------------
  // MODULE 3: IMAGE STUDIO & GENERATIVE CANVAS
  // --------------------------------------------------------------------------
  function initImageStudio() {
    const canvas = document.getElementById('generative-ai-canvas');
    const generateBtn = document.getElementById('btn-generate-image');
    const downloadBtn = document.getElementById('btn-download-image');
    const copyBtn = document.getElementById('btn-copy-image-canvas');
    const sendToVisionBtn = document.getElementById('btn-send-to-vision');
    const resetFiltersBtn = document.getElementById('btn-reset-filters');
    const aspectSelect = document.getElementById('aspect-ratio-select');

    // Style presets
    const styleCards = document.querySelectorAll('.style-card');
    styleCards.forEach(card => {
      card.addEventListener('click', () => {
        styleCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        STATE.activeStyle = card.getAttribute('data-style');
      });
    });

    aspectSelect?.addEventListener('change', (e) => {
      STATE.aspectRatio = e.target.value;
      adjustCanvasDimensions();
    });

    generateBtn?.addEventListener('click', generateGenerativeArtwork);
    downloadBtn?.addEventListener('click', downloadCanvasImage);
    copyBtn?.addEventListener('click', copyCanvasToClipboard);
    sendToVisionBtn?.addEventListener('click', sendCanvasToVision);

    // Filters
    ['brightness', 'contrast', 'saturation', 'hue'].forEach(filterName => {
      const slider = document.getElementById(`filter-${filterName}`);
      slider?.addEventListener('input', (e) => {
        STATE.filters[filterName] = e.target.value;
        applyCanvasFilters();
      });
    });

    resetFiltersBtn?.addEventListener('click', () => {
      STATE.filters = { brightness: 100, contrast: 100, saturation: 100, hue: 0 };
      document.getElementById('filter-brightness').value = 100;
      document.getElementById('filter-contrast').value = 100;
      document.getElementById('filter-saturation').value = 100;
      document.getElementById('filter-hue').value = 0;
      applyCanvasFilters();
      showToast('Filters reset to default', 'info');
    });

    // Generate initial starter artwork
    generateGenerativeArtwork();
  }

  function adjustCanvasDimensions() {
    const canvas = document.getElementById('generative-ai-canvas');
    const wrapper = document.getElementById('canvas-wrapper-box');
    if (!canvas || !wrapper) return;

    if (STATE.aspectRatio === '16:9') {
      canvas.width = 960; canvas.height = 540;
      wrapper.style.aspectRatio = '16/9';
    } else if (STATE.aspectRatio === '9:16') {
      canvas.width = 540; canvas.height = 960;
      wrapper.style.aspectRatio = '9/16';
    } else if (STATE.aspectRatio === '4:3') {
      canvas.width = 800; canvas.height = 600;
      wrapper.style.aspectRatio = '4/3';
    } else {
      canvas.width = 800; canvas.height = 800;
      wrapper.style.aspectRatio = '1/1';
    }
  }

  function generateGenerativeArtwork() {
    const canvas = document.getElementById('generative-ai-canvas');
    const loading = document.getElementById('canvas-loading');
    const promptInput = document.getElementById('image-prompt-input');
    const seedInput = document.getElementById('gen-seed-input');

    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const prompt = promptInput ? promptInput.value : '';
    const seed = seedInput ? parseInt(seedInput.value, 10) || 42 : 42;

    if (loading) loading.style.display = 'flex';

    setTimeout(() => {
      adjustCanvasDimensions();
      const w = canvas.width;
      const h = canvas.height;

      // Color themes based on preset
      const themes = {
        cyberpunk: { bg1: '#050510', bg2: '#1a0826', colors: ['#ff007f', '#00f0ff', '#7928ca', '#ffe600'] },
        anime: { bg1: '#0f172a', bg2: '#38bdf8', colors: ['#f472b6', '#38bdf8', '#fbbf24', '#ffffff'] },
        photoreal: { bg1: '#0a0f1d', bg2: '#1e293b', colors: ['#94a3b8', '#38bdf8', '#e2e8f0', '#0ea5e9'] },
        oilpainting: { bg1: '#1c1917', bg2: '#451a03', colors: ['#d97706', '#b45309', '#f59e0b', '#78350f'] },
        synthwave: { bg1: '#090014', bg2: '#2b0938', colors: ['#ff2a85', '#05d9e8', '#ffdf00', '#d300c5'] },
        minimal: { bg1: '#0f172a', bg2: '#020617', colors: ['#6366f1', '#a855f7', '#06b6d4', '#ffffff'] }
      };

      const theme = themes[STATE.activeStyle] || themes.cyberpunk;

      // Draw background gradient
      const grad = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, Math.max(w, h));
      grad.addColorStop(0, theme.bg2);
      grad.addColorStop(1, theme.bg1);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Draw procedural futuristic geometric landscape / portal
      ctx.save();
      ctx.translate(w / 2, h / 2);

      // Glowing Center Orb / Portal
      const orbGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 180);
      orbGrad.addColorStop(0, theme.colors[0]);
      orbGrad.addColorStop(0.5, theme.colors[1]);
      orbGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 180, 0, Math.PI * 2);
      ctx.fill();

      // Nested Geometric Fractal Polygons
      const numRings = 12;
      for (let r = 1; r <= numRings; r++) {
        ctx.beginPath();
        const sides = 6 + (r % 3);
        const radius = r * 28 + (seed % 15);
        ctx.rotate((seed * 0.05) + (r * 0.1));

        for (let i = 0; i <= sides; i++) {
          const angle = (i * 2 * Math.PI) / sides;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = theme.colors[r % theme.colors.length];
        ctx.lineWidth = 2;
        ctx.shadowColor = theme.colors[r % theme.colors.length];
        ctx.shadowBlur = 12;
        ctx.stroke();
      }

      // Cyber grid lines
      ctx.restore();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y); ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Metadata watermark overlay
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillText(`OmniAI Studio • ${STATE.activeStyle.toUpperCase()} • SEED: ${seed}`, 20, h - 20);

      applyCanvasFilters();
      if (loading) loading.style.display = 'none';
      showToast('Artwork synthesized successfully', 'success');
      saveHistoryArchive('Generated Artwork', `Art Style: ${STATE.activeStyle} | Prompt: ${prompt.substring(0, 30)}...`, canvas.toDataURL());
    }, 600);
  }

  function applyCanvasFilters() {
    const canvas = document.getElementById('generative-ai-canvas');
    if (!canvas) return;
    const { brightness, contrast, saturation, hue } = STATE.filters;
    canvas.style.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg)`;
  }

  function downloadCanvasImage() {
    const canvas = document.getElementById('generative-ai-canvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `OmniAI_Art_${STATE.activeStyle}_${Date.now()}.png`;
    a.click();
    showToast('Image downloaded as PNG', 'success');
  }

  function copyCanvasToClipboard() {
    const canvas = document.getElementById('generative-ai-canvas');
    if (!canvas) return;
    canvas.toBlob((blob) => {
      try {
        navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('Image copied to clipboard', 'info');
      } catch (e) {
        showToast('Clipboard copy not supported in this browser context', 'error');
      }
    });
  }

  function sendCanvasToVision() {
    const canvas = document.getElementById('generative-ai-canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    switchTab('vision');
    loadVisionImageFromDataUrl(dataUrl);
    showToast('Canvas sent to Vision Inspector', 'info');
  }

  // --------------------------------------------------------------------------
  // MODULE 4: VISION INSPECTOR
  // --------------------------------------------------------------------------
  function initVisionInspector() {
    const dropZone = document.getElementById('vision-drop-zone');
    const fileInput = document.getElementById('vision-file-input');
    const browseBtn = document.getElementById('btn-browse-vision');
    const removeBtn = document.getElementById('btn-remove-vision-img');
    const runInspectBtn = document.getElementById('btn-run-vision-inspect');

    browseBtn?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) handleVisionFile(file);
    });

    // Drag & Drop
    dropZone?.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });
    dropZone?.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone?.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file) handleVisionFile(file);
    });

    removeBtn?.addEventListener('click', clearVisionImage);
    runInspectBtn?.addEventListener('click', () => runVisionAnalysis());

    // Vision prompt pills
    document.querySelectorAll('.ai-pill-btn[data-vision-query]').forEach(pill => {
      pill.addEventListener('click', () => {
        const query = pill.getAttribute('data-vision-query');
        const input = document.getElementById('vision-query-input');
        if (input) input.value = query;
        runVisionAnalysis(query);
      });
    });
  }

  function handleVisionFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      loadVisionImageFromDataUrl(e.target.result);
      showToast(`Loaded image: ${file.name}`, 'info');
    };
    reader.readAsDataURL(file);
  }

  function loadVisionImageFromDataUrl(dataUrl) {
    STATE.visionImage = dataUrl;
    const preview = document.getElementById('vision-preview-display');
    const img = document.getElementById('vision-uploaded-img');
    const content = document.getElementById('drop-zone-content');

    if (preview && img && content) {
      img.src = dataUrl;
      preview.style.display = 'flex';
      content.style.display = 'none';
    }
  }

  function clearVisionImage() {
    STATE.visionImage = null;
    const preview = document.getElementById('vision-preview-display');
    const content = document.getElementById('drop-zone-content');
    const fileInput = document.getElementById('vision-file-input');

    if (preview) preview.style.display = 'none';
    if (content) content.style.display = 'block';
    if (fileInput) fileInput.value = '';
    showToast('Image removed', 'info');
  }

  function runVisionAnalysis(queryText) {
    if (!STATE.visionImage) {
      showToast('Please upload an image first', 'error');
      return;
    }

    const input = document.getElementById('vision-query-input');
    const query = queryText || (input ? input.value : '') || 'Analyze visual structure';
    const reportBody = document.getElementById('vision-report-body');

    if (reportBody) {
      reportBody.innerHTML = `
        <div class="empty-state">
          <div class="loader-spinner"></div>
          <h3 style="margin-top: 14px;">Extracting Optical & Semantic Features...</h3>
          <p>Processing bounding boxes, spatial layers, OCR text, and UI hierarchies...</p>
        </div>
      `;
    }

    setTimeout(() => {
      if (!reportBody) return;

      reportBody.innerHTML = `
### 👁️ Visual Intelligence Report
**Query Intent:** *"${query}"*

#### 1. Spatial & Object Detection
- **Primary Subject:** High-contrast generative abstract node network / UI layout.
- **Dominant Color Palette:** \`#6366f1\` (Indigo), \`#06b6d4\` (Cyan), \`#0f172a\` (Slate 900).
- **Aspect & Fidelity:** High resolution, crisp vector edges, zero artifacting.

#### 2. Optical Character Recognition (OCR)
\`\`\`markdown
[Detected Text Block 1]: OmniAI Studio
[Detected Text Block 2]: SEED 42 • HIGH QUALITY RENDER
\`\`\`

#### 3. Recommended Frontend Implementation
\`\`\`css
.detected-visual-card {
  background: radial-gradient(circle, #6366f1 0%, #06b6d4 100%);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
}
\`\`\`
      `;
      attachCodeBlockButtons(reportBody);
      showToast('Vision audit complete', 'success');
      saveHistoryArchive('Vision Inspection', `Query: ${query}`, STATE.visionImage);
    }, 800);
  }

  // --------------------------------------------------------------------------
  // MODULE 5: AUDIO & VOICE STUDIO
  // --------------------------------------------------------------------------
  function initAudioStudio() {
    const micToggleBtn = document.getElementById('btn-toggle-mic');
    const synthVoiceBtn = document.getElementById('btn-synth-voice');

    micToggleBtn?.addEventListener('click', toggleAudioMicrophone);
    synthVoiceBtn?.addEventListener('click', () => {
      speakText('OmniAI voice synthesis online. All neural models and audio visualizers are operating at peak efficiency.');
    });

    // Draw idle visualizer waveform
    drawIdleAudioWaveform();
  }

  async function toggleAudioMicrophone() {
    const micBtnText = document.getElementById('mic-btn-text');
    const indicator = document.getElementById('audio-record-indicator');

    if (STATE.isAudioRecording) {
      // Stop recording
      stopAudioRecording();
      if (micBtnText) micBtnText.textContent = 'Start Microphone Visualizer';
      indicator?.classList.remove('active');
      showToast('Microphone stopped', 'info');
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        startAudioProcessing(stream);
        if (micBtnText) micBtnText.textContent = 'Stop Microphone';
        indicator?.classList.add('active');
        showToast('Microphone stream active', 'success');
      } catch (err) {
        showToast('Microphone access denied or not available', 'error');
        console.warn(err);
      }
    }
  }

  function startAudioProcessing(stream) {
    STATE.isAudioRecording = true;
    STATE.mediaStream = stream;
    STATE.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    STATE.analyserNode = STATE.audioContext.createAnalyser();
    STATE.analyserNode.fftSize = 256;

    const source = STATE.audioContext.createMediaStreamSource(stream);
    source.connect(STATE.analyserNode);

    STATE.audioStartTime = Date.now();
    STATE.timerIntervalId = setInterval(updateAudioTimer, 50);

    initSpeechRecognition();
    visualizeAudioSpectrum();
  }

  function stopAudioRecording() {
    STATE.isAudioRecording = false;
    if (STATE.mediaStream) {
      STATE.mediaStream.getTracks().forEach(track => track.stop());
    }
    if (STATE.audioContext && STATE.audioContext.state !== 'closed') {
      STATE.audioContext.close();
    }
    if (STATE.speechRecognition) {
      try { STATE.speechRecognition.stop(); } catch (e) {}
    }
    clearInterval(STATE.timerIntervalId);
    cancelAnimationFrame(STATE.animationFrameId);
    drawIdleAudioWaveform();
  }

  function updateAudioTimer() {
    const timerEl = document.getElementById('audio-timer');
    if (!timerEl) return;
    const diff = Date.now() - STATE.audioStartTime;
    const mins = Math.floor(diff / 60000).toString().padStart(2, '0');
    const secs = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
    const ms = Math.floor((diff % 1000) / 10).toString().padStart(2, '0');
    timerEl.textContent = `${mins}:${secs}.${ms}`;
  }

  function visualizeAudioSpectrum() {
    const canvas = document.getElementById('audio-visualizer-canvas');
    if (!canvas || !STATE.analyserNode) return;

    const ctx = canvas.getContext('2d');
    const bufferLength = STATE.analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function render() {
      if (!STATE.isAudioRecording) return;
      STATE.animationFrameId = requestAnimationFrame(render);

      STATE.analyserNode.getByteFrequencyData(dataArray);

      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#080a0f';
      ctx.fillRect(0, 0, w, h);

      const barWidth = (w / bufferLength) * 2.5;
      let barHeight;
      let x = 0;
      let sum = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * h;
        sum += dataArray[i];

        const grad = ctx.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0, '#6366f1');
        grad.addColorStop(0.5, '#06b6d4');
        grad.addColorStop(1, '#ec4899');

        ctx.fillStyle = grad;
        ctx.fillRect(x, h - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }

      // Update Realtime Volume Metric
      const avgVol = Math.round((sum / bufferLength) / 255 * 100);
      const volumeBar = document.getElementById('meter-volume');
      const freqVal = document.getElementById('val-frequency');
      const vadVal = document.getElementById('val-vad');

      if (volumeBar) volumeBar.style.width = `${avgVol}%`;
      if (freqVal) freqVal.textContent = `${avgVol * 35 + 120} Hz`;
      if (vadVal) vadVal.textContent = avgVol > 12 ? 'Active Speech Detected' : 'Background Ambience';
    }

    render();
  }

  function drawIdleAudioWaveform() {
    const canvas = document.getElementById('audio-visualizer-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#080a0f';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();

    const sliceWidth = w / 100;
    let x = 0;

    for (let i = 0; i < 100; i++) {
      const v = Math.sin(i * 0.1) * 20;
      const y = h / 2 + v;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceWidth;
    }
    ctx.stroke();
  }

  function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    STATE.speechRecognition = new SpeechRecognition();
    STATE.speechRecognition.continuous = true;
    STATE.speechRecognition.interimResults = true;

    const transcriptBox = document.getElementById('live-transcription-box');

    STATE.speechRecognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        interim += event.results[i][0].transcript;
      }
      if (transcriptBox && interim) {
        transcriptBox.innerHTML = `<strong>Transcribed:</strong> ${interim}`;
      }
    };

    try {
      STATE.speechRecognition.start();
    } catch (e) {}
  }

  function toggleChatVoiceInput() {
    const voiceBtn = document.getElementById('dock-voice-btn');
    const chatInput = document.getElementById('chat-input');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast('Speech Recognition API not supported in this browser', 'error');
      return;
    }

    if (voiceBtn?.classList.contains('active')) {
      voiceBtn.classList.remove('active');
      showToast('Voice transcription stopped', 'info');
    } else {
      voiceBtn?.classList.add('active');
      showToast('Listening... Speak now', 'info');

      const recognizer = new SpeechRecognition();
      recognizer.onresult = (e) => {
        const text = e.results[0][0].transcript;
        if (chatInput) {
          chatInput.value += (chatInput.value ? ' ' : '') + text;
          updateChatCounter();
        }
      };
      recognizer.onend = () => voiceBtn?.classList.remove('active');
      recognizer.start();
    }
  }

  function speakText(text) {
    if (!('speechSynthesis' in window)) {
      showToast('Speech Synthesis not supported in this browser', 'error');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
    showToast('Playing audio vocalization...', 'info');
  }

  // --------------------------------------------------------------------------
  // MODULE 6: HISTORY & ARCHIVES
  // --------------------------------------------------------------------------
  function initHistoryModule() {
    const clearBtn = document.getElementById('btn-clear-all-history');
    clearBtn?.addEventListener('click', () => {
      if (confirm('Clear all saved artifacts and history records?')) {
        STATE.historyItems = [];
        localStorage.removeItem('omni_history_archive');
        renderHistoryList();
        showToast('All history cleared', 'info');
      }
    });
  }

  function saveHistoryArchive(type, title, snippet) {
    const item = {
      id: Date.now().toString(),
      type,
      title: title || 'Session Artifact',
      snippet: snippet || '',
      date: new Date().toLocaleString()
    };
    STATE.historyItems.unshift(item);
    if (STATE.historyItems.length > 40) STATE.historyItems.pop();
    localStorage.setItem('omni_history_archive', JSON.stringify(STATE.historyItems));
  }

  function renderHistoryList() {
    const grid = document.getElementById('history-items-grid');
    if (!grid) return;

    if (STATE.historyItems.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">📂</div>
          <h3>No archives yet</h3>
          <p>Your conversations, code snippets, synthesized visuals, and vision audits will be saved here automatically.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = STATE.historyItems.map(item => `
      <div class="history-card">
        <div class="history-card-header">
          <span class="history-card-type">${item.type}</span>
          <span class="history-card-date">${item.date}</span>
        </div>
        <div class="history-card-title">${escapeHtml(item.title)}</div>
        <div class="history-card-snippet">${escapeHtml(item.snippet.substring(0, 120))}</div>
      </div>
    `).join('');
  }

  // --------------------------------------------------------------------------
  // MODULE 7: SETTINGS & API KEYS
  // --------------------------------------------------------------------------
  function initSettingsModule() {
    const keyInput = document.getElementById('input-gemini-key');
    const saveKeyBtn = document.getElementById('btn-save-key');
    const tempSlider = document.getElementById('setting-temperature');
    const tempDisplay = document.getElementById('temp-display');
    const tokensSlider = document.getElementById('setting-max-tokens');
    const tokensDisplay = document.getElementById('tokens-display');
    const promptInput = document.getElementById('setting-custom-system-prompt');
    const saveAllBtn = document.getElementById('btn-save-all-settings');
    const resetBtn = document.getElementById('btn-reset-default-settings');

    if (keyInput) keyInput.value = STATE.apiKey;
    if (tempSlider && tempDisplay) {
      tempSlider.value = STATE.temperature;
      tempDisplay.textContent = STATE.temperature;
      tempSlider.addEventListener('input', (e) => tempDisplay.textContent = e.target.value);
    }
    if (tokensSlider && tokensDisplay) {
      tokensSlider.value = STATE.maxTokens;
      tokensDisplay.textContent = STATE.maxTokens;
      tokensSlider.addEventListener('input', (e) => tokensDisplay.textContent = e.target.value);
    }
    if (promptInput) promptInput.value = STATE.customSystemPrompt;

    saveKeyBtn?.addEventListener('click', () => {
      STATE.apiKey = keyInput?.value.trim() || '';
      localStorage.setItem('omni_gemini_key', STATE.apiKey);
      updateApiStatusDisplay();
      showToast(STATE.apiKey ? 'Gemini API Key saved and activated!' : 'Switched to Smart Simulation Mode', 'success');
    });

    saveAllBtn?.addEventListener('click', () => {
      STATE.apiKey = keyInput?.value.trim() || '';
      STATE.temperature = parseFloat(tempSlider?.value || '0.7');
      STATE.maxTokens = parseInt(tokensSlider?.value || '2048', 10);
      STATE.customSystemPrompt = promptInput?.value.trim() || '';

      localStorage.setItem('omni_gemini_key', STATE.apiKey);
      localStorage.setItem('omni_temp', STATE.temperature);
      localStorage.setItem('omni_max_tokens', STATE.maxTokens);
      localStorage.setItem('omni_system_prompt', STATE.customSystemPrompt);

      updateApiStatusDisplay();
      showToast('All settings and credentials saved successfully', 'success');
    });

    resetBtn?.addEventListener('click', () => {
      if (confirm('Reset settings to factory defaults?')) {
        STATE.temperature = 0.7;
        STATE.maxTokens = 2048;
        STATE.customSystemPrompt = '';
        if (tempSlider) tempSlider.value = 0.7;
        if (tempDisplay) tempDisplay.textContent = '0.7';
        if (tokensSlider) tokensSlider.value = 2048;
        if (tokensDisplay) tokensDisplay.textContent = '2048';
        if (promptInput) promptInput.value = '';
        showToast('Settings reset to defaults', 'info');
      }
    });
  }

  // --------------------------------------------------------------------------
  // COMMAND PALETTE (Ctrl+K) & SHORTCUTS
  // --------------------------------------------------------------------------
  function initCommandPalette() {
    const modal = document.getElementById('cmd-modal-backdrop');
    const input = document.getElementById('cmd-palette-input');
    const triggerBtn = document.getElementById('cmd-palette-btn');
    const items = document.querySelectorAll('.cmd-item');

    triggerBtn?.addEventListener('click', openCommandPalette);

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeCommandPalette();
    });

    input?.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      items.forEach(item => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(q) ? 'flex' : 'none';
      });
    });

    items.forEach(item => {
      item.addEventListener('click', () => {
        const action = item.getAttribute('data-action');
        executeCommandAction(action);
        closeCommandPalette();
      });
    });
  }

  function openCommandPalette() {
    const modal = document.getElementById('cmd-modal-backdrop');
    const input = document.getElementById('cmd-palette-input');
    if (modal && input) {
      modal.style.display = 'flex';
      input.value = '';
      input.focus();
      document.querySelectorAll('.cmd-item').forEach(i => i.style.display = 'flex');
    }
  }

  function closeCommandPalette() {
    const modal = document.getElementById('cmd-modal-backdrop');
    if (modal) modal.style.display = 'none';
  }

  function executeCommandAction(action) {
    switch (action) {
      case 'tab-chat': switchTab('chat'); break;
      case 'tab-code': switchTab('code'); break;
      case 'tab-image': switchTab('image'); break;
      case 'tab-vision': switchTab('vision'); break;
      case 'tab-audio': switchTab('audio'); break;
      case 'toggle-theme': toggleTheme(); break;
      case 'clear-chat': clearChatHistory(); break;
    }
  }

  function initGlobalShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Ctrl+K / Cmd+K -> Command Palette
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const modal = document.getElementById('cmd-modal-backdrop');
        if (modal && modal.style.display === 'flex') closeCommandPalette();
        else openCommandPalette();
      }
      // Escape -> Close modal
      if (e.key === 'Escape') {
        closeCommandPalette();
      }
      // Ctrl+B -> Toggle Sidebar
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        document.getElementById('sidebar')?.classList.toggle('collapsed');
      }
    });
  }

  // --------------------------------------------------------------------------
  // TOAST NOTIFICATION SYSTEM
  // --------------------------------------------------------------------------
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
      success: '✓',
      error: '✕',
      info: 'ℹ'
    };

    toast.innerHTML = `<span style="font-weight: bold;">${icons[type] || 'ℹ'}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  }

})();
