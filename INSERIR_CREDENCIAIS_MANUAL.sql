-- ============================================
-- INSERIR CREDENCIAIS MANUALMENTE NO SUPABASE
-- ============================================

-- PASSO 1: Verificar seu user_id
-- Execute esta query primeiro para pegar seu ID:
SELECT id, email FROM auth.users;

-- PASSO 2: Copie o ID do usuário que você quer configurar

-- PASSO 3: Insira as credenciais (substitua 'SEU_USER_ID_AQUI' pelo ID copiado)
INSERT INTO credenciais_uazapi (user_id, uazapi_url, uazapi_token)
VALUES (
  'SEU_USER_ID_AQUI'::uuid,  -- ⚠️ SUBSTITUA PELO SEU USER_ID
  'https://free.uazapi.com',
  'dbaef0e0-8-b1-a0dc-a911-6b2b2a7f92ee'
)
ON CONFLICT (user_id) 
DO UPDATE SET 
  uazapi_url = EXCLUDED.uazapi_url,
  uazapi_token = EXCLUDED.uazapi_token,
  updated_at = NOW();

-- PASSO 4: Verificar se foi inserido
SELECT * FROM credenciais_uazapi;

-- ============================================
-- EXEMPLO COMPLETO (substitua o UUID)
-- ============================================

-- Se seu user_id for: 12345678-1234-1234-1234-123456789abc
-- Execute:

/*
INSERT INTO credenciais_uazapi (user_id, uazapi_url, uazapi_token)
VALUES (
  '12345678-1234-1234-1234-123456789abc'::uuid,
  'https://free.uazapi.com',
  'dbaef0e0-8-b1-a0dc-a911-6b2b2a7f92ee'
)
ON CONFLICT (user_id) 
DO UPDATE SET 
  uazapi_url = EXCLUDED.uazapi_url,
  uazapi_token = EXCLUDED.uazapi_token,
  updated_at = NOW();
*/

-- ============================================
-- VERIFICAR POLÍTICAS RLS
-- ============================================

-- Se der erro de RLS, verifique as políticas:
SELECT * FROM pg_policies WHERE tablename = 'credenciais_uazapi';

-- Se necessário, recrie as políticas:
DROP POLICY IF EXISTS "Usuários podem ver suas credenciais" ON credenciais_uazapi;
DROP POLICY IF EXISTS "Usuários podem inserir suas credenciais" ON credenciais_uazapi;
DROP POLICY IF EXISTS "Usuários podem atualizar suas credenciais" ON credenciais_uazapi;

CREATE POLICY "Usuários podem ver suas credenciais"
  ON credenciais_uazapi
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir suas credenciais"
  ON credenciais_uazapi
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas credenciais"
  ON credenciais_uazapi
  FOR UPDATE
  USING (auth.uid() = user_id);
