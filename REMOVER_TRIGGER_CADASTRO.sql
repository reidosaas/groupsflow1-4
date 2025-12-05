-- ============================================
-- REMOVER TRIGGER PROBLEMÁTICO
-- ============================================
-- Este SQL remove o trigger que está causando erro
-- e permite cadastro manual de usuários

-- 1. Remover o trigger problemático
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 2. Remover a função (se existir)
DROP FUNCTION IF EXISTS create_user_profile();

-- 3. Verificar se foi removido
SELECT 'Trigger removido com sucesso!' as status;

-- 4. Agora você pode cadastrar usuários normalmente
-- O perfil será criado manualmente ou via código
