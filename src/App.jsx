import { useState, useEffect } from 'react'
import './App.css'

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')
  const [expandedCountry, setExpandedCountry] = useState(null)
  const [weatherData, setWeatherData] = useState({})

  const api_key = import.meta.env.VITE_WEATHER_API_KEY

  useEffect(() => {
    if (search) {
      fetch('https://studies.cs.helsinki.fi/restcountries/api/all')
        .then(response => response.json())
        .then(data => {
          const filtered = data.filter(country =>
            country.name.common.toLowerCase().startsWith(search.toLowerCase())
          )
          setCountries(filtered)
          setExpandedCountry(null)
        })
        .catch(error => {
          console.error('Error fetching countries:', error)
          setCountries([])
        })
    } else {
      setCountries([])
      setExpandedCountry(null)
      setWeatherData({})
    }
  }, [search])

  const fetchWeatherData = async (countryCode, capital) => {
    if (!api_key) return
    
    try {
      const response = await fetch(
        `https://api.weatherapi.com/v1/current.json?key=${api_key}&q=${capital}&aqi=no`
      )
      
      if (response.ok) {
        const weatherDataResponse = await response.json()
        setWeatherData(prev => ({
          ...prev,
          [countryCode]: weatherDataResponse
        }))
      }
    } catch (error) {
      console.error('Error obteniendo el clima:', error)
    }
  }

  const toggleCountry = (country) => {
    if (expandedCountry === country.cca3) {
      setExpandedCountry(null)
    } else {
      setExpandedCountry(country.cca3)
      if (country.capital && country.capital[0] && api_key && !weatherData[country.cca3]) {
        fetchWeatherData(country.cca3, country.capital[0])
      }
    }
  }

  const WeatherInfo = ({ weather }) => {
    if (!weather) return null

    return (
      <div className="weather-info">
        <h4>Clima en {weather.location.name}</h4>
        <div className="weather-content">
          <div className="weather-main">
            <div className="weather-icon-container">
              <img 
                src={`https:${weather.current.condition.icon}`} 
                alt={weather.current.condition.text} 
                className="weather-icon" 
              />
              <div className="weather-condition">
                {weather.current.condition.text}
              </div>
            </div>
            <div className="weather-temp">
              {Math.round(weather.current.temp_c)}°C
            </div>
          </div>
          <div className="weather-details">
            <div className="weather-detail">
              <span className="weather-label">Sensación:</span>
              <span className="weather-value">
                {Math.round(weather.current.feelslike_c)}°C
              </span>
            </div>
            <div className="weather-detail">
              <span className="weather-label">Viento:</span>
              <span className="weather-value">
                {weather.current.wind_kph} km/h
              </span>
            </div>
            <div className="weather-detail">
              <span className="weather-label">Humedad:</span>
              <span className="weather-value">
                {weather.current.humidity}%
              </span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const CountryDetails = ({ country }) => {
    const weather = weatherData[country.cca3]
    
    return (
      <div className="country-details-expanded">
        <div className="country-header">
          <div className="flag">
            <img src={country.flags.png} alt={`Bandera de ${country.name.common}`} />
          </div>
          <div className="country-basic-info">
            <div className="info-item">
              <span className="info-label">Capital:</span>
              <span className="info-value">{country.capital?.[0] || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Área:</span>
              <span className="info-value">{country.area?.toLocaleString() || 'N/A'} km²</span>
            </div>
            <div className="info-item">
              <span className="info-label">Población:</span>
              <span className="info-value">{country.population?.toLocaleString() || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Región:</span>
              <span className="info-value">{country.region || 'N/A'}</span>
            </div>
          </div>
        </div>

        {country.languages && (
          <div className="languages">
            <h4>Idiomas:</h4>
            <ul>
              {Object.values(country.languages).map((lang, index) => (
                <li key={index}>{lang}</li>
              ))}
            </ul>
          </div>
        )}

        {country.capital && country.capital[0] && (
          <div className="weather-section">
            {weather ? (
              <WeatherInfo weather={weather} />
            ) : api_key ? (
              <div className="weather-loading">
                <p>Cargando datos del clima...</p>
              </div>
            ) : null}
          </div>
        )}
      </div>
    )
  }

  const renderContent = () => {
    if (!search) {
      return (
        <div className="instruction-container">
          <p className="instruction">Escribe para buscar países</p>
        </div>
      )
    }

    if (countries.length > 10) {
      return (
        <div className="warning-container">
          <p className="warning">Demasiados resultados, especifica mejor el filtro</p>
          <p className="warning-subtitle">Se encontraron {countries.length} países</p>
        </div>
      )
    }

    if (countries.length === 0) {
      return (
        <div className="no-results-container">
          <p className="no-results">🔍 No se encontraron países</p>
          <p className="no-results-subtitle">Intenta con otro término de búsqueda</p>
        </div>
      )
    }

    return (
      <div className="country-list">
        <div className="results-count">
          Se encontraron {countries.length} países
        </div>
        {countries.map(country => (
          <div key={country.cca3} className="country-item">
            <div className="country-summary">
              <span className="country-name">{country.name.common}</span>
              <button 
                className="show-button"
                onClick={() => toggleCountry(country)}
              >
                {expandedCountry === country.cca3 ? 'ocultar' : 'mostrar'}
              </button>
            </div>
            
            {expandedCountry === country.cca3 && (
              <CountryDetails country={country} />
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Búsqueda de Países</h1>
          <p className="subtitle">Encuentra países por sus primeras letras</p>
        </header>

        <div className="search-container">
          <div className="search-input-wrapper">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Escribe el inicio del nombre de un país (ej. 'me' para Mexico, 'co' para Colombia...)"
              className="search-input"
              autoFocus
            />
          </div>
        </div>

        <div className="content">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default App