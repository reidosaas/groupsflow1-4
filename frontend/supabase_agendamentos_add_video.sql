-- Adicionar coluna video_url na tabela agendamentos
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS video_url TEXT;

-- Comentário explicativo
COMMENT ON COLUMN agendamentos.video_url IS 'URL do vídeo para agendamentos do tipo video';
