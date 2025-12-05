# 📅 Sistema de Validade de Assinatura

## 🎯 Funcionalidades

### Para Administradores
- ✅ Ver data de validade de cada usuário
- ✅ Alterar data de validade com um clique
- ✅ Indicadores visuais (vencido, vence em breve, ativo)
- ✅ Suspensão automática de usuários vencidos

### Para Usuários
- ✅ Sistema suspende automaticamente quando vence
- ✅ Não conseguem usar o sistema após vencimento
- ✅ Admin pode reativar alterando a data

## 🛠️ Setup

### Passo 1: Executar SQL no Supabase

Execute o arquivo **`ADICIONAR_SISTEMA_VALIDADE.sql`** no Supabase SQL Editor.

Este SQL vai:
1. Adicionar campo `expiration_date` na tabela `user_profiles`
2. Definir validade padrão de 30 dias para usuários existentes
3. Criar função para suspender usuários vencidos
4. Criar cron job para rodar todo dia à meia-noite
5. Criar função para admin alterar validade

### Passo 2: Verificar se o Cron Foi Criado

Execute no Supabase:
```sql
SELECT * FROM cron.job;
```

Deve aparecer um job chamado `suspend-expired-users`.

### Passo 3: Testar no Sistema

1. Faça login como **admin**
2. Vá em **"Gerenciar Usuários"**
3. Veja a coluna **"Validade"** com as datas
4. Clique no botão **"📅 Validade"** de um usuário
5. Digite uma nova data (ex: 2025-12-31)
6. Confirme

## 📊 Indicadores Visuais

### Badge Verde (Ativo)
- Data de validade > 7 dias no futuro
- Usuário pode usar o sistema normalmente

### Badge Amarelo (Vence em Breve)
- Data de validade entre hoje e 7 dias
- Mostra "⏰ Vence em breve"
- Usuário ainda pode usar

### Badge Vermelho (Vencido)
- Data de validade no passado
- Mostra "⚠️ Vencido"
- Usuário será suspenso automaticamente

## 🤖 Cron Job Automático

### Como Funciona
- Roda **todo dia às 00:00** (meia-noite)
- Busca usuários com `expiration_date < hoje`
- Altera status para `suspended`
- Usuário não consegue mais fazer login

### Ver Logs do Cron
```sql
SELECT * FROM cron.job_run_details 
WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'suspend-expired-users')
ORDER BY start_time DESC
LIMIT 10;
```

### Desabilitar Cron (se necessário)
```sql
SELECT cron.unschedule('suspend-expired-users');
```

### Reabilitar Cron
```sql
SELECT cron.schedule(
  'suspend-expired-users',
  '0 0 * * *',
  $$SELECT suspend_expired_users()$$
);
```

## 💡 Casos de Uso

### Caso 1: Novo Usuário
1. Usuário se cadastra
2. Sistema define validade para **hoje + 30 dias**
3. Usuário tem 30 dias para usar
4. No dia 31, cron suspende automaticamente

### Caso 2: Renovação
1. Admin clica em "📅 Validade"
2. Define nova data (ex: +30 dias)
3. Se usuário estava suspenso, é reativado automaticamente
4. Usuário volta a ter acesso

### Caso 3: Teste/Trial
1. Admin define validade para **hoje + 7 dias**
2. Usuário tem 7 dias de teste
3. Badge fica amarelo nos últimos 7 dias
4. No dia 8, é suspenso automaticamente

### Caso 4: Vitalício
1. Admin define validade para **2099-12-31**
2. Usuário tem acesso "vitalício"
3. Badge sempre verde

## 🔧 Funções Disponíveis

### extend_user_expiration
Altera data de validade de um usuário (apenas admin).

```sql
SELECT extend_user_expiration(
  'user-id-aqui'::uuid,
  '2025-12-31'::date
);
```

### suspend_expired_users
Suspende todos os usuários vencidos.

```sql
SELECT suspend_expired_users();
```

## 📝 Consultas Úteis

### Ver usuários vencidos
```sql
SELECT 
  nome,
  email,
  expiration_date,
  status
FROM user_profiles
WHERE expiration_date < CURRENT_DATE
ORDER BY expiration_date;
```

### Ver usuários que vencem em 7 dias
```sql
SELECT 
  nome,
  email,
  expiration_date,
  expiration_date - CURRENT_DATE as dias_restantes
FROM user_profiles
WHERE expiration_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days'
ORDER BY expiration_date;
```

### Estender validade de todos os usuários em 30 dias
```sql
UPDATE user_profiles
SET expiration_date = expiration_date + INTERVAL '30 days'
WHERE status = 'active';
```

### Definir validade padrão para novos usuários
```sql
-- Adicionar trigger para definir validade ao criar usuário
CREATE OR REPLACE FUNCTION set_default_expiration()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.expiration_date IS NULL THEN
    NEW.expiration_date := CURRENT_DATE + INTERVAL '30 days';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_expiration_on_insert
  BEFORE INSERT ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_default_expiration();
```

## ⚠️ Importante

### Backup Antes de Suspender
O cron suspende automaticamente. Certifique-se de:
- Avisar usuários antes do vencimento
- Ter sistema de notificação por email
- Fazer backup antes de mudanças em massa

### Fuso Horário
O cron usa o fuso horário do servidor Supabase (geralmente UTC).
Ajuste se necessário:
```sql
-- Rodar às 3h da manhã (UTC-3 = 00:00 BRT)
SELECT cron.schedule(
  'suspend-expired-users',
  '0 3 * * *',
  $$SELECT suspend_expired_users()$$
);
```

## 🎨 Personalização

### Alterar Período de Aviso
Mudar de 7 dias para 15 dias:
```javascript
// No AdminUsuarios.jsx, linha do badge amarelo:
new Date(user.expiration_date) <= new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
```

### Alterar Validade Padrão
Mudar de 30 para 60 dias:
```sql
UPDATE user_profiles 
SET expiration_date = CURRENT_DATE + INTERVAL '60 days'
WHERE expiration_date IS NULL;
```

## ✅ Resultado Final

- ✅ Admin vê data de validade de cada usuário
- ✅ Botão para alterar validade com um clique
- ✅ Indicadores visuais (verde/amarelo/vermelho)
- ✅ Cron suspende automaticamente usuários vencidos
- ✅ Sistema multi-tenant com controle de assinatura
