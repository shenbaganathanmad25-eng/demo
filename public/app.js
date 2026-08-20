// Initialize Lucide icons on load helper
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  app.init();
});

// Prompt generator library for "Surprise Me"
const SURPRISE_PROMPTS = [
  "A majestic clockwork owl with glowing brass gears perched on an ancient leather book, warm study light, dark background",
  "Breathtaking solarpunk greenhouse city with flying electric skates, vertical waterfalls, sunset rays",
  "A cybernetic wolf howling at a massive neon moon, teal and hot pink color grading, synthwave horizon",
  "A cute orange fox wearing a tiny wizard hat reading a spell book in a cozy mushroom house, digital painting",
  "An ancient stone portal emitting glowing turquoise light in the middle of a misty snow-covered mountain, 3d render",
  "Masterpiece detailed portrait of a cyberpunk hacker with neon glowing visor, cybernetic braids, dense wires, close up",
  "Ethereal crystal castle emerging from a magical pink cloud sea, golden hour lighting, high fantasy style",
  "Bioluminescent jellyfish floating in a cosmic sky among planets and galaxies, celestial watercolor wash"
];

// App State Management
const app = {
  // State variables
  activeView: 'studio',
  activeStyle: 'None',
  activeRatio: '1:1',
  generations: [],
  credits: { total: 100, used: 0, remaining: 100 },
  activeGenItem: null,

  // Initialize Frontend Components
  init() {
    this.cacheDOM();
    this.bindEvents();
    
    // Initial data loading
    this.loadCredits();
    this.loadGenerations();
  },

  // Cache DOM elements
  cacheDOM() {
    // Nav Items
    this.navStudio = document.getElementById('nav-studio');
    this.navGallery = document.getElementById('nav-gallery');
    this.navDashboard = document.getElementById('nav-dashboard');

    // View Containers
    this.viewStudio = document.getElementById('view-studio');
    this.viewGallery = document.getElementById('view-gallery');
    this.viewDashboard = document.getElementById('view-dashboard');
    this.pageTitle = document.getElementById('page-title');
    this.pageSubtitle = document.getElementById('page-subtitle');

    // Studio Input controls
    this.promptInput = document.getElementById('prompt-input');
    this.charCount = document.getElementById('prompt-char-count');
    this.btnEnhance = document.getElementById('btn-enhance');
    this.btnSurprise = document.getElementById('btn-surprise-me');
    this.btnGenerate = document.getElementById('btn-generate');
    
    // Style presets and aspect ratios
    this.styleCards = document.querySelectorAll('.style-card');
    this.ratioBtns = document.querySelectorAll('.ratio-btn');
    
    // Advanced panels
    this.btnToggleAdvanced = document.getElementById('btn-toggle-advanced');
    this.advancedPanel = document.getElementById('advanced-panel');
    this.inputSeed = document.getElementById('input-seed');
    this.inputGuidance = document.getElementById('input-guidance');
    this.guidanceValue = document.getElementById('guidance-value');

    // Canvas panels
    this.canvasPlaceholder = document.getElementById('canvas-placeholder');
    this.canvasLoading = document.getElementById('canvas-loading');
    this.canvasResult = document.getElementById('canvas-result');
    this.loadingPromptDisplay = document.querySelector('.loading-prompt-display');
    
    // Canvas result displays
    this.resultImg = document.getElementById('result-img');
    this.resStyleBadge = document.getElementById('res-style-badge');
    this.resRatioBadge = document.getElementById('res-ratio-badge');
    this.resSeedBadge = document.getElementById('res-seed-badge');
    this.resPromptText = document.getElementById('res-prompt-text');
    
    // Result Action Buttons
    this.btnDownload = document.getElementById('btn-download');
    this.btnRemix = document.getElementById('btn-remix');
    this.btnCopyPrompt = document.getElementById('btn-copy-prompt');
    this.btnDeleteActive = document.getElementById('btn-delete-active');

    // Credits elements
    this.creditCount = document.getElementById('credit-count');
    this.creditProgressBar = document.getElementById('credit-progress-bar');
    this.btnResetCredits = document.getElementById('btn-reset-credits');
    this.btnDashboardReset = document.getElementById('btn-dashboard-reset');

    // Gallery Elements
    this.gallerySearch = document.getElementById('gallery-search');
    this.galleryGrid = document.getElementById('gallery-grid');
    this.galleryEmpty = document.getElementById('gallery-empty');
    this.filterPills = document.querySelectorAll('.filter-pill');

    // KPI Elements
    this.kpiTotalGen = document.getElementById('kpi-total-gen');
    this.kpiTotalLikes = document.getElementById('kpi-total-likes');
    this.kpiRemainingCredits = document.getElementById('kpi-remaining-credits');

    // Donut chart elements
    this.donutFill = document.getElementById('donut-fill');
    this.donutPercent = document.getElementById('donut-percent');
    this.valUsedCredits = document.getElementById('val-used-credits');
    this.valAvailCredits = document.getElementById('val-avail-credits');

    // Bar chart wrappers
    this.barChartWrapper = document.getElementById('bar-chart-wrapper');
    this.activityTimeline = document.getElementById('activity-timeline');

    // Prompt pills
    this.pillSuggestions = document.querySelectorAll('.pill-suggestion');
    
    this.toastContainer = document.getElementById('toast-container');
  },

  // Bind UI interactive events
  bindEvents() {
    // Navigation routing triggers
    this.navStudio.addEventListener('click', () => this.switchView('studio'));
    this.navGallery.addEventListener('click', () => this.switchView('gallery'));
    this.navDashboard.addEventListener('click', () => this.switchView('dashboard'));

    // Input prompt interactions
    this.promptInput.addEventListener('input', () => {
      const len = this.promptInput.value.length;
      this.charCount.textContent = `${len}/500`;
    });

    this.btnSurprise.addEventListener('click', () => {
      const randIndex = Math.floor(Math.random() * SURPRISE_PROMPTS.length);
      this.promptInput.value = SURPRISE_PROMPTS[randIndex];
      this.promptInput.dispatchEvent(new Event('input'));
      this.showToast("Random prompt loaded!", "info");
    });

    // Preset selection grid
    this.styleCards.forEach(card => {
      card.addEventListener('click', (e) => {
        this.styleCards.forEach(c => {
          c.classList.remove('active');
          c.setAttribute('aria-checked', 'false');
        });
        const targetCard = e.currentTarget;
        targetCard.classList.add('active');
        targetCard.setAttribute('aria-checked', 'true');
        this.activeStyle = targetCard.dataset.style;
      });
    });

    // Ratio selectors grid
    this.ratioBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.ratioBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-checked', 'false');
        });
        const targetBtn = e.currentTarget;
        targetBtn.classList.add('active');
        targetBtn.setAttribute('aria-checked', 'true');
        this.activeRatio = targetBtn.dataset.ratio;
      });
    });

    // Suggestion pills loaders
    this.pillSuggestions.forEach(pill => {
      pill.addEventListener('click', () => {
        this.promptInput.value = pill.textContent;
        this.promptInput.dispatchEvent(new Event('input'));
        this.showToast("Suggestion selected!", "info");
      });
    });

    // Advanced parameters toggler
    this.btnToggleAdvanced.addEventListener('click', () => {
      const isExpanded = this.btnToggleAdvanced.getAttribute('aria-expanded') === 'true';
      this.btnToggleAdvanced.setAttribute('aria-expanded', !isExpanded);
      this.advancedPanel.classList.toggle('hidden');
    });

    this.inputGuidance.addEventListener('input', () => {
      this.guidanceValue.textContent = this.inputGuidance.value;
    });

    // Enhance prompt action
    this.btnEnhance.addEventListener('click', () => this.enhancePrompt());

    // Main generate click
    this.btnGenerate.addEventListener('click', () => this.generateImage());

    // Image active action buttons
    this.btnCopyPrompt.addEventListener('click', () => {
      if (this.activeGenItem) {
        navigator.clipboard.writeText(this.activeGenItem.enhancedPrompt);
        this.showToast("Expanded prompt copied to clipboard!", "success");
      }
    });

    this.btnDownload.addEventListener('click', () => {
      if (this.activeGenItem) {
        this.downloadImage(this.activeGenItem.imageUrl, `generation-${this.activeGenItem.id}.jpg`);
      }
    });

    this.btnRemix.addEventListener('click', () => {
      if (this.activeGenItem) {
        this.remixItem(this.activeGenItem);
      }
    });

    this.btnDeleteActive.addEventListener('click', () => {
      if (this.activeGenItem) {
        this.deleteItem(this.activeGenItem.id);
      }
    });

    // Reload credit action triggers
    this.btnResetCredits.addEventListener('click', () => this.resetCredits());
    this.btnDashboardReset.addEventListener('click', () => this.resetCredits());

    // Gallery searches and filters
    this.gallerySearch.addEventListener('input', () => this.renderGalleryGrid());
    
    this.filterPills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        this.filterPills.forEach(p => p.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.renderGalleryGrid();
      });
    });
  },

  // Switch SPA layout view
  switchView(viewName) {
    this.activeView = viewName;
    
    // Toggle active menu states
    this.navStudio.classList.toggle('active', viewName === 'studio');
    this.navGallery.classList.toggle('active', viewName === 'gallery');
    this.navDashboard.classList.toggle('active', viewName === 'dashboard');

    // Toggle active display view classes
    this.viewStudio.classList.toggle('hidden', viewName !== 'studio');
    this.viewGallery.classList.toggle('hidden', viewName !== 'gallery');
    this.viewDashboard.classList.toggle('hidden', viewName !== 'dashboard');

    // Dynamic headers and loader calls
    if (viewName === 'studio') {
      this.pageTitle.textContent = "Creative Studio";
      this.pageSubtitle.textContent = "Transform your imaginations into digital masterpieces using our advanced AI algorithms.";
    } else if (viewName === 'gallery') {
      this.pageTitle.textContent = "Community Showcase";
      this.pageSubtitle.textContent = "Explore generated assets, review prompts, copy templates, or remix parameters.";
      this.loadGenerations(); // Refresh
    } else if (viewName === 'dashboard') {
      this.pageTitle.textContent = "Analytics Hub";
      this.pageSubtitle.textContent = "Monitor prompt activities, credit usages, style parameters breakdown, and diagnostics.";
      this.loadDashboardStats();
    }
  },

  // Toast alert system
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-triangle';
    
    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <div class="toast-content">
        <p class="toast-message">${message}</p>
      </div>
      <i data-lucide="x" class="toast-close"></i>
    `;
    
    this.toastContainer.appendChild(toast);
    lucide.createIcons({
      attrs: {
        class: 'lucide-icon'
      },
      nameAttr: 'data-lucide',
      nodeList: [toast]
    });
    
    // Toast closing binding
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    });

    // Auto removal timeout
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
      }
    }, 4500);
  },

  // Credits loader wrapper
  async loadCredits() {
    try {
      const res = await fetch('/api/credits');
      if (!res.ok) throw new Error("Credits fetch failed");
      this.credits = await res.json();
      this.updateCreditsUI();
    } catch (err) {
      console.error(err);
    }
  },

  // Reset Credits
  async resetCredits() {
    try {
      const res = await fetch('/api/credits/reset', { method: 'POST' });
      if (!res.ok) throw new Error("Reset credits failed");
      this.credits = await res.json();
      this.updateCreditsUI();
      this.showToast("Account credits successfully reloaded to 100!", "success");
      
      // If we are currently on dashboard view, reload dashboard figures
      if (this.activeView === 'dashboard') {
        this.loadDashboardStats();
      }
    } catch (err) {
      this.showToast("Failed to reload credits. Please try again.", "error");
    }
  },

  updateCreditsUI() {
    this.creditCount.textContent = `${this.credits.remaining}/${this.credits.total}`;
    const percent = (this.credits.remaining / this.credits.total) * 100;
    this.creditProgressBar.style.width = `${percent}%`;
    
    // Apply styling to alert low credits
    if (this.credits.remaining < 15) {
      this.creditProgressBar.style.background = 'var(--accent-pink)';
      this.creditCount.style.color = 'var(--accent-pink)';
    } else {
      this.creditProgressBar.style.background = 'linear-gradient(90deg, var(--accent-cyan), var(--accent-pink))';
      this.creditCount.style.color = 'var(--accent-cyan)';
    }
  },

  // Prompt Enhancer
  async enhancePrompt() {
    const raw = this.promptInput.value.trim();
    if (!raw) {
      this.showToast("Please write a base prompt first before enhancing.", "error");
      return;
    }
    
    this.btnEnhance.disabled = true;
    this.btnEnhance.innerHTML = `<i data-lucide="loader" class="loading-icon-spin"></i> <span>Enhancing...</span>`;
    lucide.createIcons({ nodeList: [this.btnEnhance] });

    try {
      const response = await fetch('/api/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: raw, style: this.activeStyle })
      });
      
      if (!response.ok) throw new Error("Enhance API failed");
      const data = await response.json();
      
      this.promptInput.value = data.enhancedPrompt;
      this.promptInput.dispatchEvent(new Event('input'));
      this.showToast("Prompt expanded with artistic modifiers!", "success");
    } catch (err) {
      this.showToast("Failed to enhance prompt. Check connections.", "error");
    } finally {
      this.btnEnhance.disabled = false;
      this.btnEnhance.innerHTML = `<i data-lucide="sparkle"></i> <span>Enhance Prompt</span>`;
      lucide.createIcons({ nodeList: [this.btnEnhance] });
    }
  },

  // Main Image generator logic calls
  async generateImage() {
    const prompt = this.promptInput.value.trim();
    if (!prompt) {
      this.showToast("Prompt field is empty. Please describe an image details.", "error");
      return;
    }

    if (this.credits.remaining <= 0) {
      this.showToast("Out of credits! Click 'Reload Credits' below or inside the dashboard.", "error");
      return;
    }

    // Toggle active loading canvas states
    this.canvasPlaceholder.classList.add('hidden');
    this.canvasResult.classList.add('hidden');
    this.canvasLoading.classList.remove('hidden');
    this.loadingPromptDisplay.textContent = `"${prompt}"`;

    this.btnGenerate.disabled = true;
    this.btnGenerate.innerHTML = `<i data-lucide="loader" class="loading-icon-spin"></i> <span>Generating Art...</span>`;
    lucide.createIcons({ nodeList: [this.btnGenerate] });

    // Read advanced parameters
    const seedVal = parseInt(this.inputSeed.value.trim(), 10) || null;
    const guidanceVal = parseFloat(this.inputGuidance.value);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          style: this.activeStyle,
          aspectRatio: this.activeRatio,
          seed: seedVal,
          guidance: guidanceVal
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate image");
      }

      const newGeneration = await response.json();
      
      // Update state
      this.activeGenItem = newGeneration;
      
      // Draw result image
      this.resultImg.src = newGeneration.imageUrl;
      this.resStyleBadge.textContent = newGeneration.style;
      this.resRatioBadge.textContent = newGeneration.aspectRatio;
      this.resSeedBadge.textContent = newGeneration.seed;
      this.resPromptText.textContent = newGeneration.enhancedPrompt;
      
      // Switch canvas view state
      this.canvasLoading.classList.add('hidden');
      this.canvasResult.classList.remove('hidden');
      
      // Update local credits count
      this.loadCredits();
      this.showToast("Masterpiece created successfully!", "success");
    } catch (err) {
      this.showToast(err.message, "error");
      this.canvasLoading.classList.add('hidden');
      this.canvasPlaceholder.classList.remove('hidden');
    } finally {
      this.btnGenerate.disabled = false;
      this.btnGenerate.innerHTML = `<i data-lucide="sparkles"></i> <span>Generate Masterpiece</span> <span class="cost-tag">1 Credit</span>`;
      lucide.createIcons({ nodeList: [this.btnGenerate] });
    }
  },

  // Retrieve generations history
  async loadGenerations() {
    try {
      const res = await fetch('/api/generations');
      if (!res.ok) throw new Error("Generations loading failed");
      this.generations = await res.json();
      
      if (this.activeView === 'gallery') {
        this.renderGalleryGrid();
      }
    } catch (err) {
      console.error("Error loading history:", err);
    }
  },

  // Render gallery view cards
  renderGalleryGrid() {
    this.galleryGrid.innerHTML = '';
    const searchVal = this.gallerySearch.value.toLowerCase().trim();
    const activeFilter = document.querySelector('.filter-pill.active').dataset.filter;

    // Filter generations lists
    const filtered = this.generations.filter(gen => {
      const matchSearch = gen.prompt.toLowerCase().includes(searchVal) || 
                          gen.enhancedPrompt.toLowerCase().includes(searchVal) ||
                          gen.style.toLowerCase().includes(searchVal);
      const matchFilter = (activeFilter === 'All') || (gen.style === activeFilter);
      return matchSearch && matchFilter;
    });

    if (filtered.length === 0) {
      this.galleryGrid.classList.add('hidden');
      this.galleryEmpty.classList.remove('hidden');
      return;
    }

    this.galleryGrid.classList.remove('hidden');
    this.galleryEmpty.classList.add('hidden');

    filtered.forEach(item => {
      const card = document.createElement('div');
      card.className = 'gallery-card glass-card';
      
      // Calculate human-friendly time elapsed
      const timeStr = this.getFriendlyTime(item.timestamp);

      card.innerHTML = `
        <div class="gallery-img-wrap">
          <img src="${item.imageUrl}" alt="${item.prompt}" loading="lazy">
        </div>
        <div class="gallery-overlay">
          <p class="gallery-prompt">${item.prompt}</p>
          <div class="gallery-meta">
            <span class="gallery-badge">${item.style}</span>
            <span class="gallery-time">${timeStr}</span>
          </div>
          <div class="gallery-actions">
            <button class="gallery-btn like-btn ${item.isLiked ? 'liked' : ''}" data-id="${item.id}">
              <i data-lucide="heart"></i>
              <span>${item.likes}</span>
            </button>
            <button class="gallery-btn remix-btn" data-id="${item.id}">
              <i data-lucide="copy"></i>
              <span>Remix</span>
            </button>
            <button class="gallery-btn download-btn" data-url="${item.imageUrl}" data-name="pixelcraft-${item.id}.jpg">
              <i data-lucide="download"></i>
            </button>
            <button class="gallery-delete-btn" data-id="${item.id}">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
      `;

      this.galleryGrid.appendChild(card);
    });

    // Initialize newly created icons in cards
    lucide.createIcons({
      attrs: {
        class: 'lucide-icon'
      },
      nameAttr: 'data-lucide',
      nodeList: this.galleryGrid
    });

    // Bind card action buttons
    this.bindGalleryItemEvents();
  },

  // Bind click buttons inside gallery card dynamically
  bindGalleryItemEvents() {
    // Like event click
    this.galleryGrid.querySelectorAll('.like-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        try {
          const res = await fetch(`/api/like/${id}`, { method: 'POST' });
          if (!res.ok) throw new Error("Like API error");
          const updatedItem = await res.json();
          
          // Sync state internally
          const idx = this.generations.findIndex(g => g.id === id);
          if (idx !== -1) {
            this.generations[idx] = updatedItem;
          }
          
          // Re-draw gallery
          this.renderGalleryGrid();
        } catch (err) {
          this.showToast("Failed to record appreciation.", "error");
        }
      });
    });

    // Remix click
    this.galleryGrid.querySelectorAll('.remix-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        const target = this.generations.find(g => g.id === id);
        if (target) {
          this.remixItem(target);
        }
      });
    });

    // Download click
    this.galleryGrid.querySelectorAll('.download-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const url = btn.dataset.url;
        const name = btn.dataset.name;
        this.downloadImage(url, name);
      });
    });

    // Delete item click
    this.galleryGrid.querySelectorAll('.gallery-delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        this.deleteItem(id);
      });
    });
  },

  // Remix parameters helper
  remixItem(item) {
    this.promptInput.value = item.prompt;
    this.promptInput.dispatchEvent(new Event('input'));
    
    // Style presets selector activate
    this.activeStyle = item.style;
    this.styleCards.forEach(card => {
      const active = card.dataset.style === item.style;
      card.classList.toggle('active', active);
      card.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    // Aspect ratio selector activate
    this.activeRatio = item.aspectRatio;
    this.ratioBtns.forEach(btn => {
      const active = btn.dataset.ratio === item.aspectRatio;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    // Seed preset configuration
    this.inputSeed.value = item.seed;
    this.inputGuidance.value = item.guidance;
    this.guidanceValue.textContent = item.guidance;

    // Show advanced panel if custom seeds are remixed
    this.btnToggleAdvanced.setAttribute('aria-expanded', 'true');
    this.advancedPanel.classList.remove('hidden');

    this.switchView('studio');
    this.showToast("Parameters loaded back to workspace deck!", "success");
  },

  // Delete database record helper
  async deleteItem(id) {
    if (!confirm("Are you sure you want to permanently delete this artwork from your library?")) {
      return;
    }

    try {
      const res = await fetch(`/api/generations/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error("Delete failed");
      
      this.generations = this.generations.filter(g => g.id !== id);
      
      // If active result generated was deleted, clear visual canvas
      if (this.activeGenItem && this.activeGenItem.id === id) {
        this.activeGenItem = null;
        this.canvasResult.classList.add('hidden');
        this.canvasPlaceholder.classList.remove('hidden');
      }

      this.showToast("Artwork removed successfully from system database.", "success");
      
      if (this.activeView === 'gallery') {
        this.renderGalleryGrid();
      } else if (this.activeView === 'dashboard') {
        this.loadDashboardStats();
      }
    } catch (err) {
      this.showToast("Failed to remove item. Please try again.", "error");
    }
  },

  // Safe client-side downloader
  downloadImage(url, filename) {
    this.showToast("Preparing image download...", "info");
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  // Analytics Stats loader
  async loadDashboardStats() {
    try {
      const res = await fetch('/api/stats');
      if (!res.ok) throw new Error("Failed to load dashboard figures");
      const stats = await res.json();
      
      // Update KPIs
      this.kpiTotalGen.textContent = stats.totalGenerations;
      this.kpiTotalLikes.textContent = stats.totalLikes;
      this.kpiRemainingCredits.textContent = `${stats.credits.remaining}/${stats.credits.total}`;
      
      // Render dynamic CSS charts
      this.renderCharts(stats);
    } catch (err) {
      this.showToast("Error retrieving analytics records.", "error");
    }
  },

  // Custom visual HTML rendering for Charts
  renderCharts(stats) {
    // 1. Credit gauge donut chart
    const creditsUsed = stats.credits.used;
    const creditsTotal = stats.credits.total;
    const remaining = stats.credits.remaining;
    const percentUsed = Math.round((creditsUsed / creditsTotal) * 100);

    this.donutPercent.textContent = `${percentUsed}%`;
    this.valUsedCredits.textContent = creditsUsed;
    this.valAvailCredits.textContent = remaining;

    // Draw donut conical angle fill gradient
    const angle = percentUsed * 3.6; // 360 degrees * fraction
    this.donutFill.style.background = `conic-gradient(var(--accent-pink) 0deg, var(--accent-cyan) ${angle}deg, rgba(255,255,255,0.04) ${angle}deg)`;

    // 2. Artistic Presets breakdown bar chart
    this.barChartWrapper.innerHTML = '';
    const maxVal = stats.popularStyles.length > 0 ? stats.popularStyles[0].count : 1;
    
    // Ensure all styles are shown in chart for aesthetic value
    const defaultStylesList = ['None', 'Cyberpunk', 'Fantasy', 'Anime', 'Cinematic', '3D Render', 'Watercolor'];
    
    defaultStylesList.forEach(styleName => {
      const record = stats.popularStyles.find(s => s.name === styleName);
      const count = record ? record.count : 0;
      
      // Percent width calculated relative to max value
      const pctWidth = maxVal > 0 ? (count / maxVal) * 100 : 0;

      const barRow = document.createElement('div');
      barRow.className = 'bar-row';
      barRow.innerHTML = `
        <span class="bar-label">${styleName}</span>
        <div class="bar-track-wrap">
          <div class="bar-track">
            <div class="bar-fill" style="width: ${pctWidth}%"></div>
          </div>
          <span class="bar-value">${count}</span>
        </div>
      `;
      this.barChartWrapper.appendChild(barRow);
    });

    // 3. Activity timeline log charts
    this.activityTimeline.innerHTML = '';
    
    // Gather last 7 days of labels
    const daysLog = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      daysLog.push({
        dateStr,
        label: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
      });
    }

    // Find maximum count for normalizations
    let maxActivity = 1;
    daysLog.forEach(day => {
      const rec = stats.activity.find(a => a.date === day.dateStr);
      if (rec && rec.count > maxActivity) {
        maxActivity = rec.count;
      }
    });

    daysLog.forEach(day => {
      const rec = stats.activity.find(a => a.date === day.dateStr);
      const count = rec ? rec.count : 0;
      const barHeightPercent = (count / maxActivity) * 100;

      const dayCard = document.createElement('div');
      dayCard.className = `activity-day-card ${count > 0 ? 'active' : ''}`;
      dayCard.innerHTML = `
        <span class="activity-date">${day.label}</span>
        <div class="activity-bar-fill">
          <div class="activity-bar-fill-inner" style="height: ${barHeightPercent}%"></div>
        </div>
        <span class="activity-count">${count}</span>
      `;
      this.activityTimeline.appendChild(dayCard);
    });
  },

  // Relative timestamp formatting
  getFriendlyTime(isoString) {
    const date = new Date(isoString);
    const seconds = Math.floor((new Date() - date) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return interval + "y ago";
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return interval + "mo ago";
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return interval + "d ago";
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return interval + "h ago";
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return interval + "m ago";
    
    return "Just now";
  }
};
