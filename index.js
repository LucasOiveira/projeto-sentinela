const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const { randomUUID } = require("crypto");

const app = express();

app.use(express.json());
app.use(cors());

// ARQUIVOS PUBLICOS

const arquivosPublicos = [
  "index.html",
  "adimin.html",
  "admin.html",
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
  res.sendFile(path.join(__dirname, "index.html"));
});

// BANCO DE DADOS

const DB_FILE = path.join(__dirname, "db.json");

function readDB() {
  let db = {};

  if (fs.existsSync(DB_FILE)) {
    db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  }

  db.usuarios = db.usuarios || [];
  db.pacientes = db.pacientes || [];
  db.triagens = db.triagens || [];
  db.consultas = db.consultas || [];
  db.historicoTV = db.historicoTV || [];
  db.chamadaTV = db.chamadaTV || null;

  return db;
}

function writeDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// STATUS DA API

app.get("/status", (req, res) => {
  res.json({
    status: "online",
    mensagem: "API Hospital Pro funcionando!"
  });
});

// LOGIN

app.post("/login", (req, res) => {
  const db = readDB();

  const user = db.usuarios.find(u =>
    u.usuario === req.body.usuario &&
    u.senha === req.body.senha
  );

  if (!user) {
    return res.status(401).json({
      erro: "Login invalido"
    });
  }

  const { senha, ...usuarioSeguro } = user;

  res.json(usuarioSeguro);
});

// ATENDIMENTO

app.post("/atendimento", (req, res) => {
  const db = readDB();

  const nome = String(req.body.nome || "").trim();

  if (!nome) {
    return res.status(400).json({
      erro: "Informe o nome do paciente"
    });
  }

  const paciente = {
    id: Date.now(),
    nome,
    cpf: req.body.cpf,
    tipo: req.body.tipo,
    status: "triagem",
    createdAt: new Date()
  };

  db.pacientes.push(paciente);

  writeDB(db);

  res.json(paciente);
});

// LISTAR PACIENTES

app.get("/pacientes", (req, res) => {
  const db = readDB();

  res.json(db.pacientes);
});

// REMOVER PACIENTE DA FILA

app.patch("/fila/:id/remover", (req, res) => {
  const db = readDB();

  const paciente = db.pacientes.find(p =>
    String(p.id) === String(req.params.id) &&
    p.status === "triagem"
  );

  if (!paciente) {
    return res.status(404).json({
      erro: "Paciente nao encontrado na fila"
    });
  }

  paciente.status = "removido";

  writeDB(db);

  res.json({
    sucesso: true
  });
});

// LIMPAR FILA

app.patch("/fila/limpar", (req, res) => {
  const db = readDB();

  let total = 0;

  db.pacientes.forEach(paciente => {
    if (paciente.status === "triagem") {
      paciente.status = "removido";
      total++;
    }
  });

  writeDB(db);

  res.json({
    sucesso: true,
    total
  });
});

// SALVAR TRIAGEM

app.post("/triagem", (req, res) => {
  const db = readDB();

  const paciente = db.pacientes.find(p =>
    String(p.id) === String(req.body.pacienteId) &&
    p.status === "triagem"
  );

  if (!paciente) {
    return res.status(404).json({
      erro: "Paciente nao encontrado na fila"
    });
  }

  const risco = req.body.risco;

  if (!["verde", "amarelo", "vermelho"].includes(risco)) {
    return res.status(400).json({
      erro: "Classificacao invalida"
    });
  }

  const triagem = {
    id: Date.now(),
    pacienteId: paciente.id,
    nome: paciente.nome,
    sintoma: req.body.sintoma,
    temperatura: req.body.temperatura,
    alergia: req.body.alergia,
    observacao: req.body.observacao,
    risco,
    status: "aguardando_medico",
    createdAt: new Date()
  };

  paciente.status = "aguardando_medico";

  db.triagens.push(triagem);

  writeDB(db);

  res.json(triagem);
});

// LISTAR TRIAGENS

app.get("/triagens", (req, res) => {
  const db = readDB();

  res.json(db.triagens);
});

// CHAMAR PACIENTE NA TV

app.post("/tv/chamar", (req, res) => {
  const db = readDB();

  const nome = String(req.body.paciente || "").trim();

  if (!nome) {
    return res.status(400).json({
      erro: "Informe o nome do paciente"
    });
  }

  const chamada = {
    id: randomUUID(),
    paciente: nome,
    localTipo: req.body.localTipo || "GUICHÊ",
    localNumero: req.body.localNumero || "01",
    data: new Date().toISOString()
  };

  db.chamadaTV = chamada;

  db.historicoTV.unshift(chamada);

  db.historicoTV = db.historicoTV.slice(0, 20);

  writeDB(db);

  res.json({
    sucesso: true,
    chamada
  });
});

// ATUALIZAR PAINEL DA TV

app.get("/tv/chamada", (req, res) => {
  const db = readDB();

  res.set("Cache-Control", "no-store");

  res.json({
    chamada: db.chamadaTV,
    historico: db.historicoTV
  });
});

// LIMPAR PAINEL DA TV

app.post("/tv/limpar", (req, res) => {
  const db = readDB();

  db.chamadaTV = null;
  db.historicoTV = [];

  writeDB(db);

  res.json({
    sucesso: true
  });
});

// LISTA DE MEDICACOES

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
    "Soro fisiologico"
  ]);
});

// CONSULTA MEDICA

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

// MEDICACOES

app.get("/medicacoes", (req, res) => {
  const db = readDB();

  res.json(db.consultas);
});

// TRATAMENTO DE ERROS

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    erro: "Erro interno do servidor"
  });
});

// INICIAR SERVIDOR

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Servidor funcionando na porta " + PORT);
});
