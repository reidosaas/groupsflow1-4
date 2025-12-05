# 📱 Guia de Envio de Mensagens para Grupos WhatsApp

## 🎯 Como Funciona

O sistema já está configurado para enviar mensagens para grupos do WhatsApp usando a API Uazapi.

### 📋 Formato do ID do Grupo

Para enviar mensagens para grupos, você precisa usar o ID do grupo no formato:
```
120363012345678901@g.us
```

O ID sempre termina com `@g.us` para identificar que é um grupo.

## 🔍 Como Obter o ID do Grupo

### Método 1: Usar a Interface "Extrair IDs"

1. Acesse o Dashboard
2. Clique em "📋 Extrair IDs" no menu lateral
3. Clique em "🔍 Buscar Grupos"
4. Todos os grupos serão listados com seus IDs
5. Clique em "📋 Copiar" ao lado do grupo desejado

### Método 2: Via Webhook (Backend)

Quando alguém envia uma mensagem no grupo, o webhook recebe o `chatid` que contém o ID do grupo.

### Método 3: Via API Direta

Use o endpoint da Uazapi:
```
GET /group/list
```

## 📤 Como Enviar Mensagens

### Opção 1: Interface "Enviar Mensagens"

1. Acesse o Dashboard
2. Clique em "📨 Enviar Mensagens" no menu lateral
3. Clique em "🔍 Buscar Grupos"
4. Selecione os grupos desejados (pode selecionar múltiplos)
5. Digite sua mensagem
6. Opções adicionais:
   - ✅ **Mencionar todos**: Marca todos os membros do grupo
   - 📅 **Agendar envio**: Programa para data/hora futura
7. Clique em "📤 Enviar"

### Opção 2: Via Código (uazapi.js)

```javascript
import uazapiService from './services/uazapi'

// Configurar o serviço
uazapiService.configure(baseURL, token)

// Enviar mensagem de texto
const result = await uazapiService.sendTextToGroup(
  '120363012345678901@g.us',  // ID do grupo
  'Olá grupo!',                // Mensagem
  null,                        // scheduledTime (opcional)
  false                        // mentionAll (opcional)
)

// Enviar com menção a todos
const result = await uazapiService.sendTextToGroup(
  '120363012345678901@g.us',
  'Atenção @todos!',
  null,
  true  // Menciona todos os membros
)

// Enviar mídia
const result = await uazapiService.sendMediaToGroup(
  '120363012345678901@g.us',
  'image',                     // Tipo: image, video, document
  'https://exemplo.com/img.jpg', // URL do arquivo
  'Legenda da imagem'          // Texto (opcional)
)
```

## 📅 Agendamento de Mensagens

### Via Interface

1. Acesse "📨 Enviar Mensagens"
2. Selecione os grupos
3. Digite a mensagem
4. Marque "📅 Agendar envio"
5. Selecione data e hora
6. Clique em "📅 Agendar"

As mensagens agendadas ficam salvas no Supabase e podem ser gerenciadas em "📅 Agendamentos".

### Via Código

```javascript
// Agendar para daqui a 1 hora
const scheduledTime = Date.now() + (60 * 60 * 1000)

const result = await uazapiService.sendTextToGroup(
  '120363012345678901@g.us',
  'Mensagem agendada',
  scheduledTime
)
```

## 🎨 Funcionalidades Disponíveis

### ✅ Implementado

- ✅ Listar grupos
- ✅ Extrair IDs dos grupos
- ✅ Enviar mensagem de texto
- ✅ Enviar para múltiplos grupos
- ✅ Mencionar todos os membros (@all)
- ✅ Agendar mensagens
- ✅ Enviar mídia (imagem, vídeo, documento)
- ✅ Histórico de agendamentos
- ✅ Cancelar agendamentos
- ✅ Enviar agendamento imediatamente

### 📋 Estrutura de Dados

#### Grupo
```javascript
{
  id: "120363012345678901@g.us",
  name: "Nome do Grupo",
  participants: 25,
  unreadCount: 3,
  messageCount: 1250
}
```

#### Agendamento
```javascript
{
  id: 1,
  grupo_id: "120363012345678901@g.us",
  grupo_nome: "Nome do Grupo",
  mensagem: "Texto da mensagem",
  data_hora: "2024-12-25T10:00:00Z",
  status: "pendente", // pendente, enviado, erro
  user_id: "uuid-do-usuario",
  created_at: "2024-12-20T15:30:00Z"
}
```

## 🔧 Endpoints da API Uazapi

### Listar Grupos
```
GET /group/list
```

### Enviar Mensagem de Texto
```
POST /send/text
Body: {
  "number": "120363012345678901@g.us",
  "text": "Sua mensagem",
  "mentions": "all"  // Opcional: mencionar todos
}
```

### Enviar Mídia
```
POST /send/media
Body: {
  "number": "120363012345678901@g.us",
  "type": "image",  // image, video, document
  "file": "https://url-do-arquivo.com/imagem.jpg",
  "text": "Legenda opcional"
}
```

## 🎯 Casos de Uso

### 1. Envio Imediato para Múltiplos Grupos
```javascript
const grupos = [
  '120363012345678901@g.us',
  '120363098765432109@g.us'
]

for (const grupoId of grupos) {
  await uazapiService.sendTextToGroup(grupoId, 'Mensagem para todos')
  await new Promise(resolve => setTimeout(resolve, 1000)) // Aguardar 1s
}
```

### 2. Mensagem com Menção a Todos
```javascript
await uazapiService.sendTextToGroup(
  '120363012345678901@g.us',
  'Atenção! Reunião às 15h',
  null,
  true  // Menciona todos
)
```

### 3. Agendar Mensagem de Boas-vindas
```javascript
// Configurar no Supabase (tabela boas_vindas)
{
  grupo_id: '120363012345678901@g.us',
  mensagem: 'Bem-vindo(a) {nome}! 👋',
  ativo: true
}
```

## ⚠️ Observações Importantes

1. **Rate Limiting**: Aguarde pelo menos 1 segundo entre envios para evitar bloqueios
2. **Formato do ID**: Sempre use o formato completo com `@g.us`
3. **Permissões**: Certifique-se de que o número conectado é admin do grupo
4. **Webhook**: Para boas-vindas automáticas, configure o webhook no backend
5. **Supabase**: Agendamentos requerem as tabelas `agendamentos` e `boas_vindas` criadas

## 🐛 Troubleshooting

### Erro: "ID não disponível"
- Verifique se a API retornou o ID corretamente
- Use o botão "🔍 Ver dados completos" na interface para debug

### Erro ao enviar
- Verifique se o token está correto
- Confirme que o número está conectado
- Verifique se o grupo existe e você tem permissão

### Agendamento não envia
- Verifique se a tabela `agendamentos` existe no Supabase
- Confirme que as políticas RLS estão configuradas
- Verifique se o backend está rodando (para processar agendamentos)

## 📚 Arquivos Relacionados

- `frontend/src/services/uazapi.js` - Serviço de comunicação com API
- `frontend/src/components/Dashboard.jsx` - Interface principal
- `frontend/src/components/AgendarMensagem.jsx` - Modal de agendamento
- `backend/server.js` - Webhook e processamento de agendamentos
- `backend/supabase_boas_vindas.sql` - Schema da tabela de boas-vindas
- `frontend/supabase_agendamentos.sql` - Schema da tabela de agendamentos
