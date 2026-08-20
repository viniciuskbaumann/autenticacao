const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

function buildJsonPool() {
    const dataDir = path.join(__dirname, "..", "data");
    const dataFile = path.join(dataDir, "usuarios.json");

    fs.mkdirSync(dataDir, { recursive: true });

    if (!fs.existsSync(dataFile)) {
        fs.writeFileSync(dataFile, "[]", "utf8");
    }

    const readUsuarios = () => {
        const conteudo = fs.readFileSync(dataFile, "utf8") || "[]";
        try {
            const dados = JSON.parse(conteudo);
            return Array.isArray(dados) ? dados : [];
        } catch {
            return [];
        }
    };

    const writeUsuarios = (usuarios) => {
        fs.writeFileSync(dataFile, JSON.stringify(usuarios, null, 2), "utf8");
    };

    const normalizarUsuario = (usuario) => ({
        id: Number(usuario.id),
        nome: usuario.nome,
        email: usuario.email,
        senha: usuario.senha,
        ativo: usuario.ativo !== false,
        created_at: usuario.created_at || new Date().toISOString(),
        updated_at: usuario.updated_at || new Date().toISOString()
    });

    return {
        async query(sql, params = []) {
            const query = String(sql).trim();
            const comando = query.toUpperCase();
            const usuarios = readUsuarios();

            if (comando.startsWith("INSERT INTO USUARIOS")) {
                const nome = params[0];
                const email = params[1];
                const senha = params[2];
                const agora = new Date().toISOString();
                const id = usuarios.length ? Math.max(...usuarios.map((u) => Number(u.id))) + 1 : 1;
                const usuario = normalizarUsuario({
                    id,
                    nome,
                    email,
                    senha,
                    ativo: true,
                    created_at: agora,
                    updated_at: agora
                });

                usuarios.push(usuario);
                writeUsuarios(usuarios);

                return {
                    rows: [{
                        id: usuario.id,
                        nome: usuario.nome,
                        email: usuario.email,
                        ativo: usuario.ativo,
                        created_at: usuario.created_at,
                        updated_at: usuario.updated_at
                    }],
                    rowCount: 1
                };
            }

            if (comando.includes("FROM USUARIOS WHERE EMAIL =")) {
                const email = params[0];
                const usuario = usuarios.find((item) => item.email === email);
                return {
                    rows: usuario ? [{ ...normalizarUsuario(usuario) }] : [],
                    rowCount: usuario ? 1 : 0
                };
            }

            if (comando.includes("FROM USUARIOS WHERE ID =")) {
                const id = Number(params[0]);
                const usuario = usuarios.find((item) => Number(item.id) === id);
                return {
                    rows: usuario ? [{
                        id: Number(usuario.id),
                        nome: usuario.nome,
                        email: usuario.email,
                        ativo: usuario.ativo,
                        created_at: usuario.created_at,
                        updated_at: usuario.updated_at
                    }] : [],
                    rowCount: usuario ? 1 : 0
                };
            }

            if (comando.startsWith("SELECT ID, NOME, EMAIL, ATIVO, CREATED_AT, UPDATED_AT FROM USUARIOS ORDER BY ID")) {
                return {
                    rows: usuarios.map((usuario) => ({
                        id: Number(usuario.id),
                        nome: usuario.nome,
                        email: usuario.email,
                        ativo: usuario.ativo,
                        created_at: usuario.created_at,
                        updated_at: usuario.updated_at
                    })),
                    rowCount: usuarios.length
                };
            }

            if (comando.startsWith("UPDATE USUARIOS SET NOME = COALESCE")) {
                const id = Number(params[3]);
                const index = usuarios.findIndex((item) => Number(item.id) === id);

                if (index === -1) {
                    return { rows: [], rowCount: 0 };
                }

                usuarios[index].nome = params[0] ?? usuarios[index].nome;
                usuarios[index].email = params[1] ?? usuarios[index].email;
                usuarios[index].ativo = params[2] ?? usuarios[index].ativo;
                usuarios[index].updated_at = new Date().toISOString();
                writeUsuarios(usuarios);

                const atual = normalizarUsuario(usuarios[index]);
                return {
                    rows: [{
                        id: atual.id,
                        nome: atual.nome,
                        email: atual.email,
                        ativo: atual.ativo,
                        created_at: atual.created_at,
                        updated_at: atual.updated_at
                    }],
                    rowCount: 1
                };
            }

            if (comando.startsWith("UPDATE USUARIOS SET SENHA =")) {
                const id = Number(params[1]);
                const index = usuarios.findIndex((item) => Number(item.id) === id);

                if (index === -1) {
                    return { rows: [], rowCount: 0 };
                }

                usuarios[index].senha = params[0];
                usuarios[index].updated_at = new Date().toISOString();
                writeUsuarios(usuarios);

                const atual = normalizarUsuario(usuarios[index]);
                return {
                    rows: [{
                        id: atual.id,
                        nome: atual.nome,
                        email: atual.email,
                        ativo: atual.ativo,
                        created_at: atual.created_at,
                        updated_at: atual.updated_at
                    }],
                    rowCount: 1
                };
            }

            if (comando.startsWith("DELETE FROM USUARIOS")) {
                const id = Number(params[0]);
                const index = usuarios.findIndex((item) => Number(item.id) === id);

                if (index === -1) {
                    return { rows: [], rowCount: 0 };
                }

                const [removido] = usuarios.splice(index, 1);
                writeUsuarios(usuarios);
                return { rows: [{ id: Number(removido.id) }], rowCount: 1 };
            }

            if (comando.startsWith("SELECT ID, NOME, EMAIL, SENHA, ATIVO, CREATED_AT, UPDATED_AT FROM USUARIOS")) {
                const email = params[0];
                const usuario = usuarios.find((item) => item.email === email);
                return {
                    rows: usuario ? [{ ...normalizarUsuario(usuario) }] : [],
                    rowCount: usuario ? 1 : 0
                };
            }

            return { rows: [], rowCount: 0 };
        }
    };
}

const shouldUsePostgres = Boolean(
    process.env.DB_HOST &&
    process.env.DB_NAME &&
    process.env.DB_USER
);

const pool = shouldUsePostgres
    ? new Pool({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false
    })
    : buildJsonPool();

module.exports = pool;
