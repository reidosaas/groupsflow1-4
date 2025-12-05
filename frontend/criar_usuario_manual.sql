-- CRIAR USUÁRIO MANUALMENTE VIA SQL
-- Substitua os valores abaixo pelos dados do usuário

-- 1. Gerar um UUID para o usuário
-- Copie o UUID gerado e use nas próximas queries
SELECT gen_random_uuid() as novo_user_id;

-- 2. Criar usuário no auth.users
-- SUBSTITUA OS VALORES:
-- - 'SEU_UUID_AQUI' pelo UUID gerado acima
-- - 'email@exemplo.com' pelo email do usuário
-- - 'senha123' pela senha desejada
-- - 'Nome do Usuario' pelo nome
-- - '11999999999' pelo WhatsApp

INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'SEU_UUID_AQUI'::uuid,
  'authenticated',
  'authenticated',
  'email@exemplo.com',
  crypt('senha123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  jsonb_build_object('nome', 'Nome do Usuario', 'whatsapp', '11999999999'),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);

-- 3. Criar perfil do usuário
INSERT INTO user_profiles (
  id,
  email,
  nome,
  whatsapp,
  role,
  status
) VALUES (
  'SEU_UUID_AQUI'::uuid,
  'email@exemplo.com',
  'Nome do Usuario',
  '11999999999',
  'user',  -- ou 'admin' para administrador
  'active'
);

-- EXEMPLO COMPLETO:
-- Passo 1: Gerar UUID
SELECT gen_random_uuid() as novo_user_id;
-- Resultado exemplo: 123e4567-e89b-12d3-a456-426614174000

-- Passo 2 e 3: Criar usuário (substitua o UUID)
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, recovery_sent_at, last_sign_in_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '123e4567-e89b-12d3-a456-426614174000'::uuid,
  'authenticated', 'authenticated', 'diego@teste.com',
  crypt('senha123', gen_salt('bf')), NOW(), NOW(), NOW(),
  '{"provider":"email","providers":["email"]}',
  jsonb_build_object('nome', 'Diego', 'whatsapp', '11999999999'),
  NOW(), NOW(), '', '', '', ''
);

INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
VALUES (
  '123e4567-e89b-12d3-a456-426614174000'::uuid,
  'diego@teste.com', 'Diego', '11999999999', 'user', 'active'
);
