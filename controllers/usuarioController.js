const Usuario = require("../models/Usuario");
const UsuarioService = require("../services/usuarioService");

class UsuarioController {
    static async cadastrar(req, res) {
        try {
            const { nome, email, senha } = req.body;

            const usuario = await UsuarioService.cadastrar(
                nome,
                email,
                senha
            );

            return res.status(201).json({
                mensagem: "Usuário cadastrado com sucesso.",
                usuario
            });
        } catch (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    erro: "Email já cadastrado."
                });
            }

            return res.status(400).json({
                erro: error.message
            });
        }
    }

    static async login(req, res) {
        try {
            const { email, senha } = req.body;

            const resultado = await UsuarioService.login(email, senha);

            return res.status(200).json(resultado);
        } catch (error) {
            return res.status(401).json({
                erro: error.message
            });
        }
    }

    static async me(req, res) {
        try {
            const id = Number(req.usuario.id);
            const usuario = await Usuario.buscarPorId(id);

            if (!usuario) {
                return res.status(404).json({ erro: "Usuário não encontrado." });
            }

            return res.status(200).json(usuario);
        } catch (error) {
            return res.status(500).json({ erro: "Erro ao buscar usuário." });
        }
    }

    static async listar(req, res) {
        try {
            const usuarios = await Usuario.listar();

            return res.status(200).json(usuarios);
        } catch (error) {
            return res.status(500).json({
                erro: "Erro ao listar usuários."
            });
        }
    }

    static async buscarPorId(req, res) {
        try {
            const usuario = await Usuario.buscarPorId(req.params.id);

            if (!usuario) {
                return res.status(404).json({
                    erro: "Usuário não encontrado."
                });
            }

            return res.status(200).json(usuario);
        } catch (error) {
            return res.status(500).json({
                erro: "Erro ao buscar usuário."
            });
        }
    }

    static async atualizar(req, res) {
        try {
            const { nome, email, ativo, senha } = req.body;
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    erro: "ID inválido."
                });
            }

            if (nome !== undefined && (!nome || nome.length > 100)) {
                return res.status(400).json({
                    erro: "Nome inválido."
                });
            }

            if (email !== undefined) {
                if (email.length > 150 || !UsuarioService.validarEmail(email)) {
                    return res.status(400).json({
                        erro: "Email inválido."
                    });
                }
            }

            if (ativo !== undefined && typeof ativo !== "boolean") {
                return res.status(400).json({
                    erro: "O campo ativo deve ser booleano."
                });
            }

            if (senha !== undefined && (senha.length < 6 || senha.length > 72)) {
                return res.status(400).json({
                    erro: "A senha deve possuir entre 6 e 72 caracteres."
                });
            }

            const usuario = await Usuario.atualizar(
                id,
                nome?.trim(),
                email?.trim().toLowerCase(),
                ativo
            );

            if (!usuario) {
                return res.status(404).json({
                    erro: "Usuário não encontrado."
                });
            }

            if (senha !== undefined) {
                const bcrypt = require("bcrypt");
                const senhaHash = await bcrypt.hash(senha, 12);
                await Usuario.atualizarSenha(id, senhaHash);
            }

            const usuarioAtualizado = await Usuario.buscarPorId(id);

            return res.status(200).json({
                mensagem: "Usuário atualizado com sucesso.",
                usuario: usuarioAtualizado
            });
        } catch (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    erro: "Email já cadastrado."
                });
            }

            return res.status(400).json({
                erro: error.message
            });
        }
    }

    static async excluir(req, res) {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    erro: "ID inválido."
                });
            }

            const usuario = await Usuario.excluir(id);

            if (!usuario) {
                return res.status(404).json({
                    erro: "Usuário não encontrado."
                });
            }

            return res.status(200).json({
                mensagem: "Usuário excluído com sucesso."
            });
        } catch (error) {
            return res.status(500).json({
                erro: "Erro ao excluir usuário."
            });
        }
    }
}

module.exports = UsuarioController;
