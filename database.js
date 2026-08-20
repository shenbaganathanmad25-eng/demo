const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_FILE = path.join(__dirname, 'db.json');

const INITIAL_GENERATIONS = [
  {
    id: "gen-1",
    prompt: "cyberpunk glowing cyber dragon flying over tokyo neon skyline",
    enhancedPrompt: "A majestic glowing cyber dragon made of neon light filaments flying over Tokyo skyscraper roofs, synthwave style, dense volumetric fog, dark cyberpunk aesthetic, high detailed 8k render",
    style: "Cyberpunk",
    aspectRatio: "16:9",
    imageUrl: "https://image.pollinations.ai/prompt/cyberpunk%20glowing%20cyber%20dragon%20flying%20over%20tokyo%20neon%20skyline%20synthwave?width=1024&height=576&nologo=true&seed=42",
    likes: 42,
    isLiked: false,
    seed: 42,
    guidance: 7.5,
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString() // 3 hours ago
  },
  {
    id: "gen-2",
    prompt: "mystical elven sanctuary hidden deep in an ancient forest",
    enhancedPrompt: "A breathtaking elven sanctuary with glowing crystal towers hidden deep in a primeval forest, giant bioluminescent mushrooms, soft waterfalls, mystical ethereal light, cinematic composition",
    style: "Fantasy",
    aspectRatio: "1:1",
    imageUrl: "https://image.pollinations.ai/prompt/mystical%20elven%20sanctuary%20hidden%20deep%20in%20an%20ancient%20forest%20glowing%20crystals%20waterfalls%20photorealistic%208k?width=1024&height=1024&nologo=true&seed=123",
    likes: 128,
    isLiked: false,
    seed: 123,
    guidance: 8.0,
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString() // 8 hours ago
  },
  {
    id: "gen-3",
    prompt: "cute astronaut cat floating in deep space holding a balloon",
    enhancedPrompt: "Adorable fluffy kitten in a detailed vintage spacesuit floating weightlessly in deep space, holding a miniature glowing earth balloon, distant stars and colorful nebula, 3D Pixar character design style",
    style: "3D Render",
    aspectRatio: "3:4",
    imageUrl: "https://image.pollinations.ai/prompt/cute%20astronaut%20cat%20floating%20in%20deep%20space%20holding%20a%20balloon%20earth%20in%20background%203d%20pixar%20style?width=768&height=1024&nologo=true&seed=999",
    likes: 85,
    isLiked: false,
    seed: 999,
    guidance: 9.0,
    timestamp: new Date(Date.now() - 3600000 * 18).toISOString() // 18 hours ago
  },
  {
    id: "gen-4",
    prompt: "futuristic solarpunk city with vertical gardens",
    enhancedPrompt: "A majestic solarpunk metropolis featuring glass architectural wonders wrapped in lush vertical gardens, clean waterways with solar boats, wind turbines integrated gracefully, sunset golden hour glowing atmosphere",
    style: "Cinematic",
    aspectRatio: "16:9",
    imageUrl: "https://image.pollinations.ai/prompt/futuristic%20solarpunk%20city%20with%20vertical%20gardens%20flying%20eco-vehicles%20glowing%20warm%20sunset%20cinematic?width=1024&height=576&nologo=true&seed=777",
    likes: 94,
    isLiked: false,
    seed: 777,
    guidance: 7.0,
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
  }
];

function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    const data = {
      generations: INITIAL_GENERATIONS,
      userCredits: {
        total: 100,
        used: 4,
        remaining: 96
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return data;
  }
  
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error parsing DB file, resetting database:', error);
    const data = { generations: INITIAL_GENERATIONS, userCredits: { total: 100, used: 4, remaining: 96 } };
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return data;
  }
}

const dbHelper = {
  getGenerations: () => {
    const db = initDB();
    return db.generations.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },
  
  addGeneration: (genData) => {
    const db = initDB();
    const newGen = {
      id: uuidv4(),
      prompt: genData.prompt,
      enhancedPrompt: genData.enhancedPrompt || genData.prompt,
      style: genData.style || 'None',
      aspectRatio: genData.aspectRatio || '1:1',
      imageUrl: genData.imageUrl,
      likes: 0,
      isLiked: false,
      seed: genData.seed || Math.floor(Math.random() * 1000000),
      guidance: genData.guidance || 7.5,
      timestamp: new Date().toISOString()
    };
    
    db.generations.push(newGen);
    db.userCredits.used += 1;
    db.userCredits.remaining = Math.max(0, db.userCredits.total - db.userCredits.used);
    
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    return newGen;
  },

  likeGeneration: (id) => {
    const db = initDB();
    const index = db.generations.findIndex(g => g.id === id);
    if (index !== -1) {
      const gen = db.generations[index];
      if (gen.isLiked) {
        gen.likes = Math.max(0, gen.likes - 1);
        gen.isLiked = false;
      } else {
        gen.likes += 1;
        gen.isLiked = true;
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
      return gen;
    }
    return null;
  },

  deleteGeneration: (id) => {
    const db = initDB();
    const initialLength = db.generations.length;
    db.generations = db.generations.filter(g => g.id !== id);
    
    if (db.generations.length < initialLength) {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
      return true;
    }
    return false;
  },

  getCredits: () => {
    const db = initDB();
    return db.userCredits;
  },

  resetCredits: () => {
    const db = initDB();
    db.userCredits = {
      total: 100,
      used: 0,
      remaining: 100
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    return db.userCredits;
  },

  getStats: () => {
    const db = initDB();
    const gens = db.generations;
    
    // Calculate style popularity
    const stylesMap = {};
    gens.forEach(g => {
      stylesMap[g.style] = (stylesMap[g.style] || 0) + 1;
    });

    const stylesArr = Object.keys(stylesMap).map(name => ({
      name,
      count: stylesMap[name]
    })).sort((a, b) => b.count - a.count);

    // Calculate monthly/weekly breakdown (simple mock logic based on timestamps)
    const dailyMap = {};
    gens.forEach(g => {
      const dateStr = g.timestamp.split('T')[0];
      dailyMap[dateStr] = (dailyMap[dateStr] || 0) + 1;
    });

    const activityArr = Object.keys(dailyMap).map(date => ({
      date,
      count: dailyMap[date]
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    return {
      totalGenerations: gens.length,
      totalLikes: gens.reduce((sum, g) => sum + g.likes, 0),
      credits: db.userCredits,
      popularStyles: stylesArr,
      activity: activityArr
    };
  }
};

module.exports = dbHelper;
