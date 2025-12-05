# 🔧 Corrigir Todos os Erros RLS

## ❌ Erros Atuais

1. **"infinite recursion detected in policy for relation user_profiles"**
   - Causa: Políticas RLS com recursão infinita
   
2. **"Credenciais não configuradas"**
   - Causa: Você ainda não configurou suas credenciais de API

## ✅ Solução Completa

### Passo 1: Corrigir Políticas RLS

Execute no Supabase SQL Editor:

```sql
-- Corrigir user_profiles
DROP POLICY IF EXISTS "Usuários podem ver seu próprio perfil" ON user_profiles;
DROP POLICY IF EXISTS "Usuários podem atualizar seu próprio perfil" ON user_profiles;
DROP POLICY IF EXISTS "Admins podem ver todos os perfis" ON user_profiles;
DROP POLICY IF EXISTS "Admins podem atualizar todos os perfis" ON user_profiles;
DROP POLICY IF EXISTS "Usuários podem inserir seu próprio perfil" ON user_profiles;

CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON user_profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Usuários podem inserir seu próprio perfil"
  ON user_profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar seu próprio perfil"
  ON user_profiles FOR UPDATE USING (auth.uid() = id);

-- Corrigir credenciais_uazapi
DROP POLICY IF EXISTS "Usuários podem ver suas credenciais" ON credenciais_uazapi;
DROP POLICY IF EXISTS "Usuários podem inserir suas credenciais" ON credenciais_uazapi;
DROP POLICY IF EXISTS "Usuários podem atualizar suas credenciais" ON credenciais_uazapi;

CREATE POLICY "Usuários podem ver suas credenciais"
  ON credenciais_uazapi FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir suas credenciais"
  ON credenciais_uazapi FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas credenciais"
  ON credenciais_uazapi FOR UPDATE USING (auth.uid() = user_id);
```

### Passo 2: Recarregar o Sistema

1. Volte ao sistema Groups Flow
2. Recarregue a página (F5)
3. Faça login novamente

### Passo 3: Configurar Credenciais

1. Clique em **⚙️ Configurações** no menu lateral
2. Preencha:
   - Server URL: `https://topconversa.uazapi.com`
   - Instance Token: `fdff4b2-d974-42ce-a12c-8cbc1f7f00-f`
3. Clique em **"Salvar Configurações"**
4. Aguarde a mensagem de sucesso
5. A página vai recarregar

### Passo 4: Testar

1. Vá na aba **"Grupos"**
2. O sistema deve carregar os grupos
3. ✅ **Funcionando!**

## 🔍 Verificar se Funcionou

Execute no Supabase:

```sql
-- Ver políticas de user_profiles
SELECT policyname FROM pg_policies WHERE tablename = 'user_profiles';

-- Ver políticas de credenciais_uazapi
SELECT policyname FROM pg_policies WHERE tablename = 'credenciais_uazapi';

-- Ver suas credenciais
SELECT * FROM credenciais_uazapi WHERE user_id = auth.uid();
```

## 📝 O Que Foi Corrigido

### Problema da Recursão Infinita
As políticas antigas tinham uma condição que verificava se o usuário era admin consultando a própria tabela `user_profiles`, causando recursão infinita:

```sql
-- ❌ ERRADO (recursão infinita)
CREATE POLICY "Admins podem ver todos os perfis"
  ON user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles  -- ❌ Consulta a própria tabela!
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

Agora as políticas são simples e diretas:

```sql
-- ✅ CORRETO (sem recursão)
CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);  -- ✅ Apenas compara IDs
```

## 🎯 Resultado Esperado

Após executar os SQLs:
- ✅ Sem erro de recursão infinita
- ✅ Usuário consegue ver seu perfil
- ✅ Usuário consegue salvar credenciais
- ✅ Sistema carrega grupos
- ✅ Tudo funcionando!
