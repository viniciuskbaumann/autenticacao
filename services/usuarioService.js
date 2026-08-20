const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");

class UsuarioService {
    static validarEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    static async cadastrar(nome, email, senha) {
        if (!nome || !email || !senha) {
            throw new Error("Nome, email e senha são obrigatórios.");
        }

        if (nome.length > 100) {
            throw new Error("O nome deve possuir no máximo 100 caracteres.");
        }

        if (email.length > 150 || !this.validarEmail(email)) {
            throw new Error("Email inválido.");
        }

        if (senha.length < 6 || senha.length > 72) {
            throw new Error("A senha deve possuir entre 6 e 72 caracteres.");
        }

        const usuarioExistente = await Usuario.buscarPorEmail(email);

        if (usuarioExistente) {
            throw new Error("Email já cadastrado.");
        }

        const senhaHash = await bcrypt.hash(senha, 12);

        return Usuario.criar(nome.trim(), email.trim().toLowerCase(), senhaHash);
    }

    static async login(email, senha) {
        if (!email || !senha) {
            throw new Error("Email e senha são obrigatórios.");
        }

        const usuario = await Usuario.buscarPorEmail(
            email.trim().toLowerCase()
        );

        if (!usuario || !usuario.ativo) {
            throw new Error("Email ou senha inválidos.");
        }

        const senhaValida = await bcrypt.compare(senha, usuario.senha);

        if (!senhaValida) {
            throw new Error("Email ou senha inválidos.");
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                email: usuario.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "2h"
            }
        );

        return {
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                ativo: usuario.ativo
            }
        };
    }
}

module.exports = UsuarioService;
