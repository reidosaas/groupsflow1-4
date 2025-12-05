# Configuração do Supabase

## Passo 1: Criar conta no Supabase
1. Acesse https://supabase.com
2. Crie uma conta gratuita
3. Crie um novo projeto

## Passo 2: Obter credenciais
1. No dashboard do seu projeto, vá em **Settings** → **API**
2. Copie:
   - **Project URL** (URL do projeto)
   - **anon/public key** (chave pública)

## Passo 3: Configurar variáveis de ambiente
1. Crie um arquivo `.env` na pasta `frontend/`
2. Adicione suas credenciais:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica-aqui
```

## Passo 4: Configurar autenticação no Supabase
1. No dashboard, vá em **Authentication** → **Providers**
2. Habilite **Email** provider
3. Configure as opções:
   - ✅ Enable Email provider
   - ✅ Confirm email (opcional - desabilite para testes)

## Pronto!
Reinicie o servidor de desenvolvimento e teste o login/cadastro.

## Tabelas automáticas
O Supabase cria automaticamente a tabela `auth.users` para gerenciar usuários.
Você pode criar tabelas adicionais em **Database** → **Tables** se precisar armazenar mais dados.
