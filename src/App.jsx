import { useState, useEffect } from 'react';
import { Search, MapPin } from 'lucide-react';
import { fetchCoordinates, fetchWeather, getWeatherDescription, getClothingRecommendation } from './api/weather';

function App() {
  const [city, setCity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const location = await fetchCoordinates(searchQuery);
      setCity(`${location.name}${location.country ? `, ${location.country}` : ''}`);
      
      const weather = await fetchWeather(location.lat, location.lon);
      setWeatherData(weather);
      setSelectedDayIndex(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Default city on load
  useEffect(() => {
    setSearchQuery('北京');
    // Using a timeout to ensure state is updated before search
    setTimeout(() => {
      handleSearch();
    }, 100);
  }, []);

  const formatDate = (dateString) => {
    const options = { weekday: 'long', month: 'numeric', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('zh-CN', options);
  };

  const getDayName = (dateString, index) => {
    if (index === 0) return '今天';
    if (index === 1) return '明天';
    const date = new Date(dateString);
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[date.getDay()];
  };

  return (
    <div className="app-container">
      <header>
        <h1>七天天气穿衣指南</h1>
        <p className="subtitle">精准天气预报 · 智能穿衣推荐</p>
      </header>

      <div className="glass-panel">
        <form onSubmit={handleSearch} className="search-section">
          <input
            type="text"
            className="search-input"
            placeholder="输入城市名称，例如：北京、New York..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="search-button">
            <Search size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            搜索
          </button>
        </form>

        {error && <div className="error-message">{error}</div>}

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            正在获取天气数据...
          </div>
        )}

        {!loading && weatherData && weatherData.daily && (
          <div className="content-grid">
            {/* Current Selected Day View */}
            <div className="current-weather">
              <h2 className="city-name">
                <MapPin size={24} style={{ verticalAlign: 'middle', marginRight: '8px', color: '#ef4444' }} />
                {city}
              </h2>
              <div className="forecast-date" style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
                {formatDate(weatherData.daily.time[selectedDayIndex])}
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem' }}>
                <div style={{ fontSize: '5rem' }}>
                  {getWeatherDescription(weatherData.daily.weather_code[selectedDayIndex]).icon}
                </div>
                <div className="current-temp">
                  {Math.round((weatherData.daily.temperature_2m_max[selectedDayIndex] + weatherData.daily.temperature_2m_min[selectedDayIndex]) / 2)}°C
                </div>
              </div>
              
              <div className="weather-desc">
                {getWeatherDescription(weatherData.daily.weather_code[selectedDayIndex]).desc}
              </div>
              
              <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', color: 'var(--text-light)' }}>
                <div>最高温: {weatherData.daily.temperature_2m_max[selectedDayIndex]}°C</div>
                <div>最低温: {weatherData.daily.temperature_2m_min[selectedDayIndex]}°C</div>
                {weatherData.daily.precipitation_probability_max && (
                  <div>降水概率: {weatherData.daily.precipitation_probability_max[selectedDayIndex]}%</div>
                )}
              </div>
            </div>

            {/* Clothing Recommendation */}
            <div className="clothing-highlight">
              <h3 style={{ textAlign: 'center' }}>
                ✨ 智能穿衣建议 ({getDayName(weatherData.daily.time[selectedDayIndex], selectedDayIndex)})
              </h3>
              <div className="items-container">
                {getClothingRecommendation(
                  weatherData.daily.temperature_2m_max[selectedDayIndex],
                  weatherData.daily.temperature_2m_min[selectedDayIndex],
                  weatherData.daily.weather_code[selectedDayIndex],
                  weatherData.daily.precipitation_probability_max ? weatherData.daily.precipitation_probability_max[selectedDayIndex] > 40 : false,
                  weatherData.daily.wind_speed_10m_max ? weatherData.daily.wind_speed_10m_max[selectedDayIndex] : 0
                ).map((item, idx) => (
                  <div key={idx} className="clothing-item">
                    <span className="item-icon">{item.icon}</span>
                    <span className="item-name">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 7-Day Forecast */}
            <div className="forecast-section">
              <h2>未来七天预报</h2>
              <div className="forecast-grid">
                {weatherData.daily.time.map((time, index) => (
                  <div 
                    key={index} 
                    className={`forecast-card ${selectedDayIndex === index ? 'active' : ''}`}
                    onClick={() => setSelectedDayIndex(index)}
                  >
                    <div className="forecast-day">{getDayName(time, index)}</div>
                    <div className="forecast-date">{new Date(time).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}</div>
                    <div className="forecast-icon">
                      {getWeatherDescription(weatherData.daily.weather_code[index]).icon}
                    </div>
                    <div className="forecast-temp">
                      {Math.round((weatherData.daily.temperature_2m_max[index] + weatherData.daily.temperature_2m_min[index]) / 2)}°C
                    </div>
                    <div className="forecast-temp-range">
                      {Math.round(weatherData.daily.temperature_2m_min[index])}° / {Math.round(weatherData.daily.temperature_2m_max[index])}°
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
