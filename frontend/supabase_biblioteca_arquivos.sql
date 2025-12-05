-- Renomear tabela de imagens_biblioteca para arquivos_biblioteca
ALTER TABLE IF EXISTS imagens_biblioteca 
RENAME TO arquivos_biblioteca;

-- Adicionar coluna tipo se não existir
ALTER TABLE arquivos_biblioteca 
ADD COLUMN IF NOT EXISTS tipo TEXT DEFAULT 'imagem';

-- Atualizar registros existentes para ter tipo 'imagem'
UPDATE arquivos_biblioteca 
SET tipo = 'imagem' 
WHERE tipo IS NULL;

-- Comentários
COMMENT ON TABLE arquivos_biblioteca IS 'Biblioteca de arquivos (imagens, áudios, vídeos)';
COMMENT ON COLUMN arquivos_biblioteca.tipo IS 'Tipo do arquivo: imagem, audio, video';

-- Criar índice para busca por tipo
CREATE INDEX IF NOT EXISTS idx_arquivos_tipo ON arquivos_biblioteca(tipo);
CREATE INDEX IF NOT EXISTS idx_arquivos_user_tipo ON arquivos_biblioteca(user_id, tipo);
