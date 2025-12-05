# 🔧 Solução: Erro 500 ao Cadastrar Usuário

## ❌ Erro Atual
```
POST https://dcckwpfurmrfdmgujrql.supabase.co/auth/v1/signup 500 (Internal Server Error)
```

## 🔍 Causa
O Supabase está tentando executar um **trigger** que cria automaticamente o perfil do usuário na tabela `user_profiles`, mas:
- A função `create_user_profile()` não existe, OU
- O trigger `on_auth_user_created` não existe, OU
- A tabela `user_profiles` não existe

## ✅ Solução

### Passo 1: Verificar se a tabela user_profiles existe
No Supabase SQL Editor, execute:
```sql
SELECT * FROM user_profiles;
```

**Se der erro "relation user_profiles does not exist":**
- Execute o SQL completo: `MIGRACAO_SUPABASE_COMPLETA.sql`
- OU execute: `frontend/supabase_saas_usuarios.sql`

### Passo 2: Criar a função e o trigger
No Supabase SQL Editor, copie e cole o conteúdo do arquivo:
**`CORRIGIR_ERRO_CADASTRO_USUARIO.sql`**

E clique em **RUN**.

### Passo 3: Testar o cadastro
1. Volte ao sistema Groups Flow
2. Vá na tela de cadastro
3. Preencha os dados:
   - Nome: Teste
   - Email: teste@teste.com
   - WhatsApp: (11) 99999-9999
   - Senha: 123456
   - Confirmar Senha: 123456
4. Clique em "Criar Conta"
5. ✅ Deve funcionar!

## 🔍 Verificar se Funcionou

Após criar o usuário, execute no Supabase:
```sql
-- Ver usuários criados
SELECT id, email, created_at FROM auth.users;

-- Ver perfis criados
SELECT * FROM user_profiles;
```

Deve aparecer o usuário em ambas as tabelas.

## ⚠️ Problemas Comuns

### Erro: "relation user_profiles does not exist"
**Solução:** A tabela não foi criada. Execute:
```sql
-- Copie e cole TODO o conteúdo de:
-- frontend/supabase_saas_usuarios.sql
```

### Erro: "function create_user_profile() does not exist"
**Solução:** Execute o SQL de correção:
```sql
-- Copie e cole o conteúdo de:
-- CORRIGIR_ERRO_CADASTRO_USUARIO.sql
```

### Erro: "duplicate key value violates unique constraint"
**Causa:** Já existe um usuário com esse email.

**Solução:** Use outro email ou delete o usuário existente:
```sql
-- Ver usuários
SELECT id, email FROM auth.users;

-- Deletar usuário (substitua o ID)
DELETE FROM auth.users WHERE id = 'ID_DO_USUARIO';
```

## 📝 SQL Completo para Copiar

Se preferir, copie e cole este SQL completo:

```sql
-- Criar função
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'whatsapp', ''),
    'user',
    'active'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Criar trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();
```

## 🎯 Resultado Esperado

Após corrigir:
- ✅ Cadastro de usuário funciona
- ✅ Perfil é criado automaticamente em `user_profiles`
- ✅ Usuário pode fazer login
- ✅ Sistema funciona normalmente
