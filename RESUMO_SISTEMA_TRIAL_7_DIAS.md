# 🎁 Sistema de Trial Gratuito de 7 Dias

## ✅ Implementado

### 1. **Cadastro Automático com Trial**
- Quando usuário se cadastra, recebe automaticamente **7 dias de trial gratuito**
- Data de validade é calculada: `hoje + 7 dias`
- Usuário pode usar o sistema por 7 dias sem pagar

### 2. **Botão de Editar Validade**
- Admin tem botão **"📅 Validade"** em cada usuário
- Clica e digita nova data (ex: 2025-12-31)
- Sistema atualiza e reativa usuário se necessário

### 3. **Indicadores Visuais**
- 🟢 **Verde**: Mais de 7 dias restantes
- 🟡 **Amarelo**: 7 dias ou menos (mostra "⏰ Vence em breve")
- 🔴 **Vermelho**: Vencido (mostra "⚠️ Vencido")

### 4. **Suspensão Automática**
- Cron roda todo dia à meia-noite
- Suspende usuários com data vencida
- Usuário não consegue mais fazer login

## 🚀 Como Funciona

### Fluxo do Usuário
```
1. Usuário se cadastra
   ↓
2. Sistema define validade = hoje + 7 dias
   ↓
3. Usuário usa o sistema por 7 dias (trial gratuito)
   ↓
4. No dia 8, cron suspende automaticamente
   ↓
5. Admin pode renovar alterando a data
```

### Fluxo do Admin
```
1. Admin vê lista de usuários
   ↓
2. Vê coluna "Validade" com data e badge colorido
   ↓
3. Clica em "📅 Validade" do usuário
   ↓
4. Digite nova data (ex: 2025-12-31)
   ↓
5. Sistema atualiza e reativa se necessário
```

## 📋 Setup Completo

### Passo 1: Executar SQL
Execute o arquivo **`ADICIONAR_SISTEMA_VALIDADE.sql`** no Supabase SQL Editor.

Este SQL vai:
- ✅ Adicionar campo `expiration_date`
- ✅ Definir 7 dias para usuários existentes
- ✅ Criar trigger para novos usuários (7 dias automático)
- ✅ Criar função de suspensão automática
- ✅ Criar cron job (roda todo dia à meia-noite)
- ✅ Criar função para admin alterar validade

### Passo 2: Recarregar Sistema
1. Recarregue a página (F5)
2. Faça login como admin
3. Vá em "Gerenciar Usuários"
4. Veja a coluna "Validade"

### Passo 3: Testar
1. Cadastre um novo usuário
2. Veja que ele tem 7 dias de validade
3. Clique em "📅 Validade"
4. Altere para outra data
5. Confirme que funcionou

## 💡 Exemplos de Uso

### Exemplo 1: Trial de 7 Dias
```
Usuário se cadastra hoje (29/11/2025)
Sistema define validade: 06/12/2025
Usuário tem 7 dias para testar
No dia 07/12/2025, é suspenso automaticamente
```

### Exemplo 2: Renovação Mensal
```
Admin clica em "📅 Validade"
Digite: 2025-12-29 (30 dias)
Usuário tem mais 30 dias de acesso
```

### Exemplo 3: Plano Anual
```
Admin clica em "📅 Validade"
Digite: 2026-11-29 (1 ano)
Usuário tem 1 ano de acesso
```

### Exemplo 4: Vitalício
```
Admin clica em "📅 Validade"
Digite: 2099-12-31
Usuário tem acesso "vitalício"
```

## 🎨 Interface

### Coluna Validade
Mostra a data de vencimento com badge colorido:

```
┌─────────────────────────────────┐
│ Validade                        │
├─────────────────────────────────┤
│ 🟢 06/12/2025                   │
│                                 │
│ 🟡 02/12/2025                   │
│ ⏰ Vence em breve               │
│                                 │
│ 🔴 25/11/2025                   │
│ ⚠️ Vencido                      │
└─────────────────────────────────┘
```

### Botão Validade
```
┌──────────────────────────────────┐
│ [📅 Validade] [🚫 Suspender] ... │
└──────────────────────────────────┘
```

Clica em "📅 Validade" → Abre prompt → Digite nova data → Confirma

## 🔧 Configurações

### Alterar Período de Trial
Para mudar de 7 para 14 dias:

**No SQL:**
```sql
-- Alterar trigger
CREATE OR REPLACE FUNCTION set_trial_expiration()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.expiration_date IS NULL THEN
    NEW.expiration_date := CURRENT_DATE + INTERVAL '14 days';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

**No Cadastro.jsx:**
```javascript
expirationDate.setDate(expirationDate.getDate() + 14) // Mudar de 7 para 14
```

### Alterar Horário do Cron
Para rodar às 3h da manhã (UTC):
```sql
SELECT cron.schedule(
  'suspend-expired-users',
  '0 3 * * *', -- 3h da manhã
  $$SELECT suspend_expired_users()$$
);
```

## 📊 Consultas Úteis

### Ver usuários em trial
```sql
SELECT 
  nome,
  email,
  expiration_date,
  expiration_date - CURRENT_DATE as dias_restantes
FROM user_profiles
WHERE expiration_date <= CURRENT_DATE + INTERVAL '7 days'
  AND expiration_date >= CURRENT_DATE
ORDER BY expiration_date;
```

### Ver usuários que venceram hoje
```sql
SELECT 
  nome,
  email,
  expiration_date
FROM user_profiles
WHERE expiration_date = CURRENT_DATE;
```

### Estender trial de todos os usuários em 7 dias
```sql
UPDATE user_profiles
SET expiration_date = expiration_date + INTERVAL '7 days'
WHERE status = 'active'
  AND expiration_date <= CURRENT_DATE + INTERVAL '7 days';
```

## ✅ Checklist

- [x] Campo `expiration_date` criado
- [x] Trigger define 7 dias automaticamente
- [x] Cadastro define 7 dias no código
- [x] Botão "📅 Validade" funcionando
- [x] Badges coloridos (verde/amarelo/vermelho)
- [x] Cron suspende automaticamente
- [x] Admin pode alterar validade
- [x] Sistema reativa ao estender validade

## 🎯 Resultado Final

✅ **Sistema de Trial Completo**
- Novos usuários recebem 7 dias grátis automaticamente
- Admin vê e edita validade com um clique
- Suspensão automática no vencimento
- Indicadores visuais claros
- Fácil de gerenciar e escalar
