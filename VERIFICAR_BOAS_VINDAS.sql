-- Verificar se há configurações de boas-vindas
SELECT * FROM admin_welcome_config;

-- Verificar se há credenciais
SELECT user_id, uazapi_url FROM credenciais_uazapi;

-- Se não houver nada, inserir manualmente:
-- (Substitua os valores pelos seus dados)

-- 1. Primeiro, pegue seu user_id:
SELECT id, email FROM auth.users WHERE email = 'seu-email-admin@email.com';

-- 2. Depois insira a configuração (substitua USER_ID_AQUI pelo ID acima):
INSERT INTO admin_welcome_config (admin_id, mensagem_boas_vindas, ativo)
VALUES (
  'USER_ID_AQUI',
  'Olá {nome}! 👋

Seja bem-vindo(a) ao Groups Flow! 🚀

Sua conta foi criada com sucesso e você já pode começar a usar o sistema.

Qualquer dúvida, estamos à disposição!',
  true
);

-- 3. Verificar se foi inserido:
SELECT * FROM admin_welcome_config WHERE ativo = true;
