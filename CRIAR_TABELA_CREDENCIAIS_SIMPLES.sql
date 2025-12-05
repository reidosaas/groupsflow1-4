-- ============================================
-- CRIAR TABELA credenciais_uazapi
-- ============================================
-- Copie e cole este SQL completo no Supabase SQL Editor
-- e clique em RUN

-- Tabela para armazenar credenciais Uazapi de cada usuário
CREATE TABLE IF NOT EXISTS credenciais_uazapi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  uazapi_url TEXT NOT NULL,
  uazapi_token TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Habilitar RLS
ALTER TABLE credenciais_uazapi ENABLE ROW LEVEL SECURITY;

-- Política: usuários podem ver apenas suas próprias credenciais
CREATE POLICY "Usuários podem ver suas credenciais"
  ON credenciais_uazapi
  FOR SELECT
  USING (auth.uid() = user_id);

-- Política: usuários podem inserir suas próprias credenciais
CREATE POLICY "Usuários podem inserir suas credenciais"
  ON credenciais_uazapi
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Política: usuários podem atualizar suas próprias credenciais
CREATE POLICY "Usuários podem atualizar suas credenciais"
  ON credenciais_uazapi
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Verificar se foi criado
SELECT 'Tabela criada com sucesso!' as status;
SELECT * FROM credenciais_uazapi;
