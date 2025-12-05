-- ============================================
-- SINCRONIZAR USUÁRIOS DO AUTH COM USER_PROFILES
-- ============================================

-- 1. Ver usuários que estão no auth mas não têm perfil
SELECT 
  u.id,
  u.email,
  u.created_at,
  'SEM PERFIL' as status
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.id
WHERE up.id IS NULL;

-- 2. Criar perfis para usuários sem perfil
INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
SELECT 
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'nome', split_part(u.email, '@', 1)) as nome,
  COALESCE(u.raw_user_meta_data->>'whatsapp', '') as whatsapp,
  'user' as role,
  'active' as status
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.id
WHERE up.id IS NULL;

-- 3. Verificar quantos perfis foram criados
SELECT 'Perfis sincronizados com sucesso!' as status;

-- 4. Ver todos os perfis agora
SELECT 
  up.id,
  up.email,
  up.nome,
  up.role,
  up.status,
  up.created_at
FROM user_profiles up
ORDER BY up.created_at DESC;

-- 5. Contar usuários
SELECT 
  COUNT(*) as total_auth_users
FROM auth.users;

SELECT 
  COUNT(*) as total_profiles
FROM user_profiles;
