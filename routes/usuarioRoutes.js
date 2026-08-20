const express = require("express");

const UsuarioController = require("../controllers/usuarioController");
const autenticar = require("../middleware/authMiddleware");

const router = express.Router();

// Rotas públicas
router.post("/", UsuarioController.cadastrar);
router.post("/login", UsuarioController.login);

// Listagem
router.get("/", UsuarioController.listar);
router.get("/:id", UsuarioController.buscarPorId);

// Rotas protegidas
router.put("/:id", autenticar, UsuarioController.atualizar);
router.delete("/:id", autenticar, UsuarioController.excluir);

module.exports = router;
