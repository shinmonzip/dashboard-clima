// Configurar dotenv para carregar variáveis de ambiente
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const axios = require('axios');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const NodeCache = require('node-cache');

const app = express();
const PORT = 3001;

// Criar instância do cache com TTL de 10 minutos (600 segundos)
const myCache = new NodeCache({ stdTTL: 600 });

const pool = mysql.createPool({
  uri: process.env.DATABASE_URL
});

app.use(cors());

// Middleware para parsing JSON
app.use(express.json());

// Middleware para verificar token JWT
const verificarToken = (req, res, next) => {
  try {
    // Extrair token do cabeçalho Authorization
    const authHeader = req.headers['authorization'];
    
    // Verificar se o token foi fornecido
    if (!authHeader) {
      return res.status(403).json({ erro: 'Token não fornecido' });
    }

    // Extrair o token do formato "Bearer TOKEN"
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(403).json({ erro: 'Token não fornecido' });
    }

    // Verificar e decodificar o token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Anexar payload decodificado ao objeto da requisição
    req.usuario = decoded;
    
    // Continuar para a próxima rota
    next();
  } catch (error) {
    console.error('Erro ao verificar token:', error);
    
    // Token inválido
    return res.status(401).json({ erro: 'Token inválido' });
  }
};

// Rota POST para /registrar
app.post('/registrar', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Verificar se email ou senha estão vazios
    if (!email || !password) {
      return res.status(400).json({ erro: 'Email e senha são obrigatórios' });
    }

    // Verificar se email está vazio ou é apenas espaços
    if (!email.trim() || !password.trim()) {
      return res.status(400).json({ erro: 'Email e senha não podem estar vazios' });
    }

    // Gerar salt e hash da senha
    const saltRounds = 10;
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Inserir usuário na tabela usuarios
    await pool.execute(
      'INSERT INTO usuarios (email, password) VALUES (?, ?)',
      [email, hashedPassword]
    );

    res.status(201).json({ mensagem: 'Usuário criado com sucesso' });
  } catch (error) {
    console.error('Erro ao criar usuário:', error);

    // Verificar se é erro de email duplicado
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Email já cadastrado' });
    }

    // Outros erros
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
});

// Rota POST para /login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar usuário na tabela usuarios pelo email
    const [rows] = await pool.execute(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );

    // Verificar se usuário foi encontrado
    if (rows.length === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    const usuario = rows[0];

    // Comparar senha enviada com a senha criptografada do banco
    const senhaValida = await bcrypt.compare(password, usuario.password);

    // Verificar se a senha é inválida
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Senha inválida' });
    }

    // Criar token JWT
    const token = jwt.sign(
      { id: usuario.id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Retornar token
    res.status(200).json({ token });
  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
});

// Rota GET para /cidades
app.get('/cidades', verificarToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM cidades WHERE usuario_id = ?',
      [req.usuario.id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar cidades:', error);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
});

// Rota POST para /cidades
app.post('/cidades', verificarToken, async (req, res) => {
  try {
    const { nome } = req.body;
    await pool.execute(
      'INSERT INTO cidades (nome, usuario_id) VALUES (?, ?)',
      [nome, req.usuario.id]
    );
    res.status(201).json({ mensagem: 'Cidade adicionada com sucesso' });
  } catch (error) {
    console.error('Erro ao adicionar cidade:', error);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
});

// Rota DELETE para /cidades/:id
app.delete('/cidades/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.execute(
      'DELETE FROM cidades WHERE id = ? AND usuario_id = ?',
      [id, req.usuario.id]
    );
    
    // Verificar se alguma linha foi afetada (cidade foi encontrada e deletada)
    if (result[0].affectedRows === 0) {
      return res.status(404).json({ erro: 'Cidade não encontrada ou não pertence ao usuário' });
    }
    
    res.status(200).json({ mensagem: 'Cidade deletada com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar cidade:', error);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
});

// Rota DELETE para /conta - Deletar conta do usuário
app.delete('/conta', verificarToken, async (req, res) => {
  try {
    const { senhaAtual } = req.body;
    const usuario_id = req.usuario.id;

    // Validação básica
    if (!senhaAtual || !senhaAtual.trim()) {
      return res.status(400).json({ erro: 'Senha atual é obrigatória para deletar a conta' });
    }

    // Buscar dados do usuário para verificar senha
    const [userRows] = await pool.execute(
      'SELECT * FROM usuarios WHERE id = ?',
      [usuario_id]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    const usuario = userRows[0];

    // Verificar se a senha atual está correta
    const senhaValida = await bcrypt.compare(senhaAtual, usuario.password);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Senha atual incorreta' });
    }

    // Iniciar transação para garantir consistência dos dados
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Primeiro, deletar todas as cidades do usuário
      const [cidadesResult] = await connection.execute(
        'DELETE FROM cidades WHERE usuario_id = ?',
        [usuario_id]
      );

      // 2. Depois, deletar o próprio usuário
      const [usuarioResult] = await connection.execute(
        'DELETE FROM usuarios WHERE id = ?',
        [usuario_id]
      );

      // Verificar se o usuário foi deletado
      if (usuarioResult.affectedRows === 0) {
        throw new Error('Falha ao deletar usuário');
      }

      // Confirmar transação
      await connection.commit();

      console.log(`Conta do usuário ${usuario.email} deletada com sucesso. ${cidadesResult.affectedRows} cidades removidas.`);

      res.status(200).json({ 
        mensagem: 'Conta deletada com sucesso',
        cidadesRemovidas: cidadesResult.affectedRows
      });

    } catch (transactionError) {
      // Reverter transação em caso de erro
      await connection.rollback();
      throw transactionError;
    } finally {
      // Liberar conexão
      connection.release();
    }

  } catch (error) {
    console.error('Erro ao deletar conta:', error);
    
    // Tratar diferentes tipos de erro
    if (error.message === 'Falha ao deletar usuário') {
      return res.status(500).json({ erro: 'Erro interno: falha ao processar exclusão da conta' });
    }
    
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
});

// Rota GET para autocomplete de cidades
app.get('/cidades/search/:query', async (req, res) => {
  try {
    const query = req.params.query;
    
    if (query.length < 2) {
      return res.json([]);
    }

    const response = await axios.get('http://api.openweathermap.org/geo/1.0/direct', {
      params: {
        q: query,
        limit: 5,
        appid: process.env.OPENWEATHER_API_KEY
      }
    });

    const suggestions = response.data.map(city => ({
      name: city.name,
      country: city.country,
      state: city.state || '',
      fullName: city.state 
        ? `${city.name}, ${city.state}, ${city.country}`
        : `${city.name}, ${city.country}`
    }));

    res.json(suggestions);
  } catch (error) {
    console.error('Erro ao buscar sugestões de cidades:', error);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
});

// Rota GET para previsão de 5 dias
app.get('/previsao/:cidade', verificarToken, async (req, res) => {
  try {
    const cidade = decodeURIComponent(req.params.cidade);
    console.log('Buscando previsão para cidade:', cidade);
    
    // Criar chave única para o cache baseada no nome da cidade
    const cacheKey = `previsao-${cidade.toLowerCase()}`;
    
    // Verificar se os dados já estão no cache
    if (myCache.has(cacheKey)) {
      console.log('Dados de previsão servidos do cache para:', cidade);
      const previsaoCache = myCache.get(cacheKey);
      return res.json(previsaoCache);
    }
    
    // Se não estiver no cache, fazer chamada para a API
    const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        q: cidade,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric'
      }
    });

    console.log('Dados de previsão encontrados na API para:', cidade);

    // Filtrar para pegar apenas uma previsão por dia (meio-dia - 12:00:00)
    const dailyForecasts = response.data.list.filter(forecast => {
      return forecast.dt_txt.includes('12:00:00');
    });

    // Se não houver previsões para meio-dia, pegar a primeira de cada dia
    let finalForecasts = dailyForecasts;
    if (dailyForecasts.length === 0) {
      const seenDates = new Set();
      finalForecasts = response.data.list.filter(forecast => {
        const date = forecast.dt_txt.split(' ')[0];
        if (!seenDates.has(date)) {
          seenDates.add(date);
          return true;
        }
        return false;
      });
    }

    // Extrair dados importantes de cada previsão
    const previsoes = finalForecasts.map(forecast => ({
      date: forecast.dt_txt,
      temp: forecast.main.temp,
      description: forecast.weather[0].description,
      icon: forecast.weather[0].icon
    }));

    // Salvar no cache para próximas requisições
    myCache.set(cacheKey, previsoes);
    console.log('Dados de previsão salvos no cache para:', cidade);

    res.json(previsoes);
  } catch (error) {
    console.error('Erro ao buscar previsão para cidade:', req.params.cidade);
    console.error('Erro detalhado:', error.response?.data || error.message);
    
    if (error.response && error.response.status === 404) {
      res.status(404).json({ erro: 'Cidade não encontrada' });
    } else {
      res.status(500).json({ erro: 'Erro interno do servidor' });
    }
  }
});

// Rota GET para clima por coordenadas
app.get('/clima', verificarToken, async (req, res) => {
  try {
    const { lat, lon } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ erro: 'Latitude e longitude são obrigatórias' });
    }
    
    console.log('Buscando clima por coordenadas:', lat, lon);
    
    // Criar chave única para o cache baseada nas coordenadas
    const cacheKey = `clima-${lat}-${lon}`;
    
    // Verificar se os dados já estão no cache
    if (myCache.has(cacheKey)) {
      console.log('Dados do clima servidos do cache para coordenadas:', lat, lon);
      const dadosCache = myCache.get(cacheKey);
      return res.json(dadosCache);
    }
    
    // Se não estiver no cache, fazer chamada para a API
    const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        lat: lat,
        lon: lon,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric'
      }
    });

    console.log('Dados do clima encontrados na API para coordenadas:', response.data.name);

    const dados = {
      name: response.data.name,
      country: response.data.sys.country,
      state: response.data.state || '',
      temp: response.data.main.temp,
      description: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      fullLocation: `${response.data.name}, ${response.data.sys.country}`
    };

    // Salvar no cache para próximas requisições
    myCache.set(cacheKey, dados);
    console.log('Dados do clima salvos no cache para coordenadas:', lat, lon);

    res.json(dados);
  } catch (error) {
    console.error('Erro ao buscar clima por coordenadas:', req.query);
    console.error('Erro detalhado:', error.response?.data || error.message);
    
    if (error.response && error.response.status === 404) {
      res.status(404).json({ erro: 'Localização não encontrada' });
    } else {
      res.status(500).json({ erro: 'Erro interno do servidor' });
    }
  }
});

// Rota GET para /clima/:cidade
app.get('/clima/:cidade', verificarToken, async (req, res) => {
  try {
    const cidade = decodeURIComponent(req.params.cidade);
    console.log('Buscando clima para cidade:', cidade);
    
    // Criar chave única para o cache baseada no nome da cidade
    const cacheKey = `clima-${cidade.toLowerCase()}`;
    
    // Verificar se os dados já estão no cache
    if (myCache.has(cacheKey)) {
      console.log('Dados do clima servidos do cache para:', cidade);
      const dadosCache = myCache.get(cacheKey);
      return res.json(dadosCache);
    }
    
    // Se não estiver no cache, fazer chamada para a API
    const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        q: cidade,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric'
      }
    });

    console.log('Dados do clima encontrados na API para:', response.data.name);

    const dados = {
      name: response.data.name,
      country: response.data.sys.country,
      state: response.data.state || '',
      temp: response.data.main.temp,
      description: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      fullLocation: `${response.data.name}, ${response.data.sys.country}`
    };

    // Salvar no cache para próximas requisições
    myCache.set(cacheKey, dados);
    console.log('Dados do clima salvos no cache para:', cidade);

    res.json(dados);
  } catch (error) {
    console.error('Erro ao buscar clima para cidade:', req.params.cidade);
    console.error('Erro detalhado:', error.response?.data || error.message);
    
    if (error.response && error.response.status === 404) {
      res.status(404).json({ erro: 'Cidade não encontrada' });
    } else {
      res.status(500).json({ erro: 'Erro interno do servidor' });
    }
  }
});

// Rota para estatísticas do cache (útil para debug)
app.get('/cache/stats', (req, res) => {
  const stats = myCache.getStats();
  res.json({
    keys: myCache.keys().length,
    hits: stats.hits,
    misses: stats.misses,
    ksize: stats.ksize,
    vsize: stats.vsize
  });
});

// Rota para limpar o cache (útil para testes)
app.delete('/cache/clear', (req, res) => {
  myCache.flushAll();
  console.log('Cache limpo manualmente');
  res.json({ message: 'Cache limpo com sucesso' });
});

// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Cache configurado com TTL de ${myCache.options.stdTTL} segundos`);
});
