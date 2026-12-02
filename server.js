
const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

app.use(express.static(path.join(__dirname, "../frontend")));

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

  const db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));

  db.usuarios = db.usuarios || [];
  db.pacientes = db.pacientes || [];
  db.triagens = db.triagens || [];
  db.consultas = db.consultas || [];

  return db;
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

  res.json({
    id: user.id,
    usuario: user.usuario,
    tipo: user.tipo
  });
});

// CADASTRAR USUÁRIO
app.post("/usuarios", (req, res) => {
  const { usuario, senha, tipo } = req.body;

  if (
    typeof usuario !== "string" ||
    !usuario.trim() ||
    typeof senha !== "string" ||
    !senha.trim() ||
    !["atendimento", "triagem", "medico"].includes(tipo)
  ) {
    return res.status(400).json({
      erro: "Preencha o usuário, a senha e selecione um setor válido."
    });
  }

  const db = readDB();
  const nomeUsuario = usuario.trim();

  const existe = db.usuarios.some(
    u => u.usuario.toLowerCase() === nomeUsuario.toLowerCase()
  );

  if (existe) {
    return res.status(409).json({
      erro: "Este usuário já está cadastrado."
    });
  }

  const novoUsuario = {
    id: Date.now(),
    usuario: nomeUsuario,
    senha: senha,
    tipo: tipo
  };

  db.usuarios.push(novoUsuario);
  writeDB(db);

  res.status(201).json({
    id: novoUsuario.id,
    usuario: novoUsuario.usuario,
    tipo: novoUsuario.tipo
  });
});

// LISTAR USUÁRIOS
app.get("/usuarios", (req, res) => {
  const db = readDB();

  const usuarios = db.usuarios.map(u => ({
    id: u.id,
    usuario: u.usuario,
    tipo: u.tipo
  }));

  res.json(usuarios);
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

  // LISTAR PACIENTES
app.get("/pacientes", (req, res) => {
  const db = readDB();
  res.json(db.pacientes);
});

  db.pacientes.push(paciente);
  writeDB(db);

  res.status(201).json(paciente);
});

// TRIAGEM
app.post("/triagem", (req, res) => {
  const db = readDB();

  let risco = req.body.risco;
  const temperatura = Number(req.body.temperatura);

  if (temperatura >= 39) {
    risco = "vermelho";
  } else if (temperatura >= 38) {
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

  res.status(201).json(triagem);
});

// LISTAR TRIAGENS
app.get("/triagens", (req, res) => {
  const db = readDB();
  res.json(db.triagens);
});

// LISTA FIXA DE MEDICAÇÕES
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

  res.status(201).json(consulta);
});

// MEDICAÇÕES PRESCRITAS NAS CONSULTAS
app.get("/medicacoes", (req, res) => {
  const db = readDB();

  const medicacoes = db.consultas.map(c => ({
    consultaId: c.id,
    paciente: c.paciente,
    medicacao: c.medicacao
  }));

  res.json(medicacoes);
});


/* CHAMADA ATUAL E HISTÓRICO DA TV */

app.post("/tv/chamar", (req, res) => {
  const { localTipo, localNumero, paciente } = req.body;

  if (!paciente || !String(paciente).trim()) {
    return res.status(400).json({
      erro: "Nome do paciente não informado."
    });
  }

  const db = readDB();

  db.tv = db.tv || {};
  db.tv.historico = db.tv.historico || [];

  const chamada = {
    id: Date.now(),
    localTipo: localTipo || "GUICHÊ",
    localNumero: String(localNumero || "01"),
    paciente: String(paciente).trim(),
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

app.get("/tv/chamada", (req, res) => {
  const db = readDB();

  res.json({
    chamada: db.tv?.chamada || null,
    historico: db.tv?.historico || []
  });
});

// START
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Hospital Pro rodando na porta ${PORT}`);
});
