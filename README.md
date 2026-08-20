# API de Autenticação de Usuários

API simples em Node.js + Express + PostgreSQL com:

- Cadastro público
- Login público
- Senhas protegidas com bcrypt
- Autenticação com JWT
- Alteração protegida por token
- Exclusão protegida por token
- Variáveis sensíveis no `.env`

## 1. Instalar

```bash
npm install
```

## 2. Configurar banco

Crie um banco PostgreSQL chamado `usuarios`.

Depois execute:

```text
database/schema.sql
```

## 3. Configurar ambiente

Copie:

```text
.env.example
```

para:

```text
.env
```

Preencha os dados do PostgreSQL e altere `JWT_SECRET`.

## 4. Executar

```bash
npm run dev
```

ou:

```bash
npm start
```

## 5. Testar

### Cadastro

POST `/usuarios`

```json
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "123456"
}
```

### Login

POST `/usuarios/login`

```json
{
  "email": "joao@email.com",
  "senha": "123456"
}
```

A resposta terá um `token`.

### Alterar

PUT `/usuarios/1`

Header:

```text
Authorization: Bearer SEU_TOKEN
```

Body:

```json
{
  "nome": "João da Silva",
  "ativo": true
}
```

Também é possível alterar a senha:

```json
{
  "senha": "novaSenha123"
}
```

### Excluir

DELETE `/usuarios/1`

Header:

```text
Authorization: Bearer SEU_TOKEN
```

## Observação

O token deve ser enviado no formato:

```text
Authorization: Bearer TOKEN
```

Nunca coloque o JWT_SECRET ou a senha do banco diretamente no código.
