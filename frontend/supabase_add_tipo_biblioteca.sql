-- Adicionar coluna tipo na tabela imagens_biblioteca para suportar áudio e vídeo
ALTER TABLE imagens_biblioteca 
ADD COLUMN IF NOT EXISTS tipo_arquivo TEXT DEFAULT 'imagem';

-- Atualizar registros existentes
UPDATE imagens_biblioteca 
SET tipo_arquivo = 'imagem' 
WHERE tipo_arquivo IS NULL;

-- Comentário
COMMENT ON COLUMN imagens_biblioteca.tipo_arquivo IS 'Tipo do arquivo: imagem, audio, video';

-- Criar índice
CREATE INDEX IF NOT EXISTS idx_imagens_tipo_arquivo ON imagens_biblioteca(tipo_arquivo);
