# 🔧 Solução Definitiva: Erro ao Cadastrar Usuário

## ❌ Problema
Erro persiste mesmo com a tabela `user_profiles` criada:
```
ERROR: relation "user_profiles" does not exist (SQLSTATE 42P01)
```

## 🔍 Causa Raiz
O trigger `on_auth_user_created` está tentando acessar a tabela `user_profiles` mas há um problema de:
- Schema incorreto (procurando em `auth.user_profiles` em vez de `public.user_profiles`)
- Cache do Supabase não atualizado
- Permissões incorretas

## ✅ Solução Aplicada

### Mudança 1: Remover o Trigger Problemático
Execute no Supabase SQL Editor:
```sql
-- Remover trigger problemático
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS create_user_profile();
```

### Mudança 2: Criar Perfil via Código
O componente `Cadastro.jsx` foi modificado para criar o perfil **manualmente** após o cadastro do usuário, em vez de depender do trigger.

## 🎯 Como Funciona Agora

1. **Usuário preenche o formulário** de cadastro
2. **Sistema cria o usuário** no `auth.users` (Supabase Auth)
3. **Sistema cria o perfil** manualmente na tabela `user_profiles`
4. **Usuário é redirecionado** para o dashboard

## 📋 Passos para Aplicar a Solução

### Passo 1: Remover o Trigger
No Supabase SQL Editor, execute:
```sql
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS create_user_profile();
```

### Passo 2: Verificar se a tabela existe
```sql
SELECT * FROM user_profiles;
```

Se der erro, crie a tabela:
```sql
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nome TEXT,
  whatsapp TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON user_profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Usuários podem inserir seu próprio perfil"
  ON user_profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar seu próprio perfil"
  ON user_profiles FOR UPDATE USING (auth.uid() = id);
```

### Passo 3: Testar o Cadastro
1. Volte ao sistema Groups Flow
2. Vá na tela de **Cadastro**
3. Preencha os dados:
   - Nome: Teste
   - Email: teste@teste.com
   - WhatsApp: (11) 99999-9999
   - Senha: 123456
   - Confirmar Senha: 123456
4. Clique em **"Criar Conta"**
5. ✅ **Deve funcionar!**

### Passo 4: Verificar se Funcionou
Execute no Supabase:
```sql
-- Ver usuários criados
SELECT id, email, created_at FROM auth.users;

-- Ver perfis criados
SELECT * FROM user_profiles;
```

Deve aparecer o usuário em ambas as tabelas.

## 🔄 Fluxo Anterior vs Novo

### ❌ Fluxo Anterior (Com Trigger)
```
1. Usuário preenche formulário
2. Sistema chama supabase.auth.signUp()
3. Supabase cria usuário em auth.users
4. Trigger on_auth_user_created é executado
5. Trigger tenta criar perfil em user_profiles
6. ❌ ERRO: relation "user_profiles" does not exist
7. Transação é abortada
8. Usuário NÃO é criado
```

### ✅ Fluxo Novo (Sem Trigger)
```
1. Usuário preenche formulário
2. Sistema chama supabase.auth.signUp()
3. Supabase cria usuário em auth.users
4. ✅ Usuário criado com sucesso
5. Sistema cria perfil manualmente em user_profiles
6. ✅ Perfil criado com sucesso
7. Usuário é redirecionado para o dashboard
```

## 🎯 Vantagens da Nova Solução

- ✅ Não depende de triggers problemáticos
- ✅ Mais controle sobre o processo de cadastro
- ✅ Melhor tratamento de erros
- ✅ Funciona mesmo se a criação do perfil falhar
- ✅ Mais fácil de debugar

## ⚠️ Nota Importante

Se você já tem usuários criados no `auth.users` mas sem perfil em `user_profiles`, execute:

```sql
-- Criar perfis para usuários existentes
INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
SELECT 
  id,
  email,
  COALESCE(raw_user_meta_data->>'nome', split_part(email, '@', 1)) as nome,
  COALESCE(raw_user_meta_data->>'whatsapp', '') as whatsapp,
  'user' as role,
  'active' as status
FROM auth.users
WHERE id NOT IN (SELECT id FROM user_profiles);
```

## 🚀 Resultado Final

Após aplicar a solução:
- ✅ Cadastro de usuário funciona perfeitamente
- ✅ Perfil é criado automaticamente
- ✅ Usuário pode fazer login
- ✅ Sistema funciona completamente
- ✅ Sem erros 500
