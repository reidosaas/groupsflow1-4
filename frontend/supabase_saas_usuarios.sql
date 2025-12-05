-- ============================================
-- GROUPS FLOW - ESTRUTURA SAAS
-- ============================================

-- 1. Criar tabela de perfis de usuários
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nome TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  suspended_at TIMESTAMP WITH TIME ZONE,
  suspended_by UUID REFERENCES auth.users(id),
  suspended_reason TEXT
);

-- 2. Criar índices
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_status ON user_profiles(status);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);

-- 3. Habilitar RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 4. Políticas para user_profiles
-- Admin pode ver todos os usuários
CREATE POLICY "Admin pode ver todos os usuários"
  ON user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Usuários podem ver seu próprio perfil
CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON user_profiles FOR SELECT
  USING (id = auth.uid());

-- Admin pode atualizar qualquer usuário
CREATE POLICY "Admin pode atualizar usuários"
  ON user_profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Usuários podem atualizar seu próprio perfil (exceto role e status)
CREATE POLICY "Usuários podem atualizar seu perfil"
  ON user_profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid() AND
    role = (SELECT role FROM user_profiles WHERE id = auth.uid()) AND
    status = (SELECT status FROM user_profiles WHERE id = auth.uid())
  );

-- Admin pode deletar usuários
CREATE POLICY "Admin pode deletar usuários"
  ON user_profiles FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 5. Função para criar perfil automaticamente após registro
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

-- 6. Trigger para criar perfil automaticamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- 7. Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_user_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 8. Trigger para atualizar updated_at
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_user_profiles_updated_at();

-- 9. Atualizar políticas das tabelas existentes para verificar status do usuário
-- Agendamentos (apenas se a tabela existir)
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'agendamentos') THEN
    DROP POLICY IF EXISTS "Usuários podem ver seus próprios agendamentos" ON agendamentos;
    CREATE POLICY "Usuários ativos podem ver seus agendamentos"
      ON agendamentos FOR SELECT
      USING (
        auth.uid() = user_id AND
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid() AND status = 'active'
        )
      );

    DROP POLICY IF EXISTS "Usuários podem inserir seus próprios agendamentos" ON agendamentos;
    CREATE POLICY "Usuários ativos podem inserir agendamentos"
      ON agendamentos FOR INSERT
      WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid() AND status = 'active'
        )
      );
  END IF;
END $$;

-- Boas-vindas (apenas se a tabela existir)
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'boas_vindas') THEN
    DROP POLICY IF EXISTS "Usuários podem ver suas próprias configurações" ON boas_vindas;
    CREATE POLICY "Usuários ativos podem ver suas configurações"
      ON boas_vindas FOR SELECT
      USING (
        auth.uid() = user_id AND
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid() AND status = 'active'
        )
      );

    DROP POLICY IF EXISTS "Usuários podem inserir suas próprias configurações" ON boas_vindas;
    CREATE POLICY "Usuários ativos podem inserir configurações"
      ON boas_vindas FOR INSERT
      WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid() AND status = 'active'
        )
      );
  END IF;
END $$;

-- Credenciais (apenas se a tabela existir)
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'credenciais') THEN
    DROP POLICY IF EXISTS "Usuários podem ver suas próprias credenciais" ON credenciais;
    CREATE POLICY "Usuários ativos podem ver suas credenciais"
      ON credenciais FOR SELECT
      USING (
        auth.uid() = user_id AND
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid() AND status = 'active'
        )
      );

    DROP POLICY IF EXISTS "Usuários podem inserir suas próprias credenciais" ON credenciais;
    CREATE POLICY "Usuários ativos podem inserir credenciais"
      ON credenciais FOR INSERT
      WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid() AND status = 'active'
        )
      );
  END IF;
END $$;

-- Biblioteca de arquivos (apenas se a tabela existir)
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'biblioteca_arquivos') THEN
    DROP POLICY IF EXISTS "Usuários podem ver seus próprios arquivos" ON biblioteca_arquivos;
    CREATE POLICY "Usuários ativos podem ver seus arquivos"
      ON biblioteca_arquivos FOR SELECT
      USING (
        auth.uid() = user_id AND
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid() AND status = 'active'
        )
      );

    DROP POLICY IF EXISTS "Usuários podem inserir seus próprios arquivos" ON biblioteca_arquivos;
    CREATE POLICY "Usuários ativos podem inserir arquivos"
      ON biblioteca_arquivos FOR INSERT
      WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid() AND status = 'active'
        )
      );
  END IF;
END $$;

-- 10. Criar primeiro usuário admin (ALTERE O EMAIL)
-- IMPORTANTE: Execute isso DEPOIS de criar sua conta no sistema
-- UPDATE user_profiles SET role = 'admin' WHERE email = 'seu-email@exemplo.com';

-- 11. View para estatísticas de usuários (apenas para admin)
CREATE OR REPLACE VIEW user_statistics AS
SELECT
  COUNT(*) FILTER (WHERE status = 'active') as usuarios_ativos,
  COUNT(*) FILTER (WHERE status = 'suspended') as usuarios_suspensos,
  COUNT(*) FILTER (WHERE role = 'admin') as total_admins,
  COUNT(*) FILTER (WHERE role = 'user') as total_users,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as novos_ultimos_30_dias,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as novos_ultimos_7_dias
FROM user_profiles;

-- 12. Função para suspender usuário (apenas admin)
CREATE OR REPLACE FUNCTION suspend_user(
  target_user_id UUID,
  reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  is_admin BOOLEAN;
BEGIN
  -- Verificar se quem está executando é admin
  SELECT role = 'admin' INTO is_admin
  FROM user_profiles
  WHERE id = auth.uid();

  IF NOT is_admin THEN
    RAISE EXCEPTION 'Apenas administradores podem suspender usuários';
  END IF;

  -- Não pode suspender a si mesmo
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Você não pode suspender sua própria conta';
  END IF;

  -- Suspender usuário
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

-- 13. Função para reativar usuário (apenas admin)
CREATE OR REPLACE FUNCTION activate_user(target_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  is_admin BOOLEAN;
BEGIN
  -- Verificar se quem está executando é admin
  SELECT role = 'admin' INTO is_admin
  FROM user_profiles
  WHERE id = auth.uid();

  IF NOT is_admin THEN
    RAISE EXCEPTION 'Apenas administradores podem reativar usuários';
  END IF;

  -- Reativar usuário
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

-- 14. Comentários nas tabelas
COMMENT ON TABLE user_profiles IS 'Perfis de usuários do sistema SaaS';
COMMENT ON COLUMN user_profiles.role IS 'Papel do usuário: admin ou user';
COMMENT ON COLUMN user_profiles.status IS 'Status do usuário: active ou suspended';
COMMENT ON FUNCTION suspend_user IS 'Suspende um usuário (apenas admin)';
COMMENT ON FUNCTION activate_user IS 'Reativa um usuário suspenso (apenas admin)';
