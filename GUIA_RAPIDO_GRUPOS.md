# 🚀 Guia Rápido: Envio para Grupos WhatsApp

## ⚡ Início Rápido

### 1️⃣ Obter IDs dos Grupos

**Via Interface:**
```
Dashboard → Extrair IDs → Buscar Grupos → Copiar ID
```

**Formato do ID:**
```
120363012345678901@g.us
```

### 2️⃣ Enviar Mensagem

**Via Interface:**
```
Dashboard → Enviar Mensagens → Buscar Grupos → Selecionar → Enviar
```

**Via Código:**
```javascript
import uazapiService from './services/uazapi'

// Configurar
uazapiService.configure(baseURL, token)

// Enviar
await uazapiService.sendTextToGroup(
  '120363012345678901@g.us',
  'Sua mensagem aqui'
)
```

## 📋 Funcionalidades Principais

| Funcionalidade | Como Usar |
|----------------|-----------|
| **Listar Grupos** | Dashboard → Grupos → Buscar Grupos |
| **Extrair IDs** | Dashboard → Extrair IDs → Buscar Grupos |
| **Enviar Mensagem** | Dashboard → Enviar Mensagens |
| **Mencionar Todos** | Marcar checkbox "📢 Mencionar todos" |
| **Agendar Envio** | Marcar checkbox "📅 Agendar envio" |
| **Múltiplos Grupos** | Selecionar vários grupos na lista |
| **Enviar Mídia** | Usar `sendMediaToGroup()` no código |

## 💡 Exemplos Rápidos

### Enviar para 1 Grupo
```javascript
await uazapiService.sendTextToGroup(
  '120363012345678901@g.us',
  'Olá grupo!'
)
```

### Enviar com @todos
```javascript
await uazapiService.sendTextToGroup(
  '120363012345678901@g.us',
  'Atenção!',
  null,
  true  // mentionAll
)
```

### Enviar Imagem
```javascript
await uazapiService.sendMediaToGroup(
  '120363012345678901@g.us',
  'image',
  'https://exemplo.com/img.jpg',
  'Legenda'
)
```

### Enviar para Múltiplos
```javascript
const grupos = ['grupo1@g.us', 'grupo2@g.us']

for (const id of grupos) {
  await uazapiService.sendTextToGroup(id, 'Mensagem')
  await new Promise(r => setTimeout(r, 1000)) // Aguardar 1s
}
```

### Agendar Mensagem
```javascript
const dataHora = new Date('2024-12-25T10:00:00').getTime()

await uazapiService.sendTextToGroup(
  '120363012345678901@g.us',
  'Mensagem agendada',
  dataHora
)
```

## 🎯 Casos de Uso Comuns

### 1. Envio em Massa
```
1. Extrair IDs → Buscar Grupos
2. Enviar Mensagens → Selecionar Todos
3. Digitar mensagem → Enviar
```

### 2. Agendamento
```
1. Enviar Mensagens → Selecionar grupos
2. Marcar "Agendar envio"
3. Escolher data/hora → Agendar
4. Ver em "Agendamentos"
```

### 3. Boas-vindas Automáticas
```
1. Boas-vindas → Buscar Grupos
2. Ativar grupo → Digitar mensagem
3. Salvar Configurações
4. Webhook processa automaticamente
```

## ⚙️ Configuração

### Frontend (.env)
```env
VITE_SUPABASE_URL=sua-url
VITE_SUPABASE_ANON_KEY=sua-key
```

### Backend (.env)
```env
UAZAPI_URL=https://topconversa.uazapi.com
UAZAPI_TOKEN=seu-token
SUPABASE_URL=sua-url
SUPABASE_KEY=sua-key
```

### Supabase

**Tabela agendamentos:**
```sql
-- Ver arquivo: frontend/supabase_agendamentos.sql
```

**Tabela boas_vindas:**
```sql
-- Ver arquivo: backend/supabase_boas_vindas.sql
```

## 🔧 Endpoints API

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/group/list` | GET | Listar grupos |
| `/send/text` | POST | Enviar texto |
| `/send/media` | POST | Enviar mídia |
| `/group/info` | GET | Info do grupo |

## ⚠️ Dicas Importantes

1. **Rate Limiting**: Aguarde 1-2 segundos entre envios
2. **Formato ID**: Sempre use `@g.us` no final
3. **Permissões**: Seja admin do grupo
4. **Webhook**: Configure para boas-vindas automáticas
5. **Backup**: Exporte IDs em CSV regularmente

## 🐛 Problemas Comuns

| Problema | Solução |
|----------|---------|
| ID não aparece | Clique em "Ver dados completos" para debug |
| Erro ao enviar | Verifique token e conexão |
| Agendamento não envia | Verifique tabela no Supabase |
| Menção não funciona | Use `mentionAll: true` |

## 📚 Documentação Completa

- **Guia Detalhado**: `ENVIO_GRUPOS.md`
- **Exemplos de Código**: `exemplos/enviar-para-grupos.js`
- **Setup Backend**: `backend/README.md`
- **Setup Frontend**: `frontend/SUPABASE_SETUP.md`

## 🎓 Tutoriais

### Tutorial 1: Primeiro Envio
```
1. Configure Uazapi (Configurações)
2. Busque grupos (Extrair IDs)
3. Copie um ID
4. Vá em Enviar Mensagens
5. Selecione o grupo
6. Digite e envie
```

### Tutorial 2: Envio Agendado
```
1. Enviar Mensagens → Selecionar grupos
2. Marcar "Agendar envio"
3. Escolher data/hora futura
4. Clicar em "Agendar"
5. Verificar em "Agendamentos"
6. Aguardar ou "Enviar Agora"
```

### Tutorial 3: Boas-vindas
```
1. Criar tabela (supabase_boas_vindas.sql)
2. Configurar webhook (backend)
3. Boas-vindas → Ativar grupos
4. Digitar mensagens
5. Salvar
6. Testar adicionando membro
```

## 🚀 Próximos Passos

1. ✅ Configure suas credenciais
2. ✅ Teste com um grupo
3. ✅ Configure agendamentos
4. ✅ Ative boas-vindas
5. ✅ Explore funcionalidades avançadas

## 💬 Suporte

- Veja logs no console (F12)
- Use botão "Ver dados completos"
- Verifique documentação da Uazapi
- Teste endpoints manualmente

---

**Pronto para começar! 🎉**
