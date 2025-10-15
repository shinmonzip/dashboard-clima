import { useState, useEffect } from 'react'
import axios from 'axios'

function WeatherCard({ cidade, id, onDelete, isLocalWeather = false }) {
  const [weatherData, setWeatherData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        const token = localStorage.getItem('token')
        const config = {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
        
        // Limpar e codificar o nome da cidade
        const cidadeLimpa = encodeURIComponent(cidade.trim())
        console.log('Buscando clima para:', cidade, 'Codificado:', cidadeLimpa)
        
        const response = await axios.get(`http://localhost:3001/clima/${cidadeLimpa}`, config)
        setWeatherData(response.data)
        setLoading(false)
      } catch (error) {
        console.error('Erro ao buscar dados do clima para cidade:', cidade)
        console.error('Detalhes do erro:', error.response?.data || error.message)
        setLoading(false)
      }
    }

    if (cidade) {
      fetchWeatherData()
    }
  }, [cidade])

  const cardStyle = {
    border: isLocalWeather ? '2px solid #007bff' : '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    margin: '10px',
    backgroundColor: isLocalWeather ? '#f0f8ff' : '#f9f9f9',
    boxShadow: isLocalWeather 
      ? '0 4px 8px rgba(0, 123, 255, 0.2)' 
      : '0 2px 4px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
    width: '280px',
    flexShrink: 0,
    position: 'relative'
  }

  const deleteButtonStyle = {
    position: 'absolute',
    top: '8px',
    right: '8px',
    backgroundColor: '#ff4757',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '24px',
    height: '24px',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold'
  }

  const tempStyle = {
    color: '#2c5282',
    margin: '10px 0',
    fontSize: '2.5rem'
  }

  const cityStyle = {
    color: '#333',
    margin: '0 0 15px 0'
  }

  const descStyle = {
    color: '#666',
    fontStyle: 'italic',
    margin: '10px 0 0 0'
  }

  const handleDelete = (event) => {
    event.stopPropagation(); // Impede que o clique propague para o elemento pai
    if (onDelete) {
      onDelete(id);
    }
  };

  if (loading) {
    return (
      <div style={cardStyle}>
        {/* Badge para cidade local */}
        {isLocalWeather && (
          <div style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            backgroundColor: '#007bff',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '10px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '3px'
          }}>
            📍 SUA CIDADE
          </div>
        )}
        
        {id !== 'local-weather' && (
          <button style={deleteButtonStyle} onClick={handleDelete}>X</button>
        )}
        <p>Carregando...</p>
      </div>
    )
  }

  if (!weatherData) {
    return (
      <div style={cardStyle}>
        {/* Badge para cidade local */}
        {isLocalWeather && (
          <div style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            backgroundColor: '#007bff',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '10px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '3px'
          }}>
            📍 SUA CIDADE
          </div>
        )}
        
        {id !== 'local-weather' && (
          <button style={deleteButtonStyle} onClick={handleDelete}>X</button>
        )}
        <h2 style={cityStyle}>{cidade}</h2>
        <p style={{ color: '#ff4757', fontSize: '14px' }}>
          Erro ao carregar dados do clima
        </p>
        <p style={{ fontSize: '12px', color: '#666' }}>
          Verifique o console para mais detalhes
        </p>
      </div>
    )
  }

  return (
    <div style={cardStyle}>
      {/* Badge para cidade local */}
      {isLocalWeather && (
        <div style={{
          position: 'absolute',
          top: '8px',
          left: '8px',
          backgroundColor: '#007bff',
          color: 'white',
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '10px',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '3px'
        }}>
          📍 SUA CIDADE
        </div>
      )}
      
      {/* Só mostra o botão de deletar se não for o clima local */}
      {id !== 'local-weather' && (
        <button style={deleteButtonStyle} onClick={handleDelete}>X</button>
      )}
      <h2 style={cityStyle}>{weatherData.name}</h2>
      <p style={{ ...cityStyle, fontSize: '0.9rem', margin: '0 0 10px 0', color: '#666' }}>
        {weatherData.fullLocation}
      </p>
      <h1 style={tempStyle}>{weatherData.temp.toFixed(1)}°C</h1>
      <p style={descStyle}>{weatherData.description}</p>
    </div>
  )
}

export default WeatherCard
