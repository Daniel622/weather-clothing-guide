// Open-Meteo API utility functions

const geocodingUrl = 'https://geocoding-api.open-meteo.com/v1/search';
const weatherUrl = 'https://api.open-meteo.com/v1/forecast';

export async function fetchCoordinates(city) {
  try {
    const response = await fetch(`${geocodingUrl}?name=${encodeURIComponent(city)}&count=1&language=zh`);
    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      throw new Error('未找到该城市，请检查拼写。');
    }
    
    return {
      lat: data.results[0].latitude,
      lon: data.results[0].longitude,
      name: data.results[0].name,
      country: data.results[0].country
    };
  } catch (error) {
    console.error('Error fetching coordinates:', error);
    throw error;
  }
}

export async function fetchWeather(lat, lon) {
  try {
    // Fetch current weather and daily forecast for 7 days
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      current: 'temperature_2m,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',
      timezone: 'auto'
    });
    
    const response = await fetch(`${weatherUrl}?${params.toString()}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching weather:', error);
    throw new Error('获取天气数据失败，请稍后重试。');
  }
}

// Weather Code mapping (WMO Weather interpretation codes)
export function getWeatherDescription(code) {
  const weatherMap = {
    0: { desc: '晴朗', icon: '☀️' },
    1: { desc: '大部晴朗', icon: '🌤️' },
    2: { desc: '多云', icon: '⛅' },
    3: { desc: '阴天', icon: '☁️' },
    45: { desc: '有雾', icon: '🌫️' },
    48: { desc: '沉积雾', icon: '🌫️' },
    51: { desc: '轻微毛毛雨', icon: '🌧️' },
    53: { desc: '毛毛雨', icon: '🌧️' },
    55: { desc: '密集毛毛雨', icon: '🌧️' },
    56: { desc: '轻微冻毛毛雨', icon: '🌧️' },
    57: { desc: '密集冻毛毛雨', icon: '🌧️' },
    61: { desc: '小雨', icon: '🌦️' },
    63: { desc: '中雨', icon: '🌧️' },
    65: { desc: '大雨', icon: '🌧️' },
    66: { desc: '轻微冻雨', icon: '🌧️' },
    67: { desc: '大冻雨', icon: '🌧️' },
    71: { desc: '小雪', icon: '🌨️' },
    73: { desc: '中雪', icon: '🌨️' },
    75: { desc: '大雪', icon: '❄️' },
    77: { desc: '雪粒', icon: '❄️' },
    80: { desc: '轻微阵雨', icon: '🌦️' },
    81: { desc: '中度阵雨', icon: '🌧️' },
    82: { desc: '剧烈阵雨', icon: '🌧️' },
    85: { desc: '轻微阵雪', icon: '🌨️' },
    86: { desc: '重度阵雪', icon: '❄️' },
    95: { desc: '雷阵雨', icon: '⛈️' },
    96: { desc: '雷阵雨伴轻微冰雹', icon: '⛈️' },
    99: { desc: '雷阵雨伴重度冰雹', icon: '⛈️' }
  };
  
  return weatherMap[code] || { desc: '未知天气', icon: '❓' };
}

// Clothing recommendation logic
export function getClothingRecommendation(maxTemp, minTemp, weatherCode, isRainy = false, windSpeed = 0) {
  const avgTemp = (maxTemp + minTemp) / 2;
  const items = [];
  
  // Determine rain/snow based on code
  const isRaining = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(weatherCode);
  const isSnowing = [71, 73, 75, 77, 85, 86].includes(weatherCode);
  const isSunny = [0, 1].includes(weatherCode);

  // Temperature based clothing
  if (avgTemp >= 28) {
    items.push({ name: '短袖T恤', icon: '👕' });
    items.push({ name: '短裤/短裙', icon: '🩳' });
    if (isSunny) {
      items.push({ name: '太阳帽', icon: '🧢' });
      items.push({ name: '墨镜', icon: '🕶️' });
    }
    items.push({ name: '凉鞋', icon: '👡' });
  } else if (avgTemp >= 22) {
    items.push({ name: '短袖/轻薄长袖', icon: '👕' });
    items.push({ name: '薄长裤', icon: '👖' });
    items.push({ name: '透气运动鞋', icon: '👟' });
  } else if (avgTemp >= 15) {
    items.push({ name: '长袖衬衫/卫衣', icon: '👔' });
    items.push({ name: '长裤/牛仔裤', icon: '👖' });
    items.push({ name: '薄外套', icon: '🧥' });
    items.push({ name: '运动鞋', icon: '👟' });
  } else if (avgTemp >= 8) {
    items.push({ name: '毛衣/厚卫衣', icon: '🧶' });
    items.push({ name: '厚实外套', icon: '🧥' });
    items.push({ name: '长裤', icon: '👖' });
    items.push({ name: '保暖鞋', icon: '🥾' });
  } else if (avgTemp >= 0) {
    items.push({ name: '保暖内衣', icon: '👕' });
    items.push({ name: '厚毛衣', icon: '🧶' });
    items.push({ name: '羽绒服/大衣', icon: '🧥' });
    items.push({ name: '秋裤/厚裤子', icon: '👖' });
    items.push({ name: '围巾', icon: '🧣' });
  } else {
    items.push({ name: '极寒保暖衣', icon: '👕' });
    items.push({ name: '重型羽绒服', icon: '🧥' });
    items.push({ name: '防风保暖裤', icon: '👖' });
    items.push({ name: '棉鞋/雪地靴', icon: '👢' });
    items.push({ name: '手套', icon: '🧤' });
    items.push({ name: '保暖帽', icon: '🪖' });
  }

  // Weather condition specific items
  if (isRaining || isRainy) {
    items.push({ name: '雨伞', icon: '☔' });
    items.push({ name: '防水鞋', icon: '🥾' });
  }
  
  if (isSnowing) {
    items.push({ name: '雪地靴', icon: '👢' });
  }
  
  if (windSpeed > 20) {
    items.push({ name: '防风外套', icon: '🧥' });
  }

  return items;
}
