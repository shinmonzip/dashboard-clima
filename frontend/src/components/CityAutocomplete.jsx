import { useState, useEffect } from 'react';
import axios from 'axios';
import './CityAutocomplete.css'; // Usaremos um arquivo CSS externo

function CityAutocomplete({ onCitySelected }) {
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const searchCities = async () => {
      if (input.length < 2) {
        setSuggestions([]);
        return;
      }
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { 'Authorization': `Bearer ${token}` } };
        const response = await axios.get(`http://localhost:3001/cidades/search/${input}`, config);
        setSuggestions(response.data);
      } catch (error) {
        console.error('Erro ao buscar sugestões:', error);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(searchCities, 300); // Debounce
    return () => clearTimeout(timeoutId);
  }, [input]);

  const handleSuggestionClick = (suggestion) => {
    onCitySelected(suggestion.name);
    setInput('');
    setSuggestions([]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onCitySelected(input.trim());
      setInput('');
      setSuggestions([]);
    }
  };

  return (
    <div className="autocomplete-container">
      <form onSubmit={handleSubmit} className="autocomplete-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digite o nome da cidade..."
          className="autocomplete-input"
          autoComplete="off"
        />
        <button type="submit" className="autocomplete-button">
          Adicionar
        </button>
      </form>

      {(loading || suggestions.length > 0) && (
        <ul className="suggestions-list">
          {loading && <li>Buscando...</li>}
          {!loading && suggestions.map((suggestion, index) => (
            <li
              key={index}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className="suggestion-name">{suggestion.name}</div>
              <div className="suggestion-location">
                {suggestion.state ? `${suggestion.state}, ` : ''}{suggestion.country}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default CityAutocomplete;