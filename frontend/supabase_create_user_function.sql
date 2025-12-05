-- Função para criar usuário (Admin)
-- Execute este SQL no Supabase SQL Editor

-- Criar função para criar usuário via RPC
CREATE OR REPLACE FUNCTION create_user_by_admin(
  user_email TEXT,
  user_password TEXT,
  user_nome TEXT,
  user_whatsapp TEXT,
  user_role TEXT DEFAULT 'user'
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_user_id UUID;
  result JSON;
  email_exists BOOLEAN;
BEGIN
  -- Verificar se o usuário atual é admin
  IF NOT EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Apenas administradores podem criar usuários';
  END IF;

  -- Verificar se o email já existe em auth.users
  SELECT EXISTS(
    SELECT 1 FROM auth.users WHERE email = user_email
  ) INTO email_exists;

  IF email_exists THEN
    RAISE EXCEPTION 'Email já cadastrado no sistema';
  END IF;

  -- Verificar se o email já existe em user_profiles
  SELECT EXISTS(
    SELECT 1 FROM user_profiles WHERE email = user_email
  ) INTO email_exists;

  IF email_exists THEN
    RAISE EXCEPTION 'Email já cadastrado nos perfis';
  END IF;

  -- LIMPEZA DE USUÁRIO ÓRFÃO (ZOMBIE USER)
  -- Se o email existe em auth.users mas não em user_profiles (verificado acima),
  -- então é um estado inconsistente. Vamos limpar o usuário do auth.users
  -- para permitir a recriação correta.
  DELETE FROM auth.users WHERE email = user_email;

  -- Gerar novo UUID
  new_user_id := gen_random_uuid();

  -- Criar usuário no auth.users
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
    new_user_id,
    'authenticated',
    'authenticated',
    user_email,
    crypt(user_password, gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('nome', user_nome, 'whatsapp', user_whatsapp),
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
  );

  -- Criar perfil do usuário
  INSERT INTO user_profiles (
    id,
    email,
    nome,
    whatsapp,
    role,
    status
  ) VALUES (
    new_user_id,
    user_email,
    user_nome,
    user_whatsapp,
    user_role,
    'active'
  );

  -- Retornar resultado
  result := json_build_object(
    'success', true,
    'user_id', new_user_id,
    'message', 'Usuário criado com sucesso'
  );

  RETURN result;

EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'Email já cadastrado (violação de unicidade)';
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Erro ao criar usuário: %', SQLERRM;
END;
$$;
