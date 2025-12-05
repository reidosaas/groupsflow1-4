# 🧪 Como Testar a Menção em Grupos

## 🎯 Problema

A menção a todos os membros do grupo não está funcionando. Diferentes APIs WhatsApp usam formatos diferentes para mencionar todos.

## ✅ Solução: Ferramenta de Teste

Criei uma ferramenta que testa **6 formatos diferentes** automaticamente para descobrir qual funciona com sua API.

## 📋 Como Usar

### 1. Acesse a Ferramenta

1. Abra a aplicação: http://localhost:3000
2. Faça login
3. No menu lateral, clique em **"🧪 Testar Menção"**

### 2. Configure

1. Certifique-se de que suas credenciais Uazapi estão configuradas em **⚙️ Configurações**
2. Na tela de teste, cole o **ID do grupo** (formato: `120363012345678901@g.us`)
3. Edite a mensagem de teste se desejar

### 3. Execute o Teste

1. Clique em **"🧪 Testar Todos os Formatos"**
2. Aguarde enquanto a ferramenta testa 6 formatos diferentes
3. Cada teste envia uma mensagem com 2 segundos de intervalo

### 4. Verifique os Resultados

**No Dashboard:**
- Veja os resultados de cada teste
- ✅ = Sucesso (API aceitou)
- ❌ = Erro (API rejeitou)

**No WhatsApp:**
- Abra o grupo no WhatsApp
- Veja qual mensagem mencionou todos os membros
- Essa é a que funcionou!

## 🔬 Formatos Testados

A ferramenta testa estes 6 formatos:

### Teste 1: `mentions: "all"`
```json
{
  "number": "120363012345678901@g.us",
  "text": "Mensagem",
  "mentions": "all"
}
```

### Teste 2: `mentionAll: true`
```json
{
  "number": "120363012345678901@g.us",
  "text": "Mensagem",
  "mentionAll": true
}
```

### Teste 3: `mention_all: true`
```json
{
  "number": "120363012345678901@g.us",
  "text": "Mensagem",
  "mention_all": true
}
```

### Teste 4: `mentions: []`
```json
{
  "number": "120363012345678901@g.us",
  "text": "Mensagem",
  "mentions": []
}
```

### Teste 5: `@everyone` no texto
```json
{
  "number": "120363012345678901@g.us",
  "text": "@everyone\n\nMensagem"
}
```

### Teste 6: Array de IDs dos participantes
```json
{
  "number": "120363012345678901@g.us",
  "text": "Mensagem",
  "mentions": ["5511999999999@c.us", "5511888888888@c.us", ...]
}
```

## 📊 Interpretando os Resultados

### ✅ Sucesso na API mas não mencionou no WhatsApp
- A API aceitou o payload
- Mas o formato não é o correto para menção
- Continue testando os outros

### ✅ Sucesso na API E mencionou no WhatsApp
- **Este é o formato correto!**
- Anote qual teste funcionou
- Use esse formato no código

### ❌ Erro na API
- A API rejeitou o payload
- Esse formato não é suportado
- Ignore e veja os próximos

## 🔧 Depois de Descobrir o Formato

Quando descobrir qual formato funciona, você pode:

### Opção 1: Usar a Interface
- Vá em **"📨 Enviar Mensagens"**
- Marque **"📢 Mencionar todos"**
- O código já tenta múltiplos formatos automaticamente

### Opção 2: Atualizar o Código
Se quiser fixar o formato que funciona, edite `frontend/src/services/uazapi.js`:

```javascript
async sendTextToGroup(groupJid, text, scheduledTime = null, mentionAll = false) {
  const payload = {
    number: groupJid,
    text: text
  }

  if (mentionAll && groupJid.includes('@g.us')) {
    // Use o formato que funcionou no teste
    payload.mentions = "all"  // OU mentionAll: true, etc
  }

  const response = await this.client.post('/send/text', payload)
  return { success: true, data: response.data }
}
```

## 🐛 Troubleshooting

### Nenhum formato funcionou
1. **Verifique se você é admin do grupo**
   - Apenas admins podem mencionar todos
   
2. **Verifique a documentação da sua API**
   - Acesse a documentação da Uazapi
   - Procure por "mention" ou "tag all"
   
3. **Teste com outro grupo**
   - Alguns grupos podem ter restrições

### API retorna erro 401/403
- Token inválido ou expirado
- Reconfigure em **⚙️ Configurações**

### Mensagem não chega no grupo
- Verifique se o número está conectado
- Verifique se o grupo existe
- Verifique se você não foi removido do grupo

## 📝 Reportar Resultado

Depois de testar, me informe qual formato funcionou:

```
Formato que funcionou: Teste X
Payload usado: { ... }
```

Assim posso atualizar o código para usar o formato correto por padrão!

## 🎓 Exemplo de Uso

```
1. Acesso: Dashboard → 🧪 Testar Menção
2. ID do Grupo: 120363012345678901@g.us
3. Mensagem: "Teste de menção"
4. Clique: 🧪 Testar Todos os Formatos
5. Aguarde: ~15 segundos (6 testes x 2s)
6. Verifique: WhatsApp para ver qual mencionou
7. Resultado: "Teste 2 funcionou!"
8. Use: mentionAll: true nos próximos envios
```

## 🚀 Próximos Passos

Após descobrir o formato correto:

1. ✅ Anote o formato que funcionou
2. ✅ Teste novamente para confirmar
3. ✅ Use na interface "Enviar Mensagens"
4. ✅ Configure para boas-vindas automáticas
5. ✅ Documente para sua equipe

---

**Boa sorte com os testes! 🎉**
