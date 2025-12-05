# 🔧 Corrigir Erro ao Criar Instância

## ❌ Erro Encontrado

```
Could not find the 'instance_name' column of 'credenciais_uazapi' in the schema cache
```

## 🎯 Causa

A coluna `instance_name` não existe na tabela `credenciais_uazapi` e as políticas RLS não permitem que admins criem credenciais para outros usuários.

## ✅ Solução

Execute o SQL abaixo no Supabase para adicionar a coluna e as políticas necessárias.

### Passo 1: Acessar SQL Editor

1. Acesse o Supabase Dashboard
2. Vá em **SQL Editor** (menu lateral esquerdo)
3. Clique em **New Query**

### Passo 2: Executar SQL

Cole e execute o seguinte SQL:

```sql
-- Adicionar coluna instance_name na tabela credenciais_uazapi
ALTER TABLE credenciais_uazapi 
ADD COLUMN IF NOT EXISTS instance_name TEXT;

-- Adicionar comentário na coluna
COMMENT ON COLUMN credenciais_uazapi.instance_name IS 'Nome identificador da instância WhatsApp';

-- Política: Admins podem inserir credenciais para qualquer usuário
CREATE POLICY "Admins podem inserir credenciais para usuários"
  ON credenciais_uazapi
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Política: Admins podem atualizar credenciais de qualquer usuário
CREATE POLICY "Admins podem atualizar credenciais de usuários"
  ON credenciais_uazapi
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Política: Admins podem ver todas as credenciais
CREATE POLICY "Admins podem ver todas as credenciais"
  ON credenciais_uazapi
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );
```

### Passo 3: Verificar

Execute este SQL para confirmar que a coluna foi criada:

```sql
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'credenciais_uazapi'
ORDER BY ordinal_position;
```

Você deve ver a coluna `instance_name` na lista.

### Passo 4: Verificar Políticas

Execute este SQL para ver todas as políticas:

```sql
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'credenciais_uazapi';
```

## 🎉 Resultado Esperado

Após executar o SQL:

✅ Coluna `instance_name` criada
✅ Admins podem criar instâncias para qualquer usuário
✅ Admins podem ver todas as credenciais
✅ Admins podem atualizar credenciais de qualquer usuário
✅ Usuários continuam podendo gerenciar suas próprias credenciais

## 🔄 Testar

1. Faça logout e login novamente no sistema
2. Vá em **Gerenciar Usuários**
3. Clique no botão **📱 Instância** de qualquer usuário
4. Preencha os dados e clique em **Criar Instância**
5. Deve funcionar sem erros!

## 📝 Estrutura Final da Tabela

```sql
credenciais_uazapi
├── id (UUID, PRIMARY KEY)
├── user_id (UUID, FOREIGN KEY → auth.users)
├── uazapi_url (TEXT, NOT NULL)
├── uazapi_token (TEXT, NOT NULL)
├── instance_name (TEXT) ← NOVA COLUNA
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

## ⚠️ Notas Importantes

- A coluna `instance_name` é opcional (pode ser NULL)
- Se não for fornecido, o sistema funcionará normalmente
- Recomendado sempre preencher para melhor organização
- Cada usuário pode ter apenas uma instância (UNIQUE constraint em user_id)

## 🚨 Se Ainda Houver Erro

### Erro: "Policy already exists"

Se alguma política já existir, você pode deletá-la primeiro:

```sql
-- Deletar políticas antigas (se necessário)
DROP POLICY IF EXISTS "Admins podem inserir credenciais para usuários" ON credenciais_uazapi;
DROP POLICY IF EXISTS "Admins podem atualizar credenciais de usuários" ON credenciais_uazapi;
DROP POLICY IF EXISTS "Admins podem ver todas as credenciais" ON credenciais_uazapi;
```

Depois execute novamente o SQL de criação das políticas.

### Erro: "Column already exists"

Isso é normal! O `IF NOT EXISTS` previne erro. Pode ignorar.

## 📊 Arquivo SQL Pronto

O arquivo completo está em: `frontend/supabase_add_instance_name.sql`

Você pode copiar e colar diretamente no SQL Editor do Supabase.

---

**Após executar o SQL, o botão de criar instância funcionará perfeitamente! 🎉**
