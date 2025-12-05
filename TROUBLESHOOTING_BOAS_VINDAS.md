# 🔧 Troubleshooting: Boas-vindas Automáticas

## ❌ Problema: Mensagem não está sendo enviada no cadastro

### Checklist de Verificação:

#### 1. ✅ Tabela criada no Supabase?
Execute o SQL no Supabase SQL Editor:
```sql
-- Verificar se a tabela existe
SELECT * FROM admin_welcome_config;
```

Se der erro "relation does not exist", execute:
- Arquivo: `frontend/supabase_admin_welcome_config.sql`

#### 2. ✅ Configuração está ativa?
No painel admin, vá em "Boas-vindas Automáticas" e verifique:
- [ ] Checkbox "Enviar mensagem automaticamente" está marcado
- [ ] Mensagem está preenchida
- [ ] Botão "Salvar Configuração" foi clicado

#### 3. ✅ Credenciais configuradas?
- [ ] Vá em "⚙️ Configurações"
- [ ] Server URL está preenchido
- [ ] Instance Token está preenchido
- [ ] Clicou em "Salvar Configurações"

#### 4. ✅ Verificar no console do navegador (F12)
Durante o cadastro, deve aparecer:
```
📨 Tentando enviar mensagem de boas-vindas...
✅ Configuração encontrada
✅ Credenciais encontradas
📱 Número formatado: (11) 99999-9999 -> 5511999999999
📤 Enviando mensagem para: 5511999999999
```

Se aparecer:
- `⚠️ Nenhuma configuração de boas-vindas ativa encontrada` → Ative a configuração
- `⚠️ Credenciais do admin não encontradas` → Configure credenciais
- Outro erro → Veja detalhes no console

#### 5. ✅ Verificar políticas RLS
Execute no Supabase:
```sql
-- Verificar políticas da tabela admin_welcome_config
SELECT * FROM pg_policies WHERE tablename = 'admin_welcome_config';

-- Verificar políticas da tabela credenciais_uazapi
SELECT * FROM pg_policies WHERE tablename = 'credenciais_uazapi';
```

#### 6. ✅ Testar manualmente
1. Faça login como admin
2. Vá em "Boas-vindas Automáticas"
3. Digite um número de teste
4. Clique em "🧪 Testar Envio"
5. Se funcionar, o problema está no cadastro
6. Se não funcionar, o problema está nas credenciais

## 🐛 Erros Comuns

### Erro: "Could not find the table 'public.admin_welcome_config'"
**Solução**: Execute o SQL `frontend/supabase_admin_welcome_config.sql`

### Erro: "Could not find the table 'public.credenciais_uazapi'"
**Solução**: Execute o SQL `frontend/supabase_credenciais.sql`

### Erro: "Method Not Allowed"
**Solução**: Verifique se:
- Endpoint está correto: `/send/text`
- Header está correto: `token: {seu_token}`
- Body está correto: `{ number, text }`

### Mensagem não chega no WhatsApp
**Possíveis causas**:
1. Número está incorreto (falta +55)
2. WhatsApp não está conectado
3. API está com problema
4. Token expirou

## 🔍 Debug Avançado

### Verificar se configuração existe
```sql
SELECT * FROM admin_welcome_config WHERE ativo = true;
```

### Verificar se credenciais existem
```sql
SELECT user_id, uazapi_url FROM credenciais_uazapi;
```

### Verificar logs no console
Abra F12 → Console e procure por:
- Mensagens começando com 📨, ✅, ⚠️, ❌
- Erros em vermelho

### Testar API diretamente
Use o Postman ou curl:
```bash
curl -X POST https://topconversa.uazapi.com/send/text \
  -H "Content-Type: application/json" \
  -H "token: SEU_TOKEN" \
  -d '{
    "number": "5511999999999",
    "text": "Teste"
  }'
```

## 📝 Passo a Passo Completo

### 1. Criar Tabela
```sql
-- Copiar e colar conteúdo de:
-- frontend/supabase_admin_welcome_config.sql
```

### 2. Configurar como Admin
1. Login como admin
2. ⚙️ Configurações
3. Preencher Server URL e Token
4. Salvar

### 3. Configurar Boas-vindas
1. 👋 Boas-vindas Automáticas
2. Personalizar mensagem
3. Marcar checkbox "Enviar automaticamente"
4. Salvar Configuração

### 4. Testar
1. Digite número de teste
2. Clique em "🧪 Testar Envio"
3. Verifique se recebeu

### 5. Cadastrar Novo Usuário
1. Logout (ou aba anônima)
2. Criar Conta
3. Preencher dados (incluindo WhatsApp)
4. Criar Conta
5. Verificar WhatsApp

## 💡 Dicas

- Use F12 para ver logs em tempo real
- Teste primeiro com o botão de teste
- Verifique se o número está no formato correto
- Confirme que a instância está conectada
- Verifique se o token não expirou

## 🆘 Ainda não funciona?

1. Verifique TODOS os itens do checklist
2. Veja os logs no console (F12)
3. Teste a API diretamente
4. Verifique se as tabelas existem
5. Confirme que as políticas RLS estão corretas

## 📞 Informações Úteis

### Formato do Número
- ✅ Correto: `5511999999999`
- ❌ Errado: `11999999999` (falta 55)
- ❌ Errado: `+5511999999999` (não precisa +)
- ❌ Errado: `(11) 99999-9999` (será formatado automaticamente)

### Endpoint da API
- URL: `{baseURL}/send/text`
- Method: `POST`
- Headers: `Content-Type: application/json`, `token: {token}`
- Body: `{ "number": "5511999999999", "text": "mensagem" }`

### Tabelas Necessárias
1. `admin_welcome_config` - Configuração de boas-vindas
2. `credenciais_uazapi` - Credenciais da API
3. `user_profiles` - Perfil dos usuários

---

**Última atualização**: 30/11/2025
