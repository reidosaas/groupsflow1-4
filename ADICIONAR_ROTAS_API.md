# 🔧 Adicionar Rota /api/status no server.js

## Instruções

No servidor VPS, execute:

```bash
cd /var/www/novowtt/backend
nano server.js
```

## Localize esta seção (próximo ao final do arquivo):

Procure por:
```javascript
// Endpoint de status
app.get('/status', (req, res) => {
```

## Cole DEPOIS dessa seção (antes de `const PORT`):

```javascript
// Endpoint de status com /api (para Nginx)
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    services: {
      agendamentos: 'ativo',
      boasVindas: 'ativo',
      despedida: 'ativo'
    }
  })
})
```

## OU adicione TODAS as rotas /api

Se preferir, adicione estas rotas logo ANTES da linha `const PORT = process.env.PORT || 3001`:

```javascript
// ============================================
// ROTAS COM /api PARA NGINX
// ============================================

// Endpoint de status com /api
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    services: {
      agendamentos: 'ativo',
      boasVindas: 'ativo',
      despedida: 'ativo'
    },
    environment: {
      hasSupabaseUrl: !!process.env.SUPABASE_URL,
      hasSupabaseKey: !!process.env.SUPABASE_KEY,
      hasUazapiUrl: !!process.env.UAZAPI_URL,
      hasUazapiToken: !!process.env.UAZAPI_TOKEN
    }
  })
})

// Endpoint para enviar mensagem de boas-vindas (com /api)
app.post('/api/send-welcome', async (req, res) => {
  console.log('📨 Recebida solicitação de envio de boas-vindas')
  const { userId, nome, whatsapp } = req.body

  if (!userId || !nome || !whatsapp) {
    return res.status(400).json({ error: 'Dados incompletos' })
  }

  try {
    // 1. Buscar configuração de boas-vindas ativa
    const { data: configs, error: configError } = await supabase
      .from('admin_welcome_config')
      .select('*')
      .eq('ativo', true)
      .limit(1)

    if (configError) throw configError

    if (!configs || configs.length === 0) {
      console.log('⚠️ Nenhuma configuração de boas-vindas ativa')
      return res.json({ message: 'Nenhuma configuração ativa' })
    }

    const config = configs[0]

    // 2. Buscar credenciais do admin
    const { data: credenciais, error: credError } = await supabase
      .from('credenciais_uazapi')
      .select('*')
      .eq('user_id', config.admin_id)
      .single()

    if (credError || !credenciais) {
      console.log('⚠️ Credenciais do admin não encontradas')
      return res.status(404).json({ error: 'Credenciais não encontradas' })
    }

    // 3. Preparar mensagem
    const mensagem = config.mensagem_boas_vindas.replace('{nome}', nome)

    // Formatar número (garantir apenas números)
    let numero = whatsapp.replace(/\D/g, '')
    // Se não tiver DDI (55), adicionar (assumindo BR)
    if (numero.length <= 11 && !numero.startsWith('55')) {
      numero = '55' + numero
    }

    console.log(`📤 Enviando para ${numero} usando credenciais de ${config.admin_id}`)

    // 4. Enviar mensagem via Uazapi
    const response = await axios.post(
      `${credenciais.uazapi_url}/send/text`,
      {
        number: numero,
        text: mensagem
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'token': credenciais.uazapi_token
        }
      }
    )

    console.log('✅ Mensagem enviada com sucesso!')
    res.json({ success: true, data: response.data })

  } catch (error) {
    console.error('❌ Erro ao enviar boas-vindas:', error.message)
    res.status(500).json({ error: error.message })
  }
})
```

## Salvar e Reiniciar

Depois de colar o código:

1. Pressione `Ctrl + O` (salvar)
2. Pressione `Enter`
3. Pressione `Ctrl + X` (sair)

Reinicie o backend:

```bash
pm2 restart novowtt-backend
```

## Testar

```bash
curl http://localhost:3001/api/status
```

Deve retornar JSON agora!

---

## ALTERNATIVA MAIS SIMPLES

Se não quiser editar o server.js, apenas ajuste o Nginx para usar `/status` em vez de `/api/status`:

```bash
nano /etc/nginx/sites-available/novowtt
```

Procure por:
```nginx
location /api/ {
    proxy_pass http://localhost:3001/api/;
```

Mude para:
```nginx
location /api/ {
    proxy_pass http://localhost:3001/;
```

Salve e reinicie:
```bash
nginx -t
systemctl restart nginx
```

**Escolha qual método você prefere!**
