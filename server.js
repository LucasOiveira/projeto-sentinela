
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { randomUUID } = require('crypto');

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'frontend')));

const DB_FILE = path.join(__dirname, 'db.json');

// BANCO DE DADOS
function readDB() {
  const db = fs.existsSync(DB_FILE)
    ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
    : {};

  for (const k of ['usuarios', 'pacientes', 'triagens', 'consultas', 'estoque']) {
    db[k] ||= [];
  }

  return db;
}

function writeDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

const erro = (res, status, mensagem) =>
  res.status(status).json({ erro: mensagem });

const texto = v =>
  typeof v === 'string' ? v.trim() : '';

// STATUS DA API
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    mensagem: 'API Hospital Pro funcionando!'
  });
});

// LOGIN
app.post('/login', (req, res) => {
  const u = readDB().usuarios.find(u =>
    u.usuario === req.body.usuario &&
    u.senha === req.body.senha
  );

  if (!u) return erro(res, 401, 'Login inválido');

  res.json({
    id: u.id,
    usuario: u.usuario,
    tipo: u.tipo
  });
});

// CADASTRAR USUÁRIO
app.post('/usuarios', (req, res) => {
  const { usuario, senha, tipo } = req.body;

  if (
    !texto(usuario) ||
    !texto(senha) ||
    !['atendimento', 'triagem', 'medico', 'almoxarifado'].includes(tipo)
  ) {
    return erro(res, 400, 'Preencha os campos corretamente.');
  }

  const db = readDB();

  if (db.usuarios.some(u =>
    u.usuario.toLowerCase() === usuario.trim().toLowerCase()
  )) {
    return erro(res, 409, 'Este usuário já está cadastrado.');
  }

  const u = {
    id: Date.now(),
    usuario: usuario.trim(),
    senha,
    tipo
  };

  db.usuarios.push(u);
  writeDB(db);

  res.status(201).json({
    id: u.id,
    usuario: u.usuario,
    tipo: u.tipo
  });
});

// LISTAR USUÁRIOS
app.get('/usuarios', (req, res) => {
  res.json(readDB().usuarios.map(({ id, usuario, tipo }) => ({
    id, usuario, tipo
  })));
});

// ATENDIMENTO
app.post('/atendimento', (req, res) => {
  const nome = texto(req.body.nome);

  if (!nome) {
    return erro(res, 400, 'Informe o nome do paciente.');
  }

  const db = readDB();

  const p = {
    id: randomUUID(),
    nome,
    cpf: req.body.cpf,
    tipo: req.body.tipo,
    status: 'triagem',
    createdAt: new Date()
  };

  db.pacientes.push(p);
  writeDB(db);

  res.status(201).json(p);
});

// LISTAR PACIENTES
app.get('/pacientes', (req, res) => {
  res.json(readDB().pacientes);
});

// LIMPAR FILA DE TRIAGEM
app.patch('/fila/limpar', (req, res) => {
  const db = readDB();

  let total = 0;

  for (const p of db.pacientes) {
    if (p.status === 'triagem') {
      p.status = 'cancelado';
      total++;
    }
  }

  writeDB(db);

  res.json({
    sucesso: true,
    total
  });
});

// REMOVER PACIENTE DA FILA
app.patch('/fila/:id/remover', (req, res) => {
  const db = readDB();

  const p = db.pacientes.find(p =>
    String(p.id) === req.params.id &&
    p.status === 'triagem'
  );

  if (!p) {
    return erro(res, 404, 'Paciente não está na fila.');
  }

  p.status = 'cancelado';

  writeDB(db);

  res.json({ sucesso: true });
});

// SALVAR TRIAGEM
app.post('/triagem', (req, res) => {
  const db = readDB();

  const {
    pacienteId,
    sintoma,
    temperatura,
    alergia,
    observacao,
    risco
  } = req.body;

  const p = db.pacientes.find(p =>
    String(p.id) === String(pacienteId) &&
    p.status === 'triagem'
  );

  if (!p) {
    return erro(res, 409,
      'Selecione um paciente que ainda esteja na fila.');
  }

  if (
    !texto(p.nome) ||
    !texto(sintoma) ||
    temperatura == null ||
    temperatura === '' ||
    !Number.isFinite(Number(temperatura))
  ) {
    return erro(res, 400, 'Preencha os campos.');
  }

  // Categoria fictícia para demonstração escolar.
  const t = {
    id: Date.now(),
    pacienteId: p.id,
    nome: p.nome,
    sintoma,
    temperatura: Number(temperatura),
    alergia,
    observacao,
    risco: ['verde', 'amarelo', 'vermelho'].includes(risco)
      ? risco : 'verde',
    status: 'aguardando_medico',
    createdAt: new Date()
  };

  db.triagens.push(t);

  // RETIRAR DA FILA E ENCAMINHAR AO MÉDICO
  p.status = 'aguardando_medico';

  writeDB(db);

  res.status(201).json(t);
});

// LISTAR TRIAGENS
app.get('/triagens', (req, res) => {
  res.json(readDB().triagens);
});

// LISTA DE MEDICAÇÕES
app.get('/lista-medicacoes', (req, res) => {
  res.json([
    'Dipirona',
    'Paracetamol',
    'Ibuprofeno',
    'Amoxicilina',
    'Azitromicina',
    'Loratadina',
    'Omeprazol',
    'Buscopan',
    'Dramin',
    'Soro fisiológico'
  ]);
});

// CONSULTA
app.post('/consulta', (req, res) => {
  const db = readDB();

  const c = {
    id: Date.now(),
    paciente: req.body.paciente,
    diagnostico: req.body.diagnostico,
    medicacao: req.body.medicacao,
    obs: req.body.obs,
    createdAt: new Date()
  };

  db.consultas.push(c);
  writeDB(db);

  res.status(201).json(c);
});

// MEDICAÇÕES PRESCRITAS
app.get('/medicacoes', (req, res) => {
  res.json(readDB().consultas.map(c => ({
    consultaId: c.id,
    paciente: c.paciente,
    medicacao: c.medicacao
  })));
});

/* =====================================
   PAINEL DE CHAMADAS DA TV
===================================== */

app.post('/tv/chamar', (req, res) => {
  const { localTipo, localNumero, paciente } = req.body;

  if (!texto(paciente)) {
    return erro(res, 400, 'Nome do paciente não informado.');
  }

  const db = readDB();

  db.tv ||= {};
  db.tv.historico ||= [];

  const chamada = {
    id: Date.now(),
    localTipo: localTipo || 'GUICHÊ',
    localNumero: String(localNumero || '01'),
    paciente: paciente.trim(),
    data: new Date().toISOString()
  };

  db.tv.chamada = chamada;
  db.tv.historico.unshift(chamada);
  db.tv.historico = db.tv.historico.slice(0, 20);

  writeDB(db);

  res.status(201).json({
    sucesso: true,
    chamada
  });
});

// CONSULTAR CHAMADAS
app.get('/tv/chamada', (req, res) => {
  const db = readDB();

  res.json({
    chamada: db.tv?.chamada || null,
    historico: db.tv?.historico || []
  });
});

/* =====================================
   ALMOXARIFADO
===================================== */

// LISTAR ESTOQUE
app.get('/estoque', (req, res) => {
  res.json(readDB().estoque);
});

// CADASTRAR MEDICAMENTO
app.post('/estoque', (req, res) => {
  const { nome, quantidade, unidade, categoria } = req.body;

  const qtd = Number(quantidade);

  if (
    !texto(nome) ||
    !Number.isSafeInteger(qtd) ||
    qtd <= 0
  ) {
    return erro(res, 400, 'Nome ou quantidade inválida.');
  }

  const db = readDB();

  if (db.estoque.some(m =>
    m.nome.toLowerCase() === nome.trim().toLowerCase()
  )) {
    return erro(res, 409,
      'Medicamento já cadastrado. Utilize a reposição.');
  }

  const medicamento = {
    id: Date.now(),
    nome: nome.trim(),
    quantidade: qtd,
    unidade: unidade || 'unidades',
    categoria: categoria || 'geral',
    createdAt: new Date().toISOString()
  };

  db.estoque.push(medicamento);
  writeDB(db);

  res.status(201).json({
    mensagem: 'Medicamento cadastrado com sucesso!',
    medicamento
  });
});

// ATUALIZAR ESTOQUE
app.patch('/estoque/:id', (req, res) => {
  const db = readDB();

  const medicamento = db.estoque.find(m =>
    String(m.id) === req.params.id
  );

  if (!medicamento) {
    return erro(res, 404, 'Medicamento não encontrado.');
  }

  const qtd = Number(req.body.quantidade);
  const total = medicamento.quantidade + qtd;

  if (
    !Number.isSafeInteger(qtd) ||
    !Number.isSafeInteger(total) ||
    total < 0
  ) {
    return erro(res, 400, 'Quantidade inválida.');
  }

  medicamento.quantidade = total;

  writeDB(db);

  res.json({
    mensagem: 'Estoque atualizado com sucesso!',
    medicamento
  });
});

// REMOVER MEDICAMENTO
app.delete('/estoque/:id', (req, res) => {
  const db = readDB();

  const i = db.estoque.findIndex(m =>
    String(m.id) === req.params.id
  );

  if (i < 0) {
    return erro(res, 404, 'Medicamento não encontrado.');
  }

  db.estoque.splice(i, 1);

  writeDB(db);

  res.json({
    mensagem: 'Medicamento removido com sucesso!'
  });
});

// TRATAMENTO DE ERROS
app.use((e, req, res, next) => {
  console.error(e);
  erro(res, 500, 'Erro interno do servidor.');
});

// INICIAR SERVIDOR
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Hospital Pro rodando na porta ${PORT}`);
});
