-- Script para verificar e limpar emails duplicados
-- Execute no Supabase SQL Editor

-- 1. Verificar emails na tabela auth.users
SELECT 
  id,
  email,
  created_at,
  email_confirmed_at
FROM auth.users
ORDER BY created_at DESC;

-- 2. Verificar emails na tabela user_profiles
SELECT 
  id,
  email,
  nome,
  role,
  status,
  created_at
FROM user_profiles
ORDER BY created_at DESC;

-- 3. Verificar se há emails em auth.users que não estão em user_profiles
SELECT 
  u.id,
  u.email,
  u.created_at
FROM auth.users u
LEFT JOIN user_profiles p ON u.id = p.id
WHERE p.id IS NULL;

-- 4. CUIDADO: Deletar usuário específico por email (se necessário)
-- Descomente e substitua o email para usar:
-- DELETE FROM auth.users WHERE email = 'email@exemplo.com';
-- DELETE FROM user_profiles WHERE email = 'email@exemplo.com';

-- 5. Verificar total de usuários
SELECT 
  (SELECT COUNT(*) FROM auth.users) as total_auth_users,
  (SELECT COUNT(*) FROM user_profiles) as total_profiles;
