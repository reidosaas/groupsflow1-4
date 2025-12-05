# 🔧 Configurar Criação de Usuários pelo Admin

## Passo 1: Executar SQL no Supabase

1. Acesse o Supabase Dashboard
2. Vá em **SQL Editor**
3. Clique em **New Query**
4. Copie e cole o conteúdo do arquivo: `frontend/supabase_create_user_function.sql`
5. Clique em **Run** (ou pressione Ctrl+Enter)

## Passo 2: Verificar a Função

Execute este SQL para verificar se a função foi criada:

```sql
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_name = 'create_user_by_admin';
```

Deve retornar uma linha com o nome da função.

## Passo 3: Testar no Frontend

1. Faça login como administrador
2. Vá em **Gerenciar Usuários**
3. Clique em **➕ Criar Novo Usuário**
4. Preencha os dados:
   - Nome Completo
   - Email
   - WhatsApp
   - Senha (mínimo 6 caracteres)
   - Tipo de Usuário (Usuário ou Administrador)
5. Clique em **✅ Criar Usuário**

## Como Funciona

A função `create_user_by_admin`:
- Verifica se quem está criando é admin
- Cria o usuário na tabela `auth.users` do Supabase
- Cria o perfil na tabela `user_profiles`
- Retorna sucesso ou erro

## Segurança

- Apenas administradores podem criar usuários
- A senha é criptografada automaticamente
- O email deve ser único no sistema

## Troubleshooting

### Erro: "Apenas administradores podem criar usuários"
- Verifique se você está logado como admin
- Confirme que seu `role` na tabela `user_profiles` é 'admin'

### Erro: "Email já cadastrado"

**Passo 1: Verificar se o email realmente existe**

Execute o SQL de verificação (`frontend/supabase_verificar_emails.sql`) no Supabase SQL Editor para ver todos os emails cadastrados.

**Passo 2: Se o email não aparecer mas o erro persiste**

Pode haver um registro "fantasma" na tabela `auth.users`. Para limpar:

```sql
-- Verificar emails em auth.users
SELECT id, email FROM auth.users WHERE email = 'seuemail@exemplo.com';

-- Se encontrar, deletar (CUIDADO!)
DELETE FROM auth.users WHERE email = 'seuemail@exemplo.com';
DELETE FROM user_profiles WHERE email = 'seuemail@exemplo.com';
```

**Passo 3: Recriar a função**

Execute novamente o SQL do arquivo `frontend/supabase_create_user_function.sql` para atualizar a função com melhor tratamento de erros.

### Erro: "function create_user_by_admin does not exist"
- Execute o SQL do Passo 1 novamente
- Verifique se não há erros na execução

### Erro: "permission denied for table auth.users"
- A função precisa ter `SECURITY DEFINER`
- Verifique se você tem permissões de admin no Supabase
