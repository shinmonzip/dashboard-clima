# 🌤️ Dashboard de Clima

Um dashboard moderno e completo para acompanhamento de condições climáticas, construído com React e Node.js.

![React](https://img.shields.io/badge/React-19.1-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![MySQL](https://img.shields.io/badge/Database-MySQL-blue?logo=mysql)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 📋 Sobre o Projeto

Dashboard de Clima é uma aplicação full-stack que permite aos usuários acompanharem o clima de suas cidades favoritas em tempo real. Com autenticação segura, previsões detalhadas de 5 dias e uma interface intuitiva, o projeto demonstra práticas modernas de desenvolvimento web.

### ✨ Funcionalidades Principais

- 🔐 **Autenticação Completa**: Sistema de cadastro e login com JWT e criptografia bcrypt
- 🌍 **Clima em Tempo Real**: Dados atualizados do OpenWeatherMap API
- 📍 **Detecção Automática**: Identifica e exibe o clima da localização atual do usuário
- ⭐ **Cidades Favoritas**: Adicione e gerencie suas cidades preferidas
- 📊 **Previsão de 5 Dias**: Visualização gráfica detalhada com Recharts
- 🔍 **Autocomplete Inteligente**: Busca de cidades com sugestões em tempo real
- 🗑️ **Gestão de Conta**: Exclusão completa de dados do usuário
- 🎨 **Interface Moderna**: Design responsivo e notificações elegantes

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 19** - Biblioteca UI moderna
- **Vite** - Build tool ultra-rápido
- **React Router DOM** - Navegação SPA
- **Axios** - Cliente HTTP
- **Recharts** - Gráficos interativos
- **React Modal** - Modais acessíveis
- **React Toastify** - Notificações elegantes
- **JWT Decode** - Decodificação de tokens

### Backend
- **Node.js + Express** - Server framework
- **MySQL** - Banco de dados relacional
- **JWT** - Autenticação stateless
- **Bcrypt** - Hash de senhas
- **Node-Cache** - Cache em memória
- **Axios** - Requisições HTTP
- **Dotenv** - Gerenciamento de variáveis de ambiente

### APIs Externas
- **OpenWeatherMap API** - Dados meteorológicos e geolocalização

## 🚀 Como Executar o Projeto

### Pré-requisitos

```bash
Node.js v18+ 
MySQL 8+
Conta OpenWeatherMap (gratuita)
```

### 1. Clone o repositório

```bash
git clone https://github.com/shinmonzip/dashboard-clima.git
cd dashboard-clima
```

### 2. Configure o Banco de Dados

Execute o script SQL para criar o banco de dados e as tabelas:

```bash
mysql -u root -p < setup_database.sql
```

### 3. Configure o Backend

```bash
cd backend
npm install
```

Crie um arquivo `.env` na pasta `backend`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_mysql
DB_NAME=weather_dashboard
JWT_SECRET=seu_secret_super_seguro_aqui
OPENWEATHER_API_KEY=sua_api_key_do_openweathermap
```

### 4. Configure o Frontend

```bash
cd ../frontend
npm install
```

Crie um arquivo `.env` na pasta `frontend`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Execute a Aplicação

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Acesse: `http://localhost:5173`

## 📁 Estrutura do Projeto

```
dashboard-clima/
├── backend/
│   ├── server.js          # Servidor Express e configuração
│   ├── package.json
│   └── .env              # Variáveis de ambiente (não versionado)
│
├── frontend/
│   ├── src/
│   │   ├── components/   # Componentes reutilizáveis
│   │   ├── pages/        # Páginas da aplicação
│   │   ├── App.jsx       # Componente raiz
│   │   └── main.jsx      # Entry point
│   ├── package.json
│   └── .env              # Variáveis de ambiente (não versionado)
│
└── setup_database.sql    # Script de criação do banco
```

## 🔐 Funcionalidades de Segurança

- ✅ Senhas criptografadas com bcrypt (10 rounds)
- ✅ Autenticação JWT com tokens seguros
- ✅ Rotas protegidas no frontend e backend
- ✅ Validação de dados no servidor
- ✅ Proteção contra SQL injection (prepared statements)
- ✅ CORS configurado

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

**Shinmon**

- GitHub: [@shinmonzip](https://github.com/shinmonzip)
- LinkedIn: [natan-shinmon](https://linkedin.com/in/natan-shinmon)
- Email: shinmon.dev@gmail.com

## 🙏 Agradecimentos

- [OpenWeatherMap](https://openweathermap.org/) pela API gratuita
- Comunidade React e Node.js

---
