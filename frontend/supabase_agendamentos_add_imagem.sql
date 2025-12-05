-- Adicionar coluna imagem_url na tabela agendamentos
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS imagem_url TEXT;

-- Comentário explicativo
COMMENT ON COLUMN agendamentos.imagem_url IS 'URL da imagem para agendamentos do tipo imagem';
