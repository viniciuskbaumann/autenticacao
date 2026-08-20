const pool = require("../database/database");

class Usuario {
    static async criar(nome, email, senha) {
        const resultado = await pool.query(
            `INSERT INTO usuarios (nome, email, senha)
             VALUES ($1, $2, $3)
             RETURNING id, nome, email, ativo, created_at, updated_at`,
            [nome, email, senha]
        );

        return resultado.rows[0];
    }

    static async buscarPorEmail(email) {
        const resultado = await pool.query(
            `SELECT id, nome, email, senha, ativo, created_at, updated_at
             FROM usuarios
             WHERE email = $1`,
            [email]
        );

        return resultado.rows[0];
    }

    static async buscarPorId(id) {
        const resultado = await pool.query(
            `SELECT id, nome, email, ativo, created_at, updated_at
             FROM usuarios
             WHERE id = $1`,
            [id]
        );

        return resultado.rows[0];
    }

    static async listar() {
        const resultado = await pool.query(
            `SELECT id, nome, email, ativo, created_at, updated_at
             FROM usuarios
             ORDER BY id`
        );

        return resultado.rows;
    }

    static async atualizar(id, nome, email, ativo) {
        const resultado = await pool.query(
            `UPDATE usuarios
             SET
                nome = COALESCE($1, nome),
                email = COALESCE($2, email),
                ativo = COALESCE($3, ativo)
             WHERE id = $4
             RETURNING id, nome, email, ativo, created_at, updated_at`,
            [nome, email, ativo, id]
        );

        return resultado.rows[0];
    }

    static async atualizarSenha(id, senha) {
        const resultado = await pool.query(
            `UPDATE usuarios
             SET senha = $1
             WHERE id = $2
             RETURNING id, nome, email, ativo, created_at, updated_at`,
            [senha, id]
        );

        return resultado.rows[0];
    }

    static async excluir(id) {
        const resultado = await pool.query(
            `DELETE FROM usuarios
             WHERE id = $1
             RETURNING id`,
            [id]
        );

        return resultado.rows[0];
    }
}

module.exports = Usuario;
