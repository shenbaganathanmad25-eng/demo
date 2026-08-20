const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const dbHelper = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and body parsing
app.use(cors());
app.use(express.json());

// Ensure directories exist
const publicDir = path.join(__dirname, 'public');
const generationsDir = path.join(publicDir, 'generations');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
if (!fs.existsSync(generationsDir)) {
  fs.mkdirSync(generationsDir, { recursive: true });
}

// Serve static assets from 'public' folder
app.use(express.static(publicDir));

// In-memory credit system helper
const checkCredits = (req, res, next) => {
  const credits = dbHelper.getCredits();
  if (credits.remaining <= 0) {
    return res.status(403).json({ error: "Out of credits! Please reset credits in the dashboard." });
  }
  next();
};

// Style enhancers mapping for the Intelligent Prompt Expansion
const STYLE_MODIFIERS = {
  "Cyberpunk": "dense volumetric neon fog, glowing fiber optic wires, futuristic holographic ads, rain slicked pavement, warm amber vs cool cyan lighting, cinematic rendering, 8k resolution, highly detailed cyberpunk aesthetics",
  "Fantasy": "whimsical storybook illustration, glowing magical runes, fairy dust particles, dreamy color palette with lavender and gold, floating islands, misty cascades, complex environment art, hyper-detailed fantasy world",
  "Anime": "modern anime art style, detailed hand-drawn style, Makoto Shinkai lighting, vibrant color correction, beautiful clouds and dramatic sky, high-contrast cell shading, masterpiece, artstation trending",
  "Cinematic": "highly photorealistic, masterfully graded cinematic shot, dramatic chiaroscuro lighting, natural atmospheric haze, shot on 35mm anamorphic lens, shallow depth of field, exquisite fine texture",
  "3D Render": "polished 3D digital sculpture, adorable character design, soft pastel clay shader, subsurface scattering skin, glowing warm studio key light, crisp raytraced shadows, Unreal Engine 5 render style",
  "Watercolor": "delicate wet-on-wet watercolor washing, fine line ink sketches, warm pastel colors, visible paper texture, artistic pigment bleeding, dreamy fluid shapes, hand-crafted aesthetic"
};

// Route: Get generations
app.get('/api/generations', (req, res) => {
  try {
    const list = dbHelper.getGenerations();
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route: Get Credits
app.get('/api/credits', (req, res) => {
  try {
    res.json(dbHelper.getCredits());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route: Reset Credits
app.post('/api/credits/reset', (req, res) => {
  try {
    const updated = dbHelper.resetCredits();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route: Get dashboard stats
app.get('/api/stats', (req, res) => {
  try {
    const stats = dbHelper.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper to expand prompts based on selected style and modifiers
function expandPrompt(rawPrompt, style) {
  if (!rawPrompt) return "";
  let enhanced = rawPrompt.trim();
  
  // Add style modifier if selected and exists
  if (style && STYLE_MODIFIERS[style]) {
    enhanced = `${enhanced}, ${STYLE_MODIFIERS[style]}`;
  } else {
    enhanced = `${enhanced}, high quality, detailed, digital artwork`;
  }
  return enhanced;
}

// Route: Expand/Enhance a prompt
app.post('/api/enhance', (req, res) => {
  const { prompt, style } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }
  
  try {
    const enhanced = expandPrompt(prompt, style);
    res.json({ enhancedPrompt: enhanced });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route: Generate image
app.post('/api/generate', checkCredits, async (req, res) => {
  const { prompt, style, aspectRatio, seed, guidance } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required to generate image" });
  }

  // Pick dimensions based on aspect ratio
  let width = 1024;
  let height = 1024;
  if (aspectRatio === "16:9") {
    width = 1024;
    height = 576;
  } else if (aspectRatio === "9:16") {
    width = 576;
    height = 1024;
  } else if (aspectRatio === "3:4") {
    width = 768;
    height = 1024;
  } else if (aspectRatio === "4:3") {
    width = 1024;
    height = 768;
  }

  const numericSeed = seed || Math.floor(Math.random() * 1000000);
  const enhancedPrompt = expandPrompt(prompt, style);

  try {
    // Generate pollinations AI image URL
    const encodedPrompt = encodeURIComponent(enhancedPrompt);
    const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&nologo=true&seed=${numericSeed}`;
    
    // Download image and save it locally to make it a fully self-contained server
    const imgFilename = `generation-${Date.now()}-${numericSeed}.jpg`;
    const localPath = path.join(generationsDir, imgFilename);
    const relativeUrl = `/generations/${imgFilename}`;
    
    console.log(`Downloading AI image from: ${pollinationsUrl}`);
    
    let finalImageUrl = pollinationsUrl; // Fallback
    try {
      const response = await axios({
        method: 'get',
        url: pollinationsUrl,
        responseType: 'stream',
        timeout: 25000 // 25 seconds timeout
      });
      
      const writer = fs.createWriteStream(localPath);
      response.data.pipe(writer);
      
      await new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });
      
      finalImageUrl = relativeUrl;
      console.log(`Image saved locally at: ${localPath}`);
    } catch (downloadErr) {
      console.error("Failed to download image locally. Using remote URL fallback instead.", downloadErr.message);
      // We will keep finalImageUrl = pollinationsUrl, so the user still gets the image!
    }

    // Add entry to JSON Database
    const newGen = dbHelper.addGeneration({
      prompt,
      enhancedPrompt,
      style,
      aspectRatio,
      imageUrl: finalImageUrl,
      seed: numericSeed,
      guidance: guidance || 7.5
    });

    res.json(newGen);
  } catch (error) {
    console.error("Generation error:", error);
    res.status(500).json({ error: "Failed to generate image from AI. Please try again." });
  }
});

// Route: Like/Unlike a generation
app.post('/api/like/:id', (req, res) => {
  const { id } = req.params;
  try {
    const updated = dbHelper.likeGeneration(id);
    if (!updated) {
      return res.status(404).json({ error: "Generation not found" });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route: Delete a generation
app.delete('/api/generations/:id', (req, res) => {
  const { id } = req.params;
  try {
    // Delete local image file first if it's local
    const list = dbHelper.getGenerations();
    const target = list.find(g => g.id === id);
    
    if (target && target.imageUrl.startsWith('/generations/')) {
      const filePath = path.join(publicDir, target.imageUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`Deleted local file: ${filePath}`);
      }
    }

    const deleted = dbHelper.deleteGeneration(id);
    if (!deleted) {
      return res.status(404).json({ error: "Generation not found or already deleted" });
    }
    res.json({ success: true, message: "Generation removed successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fallback to serve SPA index.html for unknown web paths
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`🚀 PixelCraft AI server running on port ${PORT}`);
  console.log(`🌐 Open http://localhost:${PORT} in your browser`);
  console.log(`==================================================`);
});
