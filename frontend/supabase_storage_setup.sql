-- ============================================
-- CONFIGURAÇÃO DO SUPABASE STORAGE
-- ============================================

-- 1. Criar bucket para imagens
-- Vá em: Storage → Create a new bucket
-- Nome: "mensagens-imagens"
-- Public: true (para gerar URLs públicas)

-- 2. Configurar políticas de acesso
-- Vá em: Storage → mensagens-imagens → Policies

-- Política 1: Permitir upload (INSERT)
CREATE POLICY "Usuários autenticados podem fazer upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'mensagens-imagens');

-- Política 2: Permitir leitura (SELECT)
CREATE POLICY "Todos podem ver imagens"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'mensagens-imagens');

-- Política 3: Permitir deletar (DELETE)
CREATE POLICY "Usuários podem deletar suas próprias imagens"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'mensagens-imagens' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================
-- TABELA PARA GERENCIAR IMAGENS
-- ============================================

CREATE TABLE IF NOT EXISTS public.imagens_biblioteca (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  tipo VARCHAR(50) DEFAULT 'image/jpeg',
  tamanho INTEGER,
  largura INTEGER,
  altura INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_imagens_user_id ON public.imagens_biblioteca(user_id);
CREATE INDEX idx_imagens_created_at ON public.imagens_biblioteca(created_at DESC);

-- RLS (Row Level Security)
ALTER TABLE public.imagens_biblioteca ENABLE ROW LEVEL SECURITY;

-- Política: Usuários podem ver suas próprias imagens
CREATE POLICY "Usuários podem ver suas imagens"
ON public.imagens_biblioteca FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Política: Usuários podem inserir suas próprias imagens
CREATE POLICY "Usuários podem inserir imagens"
ON public.imagens_biblioteca FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Política: Usuários podem atualizar suas próprias imagens
CREATE POLICY "Usuários podem atualizar suas imagens"
ON public.imagens_biblioteca FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Política: Usuários podem deletar suas próprias imagens
CREATE POLICY "Usuários podem deletar suas imagens"
ON public.imagens_biblioteca FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============================================
-- FUNÇÃO PARA ATUALIZAR updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_imagens_biblioteca_updated_at
BEFORE UPDATE ON public.imagens_biblioteca
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INSTRUÇÕES
-- ============================================

-- 1. Execute este SQL no Supabase SQL Editor
-- 2. Vá em Storage e crie o bucket "mensagens-imagens"
-- 3. Configure o bucket como público
-- 4. As políticas de acesso já foram criadas acima
-- 5. Pronto! O sistema de imagens está configurado
