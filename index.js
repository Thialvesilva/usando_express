import express from "express";
import { randomUUID } from "node:crypto";

const app = express();
app.use(express.json());

let tarefas = [];

app.use((req, res, next) => {
  console.log("Verificando Requisição...");
  const metodo = req.method;
  console.log(`Método utilizado: ${metodo}`);
  next();
});

function VerificandoAcesso(req, res, next) {
  console.log("Verificando acesso...");
  const autorizado = true;
  if (autorizado !== true) {
    return res.status(403).json({ erro: "Acesso negado!" });
  }

  next();
}

app.get("/tarefas", VerificandoAcesso, async (req, res) => {
    const tarefas = await buscarTarefasNoBanco();
    
    return res.json(tarefas);
});

app.post(
  "/tarefas",
  (req, res, next) => {
    console.log("Alguém está tentando criar uma tarefa!");
    next();
  },
  (req, res, next) => {
    try {
      const { titulo } = req.body;

      if (typeof titulo !== "string" || titulo.trim() === "") {
        return res.status(400).json({ erro: "o Campo titulo é obrigatório!" });
      }

      const novaTarefa = { id: randomUUID(), titulo };
      tarefas.push(novaTarefa); // coloca a nova tarefa no final do array tarefas
      return res.status(201).json(novaTarefa); //envia a resposta para o servidor
    } catch (erro) {
      return next(new Error("Falha ao salvar tarefa!"));
    }
  },
);

app.get("/tarefas/:id", (req, res) => {
  const id = req.params.id;

  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) {
    return res.status(404).json({ erro: "Tarefa não encontrada!" });
  }

  return res.status(200).json(tarefa);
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

app.delete("/tarefas/:id", VerificandoAcesso, (req, res) => {
  const id = req.params.id;

  const tamanhoOriginal = tarefas.length;
  const restantes = tarefas.filter((t) => t.id !== id);

  if (restantes.length === tamanhoOriginal) {
    return res.status(404).json({ erro: "tarefa não encontrada!" });
  }

  tarefas = restantes;
  return res
    .status(200)
    .json({ mensagem: "Sua tarfa foi excluída com sucesso!" });
});

app.patch("/tarefas/:id", (req, res) => {
  const id = req.params.id;

  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) {
    return res.status(404).json({ erro: "Tarefa não encontrada!" });
  }

  const { concluido } = req.body;

  if (typeof concluido !== "boolean") {
    return res.status(400).json({
      erro: "o campo concluido precisa ser preenchido com 'TRUE' ou 'FALSE'",
    });
  }

  tarefa.concluido = concluido;
  return res.status(200).json(tarefa);
});

app.use((erro, req, res, next) => {
  console.log(erro.message);

  return res.status(500).json({
    erro: erro.message,
  });
});

app.listen(3344, () => {
  console.log("Servidor Rodando!");
});
