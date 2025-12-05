-- Deletar políticas existentes se houver
DROP POLICY IF EXISTS "Users can view own agendamentos" ON agendamentos;
DROP POLICY IF EXISTS "Users can insert own agendamentos" ON agendamentos;
DROP POLICY IF EXISTS "Users can update own agendamentos" ON agendamentos;
DROP POLICY IF EXISTS "Users can delete own agendamentos" ON agendamentos;

-- Deletar tabela se existir
DROP TABLE IF EXISTS agendamentos;

-- Criar tabela de agendamentos
CREATE TABLE agendamentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  grupo_id TEXT NOT NULL,
  grupo_nome TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  data_hora TIMESTAMP WITH TIME ZONE NOT NULL,
  tipo TEXT DEFAULT 'texto',
  status TEXT DEFAULT 'pendente',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  enviado_at TIMESTAMP WITH TIME ZONE,
  erro TEXT
);

-- Criar índices
CREATE INDEX idx_agendamentos_user_id ON agendamentos(user_id);
CREATE INDEX idx_agendamentos_status ON agendamentos(status);
CREATE INDEX idx_agendamentos_data_hora ON agendamentos(data_hora);

-- Habilitar RLS (Row Level Security)
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;

-- Política: usuários podem ver apenas seus próprios agendamentos
CREATE POLICY "Users can view own agendamentos"
  ON agendamentos FOR SELECT
  USING (auth.uid() = user_id);

-- Política: usuários podem inserir seus próprios agendamentos
CREATE POLICY "Users can insert own agendamentos"
  ON agendamentos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Política: usuários podem atualizar seus próprios agendamentos
CREATE POLICY "Users can update own agendamentos"
  ON agendamentos FOR UPDATE
  USING (auth.uid() = user_id);

-- Política: usuários podem deletar seus próprios agendamentos
CREATE POLICY "Users can delete own agendamentos"
  ON agendamentos FOR DELETE
  USING (auth.uid() = user_id);
