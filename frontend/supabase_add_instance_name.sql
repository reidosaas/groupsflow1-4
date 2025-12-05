-- Adicionar coluna instance_name na tabela credenciais_uazapi
ALTER TABLE credenciais_uazapi 
ADD COLUMN IF NOT EXISTS instance_name TEXT;

-- Adicionar comentário na coluna
COMMENT ON COLUMN credenciais_uazapi.instance_name IS 'Nome identificador da instância WhatsApp';

-- Política: Admins podem inserir credenciais para qualquer usuário
CREATE POLICY "Admins podem inserir credenciais para usuários"
  ON credenciais_uazapi
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Política: Admins podem atualizar credenciais de qualquer usuário
CREATE POLICY "Admins podem atualizar credenciais de usuários"
  ON credenciais_uazapi
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Política: Admins podem ver todas as credenciais
CREATE POLICY "Admins podem ver todas as credenciais"
  ON credenciais_uazapi
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Verificar se funcionou
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'credenciais_uazapi'
ORDER BY ordinal_position;
