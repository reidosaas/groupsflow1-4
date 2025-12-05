# 🚀 Deploy na Vercel - Guia Completo

Este guia contém todas as instruções necessárias para fazer deploy do projeto na Vercel.

## 📋 Pré-requisitos

- Conta na [Vercel](https://vercel.com)
- Conta no [GitHub](https://github.com) (recomendado)
- Projeto já configurado localmente

## 🏗️ Estrutura do Projeto

O projeto foi configurado para deploy na Vercel com:

- **Frontend**: React + Vite (pasta `frontend/`)
- **Backend**: Serverless Functions (pasta `api/`)
- **Cron Jobs**: Vercel Cron para agendamentos

## 📦 Passo 1: Preparar o Repositório

### Opção A: Via GitHub (Recomendado)

1. Crie um repositório no GitHub
2. Faça push do código:

```bash
git init
git add .
git commit -m "Configuração inicial para Vercel"
git branch -M main
git remote add origin https://github.com/seu-usuario/seu-repo.git
git push -u origin main
```

### Opção B: Via Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
```

## 🔧 Passo 2: Configurar na Vercel

### Via Dashboard (GitHub)

1. Acesse [vercel.com/new](https://vercel.com/new)
2. Importe seu repositório do GitHub
3. Configure o projeto:
   - **Framework Preset**: Other
   - **Root Directory**: `./` (deixe vazio ou use raiz)
   - **Build Command**: Será usado o do `vercel.json`
   - **Output Directory**: Será usado o do `vercel.json`

### Via CLI

```bash
cd c:\Users\bruni\OneDrive\Documentos\novowtt
vercel
```

## 🔐 Passo 3: Configurar Variáveis de Ambiente

No painel da Vercel, vá em **Settings** → **Environment Variables** e adicione:

### Variáveis Obrigatórias

| Nome | Valor | Descrição |
|------|-------|-----------|
| `SUPABASE_URL` | `https://dcckwpfurmrfdmgujrql.supabase.co` | URL do Supabase |
| `SUPABASE_KEY` | `eyJhbGci...` | Service Role Key do Supabase |
| `UAZAPI_URL` | `https://topconversa.uazapi.com` | URL da API Uazapi |
| `UAZAPI_TOKEN` | `cbb9b248-...` | Token da Uazapi |
| `VITE_SUPABASE_URL` | `https://dcckwpfurmrfdmgujrql.supabase.co` | URL do Supabase (frontend) |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGci...` | Anon Key do Supabase (frontend) |

### Variáveis Opcionais

| Nome | Valor | Descrição |
|------|-------|-----------|
| `CRON_SECRET` | `seu-segredo-aqui` | Token para proteger endpoint de cron |

> [!IMPORTANT]
> Certifique-se de adicionar as variáveis para **Production**, **Preview** e **Development**.

## ⏰ Passo 4: Configurar Cron Jobs

Os cron jobs já estão configurados no `vercel.json`. A Vercel executará automaticamente:

- **Agendamentos**: A cada minuto (`/api/cron-agendamentos`)

Para proteger o endpoint de cron (opcional):

1. Gere um token seguro:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. Adicione como variável `CRON_SECRET` na Vercel

3. Configure no painel da Vercel em **Settings** → **Cron Jobs**

## 🌐 Passo 5: Atualizar Webhooks

Após o deploy, você receberá uma URL como `https://seu-projeto.vercel.app`

### Atualizar Webhook da Uazapi

Configure o webhook da Uazapi para apontar para:

```
https://seu-projeto.vercel.app/api/webhook-novo-membro
```

## ✅ Passo 6: Verificar Deploy

### 1. Verificar Frontend

Acesse: `https://seu-projeto.vercel.app`

- [ ] Página carrega corretamente
- [ ] Login funciona
- [ ] Dashboard aparece

### 2. Verificar API

Acesse: `https://seu-projeto.vercel.app/api/status`

Deve retornar:
```json
{
  "status": "online",
  "timestamp": "2025-12-05T...",
  "services": {
    "agendamentos": "ativo",
    "boasVindas": "ativo",
    "despedida": "ativo"
  },
  "environment": {
    "hasSupabaseUrl": true,
    "hasSupabaseKey": true,
    "hasUazapiUrl": true,
    "hasUazapiToken": true
  }
}
```

### 3. Testar Webhook

Use o arquivo `teste-deploy-vercel.html` (incluído no projeto) ou:

```bash
curl -X POST https://seu-projeto.vercel.app/api/webhook-test \
  -H "Content-Type: application/json" \
  -d '{
    "grupoId": "5511999999999@g.us",
    "membroNumero": "5511888888888",
    "membroNome": "Teste"
  }'
```

### 4. Verificar Cron Jobs

1. Crie um agendamento no banco de dados
2. Aguarde 1-2 minutos
3. Verifique os logs na Vercel: **Deployments** → **Functions** → `cron-agendamentos`
4. Confirme se a mensagem foi enviada

## 📊 Monitoramento

### Ver Logs

1. Acesse o painel da Vercel
2. Vá em **Deployments**
3. Clique no deployment ativo
4. Vá em **Functions**
5. Clique em qualquer função para ver logs

### Logs em Tempo Real

```bash
vercel logs --follow
```

## 🔄 Atualizações

### Deploy Automático (GitHub)

Após configurar via GitHub, todo push para `main` fará deploy automático.

### Deploy Manual (CLI)

```bash
vercel --prod
```

## 🐛 Troubleshooting

### Erro: "Module not found"

**Solução**: Verifique se o `package.json` está na pasta `/api`

```bash
cd api
npm install
```

### Erro: "Environment variables not set"

**Solução**: Verifique se todas as variáveis foram adicionadas no painel da Vercel

### Cron não executa

**Solução**: 
1. Verifique se está no plano Pro da Vercel (cron jobs não funcionam no Hobby)
2. Verifique os logs em **Settings** → **Cron Jobs**

### Frontend não carrega

**Solução**: 
1. Verifique se o build foi bem-sucedido
2. Verifique se as variáveis `VITE_*` estão configuradas
3. Tente fazer rebuild: **Deployments** → **...** → **Redeploy**

## 📝 Notas Importantes

> [!WARNING]
> **Limitações do Plano Hobby**
> - Cron jobs não funcionam no plano gratuito
> - Considere upgrade para Pro se precisar de cron jobs

> [!TIP]
> **Alternativa para Cron Jobs (Plano Hobby)**
> 
> Use um serviço externo como [cron-job.org](https://cron-job.org) para chamar:
> ```
> https://seu-projeto.vercel.app/api/cron-agendamentos
> ```

## 🔗 Links Úteis

- [Documentação Vercel](https://vercel.com/docs)
- [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs)
- [Serverless Functions](https://vercel.com/docs/functions/serverless-functions)
- [Environment Variables](https://vercel.com/docs/projects/environment-variables)

## 📞 Suporte

Se encontrar problemas:

1. Verifique os logs na Vercel
2. Teste localmente primeiro: `npm run build && npm run preview`
3. Verifique se todas as variáveis de ambiente estão configuradas
