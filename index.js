const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

const FRONTEND = __dirname;

const arquivosPublicos = [
  "index.html",
  "adimin.html",
  "almoxarifado.html",
  "atendimento.html",
  "medicacoes.html",
  "medico.html",
  "triagem.html",
  "tv.html",
  "style.css",
  "logo.png"
];

arquivosPublicos.forEach(arquivo => {
  app.get("/" + arquivo, (req, res) => {
    res.sendFile(path.join(__dirname, arquivo));
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(FRONTEND, "index.html"));
});

const DB_FILE = path.join(__dirname, "db.json");

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    return {
      usuarios: [],
      pacientes: [],
      triagens: [],
      consultas: []
    };
  }

  return JSON.parse(fs.readFileSync(DB_FILE));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// LOGIN
app.post("/login", (req, res) => {
  const db = readDB();

  const user = db.usuarios.find(u =>
    u.usuario === req.body.usuario &&
    u.senha === req.body.senha
  );

  if (!user) {
    return res.status(401).json({
      erro: "Login inválido"
    });
  }

  res.json(user);
});

// ATENDIMENTO
app.post("/atendimento", (req, res) => {
  const db = readDB();

  const paciente = {
    id: Date.now(),
    nome: req.body.nome,
    cpf: req.body.cpf,
    tipo: req.body.tipo,
    status: "triagem",
    createdAt: new Date()
  };

  db.pacientes.push(paciente);
  writeDB(db);

  res.json(paciente);
});

// TRIAGEM
app.post("/triagem", (req, res) => {
  const db = readDB();

  let risco = req.body.risco;

  if (req.body.temperatura >= 39) {
    risco = "vermelho";
  } else if (req.body.temperatura >= 38) {
    risco = "amarelo";
  } else if (!risco) {
    risco = "verde";
  }

  const triagem = {
    id: Date.now(),
    nome: req.body.nome,
    sintoma: req.body.sintoma,
    temperatura: req.body.temperatura,
    alergia: req.body.alergia,
    observacao: req.body.observacao,
    risco,
    status: "aguardando_medico",
    createdAt: new Date()
  };

  db.triagens.push(triagem);
  writeDB(db);

  res.json(triagem);
});

// LISTAR PACIENTES
app.get("/pacientes", (req, res) => {
  const db = readDB();
  res.json(db.pacientes || []);
});

// LISTAR TRIAGENS
app.get("/triagens", (req, res) => {
  const db = readDB();
  res.json(db.triagens);
});

// IMPLEMENTADO: rota com lista fixa de medicações
app.get("/lista-medicacoes", (req, res) => {
  res.json([
    "Dipirona",
    "Paracetamol",
    "Ibuprofeno",
    "Amoxicilina",
    "Azitromicina",
    "Loratadina",
    "Omeprazol",
    "Buscopan",
    "Dramin",
    "Soro fisiológico"
  ]);
});

// CONSULTA
app.post("/consulta", (req, res) => {
  const db = readDB();

  const consulta = {
    id: Date.now(),
    paciente: req.body.paciente,
    diagnostico: req.body.diagnostico,
    medicacao: req.body.medicacao,
    obs: req.body.obs,
    createdAt: new Date()
  };

  db.consultas.push(consulta);
  writeDB(db);

  res.json(consulta);
});

// MEDICAÇÕES
app.get("/medicacoes", (req, res) => {
  const db = readDB();
  res.json(db.consultas);
});

// START
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(Servidor funcionando na porta ${PORT});
});
…
Recebi o index.js atualizado. Já identifiquei alguns pontos que precisamos corrigir:

Fila de pacientes: a rota de listagem já foi adicionada.

Limpar fila: falta implementar a rota.

Chamada na TV: faltam as rotas de envio e recebimento das chamadas.

Salvar triagem: o paciente não é retirado da fila após o atendimento.

Atualização da TV: falta implementar o armazenamento das chamadas.

Agora me envie os outros dois arquivos:

triagem.html

tv.html

Assim consigo compatibilizar todas as rotas e entregar os três códigos completos, mantendo o visual atual e as funcionalidades existentes.

Não precisa alterar o index.js novamente por enquanto.


Texto colado(8).txt
Documento
Recebi o triagem.html. Identifiquei as rotas que precisamos compatibilizar com o backend:

Rota

Função

Situação

GET /pacientes

Carregar fila

Implementada

POST /triagem

Salvar triagem

Precisa de correção

POST /tv/chamar

Chamar na TV

Ausente

PATCH /fila/:id/remover

Remover paciente

Ausente

PATCH /fila/limpar

Limpar fila

Ausente

Também encontrei uma incompatibilidade: o frontend envia pacienteId, mas o backend espera nome. Isso precisa ser corrigido.

Agora só falta você me enviar o tv.html.

Depois, preparo os três códigos completos e compatíveis entre si, preservando o design preto e dourado e as funcionalidades existentes.


Texto colado(9).txt
Documento

Pensou por 39s
Agora tenho os três códigos necessários. Encontrei os problemas de comunicação entre o backend, a triagem e a TV.

Vou preservar o visual preto e dourado do Projeto Sentinela e corrigir:

Carregamento automático da fila.

Remoção individual de pacientes.

Botão de limpar fila.

Encaminhamento do paciente ao médico após a triagem.

Chamadas na TV e histórico.

Atualização da TV a cada dois segundos.

Exibição da logo correta (logo.png).

Anúncio sonoro das chamadas.

Não será necessário criar outro serviço no Render nem reorganizar as pastas do GitHub.

1. Códigos completos e corrigidos
Preparei os três arquivos completos para você abrir, copiar e substituir no GitHub.

index.js

Backend completo, com as rotas corrigidas.
Abrir código completo⁠

triagem.html

Fila, seleção, remoção e encaminhamento.
Abrir código completo⁠

tv.html

Painel de chamadas, logo, histórico e som.
Abrir código completo⁠

2. O que foi corrigido
Funcionalidade

Situação

Listar pacientes

Implementada

Remover paciente

Implementada

Limpar fila

Implementada

Salvar triagem

Corrigida

Chamar na TV

Implementada

Histórico de chamadas

Implementado

Atualização automática

Configurada

Logo da TV

Corrigida

Design preto e dourado

Preservado

3. Como atualizar
Abra os arquivos que disponibilizei.

Substitua os códigos dos respectivos arquivos no GitHub.

Salve usando Commit changes.

Entre no Render.

Clique em Manual Deploy → Deploy latest commit.

Aguarde o status Live.

Não precisa modificar o db.json, o server.js ou o style.css.

4. Links para testar
Sistema hospitalar

Triagem

Painel da TV

5. Checklist de testes
Progresso dos testes

0 de 10

Entrar no sistema

Cadastrar um paciente fictício

Verificar se aparece na triagem

Abrir a TV em outra aba

Ativar o som da TV

Chamar o paciente

Verificar o nome na TV

Salvar a triagem

Verificar se o paciente saiu da fila

Testar o botão Limpar fila
Observação: verifiquei a sintaxe JavaScript dos três arquivos, mas ainda não executei o sistema completo no Render. Também deixei a classificação de risco manual, para fins de demonstração escolar. O sistema ainda não possui segurança adequada para dados hospitalares reais, e os registros podem ser perdidos após reinicializações do Render gratuito. Utilize somente dados fictícios.


index.js
Código

triagem.html
HTML

tv.html
HTML
nao conseguir acessar os codigos

Pensou por 11s
Vou disponibilizar os códigos em formato .txt, para facilitar a abertura e permitir que você copie e cole diretamente no GitHub.

Códigos completos
1. index.js

Baixar código completo⁠

2. triagem.html

Baixar código completo⁠

3. tv.html

Baixar código completo⁠

Também coloquei os três arquivos originais em uma pasta compactada:

Projeto Sentinela — Códigos corrigidos

Baixar todos os arquivos (.ZIP)⁠

Como utilizar
Baixe os arquivos.

Abra os arquivos .txt no Bloco de Notas.

Pressione Ctrl + A e depois Ctrl + C.

Substitua o código do arquivo correspondente no GitHub.

Salve em Commit changes.

Faça o deploy novamente no Render.

Não precisa alterar nenhum outro arquivo.

Confirmei que os arquivos estão disponíveis. São os mesmos códigos corrigidos anteriormente, ainda pendentes de teste no Render. Se os links continuarem dando erro, posso enviar os códigos diretamente aqui na conversa, um por vez.


index.js.txt
Documento

triagem.html.txt
Documento

tv.html.txt
Documento
const express = require('express');
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());
app.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

// Somente arquivos públicos; nunca servir db.json.
const arquivosPublicos = ['index.html', 'adimin.html', 'almoxarifado.html', 'atendimento.html', 'medicacoes.html', 'medico.html', 'triagem.html', 'tv.html', 'style.css', 'logo.png'];
for (const arquivo of arquivosPublicos) {
  app.get('/' + arquivo, (req, res) => res.sendFile(path.join(__dirname, arquivo)));
}
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/admin.html', (req, res) => res.sendFile(path.join(__dirname, 'adimin.html')));

const DB_FILE = path.join(__dirname, 'db.json');
function readDB() {
  const db = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : {};
  for (const chave of ['usuarios', 'pacientes', 'triagens', 'consultas', 'chamadas']) {
    if (!Array.isArray(db[chave])) db[chave] = [];
  }
  return db;
}
function writeDB(db) {
  const temp = DB_FILE + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(db, null, 2));
  fs.renameSync(temp, DB_FILE);
}
const texto = v => typeof v === 'string' ? v.trim() : '';
const erro = (res, status, mensagem) => res.status(status).json({ erro: mensagem });

app.post('/login', (req, res) => {
  const db = readDB();
  const { usuario, senha } = req.body || {};
  const user = db.usuarios.find(u => u.usuario === usuario && u.senha === senha);
  if (!user) return erro(res, 401, 'Login inválido');
  const { senha: omitida, ...publico } = user;
  res.json(publico);
});

app.post('/atendimento', (req, res) => {
  const db = readDB();
  const { nome, cpf, tipo } = req.body || {};
  if (!texto(nome)) return erro(res, 400, 'Informe o nome fictício');
  const paciente = { id: randomUUID(), nome: texto(nome), cpf, tipo, status: 'triagem', createdAt: new Date() };
  db.pacientes.push(paciente);
  writeDB(db);
  res.json(paciente);
});
app.get('/pacientes', (req, res) => {
  res.json(readDB().pacientes.map(({ cpf, ...p }) => p));
});

app.patch('/fila/limpar', (req, res) => {
  const db = readDB();
  let total = 0;
  for (const p of db.pacientes) {
    if (p.status === 'triagem') { p.status = 'removido'; total++; }
  }
  writeDB(db);
  res.json({ total });
});
app.patch('/fila/:id/remover', (req, res) => {
  const db = readDB();
  const p = db.pacientes.find(p => String(p.id) === req.params.id && p.status === 'triagem');
  if (!p) return erro(res, 404, 'Paciente não está na fila');
  p.status = 'removido';
  writeDB(db);
  res.json({ sucesso: true });
});

// Demonstração escolar: classificação manual, sem decisão clínica automática.
app.post('/triagem', (req, res) => {
  const db = readDB();
  const b = req.body || {};
  const p = db.pacientes.find(p => String(p.id) === String(b.pacienteId) && p.status === 'triagem');
  if (!p) return erro(res, 404, 'Paciente não está na fila');
  if (!texto(b.sintoma) || typeof b.temperatura !== 'number' || !Number.isFinite(b.temperatura) || !['verde', 'amarelo', 'vermelho'].includes(b.risco)) {
    return erro(res, 400, 'Preencha os campos da triagem');
  }
  const triagem = { id: randomUUID(), pacienteId: p.id, nome: p.nome, sintoma: b.sintoma, temperatura: b.temperatura, alergia: texto(b.alergia), observacao: texto(b.observacao), risco: b.risco, status: 'aguardando_medico', createdAt: new Date() };
  db.triagens.push(triagem);
  p.status = 'aguardando_medico';
  writeDB(db);
  res.json(triagem);
});
app.get('/triagens', (req, res) => res.json(readDB().triagens));

app.post('/tv/chamar', (req, res) => {
  const db = readDB();
  const b = req.body || {};
  if (!texto(b.paciente) || !texto(b.localTipo) || !String(b.localNumero ?? '').trim()) return erro(res, 400, 'Informe paciente e local');
  const chamada = { id: randomUUID(), paciente: texto(b.paciente), localTipo: texto(b.localTipo), localNumero: String(b.localNumero), data: new Date() };
  db.chamadas.unshift(chamada);
  db.chamadas = db.chamadas.slice(0, 30);
  writeDB(db);
  res.json(chamada);
});
app.get('/tv/chamada', (req, res) => {
  const chamadas = readDB().chamadas;
  res.json({ chamada: chamadas[0] || null, historico: chamadas.slice(0, 5) });
});

app.get('/lista-medicacoes', (req, res) => res.json(['Dipirona', 'Paracetamol', 'Ibuprofeno', 'Amoxicilina', 'Azitromicina', 'Loratadina', 'Omeprazol', 'Buscopan', 'Dramin', 'Soro fisiológico']));
app.post('/consulta', (req, res) => {
  const db = readDB();
  const b = req.body || {};
  const consulta = { id: randomUUID(), paciente: b.paciente, diagnostico: b.diagnostico, medicacao: b.medicacao, obs: b.obs, createdAt: new Date() };
  db.consultas.push(consulta);
  writeDB(db);
  res.json(consulta);
});
app.get('/medicacoes', (req, res) => res.json(readDB().consultas));
app.use((req, res) => erro(res, 404, 'Rota não encontrada'));
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  erro(res, err.status === 400 ? 400 : 500, 'Erro no servidor');
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Servidor funcionando na porta ${PORT}`));




