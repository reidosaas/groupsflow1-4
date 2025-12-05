-- ============================================
-- SISTEMA DE VALIDADE DE ASSINATURA
-- ============================================

-- 1. Adicionar campo expiration_date na tabela user_profiles
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS expiration_date DATE;

-- 2. Definir data padrão (7 dias de trial gratuito) para usuários existentes
UPDATE user_profiles 
SET expiration_date = CURRENT_DATE + INTERVAL '7 days'
WHERE expiration_date IS NULL;

-- 3. Função para suspender usuários vencidos
CREATE OR REPLACE FUNCTION suspend_expired_users()
RETURNS void AS $$
BEGIN
  UPDATE user_profiles
  SET status = 'suspended'
  WHERE expiration_date < CURRENT_DATE
    AND status = 'active';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Criar extensão pg_cron (se não existir)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 5. Agendar cron job para rodar todo dia às 00:00
SELECT cron.schedule(
  'suspend-expired-users',
  '0 0 * * *', -- Todo dia à meia-noite
  $$SELECT suspend_expired_users()$$
);

-- 6. Função para estender validade (admin)
CREATE OR REPLACE FUNCTION extend_user_expiration(
  target_user_id UUID,
  new_expiration_date DATE
)
RETURNS void AS $$
BEGIN
  -- Verificar se quem está chamando é admin
  IF NOT EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Apenas administradores podem alterar data de validade';
  END IF;

  -- Atualizar data de validade
  UPDATE user_profiles
  SET expiration_date = new_expiration_date,
      status = CASE 
        WHEN new_expiration_date >= CURRENT_DATE THEN 'active'
        ELSE status
      END
  WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Verificar se foi criado
SELECT 'Sistema de validade criado com sucesso!' as status;

-- 8. Trigger para definir 7 dias de trial automaticamente
CREATE OR REPLACE FUNCTION set_trial_expiration()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.expiration_date IS NULL THEN
    NEW.expiration_date := CURRENT_DATE + INTERVAL '7 days';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_expiration_on_insert ON user_profiles;
CREATE TRIGGER set_expiration_on_insert
  BEFORE INSERT ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_trial_expiration();

-- 9. Ver usuários e suas datas de validade
SELECT 
  id,
  email,
  nome,
  status,
  expiration_date,
  CASE 
    WHEN expiration_date < CURRENT_DATE THEN 'VENCIDO'
    WHEN expiration_date <= CURRENT_DATE + INTERVAL '7 days' THEN 'VENCE EM BREVE'
    ELSE 'ATIVO'
  END as situacao,
  expiration_date - CURRENT_DATE as dias_restantes
FROM user_profiles
ORDER BY expiration_date;
