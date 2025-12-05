-- Adicionar coluna audio_url na tabela agendamentos
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS audio_url TEXT;

-- Comentário explicativo
COMMENT ON COLUMN agendamentos.audio_url IS 'URL do áudio para agendamentos do tipo audio';
