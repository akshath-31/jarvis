const axios = require('axios');

async function getWeather(city) {
  // Mock API call layout
  // In production, use OpenWeatherMap or similar
  console.log(`Fetching weather for ${city}...`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`The weather in ${city} is currently 72 degrees and sunny.`);
    }, 500);
  });
}

async function getNewsHeadline() {
  console.log('Fetching news headlines...');
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Here is the top headline: Major advancements in AI assistance have been announced today.`);
    }, 500);
  });
}

module.exports = { getWeather, getNewsHeadline };
