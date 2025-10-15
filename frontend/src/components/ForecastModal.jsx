import { useState, useEffect } from 'react'
import axios from 'axios'
import Modal from 'react-modal'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

// Configurar elemento para acessibilidade
Modal.setAppElement('#root')

function ForecastModal({ isOpen, onRequestClose, cidade }) {
  const [previsao, setPrevisao] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (cidade && isOpen) {
      const fetchPrevisao = async () => {
        setLoading(true)
        try {
          const token = localStorage.getItem('token')
          const config = {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
          const response = await axios.get(`http://localhost:3001/previsao/${cidade}`, config)
          setPrevisao(response.data)
        } catch (error) {
          console.error('Erro ao buscar previsão:', error)
          setPrevisao([])
        } finally {
          setLoading(false)
        }
      }

      fetchPrevisao()
    }
  }, [cidade, isOpen])

  const modalStyles = {
    content: {
      top: '50%',
      left: '50%',
      right: 'auto',
      bottom: 'auto',
      marginRight: '-50%',
      transform: 'translate(-50%, -50%)',
      padding: '30px',
      borderRadius: '12px',
      border: 'none',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '80vh',
      overflow: 'auto'
    },
    overlay: {
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      zIndex: 1000
    }
  }

  const headerStyle = {
    textAlign: 'center',
    color: '#333',
    marginBottom: '25px',
    fontSize: '1.8rem'
  }

  const forecastItemStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px',
    margin: '10px 0',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    border: '1px solid #e9ecef'
  }

  const dateStyle = {
    fontWeight: 'bold',
    color: '#495057',
    fontSize: '1rem'
  }

  const tempStyle = {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#2c5282'
  }

  const descStyle = {
    color: '#6c757d',
    fontStyle: 'italic'
  }

  const buttonStyle = {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
    marginTop: '20px',
    display: 'block',
    marginLeft: 'auto',
    marginRight: 'auto'
  }

  const loadingStyle = {
    textAlign: 'center',
    padding: '40px',
    fontSize: '1.2rem',
    color: '#6c757d'
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje'
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Amanhã'
    } else {
      return date.toLocaleDateString('pt-BR', { 
        weekday: 'short', 
        day: '2-digit', 
        month: '2-digit' 
      })
    }
  }

  // Preparar dados para o gráfico
  const chartData = previsao ? previsao.map(dia => {
    const date = new Date(dia.date)
    const dayMonth = date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit' 
    })
    return {
      name: dayMonth,
      temperatura: parseFloat(dia.temp.toFixed(1))
    }
  }) : []

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      style={modalStyles}
      contentLabel="Previsão do Tempo"
    >
      <h2 style={headerStyle}>
        Previsão de 5 dias - {cidade}
      </h2>

      {loading && (
        <div style={loadingStyle}>
          Carregando previsão...
        </div>
      )}

      {!loading && previsao && previsao.length > 0 && (
        <div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="temperatura" 
                stroke="#8884d8" 
                activeDot={{ r: 8 }} 
              />
            </LineChart>
          </ResponsiveContainer>
          
          {/* Lista complementar com descrições */}
          <div style={{ marginTop: '20px' }}>
            {previsao.map((dia, index) => (
              <div key={index} style={forecastItemStyle}>
                <div>
                  <div style={dateStyle}>
                    {formatDate(dia.date)}
                  </div>
                  <div style={descStyle}>
                    {dia.description}
                  </div>
                </div>
                <div style={tempStyle}>
                  {dia.temp.toFixed(1)}°C
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && (!previsao || previsao.length === 0) && (
        <div style={loadingStyle}>
          Não foi possível carregar a previsão para esta cidade.
        </div>
      )}

      <button 
        style={buttonStyle} 
        onClick={onRequestClose}
        onMouseOver={(e) => e.target.style.backgroundColor = '#c82333'}
        onMouseOut={(e) => e.target.style.backgroundColor = '#dc3545'}
      >
        Fechar
      </button>
    </Modal>
  )
}

export default ForecastModal
