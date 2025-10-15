import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      {/* 1. ADICIONE O CONTAINER DE NOTIFICAÇÕES AQUI */}
      {/* Ele precisa existir para que as notificações possam ser exibidas na tela. */}
      <ToastContainer
        position="top-center"
        autoClose={5000}
        theme="dark"
      />
      
      <Routes>
        {/* Rotas Públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* 2. ADICIONE A PROTEÇÃO À ROTA DO DASHBOARD AQUI */}
        {/* Isso garante que apenas usuários logados possam acessar a página principal. */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<DashboardPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;