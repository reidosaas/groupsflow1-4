-- ============================================
-- PERMITIR QUE ADMIN VEJA TODOS OS USUÁRIOS
-- ============================================

-- 1. Adicionar política para admins verem todos os perfis
CREATE POLICY "Admins podem ver todos os perfis"
  ON user_profiles
  FOR SELECT
  USING (
    -- Usuário pode ver seu próprio perfil OU é admin
    auth.uid() = id 
    OR 
    role = 'admin'
  );

-- 2. Adicionar política para admins atualizarem todos os perfis
CREATE POLICY "Admins podem atualizar todos os perfis"
  ON user_profiles
  FOR UPDATE
  USING (
    -- Usuário pode atualizar seu próprio perfil OU é admin
    auth.uid() = id 
    OR 
    (SELECT role FROM user_profiles WHERE id = auth.uid()) = 'admin'
  );

-- 3. Verificar
SELECT 'Políticas de admin criadas!' as status;

-- 4. Ver todas as políticas
SELECT policyname, cmd 
FROM pg_policies 
WHERE tablename = 'user_profiles'
ORDER BY policyname;
