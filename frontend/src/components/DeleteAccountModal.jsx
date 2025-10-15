import { useState } from 'react';
import Modal from 'react-modal';
import axios from 'axios';

// Configurar elemento raiz para acessibilidade
Modal.setAppElement('#root');

function DeleteAccountModal({ isOpen, onRequestClose, onAccountDeleted }) {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    // Validações no frontend
    if (!senhaAtual.trim()) {
      setErro('Senha atual é obrigatória');
      return;
    }

    if (confirmacao !== 'DELETAR') {
      setErro('Digite exatamente "DELETAR" para confirmar');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };

      const response = await axios.delete('http://localhost:3001/conta', {
        ...config,
        data: { senhaAtual }
      });

      // Sucesso - mostrar informações sobre o que foi deletado
      alert(`Conta deletada com sucesso! ${response.data.cidadesRemovidas} cidades foram removidas.`);
      
      // Limpar token e redirecionar
      localStorage.removeItem('token');
      onAccountDeleted();

    } catch (error) {
      console.error('Erro ao deletar conta:', error);
      
      if (error.response?.data?.erro) {
        setErro(error.response.data.erro);
      } else {
        setErro('Erro interno do servidor. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setSenhaAtual('');
      setConfirmacao('');
      setErro('');
      onRequestClose();
    }
  };

  const modalStyles = {
    overlay: {
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      zIndex: 1000
    },
    content: {
      top: '50%',
      left: '50%',
      right: 'auto',
      bottom: 'auto',
      marginRight: '-50%',
      transform: 'translate(-50%, -50%)',
      backgroundColor: '#2d2d2d',
      border: '1px solid #404040',
      borderRadius: '12px',
      padding: '0',
      width: '90%',
      maxWidth: '480px',
      maxHeight: '90vh',
      overflow: 'auto'
    }
  };

  const headerStyle = {
    backgroundColor: '#dc3545',
    color: 'white',
    padding: '20px',
    borderRadius: '12px 12px 0 0',
    textAlign: 'center',
    marginBottom: '0'
  };

  const contentStyle = {
    padding: '30px',
    color: '#ffffff'
  };

  const warningStyle = {
    backgroundColor: '#fff3cd',
    color: '#856404',
    padding: '15px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #ffeaa7'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    margin: '8px 0 16px 0',
    border: '1px solid #555',
    borderRadius: '8px',
    fontSize: '16px',
    boxSizing: 'border-box',
    backgroundColor: '#3a3a3a',
    color: '#ffffff'
  };

  const buttonStyle = {
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
    fontWeight: '500',
    margin: '0 8px 8px 0',
    transition: 'all 0.3s ease'
  };

  const deleteButtonStyle = {
    ...buttonStyle,
    backgroundColor: loading ? '#6c757d' : '#dc3545',
    color: 'white'
  };

  const cancelButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    color: 'white'
  };

  const errorStyle = {
    color: '#ff4757',
    backgroundColor: '#2d1b1b',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
    border: '1px solid #ff4757'
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={handleClose}
      style={modalStyles}
      contentLabel="Deletar Conta"
    >
      <div style={headerStyle}>
        <h2 style={{ margin: '0', fontSize: '24px' }}>⚠️ Deletar Conta</h2>
      </div>

      <div style={contentStyle}>
        <div style={warningStyle}>
          <strong>⚠️ ATENÇÃO:</strong> Esta ação é <strong>irreversível</strong>!
          <br />
          <br />
          Ao deletar sua conta:
          <ul style={{ margin: '10px 0 0 20px', paddingLeft: '0' }}>
            <li>Sua conta será permanentemente removida</li>
            <li>Todas as suas cidades salvas serão deletadas</li>
            <li>Não será possível recuperar estes dados</li>
          </ul>
        </div>

        {erro && (
          <div style={errorStyle}>
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
            Digite sua senha atual para confirmar:
          </label>
          <input
            type="password"
            value={senhaAtual}
            onChange={(e) => setSenhaAtual(e.target.value)}
            placeholder="Sua senha atual"
            style={inputStyle}
            disabled={loading}
            required
          />

          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
            Digite <strong>"DELETAR"</strong> para confirmar (sem aspas):
          </label>
          <input
            type="text"
            value={confirmacao}
            onChange={(e) => setConfirmacao(e.target.value)}
            placeholder="DELETAR"
            style={inputStyle}
            disabled={loading}
            required
          />

          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <button
              type="button"
              onClick={handleClose}
              style={cancelButtonStyle}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={deleteButtonStyle}
              disabled={loading || !senhaAtual.trim() || confirmacao !== 'DELETAR'}
            >
              {loading ? 'Deletando...' : 'Deletar Conta Permanentemente'}
            </button>
          </div>
        </form>

        <div style={{ 
          textAlign: 'center', 
          marginTop: '16px', 
          fontSize: '14px', 
          color: '#adb5bd' 
        }}>
          Esta ação não pode ser desfeita. Proceda com cautela.
        </div>
      </div>
    </Modal>
  );
}

export default DeleteAccountModal;