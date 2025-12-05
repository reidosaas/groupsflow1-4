-- ============================================
-- MIGRAÇÃO COMPLETA - GROUPS FLOW
-- Execute este SQL no NOVO projeto Supabase
-- ============================================

-- ============================================
-- 1. TABELA DE PERFIS DE USUÁRIOS (SAAS)
-- ============================================

CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nome TEXT NOT NULL,
  whatsapp TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  suspended_at TIMESTAMP WITH TIME ZONE,
  suspended_by UUID REFERENCES auth.users(id),
  suspended_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_status ON user_profiles(status);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 2. TABELA DE CREDENCIAIS UAZAPI
-- ============================================

CREATE TABLE IF NOT EXISTS credenciais_uazapi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  uazapi_url TEXT NOT NULL,
  uazapi_token TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE credenciais_uazapi ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 3. TABELA DE AGENDAMENTOS
-- ============================================

CREATE TABLE IF NOT EXISTS agendamentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  numero_destino TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  data_envio TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'enviado', 'erro', 'cancelado')),
  imagem_url TEXT,
  audio_url TEXT,
  video_url TEXT,
  tipo_midia TEXT CHECK (tipo_midia IN ('imagem', 'audio', 'video')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  enviado_em TIMESTAMP WITH TIME ZONE,
  erro_mensagem TEXT
);

CREATE INDEX IF NOT EXISTS idx_agendamentos_user_id ON agendamentos(user_id);
CREATE INDEX IF NOT EXISTS idx_agendamentos_status ON agendamentos(status);
CREATE INDEX IF NOT EXISTS idx_agendamentos_data_envio ON agendamentos(data_envio);

ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. TABELA DE BOAS-VINDAS
-- ============================================

CREATE TABLE IF NOT EXISTS boas_vindas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  mensagem TEXT NOT NULL,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE boas_vindas ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 5. TABELA DE BIBLIOTECA DE ARQUIVOS
-- ============================================

CREATE TABLE IF NOT EXISTS arquivos_biblioteca (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  tipo TEXT DEFAULT 'imagem' CHECK (tipo IN ('imagem', 'audio', 'video')),
  mime_type VARCHAR(50),
  tamanho INTEGER,
  largura INTEGER,
  altura INTEGER,
  duracao INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_arquivos_user_id ON arquivos_biblioteca(user_id);
CREATE INDEX IF NOT EXISTS idx_arquivos_tipo ON arquivos_biblioteca(tipo);
CREATE INDEX IF NOT EXISTS idx_arquivos_user_tipo ON arquivos_biblioteca(user_id, tipo);
CREATE INDEX IF NOT EXISTS idx_arquivos_created_at ON arquivos_biblioteca(created_at DESC);

ALTER TABLE arquivos_biblioteca ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 6. POLÍTICAS RLS - USER_PROFILES
-- ============================================

CREATE POLICY "Admin pode ver todos os usuários"
  ON user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON user_profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Admin pode atualizar usuários"
  ON user_profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Usuários podem atualizar seu perfil"
  ON user_profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid() AND
    role = (SELECT role FROM user_profiles WHERE id = auth.uid()) AND
    status = (SELECT status FROM user_profiles WHERE id = auth.uid())
  );

CREATE POLICY "Admin pode deletar usuários"
  ON user_profiles FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- 7. POLÍTICAS RLS - CREDENCIAIS
-- ============================================

CREATE POLICY "Usuários podem ver suas credenciais"
  ON credenciais_uazapi FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir suas credenciais"
  ON credenciais_uazapi FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas credenciais"
  ON credenciais_uazapi FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- 8. POLÍTICAS RLS - AGENDAMENTOS
-- ============================================

CREATE POLICY "Usuários ativos podem ver seus agendamentos"
  ON agendamentos FOR SELECT
  USING (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND status = 'active'
    )
  );

CREATE POLICY "Usuários ativos podem inserir agendamentos"
  ON agendamentos FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND status = 'active'
    )
  );

CREATE POLICY "Usuários podem atualizar seus agendamentos"
  ON agendamentos FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus agendamentos"
  ON agendamentos FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 9. POLÍTICAS RLS - BOAS-VINDAS
-- ============================================

CREATE POLICY "Usuários ativos podem ver suas configurações"
  ON boas_vindas FOR SELECT
  USING (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND status = 'active'
    )
  );

CREATE POLICY "Usuários ativos podem inserir configurações"
  ON boas_vindas FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND status = 'active'
    )
  );

CREATE POLICY "Usuários podem atualizar suas configurações"
  ON boas_vindas FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar suas configurações"
  ON boas_vindas FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 10. POLÍTICAS RLS - ARQUIVOS
-- ============================================

CREATE POLICY "Usuários ativos podem ver seus arquivos"
  ON arquivos_biblioteca FOR SELECT
  USING (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND status = 'active'
    )
  );

CREATE POLICY "Usuários ativos podem inserir arquivos"
  ON arquivos_biblioteca FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND status = 'active'
    )
  );

CREATE POLICY "Usuários podem atualizar seus arquivos"
  ON arquivos_biblioteca FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus arquivos"
  ON arquivos_biblioteca FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 11. FUNÇÕES E TRIGGERS
-- ============================================

-- Função para criar perfil automaticamente
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'whatsapp', ''),
    'user',
    'active'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para updated_at
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_credenciais_updated_at ON credenciais_uazapi;
CREATE TRIGGER update_credenciais_updated_at
  BEFORE UPDATE ON credenciais_uazapi
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_boas_vindas_updated_at ON boas_vindas;
CREATE TRIGGER update_boas_vindas_updated_at
  BEFORE UPDATE ON boas_vindas
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_arquivos_updated_at ON arquivos_biblioteca;
CREATE TRIGGER update_arquivos_updated_at
  BEFORE UPDATE ON arquivos_biblioteca
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 12. FUNÇÕES ADMINISTRATIVAS
-- ============================================

-- Função para suspender usuário
CREATE OR REPLACE FUNCTION suspend_user(
  target_user_id UUID,
  reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  is_admin BOOLEAN;
BEGIN
  SELECT role = 'admin' INTO is_admin
  FROM user_profiles
  WHERE id = auth.uid();

  IF NOT is_admin THEN
    RAISE EXCEPTION 'Apenas administradores podem suspender usuários';
  END IF;

  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Você não pode suspender sua própria conta';
  END IF;

  UPDATE user_profiles
  SET
    status = 'suspended',
    suspended_at = NOW(),
    suspended_by = auth.uid(),
    suspended_reason = reason
  WHERE id = target_user_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para reativar usuário
CREATE OR REPLACE FUNCTION activate_user(target_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  is_admin BOOLEAN;
BEGIN
  SELECT role = 'admin' INTO is_admin
  FROM user_profiles
  WHERE id = auth.uid();

  IF NOT is_admin THEN
    RAISE EXCEPTION 'Apenas administradores podem reativar usuários';
  END IF;

  UPDATE user_profiles
  SET
    status = 'active',
    suspended_at = NULL,
    suspended_by = NULL,
    suspended_reason = NULL
  WHERE id = target_user_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para criar usuário (Admin)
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

  -- Verificar se o email já existe
  SELECT EXISTS(
    SELECT 1 FROM auth.users WHERE email = user_email
  ) INTO email_exists;

  IF email_exists THEN
    RAISE EXCEPTION 'Email já cadastrado no sistema';
  END IF;

  -- Gerar novo UUID
  new_user_id := gen_random_uuid();

  -- Criar usuário no auth.users
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, recovery_sent_at, last_sign_in_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000', new_user_id, 'authenticated', 'authenticated',
    user_email, crypt(user_password, gen_salt('bf')), NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('nome', user_nome, 'whatsapp', user_whatsapp),
    NOW(), NOW(), '', '', '', ''
  );

  -- Criar perfil do usuário
  INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
  VALUES (new_user_id, user_email, user_nome, user_whatsapp, user_role, 'active');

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

-- ============================================
-- 13. VIEW DE ESTATÍSTICAS
-- ============================================

CREATE OR REPLACE VIEW user_statistics AS
SELECT
  COUNT(*) FILTER (WHERE status = 'active') as usuarios_ativos,
  COUNT(*) FILTER (WHERE status = 'suspended') as usuarios_suspensos,
  COUNT(*) FILTER (WHERE role = 'admin') as total_admins,
  COUNT(*) FILTER (WHERE role = 'user') as total_users,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as novos_ultimos_30_dias,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as novos_ultimos_7_dias
FROM user_profiles;

-- ============================================
-- 14. COMENTÁRIOS
-- ============================================

COMMENT ON TABLE user_profiles IS 'Perfis de usuários do sistema SaaS';
COMMENT ON TABLE credenciais_uazapi IS 'Credenciais Uazapi de cada usuário';
COMMENT ON TABLE agendamentos IS 'Agendamentos de mensagens';
COMMENT ON TABLE boas_vindas IS 'Configurações de mensagens de boas-vindas';
COMMENT ON TABLE arquivos_biblioteca IS 'Biblioteca de arquivos (imagens, áudios, vídeos)';

-- ============================================
-- FIM DO SCRIPT
-- ============================================
