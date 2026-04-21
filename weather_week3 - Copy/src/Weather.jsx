import React, { useState, useMemo } from 'react';
import './Weather.css';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Card, SmallButton } from './ui/ReactBits';
import ClickSpark from './ui/ClickSpark';
import ParallaxCard from './ui/ParallaxCard';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const Weather = ({ apiKey, defaultCity = 'London' }) => {
  const [city, setCity] = useState(defaultCity);
  const [searchInput, setSearchInput] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  React.useEffect(() => {
    fetchWeather(defaultCity);
  }, []);

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError('');
    try {
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${apiKey}&units=metric`
      );
      
      const forecastData = await forecastRes.json();
      
      if (forecastData.cod !== '200') {
        throw new Error(forecastData.message || 'Failed to fetch weather data');
      }
      
      setWeatherData(forecastData);
      setCity(forecastData.city.name);
      setSearchInput('');
    } catch (err) {
      const errorMsg = err.message || 'Failed to fetch weather';
      setError(errorMsg);
      setWeatherData(null);
      console.error('Weather fetch error:', err);
    }
    setLoading(false);
  };

  const handleSearch = () => {
    if (searchInput.trim()) {
      fetchWeather(searchInput.trim());
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const chartPoints = useMemo(() => {
    if (!weatherData) return { labels: [], temps: [], humidity: [] };
    const slice = weatherData.list.slice(0, 12);
    const labels = slice.map((it) => new Date(it.dt * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    const temps = slice.map((it) => Number(it.main.temp.toFixed(1)));
    const humidity = slice.map((it) => it.main.humidity);
    return { labels, temps, humidity };
  }, [weatherData]);

  const tempData = useMemo(() => ({
    labels: chartPoints.labels,
    datasets: [
      {
        label: 'Temperature (°C)',
        data: chartPoints.temps,
        borderColor: '#ff8c00',
        backgroundColor: 'rgba(255,140,0,0.12)',
        tension: 0.3,
        fill: true,
      },
    ],
  }), [chartPoints]);

  const humidityData = useMemo(() => ({
    labels: chartPoints.labels,
    datasets: [
      {
        label: 'Humidity (%)',
        data: chartPoints.humidity,
        backgroundColor: 'rgba(54,162,235,0.6)',
        borderColor: 'rgba(54,162,235,1)',
      },
    ],
  }), [chartPoints]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    plugins: { legend: { position: 'top' } },
    maintainAspectRatio: false,
  }), []);

  return (
    <div className="weather-main">
      <div className="weather-navbar">
        <div className="navbar-content">
          <h1 className="navbar-title">Weather Forecast</h1>
          <div className="navbar-search">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Search for a city..."
              className="navbar-input"
            />
            <SmallButton className="navbar-btn" onClick={handleSearch} disabled={loading || !searchInput}>
              Search
            </SmallButton>
          </div>
        </div>
      </div>

      
      <div className="weather-content">
        {loading && <div className="loading-spinner">Loading weather data...</div>}
        {error && <div className="error-message">Error: {error}</div>}
        {weatherData && (
          <>
            
            <ClickSpark>
              <ParallaxCard>
                <div className="current-weather-card model-like">
              <div className="location-info">
                <h2 className="city-name">
                  {weatherData.city.name}, {weatherData.city.country}
                </h2>
                <p className="current-date">
                  {new Date(weatherData.list[0].dt * 1000).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div className="temp-info">
                <div className="temp-display">
                  <span className="temp-value">{weatherData.list[0].main.temp.toFixed(1)}°</span>
                  <div className="weather-icon">☁️</div>
                </div>
                <div className="weather-desc">
                  <p className="desc-text">{weatherData.list[0].weather[0].main}</p>
                  <p className="feels-like">Feels like {weatherData.list[0].main.feels_like.toFixed(1)}°</p>
                </div>
              </div>
              <div className="weather-metrics">
                <div className="metric">
                  <span className="metric-label">Humidity</span>
                  <span className="metric-value">{weatherData.list[0].main.humidity}%</span>
                </div>
                <div className="metric">
                  <span className="metric-label">Wind Speed</span>
                  <span className="metric-value">{weatherData.list[0].wind.speed} m/s</span>
                </div>
                <div className="metric">
                  <span className="metric-label">Pressure</span>
                  <span className="metric-value">{weatherData.list[0].main.pressure} hPa</span>
                </div>
                <div className="metric">
                  <span className="metric-label">Visibility</span>
                  <span className="metric-value">{(weatherData.list[0].visibility / 1000).toFixed(1)} km</span>
                </div>
              </div>
                </div>
              </ParallaxCard>
            </ClickSpark>

            
            <div className="charts-section">
              <div className="chart-container" style={{ animation: 'fadeIn 500ms ease' }}>
                <h4 className="chart-title">Temperature (next readings)</h4>
                <div style={{ height: 240 }}>
                  <Line data={tempData} options={chartOptions} />
                </div>
              </div>

              <div className="chart-container" style={{ animation: 'fadeIn 500ms ease', animationDelay: '120ms' }}>
                <h4 className="chart-title">Humidity (next readings)</h4>
                <div style={{ height: 240 }}>
                  <Bar data={humidityData} options={chartOptions} />
                </div>
              </div>
            </div>

            
            <div className="forecast-section">
              <h3 className="forecast-title">5-Day Forecast</h3>
              <div className="forecast-table-wrapper">
                <table className="forecast-table">
                  <thead>
                    <tr>
                      <th>Date & Time</th>
                      <th>Temperature</th>
                      <th>Feels Like</th>
                      <th>Humidity</th>
                      <th>Wind Speed</th>
                      <th>Pressure</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weatherData.list.slice(0, 20).map((item, index) => (
                      <tr key={index}>
                        <td>
                          {new Date(item.dt * 1000).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="temp-cell">{item.main.temp.toFixed(1)}°C</td>
                        <td>{item.main.feels_like.toFixed(1)}°C</td>
                        <td>{item.main.humidity}%</td>
                        <td>{item.wind.speed} m/s</td>
                        <td>{item.main.pressure} hPa</td>
                        <td>{item.weather[0].description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Weather;