require("dotenv").config();

const express = require("express");
const usuarioRoutes = require("./routes/usuarioRoutes");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        mensagem: "API de usuários funcionando."
    });
});

app.use("/usuarios", usuarioRoutes);

app.use((req, res) => {
    res.status(404).json({
        erro: "Rota não encontrada."
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        erro: "Erro interno do servidor."
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
