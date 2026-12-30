import express from "express";
import pool from "./database.js";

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
  console.log("Acesso permitido!");
  if (autorizado !== true) {
    return res.status(403).json({ erro: "Acesso negado!" });
  }

  next();
}
app.get("/tarefas", VerificandoAcesso, async (req, res) => {
  const pagina = Number(req.query.pagina ?? 1); //recebe o parametro dps de "?" na URL no caso a pagina
  const limite = Number(req.query.limite ?? 10); //recebe o parametro dps de "?" na URL no caso o limite

  if (pagina < 1 || !Number.isInteger(pagina)) {
    return res.status(400).json({ erro: "Dados inválidos!" });
  }

  if (!Number.isInteger(limite) || limite > 50 || limite <= 0) {
    return res.status(400).json({ erro: "Dados inválidos!" });
  }

  const offset = (pagina - 1) * limite;

  const [tarefas] = await pool.query(
    "SELECT * FROM tarefas ORDER BY id ASC LIMIT ? OFFSET ?",
    [limite, offset],
  );

  const [contagem] = await pool.query("SELECT COUNT(*) AS total FROM tarefas");
  const totalTarefas = contagem[0].total;
  const totalPaginas = Math.ceil(totalTarefas / limite);

  return res.json({
    paginaAtual: pagina,
    limite,
    totalTarefas,
    totalPaginas,
    tarefas,
  });
});

app.post(
  "/tarefas",
  (req, res, next) => {
    console.log("Alguém está tentando criar uma tarefa!");
    next();
  },
  async (req, res, next) => {
    try {
      const { titulo } = req.body;

      if (typeof titulo !== "string" || titulo.trim() === "") {
        return res.status(400).json({ erro: "o Campo titulo é obrigatório!" });
      }

      const [resultado] = await pool.query(
        "INSERT INTO tarefas(titulo, concluido) VALUES(?, ?)",
        [titulo, false],
      );
      const id = resultado.insertId;
      const novatarefa = { id, titulo, concluido: false };

      console.log("Tarefa Cadastrada com Sucesso!");
      return res.status(201).json(novatarefa); //envia a resposta para o servidor
    } catch (erro) {
      return next(new "Falha ao salvar tarefa!"());
    }
  },
);

app.get("/tarefas/:id", async (req, res) => {
  const id = req.params.id;
  const [resultado] = await pool.query("SELECT * FROM tarefas WHERE id = ?", [
    id,
  ]);

  if (resultado.length === 0) {
    return res.status(404).json({ erro: "Tarefa não encontrada!" });
  }
  return res.status(200).json(resultado[0]);
});

app.put("/tarefas/:id", async (req, res) => {
  const id = req.params.id;
  const [tarefa] = await pool.query("SELECT * FROM tarefas WHERE id = ?", [id]); // selecione a tarefa onde o id for igual o da url
  if (tarefa.length === 0) {
    // se o array que retornar for vazio essa tarefa nao existe!
    return res.status(404).json({ erro: "Essa tarefa não existe!" });
  }
  const { titulo } = req.body; //titulo recebe o corpo da requisição
  if (typeof titulo !== "string" || titulo.trim() === "") {
    return res.status(400).json({ erro: "O campo título é obrigatório" });
  }
  await pool.query(
    "UPDATE tarefas SET titulo = ? WHERE id = ?", //atualize da tabela tarefas o titulo onde id for igual ao da url
    [titulo, id],
  );
  const [tarefaAtualizada] = await pool.query(
    //selecione a tarefa atualizada com base no mesmo id
    "SELECT * FROM tarefas WHERE id = ?",
    [id],
  );
  return res.status(200).json(tarefaAtualizada[0]); // retorne ela ao cliente, como é um array vc precisa setar a posição dessa tarefa
});

app.delete("/tarefas/:id", VerificandoAcesso, async (req, res) => {
  const id = req.params.id;

  const [resultado] = await pool.execute("DELETE FROM tarefas WHERE id = ?", [
    id,
  ]);
  if (resultado.affectedRows === 0) {
    return res.status(404).json({ erro: "Tarefa não encontrada!" });
  }

  return res
    .status(200)
    .json({ mensagem: "Sua tarfa foi excluída com sucesso!" });
});

app.patch("/tarefas/:id", async (req, res) => {
  const id = req.params.id; //passa o parametro depois da segunda barra da url (ID)
  const [tarefa] = await pool.query("SELECT * FROM tarefas WHERE id = ?", [id]); // selecione a tarefa onde o id for igual o da url

  if (tarefa.length === 0) {
    //se o array tarefa for igual 0 a tarefa não existe
    return res.status(404).json({ erro: "Essa tarefa não existe!" });
  }
  const { concluido } = req.body; //concluido recebe o corpo da requisição
  if (typeof concluido !== "boolean") {
    return res.status(400).json({
      erro: "o campo concluido precisa ser preenchido com 'TRUE' ou 'FALSE'",
    });
  }
  await pool.query("UPDATE tarefas SET concluido = ? WHERE id = ?", [
    concluido,
    id,
  ]);

  const [tarefaAtualizada] = await pool.query(
    "SELECT * FROM tarefas WHERE id = ?",
    [id],
  );
  return res.status(200).json(tarefaAtualizada);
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
