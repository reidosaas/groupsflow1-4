# 🔧 SOLUÇÃO: Erro na Etapa 9.10

## ❌ Erro Encontrado
```
[ERR_REQUIRE_ESM]: require() of ES module ecosystem.config.js is not supported
```

## ✅ SOLUÇÃO

O problema é que o projeto usa **ES Modules** (import/export) mas o PM2 espera **CommonJS** por padrão.

### Opção 1: Usar arquivo .cjs (Recomendado)

#### Passo 1: Deletar o arquivo ecosystem.config.js
```bash
rm ecosystem.config.js
```

#### Passo 2: Criar ecosystem.config.cjs
```bash
nano ecosystem.config.cjs
```

#### Passo 3: Copiar e colar este conteúdo:
```javascript
module.exports = {
  apps: [{
    name: 'novowtt-backend',
    script: 'server.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: '/var/log/pm2/novowtt-backend-error.log',
    out_file: '/var/log/pm2/novowtt-backend-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
}
```

#### Passo 4: Salvar
- Pressione `Ctrl + O`
- Pressione `Enter`
- Pressione `Ctrl + X`

#### Passo 5: Iniciar com PM2
```bash
pm2 start ecosystem.config.cjs
```

---

### Opção 2: Iniciar diretamente (Mais Simples)

Se a Opção 1 não funcionar, use este método:

#### Passo 1: Iniciar diretamente
```bash
pm2 start server.js --name novowtt-backend
```

#### Passo 2: Configurar variáveis de ambiente
```bash
pm2 restart novowtt-backend --update-env
```

#### Passo 3: Verificar status
```bash
pm2 status
```

#### Passo 4: Salvar configuração
```bash
pm2 save
```

---

### Opção 3: Usar node-args

#### Passo 1: Deletar ecosystem.config.js
```bash
rm ecosystem.config.js
```

#### Passo 2: Criar ecosystem.config.cjs
```bash
nano ecosystem.config.cjs
```

#### Passo 3: Copiar este conteúdo (com node_args):
```javascript
module.exports = {
  apps: [{
    name: 'novowtt-backend',
    script: 'server.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    node_args: '-r dotenv/config',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: '/var/log/pm2/novowtt-backend-error.log',
    out_file: '/var/log/pm2/novowtt-backend-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
}
```

#### Passo 4: Salvar
- Pressione `Ctrl + O`
- Pressione `Enter`
- Pressione `Ctrl + X`

#### Passo 5: Iniciar
```bash
pm2 start ecosystem.config.cjs
```

---

## 🎯 RECOMENDAÇÃO

**Use a Opção 2** (mais simples e direta):

```bash
# 1. Iniciar aplicação
pm2 start server.js --name novowtt-backend

# 2. Verificar se está rodando
pm2 status

# 3. Ver logs
pm2 logs novowtt-backend --lines 20

# 4. Configurar auto-start
pm2 startup
# Copie e execute o comando que aparecer

# 5. Salvar
pm2 save
```

---

## ✅ Verificar se Funcionou

```bash
# Ver status
pm2 status
```

Deve mostrar:
```
┌─────┬──────────────────┬─────────┬─────────┬──────────┐
│ id  │ name             │ status  │ restart │ uptime   │
├─────┼──────────────────┼─────────┼─────────┼──────────┤
│ 0   │ novowtt-backend  │ online  │ 0       │ 5s       │
└─────┴──────────────────┴─────────┴─────────┴──────────┘
```

```bash
# Ver logs
pm2 logs novowtt-backend --lines 20
```

Deve mostrar:
```
🚀 Servidor iniciado na porta 3001
📡 Webhook disponível em: http://localhost:3001/webhook/novo-membro
```

---

## 🔄 Continuar Deploy

Depois que o PM2 estiver rodando, continue na **Etapa 10** do guia principal.
