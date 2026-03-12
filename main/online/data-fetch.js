const axios = require('axios');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

// Safe Electron shell import — fallback for non-Electron environments
let shell;
try {
  shell = require('electron').shell;
} catch (e) {
  shell = null;
}

function openExternal(url) {
  if (shell && shell.openExternal) {
    shell.openExternal(url);
  } else {
    // Fallback: use Windows 'start' command
    exec(`start "" "${url}"`, { windowsHide: true });
  }
}

// ── Load API Keys ───────────────────────────────────────────────────
// Priority: config.local.json (gitignored, has real keys) → config.json (template)
let config = {};
try {
  const localPath = path.join(__dirname, 'config.local.json');
  const defaultPath = path.join(__dirname, 'config.json');

  if (fs.existsSync(localPath)) {
    config = JSON.parse(fs.readFileSync(localPath, 'utf8'));
  } else {
    config = JSON.parse(fs.readFileSync(defaultPath, 'utf8'));
  }
} catch (error) {
  console.error('Warning: Could not load API config:', error.message);
}

// ── Weather (OpenWeatherMap) ────────────────────────────────────────
async function getWeather(city) {
  if (!config.openWeatherMapApiKey || config.openWeatherMapApiKey === 'YOUR_KEY_HERE') {
    return `Weather service is not configured. Please add your OpenWeatherMap API key.`;
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${config.openWeatherMapApiKey}&units=metric`;
    const response = await axios.get(url);
    const data = response.data;

    const temp = Math.round(data.main.temp);
    const feelsLike = Math.round(data.main.feels_like);
    const desc = data.weather[0].description;
    const humidity = data.main.humidity;

    return `Weather in ${data.name}: ${temp} degrees Celsius, feels like ${feelsLike}. ${desc}. Humidity at ${humidity} percent.`;
  } catch (error) {
    console.error('Weather fetch error:', error.message);
    if (error.response && error.response.status === 404) {
      return `Could not find weather data for ${city}. Please check the city name.`;
    }
    return `Failed to fetch weather data. ${error.message}`;
  }
}

// ── News Headlines (NewsAPI) ────────────────────────────────────────
async function getNewsHeadline() {
  if (!config.newsApiKey || config.newsApiKey === 'YOUR_KEY_HERE') {
    return `News service is not configured. Please add your NewsAPI key.`;
  }

  try {
    const url = `https://newsapi.org/v2/top-headlines?country=us&pageSize=5&apiKey=${config.newsApiKey}`;
    const response = await axios.get(url);
    const articles = response.data.articles;

    if (!articles || articles.length === 0) {
      return 'No news headlines available at the moment.';
    }

    const headlines = articles
      .slice(0, 3)
      .map((a, i) => `${i + 1}. ${a.title}`)
      .join('. ');

    return `Top headlines: ${headlines}`;
  } catch (error) {
    console.error('News fetch error:', error.message);
    return `Failed to fetch news. ${error.message}`;
  }
}

// ── Open URL in Default Browser ─────────────────────────────────────
function openUrl(url) {
  try {
    // Ensure the URL has a protocol
    let fullUrl = url;
    if (!fullUrl.startsWith('http://') && !fullUrl.startsWith('https://')) {
      fullUrl = 'https://' + fullUrl;
    }
    openExternal(fullUrl);
    return `Opening ${fullUrl} in your browser.`;
  } catch (error) {
    console.error('Open URL error:', error);
    return `Failed to open the URL.`;
  }
}

// ── Google Search ───────────────────────────────────────────────────
function googleSearch(query) {
  const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  openExternal(url);
  return `Searching Google for "${query}".`;
}

// ── YouTube Search ──────────────────────────────────────────────────
function youtubeSearch(query) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  openExternal(url);
  return `Searching YouTube for "${query}".`;
}

// ── Wikipedia Lookup ────────────────────────────────────────────────
async function wikipediaLookup(topic) {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`;
    const response = await axios.get(url);
    const data = response.data;

    if (data.extract) {
      // Limit to first 2 sentences for TTS
      const sentences = data.extract.split('. ').slice(0, 2).join('. ');
      return sentences + '.';
    }
    return `Could not find a Wikipedia article about ${topic}.`;
  } catch (error) {
    console.error('Wikipedia error:', error.message);
    return `Could not look up ${topic} on Wikipedia.`;
  }
}

module.exports = {
  getWeather,
  getNewsHeadline,
  openUrl,
  googleSearch,
  youtubeSearch,
  wikipediaLookup,
};
