-- ============================================
-- CORRIGIR POLÍTICAS DA TABELA credenciais_uazapi
-- ============================================

-- 1. Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver suas credenciais" ON credenciais_uazapi;
DROP POLICY IF EXISTS "Usuários podem inserir suas credenciais" ON credenciais_uazapi;
DROP POLICY IF EXISTS "Usuários podem atualizar suas credenciais" ON credenciais_uazapi;

-- 2. Criar políticas simples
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

-- 3. Verificar
SELECT 'Políticas de credenciais corrigidas!' as status;

-- 4. Ver políticas
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE tablename = 'credenciais_uazapi';
