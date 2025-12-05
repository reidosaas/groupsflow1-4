# 🗄️ Setup Completo do Banco de Dados

## 📋 Problema
Ao tentar cadastrar usuário, aparece erro:
```
ERROR: relation "user_profiles" does not exist
```

## ✅ Solução: Executar SQLs na Ordem Correta

### Opção 1: SQL Completo (Recomendado)
Execute o arquivo **`MIGRACAO_SUPABASE_COMPLETA.sql`** que contém TODAS as tabelas necessárias.

### Opção 2: SQLs Individuais (Passo a Passo)

Execute os SQLs nesta ordem:

#### 1️⃣ Criar tabela user_profiles (OBRIGATÓRIO)
Arquivo: **`CRIAR_TABELA_USER_PROFILES.sql`**

Esta tabela é essencial para o cadastro funcionar.

#### 2️⃣ Criar tabela credenciais_uazapi (OBRIGATÓRIO)
Arquivo: **`CRIAR_TABELA_CREDENCIAIS_SIMPLES.sql`**

Esta tabela armazena as credenciais de API de cada usuário.

#### 3️⃣ Criar outras tabelas (Opcional)
- `frontend/supabase_agendamentos_add_imagem.sql` - Para agendamentos
- `frontend/supabase_biblioteca_arquivos.sql` - Para biblioteca de arquivos
- `backend/supabase_boas_vindas.sql` - Para mensagens de boas-vindas

## 🎯 Passo a Passo Detalhado

### Passo 1: Acessar o Supabase
1. Abra o **Supabase Dashboard**
2. Selecione seu projeto
3. Vá em **SQL Editor** (menu lateral)

### Passo 2: Executar SQL de user_profiles
1. Abra o arquivo **`CRIAR_TABELA_USER_PROFILES.sql`**
2. **Copie TODO o conteúdo**
3. **Cole no SQL Editor**
4. **Clique em RUN** (ou Ctrl+Enter)
5. Aguarde a mensagem: "Tabela user_profiles criada com sucesso!"

### Passo 3: Executar SQL de credenciais_uazapi
1. Abra o arquivo **`CRIAR_TABELA_CREDENCIAIS_SIMPLES.sql`**
2. **Copie TODO o conteúdo**
3. **Cole no SQL Editor**
4. **Clique em RUN**
5. Aguarde a mensagem: "Tabela criada com sucesso!"

### Passo 4: Verificar se as tabelas foram criadas
Execute no SQL Editor:
```sql
-- Ver todas as tabelas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

Deve aparecer:
- ✅ `user_profiles`
- ✅ `credenciais_uazapi`
- ✅ `agendamentos` (se executou o SQL)
- ✅ `arquivos_biblioteca` (se executou o SQL)
- ✅ `boas_vindas` (se executou o SQL)

### Passo 5: Testar o cadastro
1. Volte ao sistema Groups Flow
2. Vá na tela de **Cadastro**
3. Preencha os dados:
   - Nome: Seu Nome
   - Email: seu@email.com
   - WhatsApp: (11) 99999-9999
   - Senha: 123456
   - Confirmar Senha: 123456
4. Clique em **"Criar Conta"**
5. ✅ **Deve funcionar!**

### Passo 6: Verificar se o usuário foi criado
Execute no Supabase:
```sql
-- Ver usuários criados
SELECT id, email, created_at FROM auth.users;

-- Ver perfis criados
SELECT * FROM user_profiles;
```

Deve aparecer o usuário em ambas as tabelas.

## 🔍 Verificar Triggers e Funções

Execute para ver se os triggers foram criados:
```sql
-- Ver triggers
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
ORDER BY event_object_table;

-- Ver funções
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public'
ORDER BY routine_name;
```

Deve aparecer:
- ✅ Trigger: `on_auth_user_created` na tabela `auth.users`
- ✅ Função: `create_user_profile()`
- ✅ Função: `update_user_profiles_updated_at()`

## ⚠️ Problemas Comuns

### Erro: "permission denied for schema auth"
**Causa:** Você não tem permissão para criar triggers em `auth.users`.

**Solução:** Use o **SQL Editor do Supabase** (não o Table Editor). O SQL Editor tem permissões de admin.

### Erro: "duplicate key value violates unique constraint"
**Causa:** Já existe um usuário com esse email.

**Solução:** Use outro email ou delete o usuário:
```sql
-- Ver usuários
SELECT id, email FROM auth.users;

-- Deletar usuário (substitua o ID)
DELETE FROM auth.users WHERE email = 'email@exemplo.com';
```

### Erro: "function create_user_profile() does not exist"
**Causa:** A função não foi criada.

**Solução:** Execute novamente o SQL de criação da tabela user_profiles.

## 📝 Ordem de Execução dos SQLs

Para um setup completo, execute nesta ordem:

1. ✅ `CRIAR_TABELA_USER_PROFILES.sql` - Tabela de perfis
2. ✅ `CRIAR_TABELA_CREDENCIAIS_SIMPLES.sql` - Tabela de credenciais
3. ⚠️ `frontend/supabase_agendamentos_add_imagem.sql` - Agendamentos (opcional)
4. ⚠️ `frontend/supabase_biblioteca_arquivos.sql` - Biblioteca (opcional)
5. ⚠️ `backend/supabase_boas_vindas.sql` - Boas-vindas (opcional)

## 🎯 Resultado Esperado

Após executar os SQLs:
- ✅ Tabela `user_profiles` existe
- ✅ Tabela `credenciais_uazapi` existe
- ✅ Trigger `on_auth_user_created` criado
- ✅ Função `create_user_profile()` criada
- ✅ Cadastro de usuário funciona
- ✅ Login funciona
- ✅ Sistema funciona completamente

## 🚀 Alternativa: SQL Completo

Se preferir executar tudo de uma vez, use:
**`MIGRACAO_SUPABASE_COMPLETA.sql`**

Este arquivo contém TODAS as tabelas, funções, triggers e políticas necessárias.
