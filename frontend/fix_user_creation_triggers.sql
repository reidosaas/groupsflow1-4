-- =========================================================
-- FIX: CORREÇÃO DE ERROS NA CRIAÇÃO DE USUÁRIOS
-- =========================================================
-- Execute este script no Supabase SQL Editor para corrigir:
-- 1. Erro "null value in column nome" no cadastro
-- 2. Conflito entre Trigger e Função Admin
-- 3. Limpeza de usuários "zumbis"

-- 1. Melhorar a função do Trigger para lidar com valores Nulos e Conflitos
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, nome, whatsapp, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    -- Tenta pegar do metadata, se não existir, usa a parte antes do @ do email
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)),
    -- Tenta pegar do metadata, se não existir, usa string vazia
    COALESCE(NEW.raw_user_meta_data->>'whatsapp', ''),
    'user',
    'active'
  )
  ON CONFLICT (id) DO NOTHING; -- Se já existir, não faz nada (evita erro de duplicidade)
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Garantir que o Trigger existe e está associado corretamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- 3. Atualizar função de Admin para evitar conflito com o Trigger e limpar zumbis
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
     -- Tentar limpar usuário órfão se existir em auth mas não em profiles
     IF NOT EXISTS (SELECT 1 FROM user_profiles WHERE email = user_email) THEN
        DELETE FROM auth.users WHERE email = user_email;
     ELSE
        RAISE EXCEPTION 'Email já cadastrado no sistema';
     END IF;
  END IF;

  -- Gerar novo UUID
  new_user_id := gen_random_uuid();

  -- Criar usuário no auth.users
  -- Isso vai disparar o Trigger on_auth_user_created que cria o profile inicial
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

  -- Atualizar o perfil criado pelo trigger com os dados corretos (garantir role e dados)
  -- Usamos ON CONFLICT para garantir que se o trigger falhou ou não rodou, inserimos/atualizamos aqui.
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
  )
  ON CONFLICT (id) DO UPDATE SET
    nome = EXCLUDED.nome,
    whatsapp = EXCLUDED.whatsapp,
    role = EXCLUDED.role,
    status = EXCLUDED.status;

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
