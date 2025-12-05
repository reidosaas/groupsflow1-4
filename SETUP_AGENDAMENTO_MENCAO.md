# 🔧 Setup: Agendamento com Menção

## Problema Resolvido
O agendamento não estava enviando mensagens nem marcando todos (@all) nos grupos.

## Correções Implementadas

### 1. Backend atualizado
- ✅ Agora usa endpoint correto: `/send/text-to-group`
- ✅ Adiciona `mentions: "all"` em todas as mensagens agendadas
- ✅ Busca credenciais específicas de cada usuário do Supabase

### 2. Sistema de credenciais por usuário
- ✅ Cada usuário tem suas próprias credenciais Uazapi
- ✅ Backend busca automaticamente as credenciais corretas

## 📋 Passo a Passo

### Passo 1: Criar tabela de credenciais no Supabase

1. Acesse seu projeto no Supabase
2. Vá em **SQL Editor**
3. Clique em **New Query**
4. Cole o conteúdo do arquivo `frontend/supabase_credenciais.sql`
5. Clique em **Run** (ou pressione Ctrl+Enter)

### Passo 2: Reiniciar o backend

O backend precisa ser reiniciado para carregar as novas alterações:

```bash
# Parar o backend atual (Ctrl+C no terminal)
# Depois iniciar novamente:
cd backend
npm start
```

### Passo 3: Configurar suas credenciais

1. Abra a aplicação no navegador
2. Vá em **Configurações** (ícone de engrenagem)
3. Preencha:
   - **Base URL**: Sua URL do Uazapi (ex: https://topconversa.uazapi.com)
   - **Token**: Seu token do Uazapi
4. Clique em **Salvar**

Agora suas credenciais estão salvas tanto no navegador quanto no Supabase!

### Passo 4: Testar agendamento

1. Vá em **Agendamentos**
2. Clique em **Nova Mensagem**
3. Selecione um grupo
4. Digite uma mensagem
5. Escolha data e hora (alguns minutos no futuro)
6. Clique em **Agendar**

Aguarde o horário agendado e verifique:
- ✅ Mensagem foi enviada
- ✅ Todos os membros foram marcados (@all)

## 🔍 Como Verificar se Está Funcionando

### No console do backend:
```
⏰ Executando cron job...
🔍 Verificando agendamentos pendentes...
📤 Encontrados 1 agendamento(s) para enviar
Enviando para grupo: 120363123456789@g.us
✅ Mensagem enviada para Meu Grupo
```

### No WhatsApp:
- Mensagem aparece no grupo
- Todos os membros são marcados (aparecem em azul)
- Notificação para todos os membros

## ⚠️ Troubleshooting

### Mensagem não foi enviada
1. Verifique se o backend está rodando
2. Verifique os logs do backend no terminal
3. Confirme que suas credenciais estão corretas nas Configurações

### Menção não funciona
1. Verifique se o grupo permite menções
2. Confirme que você é admin do grupo
3. Teste primeiro com o componente "Testar Menção"

### Erro "Credenciais não encontradas"
1. Vá em Configurações
2. Salve suas credenciais novamente
3. Aguarde alguns segundos
4. Tente agendar novamente

## 📝 Notas Técnicas

### Formato correto para grupos:
```javascript
{
  groupId: "120363123456789@g.us",
  text: "Sua mensagem aqui",
  mentions: "all"  // ← Isso marca todos!
}
```

### Endpoint correto:
- ❌ `/send/text` - Para mensagens individuais
- ✅ `/send/text-to-group` - Para grupos com menção

### Verificação a cada minuto:
O backend verifica agendamentos pendentes a cada 1 minuto automaticamente.
