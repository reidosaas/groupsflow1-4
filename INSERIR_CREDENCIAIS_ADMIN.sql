-- Inserir credenciais do admin na tabela credenciais_uazapi
-- Substitua os valores pelos seus dados

INSERT INTO credenciais_uazapi (user_id, uazapi_url, uazapi_token)
VALUES (
  '1e36a1c0-95c4-4b7f-9e7a-1dc1c01d1030', -- Seu admin_id
  'https://topconversa.uazapi.com',        -- Sua URL
  'SEU_TOKEN_AQUI'                         -- Seu token
)
ON CONFLICT (user_id) 
DO UPDATE SET 
  uazapi_url = EXCLUDED.uazapi_url,
  uazapi_token = EXCLUDED.uazapi_token,
  updated_at = NOW();

-- Verificar se foi inserido:
SELECT * FROM credenciais_uazapi WHERE user_id = '1e36a1c0-95c4-4b7f-9e7a-1dc1c01d1030';
