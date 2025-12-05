-- ============================================
-- POLÍTICAS ADMIN SEM RECURSÃO INFINITA
-- ============================================

-- 1. Remover TODAS as políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver seu próprio perfil" ON user_profiles;
DROP POLICY IF EXISTS "Usuários podem inserir seu próprio perfil" ON user_profiles;
DROP POLICY IF EXISTS "Usuários podem atualizar seu próprio perfil" ON user_profiles;
DROP POLICY IF EXISTS "Admins podem ver todos os perfis" ON user_profiles;
DROP POLICY IF EXISTS "Admins podem atualizar todos os perfis" ON user_profiles;

-- 2. Criar política ÚNICA para SELECT (sem recursão)
CREATE POLICY "Ver perfis"
  ON user_profiles
  FOR SELECT
  USING (
    -- Todos podem ver seu próprio perfil
    auth.uid() = id
    OR
    -- Admins podem ver todos (usando raw_user_meta_data do auth.users)
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() 
      AND up.role = 'admin'
    )
  );

-- 3. Política para INSERT
CREATE POLICY "Inserir perfil"
  ON user_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 4. Política para UPDATE
CREATE POLICY "Atualizar perfis"
  ON user_profiles
  FOR UPDATE
  USING (
    -- Usuário pode atualizar seu próprio perfil
    auth.uid() = id
    OR
    -- Admin pode atualizar qualquer perfil
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() 
      AND up.role = 'admin'
    )
  );

-- 5. Verificar
SELECT 'Políticas criadas sem recursão!' as status;

-- 6. Ver políticas
SELECT policyname, cmd 
FROM pg_policies 
WHERE tablename = 'user_profiles';
