-- Script para limpar email específico
-- ATENÇÃO: Execute com cuidado!

-- 1. Verificar se o email existe em auth.users
SELECT 
  id, 
  email, 
  created_at,
  email_confirmed_at
FROM auth.users 
WHERE email = 'doapazimrdoao@gmail.com';

-- 2. Verificar se o email existe em user_profiles
SELECT 
  id, 
  email, 
  nome,
  created_at
FROM user_profiles 
WHERE email = 'doapazimrdoao@gmail.com';

-- 3. DELETAR o email de ambas as tabelas
-- Descomente as linhas abaixo para executar:

DELETE FROM user_profiles WHERE email = 'doapazimrdoao@gmail.com';
DELETE FROM auth.users WHERE email = 'doapazimrdoao@gmail.com';

-- 4. Verificar se foi deletado
SELECT COUNT(*) as total FROM auth.users WHERE email = 'doapazimrdoao@gmail.com';
SELECT COUNT(*) as total FROM user_profiles WHERE email = 'doapazimrdoao@gmail.com';

-- Deve retornar 0 em ambos
