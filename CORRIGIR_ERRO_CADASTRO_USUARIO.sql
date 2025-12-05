-- ============================================
-- CORRIGIR ERRO 500 AO CADASTRAR USUÁRIO
-- ============================================
-- Este SQL cria a função e o trigger necessários
-- para criar automaticamente o perfil do usuário

-- 1. Criar a função que cria o perfil automaticamente
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'whatsapp', ''),
    'user',
    'active'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Criar o trigger que executa a função após criar usuário
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- 3. Verificar se foi criado
SELECT 'Trigger criado com sucesso!' as status;

-- 4. Testar se a tabela user_profiles existe
SELECT * FROM user_profiles LIMIT 1;
