# ⚡ OmniAI Studio — Next-Gen AI Workspace Frontend

An all-in-one AI Studio frontend application built with vanilla HTML5, CSS3 (Glassmorphism & HSL variables), and ES6+ JavaScript.

![OmniAI Studio](file:///c:/Users/Kamalesh/OneDrive/Desktop/Antigravity/demo/index.html)

---

## 🌟 Key Features

1. **💬 OmniChat (Multimodal AI Chat & Reasoning)**
   - Streaming Markdown parser with real-time token rendering.
   - Code block syntax highlighting with instant **"Open in Studio"** and **"Copy"** capabilities.
   - Speech-to-Text voice prompting & Text-to-Speech vocal output.
   - Pre-built prompt library cards & persona selector (Architect, Coder, Writer, Analyst, Assistant).
   - Export chats directly to Markdown (`.md`).

2. **⚡ Code Studio & Live Sandbox**
   - In-browser live execution environment with embedded sandbox iframe.
   - Real-time console logger capturing `console.log`, `warn`, and `error`.
   - One-click AI operations: **Explain Code**, **Optimize & Refactor**, **Find Bugs**, and **Generate Unit Tests**.
   - Pre-loaded interactive component templates (3D Glass Cards, Particle Canvases, Neumorphic Calculators, and REST clients).

3. **🎨 Image Studio & Generative Canvas**
   - Procedural fractal & neural artwork synthesis engine.
   - Style presets: **Cyberpunk**, **3D Anime**, **Photoreal**, **Oil Painting**, **Synthwave**, and **Vector Art**.
   - Aspect ratio controls (1:1, 16:9, 9:16, 4:3) with seed configuration.
   - Real-time post-processing canvas filters (Brightness, Contrast, Saturation, Hue Shift).
   - Instant PNG download & one-click transfer to Vision Inspector.

4. **👁️ Vision Inspector**
   - Drag-and-drop image and UI design inspector.
   - Optical character recognition (OCR) and visual hierarchy analysis.
   - UI/UX audit and automated CSS code generation from visual mockups.

5. **🎙️ Audio & Voice Studio**
   - Real-time FFT audio frequency spectrogram & waveform visualizer using Web Audio API.
   - Live continuous speech recognition transcription stream.
   - Volume and voice activity detection metrics.

6. **⚙️ Dual Mode AI Engine & Customization**
   - **Smart Simulation Mode**: Works completely offline out-of-the-box with zero configuration or API keys.
   - **Google Gemini Live API**: Plug-and-play your Gemini API key in settings for real-time cloud AI generation.
   - Command Palette (`Ctrl+K` / `Cmd+K`), dark/light theme toggle, and keyboard shortcuts (`Ctrl+B` for sidebar toggle).

---

## 🚀 How to Run

Simply open [index.html](file:///c:/Users/Kamalesh/OneDrive/Desktop/Antigravity/demo/index.html) in any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari).

Alternatively, serve locally:
```bash
# Using python
python -m http.server 3000

# Or using npx serve
npx -y serve .
```
Then visit `http://localhost:3000`.