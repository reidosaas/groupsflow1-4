-- ============================================
-- SETUP SIMPLIFICADO - APENAS TABELA
-- ============================================
-- Execute este SQL no Supabase SQL Editor
-- As políticas do Storage serão criadas manualmente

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

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_imagens_user_id ON public.imagens_biblioteca(user_id);
CREATE INDEX IF NOT EXISTS idx_imagens_created_at ON public.imagens_biblioteca(created_at DESC);

-- ============================================
-- RLS (Row Level Security)
-- ============================================

ALTER TABLE public.imagens_biblioteca ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Usuários podem ver suas imagens" ON public.imagens_biblioteca;
DROP POLICY IF EXISTS "Usuários podem inserir imagens" ON public.imagens_biblioteca;
DROP POLICY IF EXISTS "Usuários podem atualizar suas imagens" ON public.imagens_biblioteca;
DROP POLICY IF EXISTS "Usuários podem deletar suas imagens" ON public.imagens_biblioteca;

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

-- Remover trigger antigo se existir
DROP TRIGGER IF EXISTS update_imagens_biblioteca_updated_at ON public.imagens_biblioteca;

-- Criar trigger
CREATE TRIGGER update_imagens_biblioteca_updated_at
BEFORE UPDATE ON public.imagens_biblioteca
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VERIFICAÇÃO
-- ============================================

-- Verificar se a tabela foi criada
SELECT 'Tabela criada com sucesso!' as status
WHERE EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'imagens_biblioteca'
);
