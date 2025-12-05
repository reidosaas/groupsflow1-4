# 🔧 Como Executar o SQL de Credenciais

## ⚠️ ERRO ATUAL
```
❌ Credenciais Uazapi não encontradas para este usuário
```

## 🎯 SOLUÇÃO: Executar SQL no Supabase

### Passo 1: Abrir o Supabase
1. Acesse: https://supabase.com
2. Faça login
3. Selecione seu projeto: **dcckwpfurmrfdmgujrql**

### Passo 2: Abrir SQL Editor
1. No menu lateral esquerdo, clique em **SQL Editor**
2. Clique no botão **New Query** (ou **+ New query**)

### Passo 3: Copiar e Colar o SQL
1. Abra o arquivo: `frontend/supabase_credenciais.sql`
2. Copie TODO o conteúdo (Ctrl+A, Ctrl+C)
3. Cole no SQL Editor do Supabase (Ctrl+V)

### Passo 4: Executar
1. Clique no botão **Run** (ou pressione Ctrl+Enter)
2. Aguarde a mensagem: **Success. No rows returned**

### Passo 5: Verificar se funcionou
Execute no terminal do backend:
```bash
cd backend
node testar-credenciais.js
```

Deve aparecer:
```
✅ Tabela credenciais_uazapi existe!
📊 Total de credenciais cadastradas: 0
```

### Passo 6: Salvar suas credenciais
1. Abra a aplicação no navegador
2. Clique no ícone de **Configurações** (engrenagem no canto superior direito)
3. Preencha:
   - **Base URL**: `https://topconversa.uazapi.com`
   - **Token**: `cbb9b248-8e0b-45d9-9ee8-10b236bbcf2f`
4. Clique em **Salvar**

### Passo 7: Verificar novamente
Execute novamente:
```bash
node testar-credenciais.js
```

Agora deve aparecer:
```
✅ Tabela credenciais_uazapi existe!
📊 Total de credenciais cadastradas: 1

📝 Credenciais encontradas:
1. User ID: xxx-xxx-xxx
   URL: https://topconversa.uazapi.com
   Token: cbb9b248-8...
```

### Passo 8: Testar agendamento
1. Vá em **Agendamentos**
2. Crie um novo agendamento para daqui 2 minutos
3. Aguarde e verifique se:
   - ✅ Mensagem foi enviada
   - ✅ Todos foram marcados (@all)

## 🔍 Como Saber se Está Funcionando

### No terminal do backend, você verá:
```
⏰ Executando cron job...
🔍 Verificando agendamentos pendentes...
📤 Encontrados 1 agendamento(s) para enviar
Enviando para: Seu Grupo
Enviando para grupo: 120363123456789@g.us
✅ Mensagem enviada para Seu Grupo
```

### No WhatsApp:
- Mensagem aparece no grupo
- Todos os membros são marcados (em azul)
- Todos recebem notificação

## ❓ Troubleshooting

### Erro: "table already exists"
✅ Tudo bem! A tabela já foi criada. Pule para o Passo 5.

### Erro: "permission denied"
❌ Você não tem permissão. Verifique se está usando o projeto correto.

### Erro: "Could not find the table"
❌ O SQL não foi executado. Volte ao Passo 2.

### Credenciais não aparecem após salvar
1. Abra o Console do navegador (F12)
2. Vá na aba **Console**
3. Procure por erros em vermelho
4. Se houver erro de RLS, execute o SQL novamente

## 📋 SQL Completo (para referência)

```sql
-- Tabela para armazenar credenciais Uazapi de cada usuário
CREATE TABLE IF NOT EXISTS credenciais_uazapi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  uazapi_url TEXT NOT NULL,
  uazapi_token TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Habilitar RLS
ALTER TABLE credenciais_uazapi ENABLE ROW LEVEL SECURITY;

-- Política: usuários podem ver apenas suas próprias credenciais
CREATE POLICY "Usuários podem ver suas credenciais"
  ON credenciais_uazapi
  FOR SELECT
  USING (auth.uid() = user_id);

-- Política: usuários podem inserir suas próprias credenciais
CREATE POLICY "Usuários podem inserir suas credenciais"
  ON credenciais_uazapi
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Política: usuários podem atualizar suas próprias credenciais
CREATE POLICY "Usuários podem atualizar suas credenciais"
  ON credenciais_uazapi
  FOR UPDATE
  USING (auth.uid() = user_id);
```
