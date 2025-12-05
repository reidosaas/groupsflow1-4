-- CRIAR PRIMEIRO USUÁRIO ADMIN
-- Execute este SQL no Supabase SQL Editor do NOVO projeto

-- IMPORTANTE: Substitua os valores abaixo:
-- - 'seu-email@exemplo.com' pelo seu email
-- - 'sua-senha-aqui' pela senha que você quer usar (mínimo 6 caracteres)
-- - 'Seu Nome' pelo seu nome
-- - '11999999999' pelo seu WhatsApp

DO $$
DECLARE
  new_user_id UUID;
BEGIN
  -- Gerar UUID
  new_user_id := gen_random_uuid();

  -- Criar usuário no auth.users
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, recovery_sent_at, last_sign_in_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    new_user_id,
    'authenticated',
    'authenticated',
    'seu-email@exemplo.com',  -- SUBSTITUA AQUI
    crypt('sua-senha-aqui', gen_salt('bf')),  -- SUBSTITUA AQUI
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('nome', 'Seu Nome', 'whatsapp', '11999999999'),  -- SUBSTITUA AQUI
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
  );

  -- Criar perfil como ADMIN
  INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
  VALUES (
    new_user_id,
    'seu-email@exemplo.com',  -- SUBSTITUA AQUI
    'Seu Nome',  -- SUBSTITUA AQUI
    '11999999999',  -- SUBSTITUA AQUI
    'admin',  -- JÁ CRIANDO COMO ADMIN
    'active'
  );

  RAISE NOTICE 'Usuário admin criado com sucesso! ID: %', new_user_id;
END $$;

-- Verificar se foi criado
SELECT id, email, nome, role, status FROM user_profiles;
