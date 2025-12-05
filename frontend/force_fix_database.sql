-- =========================================================
-- FORCE FIX: CORREÇÃO DEFINITIVA PARA CRIAÇÃO DE USUÁRIOS
-- =========================================================
-- Execute este script COMPLETO no Supabase SQL Editor.
-- Ele remove os triggers antigos e recria tudo com proteções extras.

-- 1. Remover triggers e funções antigas para garantir limpeza
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS create_user_profile CASCADE;

-- 2. Recriar a função do Trigger com PROTEÇÃO MÁXIMA contra valores nulos
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
DECLARE
  user_nome TEXT;
  user_email_part TEXT;
BEGIN
  -- Extrair parte do email (garantir que não seja nulo)
  user_email_part := split_part(NEW.email, '@', 1);
  IF user_email_part IS NULL OR user_email_part = '' THEN
    user_email_part := 'Usuario';
  END IF;

  -- Determinar o nome (prioridade: metadata -> email -> fallback)
  user_nome := COALESCE(NEW.raw_user_meta_data->>'nome', user_email_part, 'Nome Desconhecido');

  -- Inserir no perfil
  INSERT INTO public.user_profiles (id, email, nome, whatsapp, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    user_nome, -- Agora garantido que não é nulo
    COALESCE(NEW.raw_user_meta_data->>'whatsapp', ''),
    'user',
    'active'
  )
  ON CONFLICT (id) DO NOTHING; -- Se já existir, ignora
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Reativar o Trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- 4. Atualizar função de Admin (create_user_by_admin)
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
  -- Verificar admin
  IF NOT EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin') THEN
    RAISE EXCEPTION 'Apenas administradores podem criar usuários';
  END IF;

  -- Verificar email
  SELECT EXISTS(SELECT 1 FROM auth.users WHERE email = user_email) INTO email_exists;
  IF email_exists THEN
     -- Limpar zumbi se necessário
     IF NOT EXISTS (SELECT 1 FROM user_profiles WHERE email = user_email) THEN
        DELETE FROM auth.users WHERE email = user_email;
     ELSE
        RAISE EXCEPTION 'Email já cadastrado no sistema';
     END IF;
  END IF;

  new_user_id := gen_random_uuid();

  -- Criar usuário (Dispara o Trigger acima)
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) VALUES (
    '00000000-0000-0000-0000-000000000000', new_user_id, 'authenticated', 'authenticated', user_email,
    crypt(user_password, gen_salt('bf')), NOW(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('nome', COALESCE(user_nome, 'Nome Admin'), 'whatsapp', COALESCE(user_whatsapp, '')),
    NOW(), NOW()
  );

  -- Garantir atualização do perfil (caso o trigger tenha usado dados padrão)
  INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
  VALUES (
    new_user_id, user_email, COALESCE(user_nome, 'Nome Admin'), COALESCE(user_whatsapp, ''), user_role, 'active'
  )
  ON CONFLICT (id) DO UPDATE SET
    nome = EXCLUDED.nome,
    whatsapp = EXCLUDED.whatsapp,
    role = EXCLUDED.role,
    status = EXCLUDED.status;

  result := json_build_object('success', true, 'user_id', new_user_id, 'message', 'Usuário criado com sucesso');
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Erro ao criar usuário: %', SQLERRM;
END;
$$;
