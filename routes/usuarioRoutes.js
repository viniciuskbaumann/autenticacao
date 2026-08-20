const express = require("express");

const UsuarioController = require("../controllers/usuarioController");
const autenticar = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", UsuarioController.cadastrar);
router.post("/login", UsuarioController.login);

router.get("/me", autenticar, UsuarioController.me);
router.get("/", UsuarioController.listar);
router.get("/:id", UsuarioController.buscarPorId);

router.put("/:id", autenticar, UsuarioController.atualizar);
router.delete("/:id", autenticar, UsuarioController.excluir);

module.exports = router;
