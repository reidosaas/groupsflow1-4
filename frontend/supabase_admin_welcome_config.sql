-- Tabela para configuração de boas-vindas do admin
CREATE TABLE IF NOT EXISTS admin_welcome_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mensagem_boas_vindas TEXT NOT NULL DEFAULT 'Olá {nome}! 👋\n\nSeja bem-vindo(a) ao Groups Flow! 🚀\n\nSua conta foi criada com sucesso e você já pode começar a usar o sistema.\n\nQualquer dúvida, estamos à disposição!',
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(admin_id)
);

-- Políticas RLS
ALTER TABLE admin_welcome_config ENABLE ROW LEVEL SECURITY;

-- Admin pode ver e editar suas próprias configurações
CREATE POLICY "Admin pode ver suas configurações"
  ON admin_welcome_config
  FOR SELECT
  TO authenticated
  USING (
    admin_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin pode inserir suas configurações"
  ON admin_welcome_config
  FOR INSERT
  TO authenticated
  WITH CHECK (
    admin_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin pode atualizar suas configurações"
  ON admin_welcome_config
  FOR UPDATE
  TO authenticated
  USING (
    admin_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Índices
CREATE INDEX idx_admin_welcome_config_admin_id ON admin_welcome_config(admin_id);
CREATE INDEX idx_admin_welcome_config_ativo ON admin_welcome_config(ativo);

-- Comentários
COMMENT ON TABLE admin_welcome_config IS 'Configurações de mensagens de boas-vindas enviadas pelo admin';
COMMENT ON COLUMN admin_welcome_config.mensagem_boas_vindas IS 'Mensagem que será enviada aos novos usuários. Use {nome} para o nome do usuário';
COMMENT ON COLUMN admin_welcome_config.ativo IS 'Se true, envia mensagem automaticamente ao cadastrar novo usuário';
