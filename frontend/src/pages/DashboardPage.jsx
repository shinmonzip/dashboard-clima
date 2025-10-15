import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// Componentes em uso
import WeatherCard from '../components/WeatherCard';
import ForecastModal from '../components/ForecastModal';
import DeleteAccountModal from '../components/DeleteAccountModal';
import CityAutocomplete from '../components/CityAutocomplete'; // O único componente de input

function DashboardPage() {
  const [cidades, setCidades] = useState([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(null);
  const [localWeather, setLocalWeather] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const navigate = useNavigate();

  const getAuthConfig = useCallback(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return null;
    }
    return { headers: { 'Authorization': `Bearer ${token}` } };
  }, [navigate]);

  const fetchCidades = useCallback(async () => {
    const config = getAuthConfig();
    if (!config) return;
    try {
      const response = await axios.get('http://localhost:3001/cidades', config);
      setCidades(response.data);
    } catch (error) {
      console.error('Erro ao buscar cidades:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    }
  }, [getAuthConfig, navigate]);

  useEffect(() => {
    fetchCidades();

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        const config = getAuthConfig();
        if (!config) return;
        try {
          const response = await axios.get(`http://localhost:3001/clima?lat=${latitude}&lon=${longitude}`, config);
          setLocalWeather(response.data);
        } catch (error) {
          console.error('Erro ao buscar clima local:', error);
        }
      });
    }
  }, [fetchCidades, getAuthConfig]);

  const handleAddCity = async (cityName) => {
    if (!cityName) return;
    const config = getAuthConfig();
    if (!config) return;
    try {
      await axios.post('http://localhost:3001/cidades', { nome: cityName }, config);
      fetchCidades();
    } catch (error) {
      console.error('Erro ao adicionar cidade:', error);
      // Troquei o alert por uma notificação no console para não ser intrusivo
      console.log('Erro ao adicionar cidade ou cidade já existente.');
    }
  };

  const handleDeleteCity = async (id) => {
    const config = getAuthConfig();
    if (!config) return;
    try {
      await axios.delete(`http://localhost:3001/cidades/${id}`, config);
      setCidades(cidades.filter(cidade => cidade.id !== id));
    } catch (error) {
      console.error('Erro ao deletar cidade:', error);
    }
  };
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const openModal = (cidade) => { setSelectedCity(cidade); setModalIsOpen(true); };
  const closeModal = () => { setModalIsOpen(false); };
  const openDeleteModal = () => { setDeleteModalOpen(true); };
  const closeDeleteModal = () => { setDeleteModalOpen(false); };
  const handleAccountDeleted = () => { navigate('/login'); };

  return (
    <div className="dashboard-container">
      <h1>Dashboard de Clima</h1>

      <CityAutocomplete onCitySelected={handleAddCity} />
      
      <div className="dashboard-actions">
        <button onClick={handleLogout}>Logout</button>
        <button onClick={openDeleteModal} style={{ backgroundColor: '#dc3545', color: 'white' }}>
          Deletar Conta
        </button>
      </div>

      <div className="cards-container">
        {localWeather && (
          <div onClick={() => openModal(localWeather.name)} style={{ cursor: 'pointer' }}>
            <WeatherCard
              cidade={localWeather.name}
              id="local-weather"
              onDelete={() => {}}
              isLocalWeather={true}
            />
          </div>
        )}
        
        {cidades.map((cidade) => (
          <div key={cidade.id} onClick={() => openModal(cidade.nome)} style={{ cursor: 'pointer' }}>
            <WeatherCard
              cidade={cidade.nome}
              id={cidade.id}
              onDelete={handleDeleteCity}
              isLocalWeather={false}
            />
          </div>
        ))}
      </div>

      <ForecastModal isOpen={modalIsOpen} onRequestClose={closeModal} cidade={selectedCity} />
      <DeleteAccountModal isOpen={deleteModalOpen} onRequestClose={closeDeleteModal} onAccountDeleted={handleAccountDeleted} />
    </div>
  );
}

export default DashboardPage;