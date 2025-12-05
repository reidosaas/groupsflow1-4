# 🔧 Resolver Erro: Email Já Cadastrado

## Problema
Ao tentar criar um usuário, aparece o erro "Email já cadastrado (violação de unicidade)" mesmo que o email não apareça na lista de usuários.

## Solução Rápida

### Passo 1: Abrir Supabase SQL Editor
1. Acesse seu projeto no Supabase
2. Vá em **SQL Editor** (menu lateral)
3. Clique em **New Query**

### Passo 2: Executar SQL de Limpeza

Copie e cole este SQL (substitua o email pelo que está dando erro):

```sql
-- Deletar email específico
DELETE FROM user_profiles WHERE email = 'doapazimrdoao@gmail.com';
DELETE FROM auth.users WHERE email = 'doapazimrdoao@gmail.com';

-- Verificar se foi deletado (deve retornar 0)
SELECT COUNT(*) FROM auth.users WHERE email = 'doapazimrdoao@gmail.com';
SELECT COUNT(*) FROM user_profiles WHERE email = 'doapazimrdoao@gmail.com';
```

### Passo 3: Tentar Criar Novamente
Volte ao frontend e tente criar o usuário novamente.

## Alternativa: Usar Outro Email

Se não quiser deletar, simplesmente use outro email para criar o usuário.

## Por Que Isso Acontece?

Pode acontecer quando:
- Você tentou criar o usuário antes e deu erro parcial
- O usuário foi criado em `auth.users` mas não em `user_profiles`
- Houve um erro no meio do processo de criação

## Prevenção

A partir de agora, o sistema verifica se o email existe antes de tentar criar, mostrando uma mensagem mais clara.

## SQL Genérico para Qualquer Email

```sql
-- Substitua SEU_EMAIL_AQUI pelo email que deseja limpar
DELETE FROM user_profiles WHERE email = 'SEU_EMAIL_AQUI';
DELETE FROM auth.users WHERE email = 'SEU_EMAIL_AQUI';
```

## Ver Todos os Emails Cadastrados

```sql
-- Ver todos os emails em auth.users
SELECT id, email, created_at FROM auth.users ORDER BY created_at DESC;

-- Ver todos os emails em user_profiles
SELECT id, email, nome FROM user_profiles ORDER BY created_at DESC;
```
