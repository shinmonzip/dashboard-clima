import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("As senhas não coincidem!");
      return; // Impede o envio do formulário se as senhas forem diferentes
    }

    try {
      await axios.post('http://localhost:3001/registrar', {
        email,
        password
      });

      alert('Usuário registrado com sucesso!');
      navigate('/login');
    } catch (error) {
      console.error('Erro ao registrar:', error);
      alert('Erro ao registrar ou email já existente');
    }
  };

  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#1a1a1a',
    fontFamily: 'Arial, sans-serif'
  };

  const formStyle = {
    backgroundColor: '#2d2d2d',
    padding: '50px',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    width: '100%',
    maxWidth: '420px',
    border: '1px solid #404040'
  };

  const inputStyle = {
    width: '100%',
    padding: '16px',
    margin: '12px 0',
    border: '1px solid #555',
    borderRadius: '8px',
    fontSize: '16px',
    boxSizing: 'border-box',
    backgroundColor: '#3a3a3a',
    color: '#ffffff',
    transition: 'all 0.3s ease'
  };

  const inputFocusStyle = {
    outline: 'none',
    borderColor: '#6c757d',
    backgroundColor: '#404040'
  };

  const buttonStyle = {
    width: '100%',
    padding: '16px',
    backgroundColor: '#495057',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
    marginTop: '20px',
    transition: 'background-color 0.3s ease',
    fontWeight: '500'
  };

  const buttonHoverStyle = {
    backgroundColor: '#5a6268'
  };

  const linkStyle = {
    display: 'block',
    textAlign: 'center',
    marginTop: '25px',
    color: '#adb5bd',
    textDecoration: 'none',
    fontSize: '14px',
    transition: 'color 0.3s ease'
  };

  const titleStyle = {
    textAlign: 'center',
    marginBottom: '40px',
    color: '#ffffff',
    fontSize: '28px',
    fontWeight: '300',
    letterSpacing: '1px'
  };


  return (
    <div style={containerStyle}>
      <div style={formStyle}>
        <h1 style={titleStyle}>
          Criar Conta
        </h1>
        
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
            onBlur={(e) => Object.assign(e.target.style, inputStyle)}
            required
          />
          
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
            onBlur={(e) => Object.assign(e.target.style, inputStyle)}
            required
          />

          <input
            type="password"
            placeholder="Confirmar Senha"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={inputStyle}
            onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
            onBlur={(e) => Object.assign(e.target.style, inputStyle)}
            required
          />
          
          <button 
            type="submit" 
            style={buttonStyle}
            onMouseOver={(e) => Object.assign(e.target.style, buttonHoverStyle)}
            onMouseOut={(e) => Object.assign(e.target.style, buttonStyle)}
          >
            Registrar
          </button>
        </form>
        
        <a 
          href="/login" 
          style={linkStyle}
          onMouseOver={(e) => e.target.style.color = '#ffffff'}
          onMouseOut={(e) => e.target.style.color = '#adb5bd'}
        >
          Já tem uma conta? Faça login
        </a>
      </div>
    </div>
  );
}

export default RegisterPage;