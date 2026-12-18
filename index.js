import express from "express";
import { randomUUID } from "node:crypto";

const app = express();
app.use(express.json());

const tarefas = [];

app.get("/tarefas", (req, res) => {
  return res.json(tarefas);
});

app.post("/tarefas", (req, res) => {
  const { titulo } = req.body;

  if (typeof titulo === "string" || titulo.trim() === "") {
    return res.status(400).json({ erro: "o Campo titulo é obrigatório!" });
  }

  const novaTarefa = { id: randomUUID(), titulo };
  tarefas.push(novaTarefa); // coloca a nova tarefa no final do array tarefas

  return res.status(201).json(novaTarefa); //envia a resposta para o servidor
});

app.get("/tarefas/:id", (req, res) => {
  const id = req.params.id;

  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) {
    return res.status(404).json({ erro: "Tarefa não encontrada!" });
  }

  return res.status(201).json(tarefa);
});

app.put("/tarefas/:id", (req, res) => {
  const id = req.params.id;

  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) {
    return res.status(404).json({ erro: "Essa tarefa não existe " });
  }

  const { titulo } = req.body;

  if (typeof titulo !== "string" || titulo.trim() === "") {
    return res.status(400).json({ erro: "O campo título é obrigatório" });
  }

  tarefa.titulo = titulo;
  return res.status(200).json(tarefa);
});

app.listen(3344, () => {
  console.log("Servidor Rodando!");
});
