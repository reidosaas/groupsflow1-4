# 🚀 Groups Flow - Configuração SaaS

## Transformando em SaaS Multi-tenant

Este guia explica como configurar o Groups Flow como um SaaS com múltiplos usuários e controle administrativo.

---

## 📋 Estrutura de Usuários

### Tipos de Usuário

1. **Admin (Administrador)**
   - Gerencia todos os usuários
   - Pode suspender/reativar usuários
   - Pode promover usuários a admin
   - Visualiza dashboard de estatísticas
   - NÃO envia mensagens (apenas administra)

2. **User (Usuário)**
   - Usa todas as funcionalidades do sistema
   - Envia mensagens, agenda, configura boas-vindas
   - Gerencia suas próprias credenciais
   - Acesso limitado ao seu próprio conteúdo

---

## 1️⃣ Executar SQL no Supabase

1. Acesse: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá em **SQL Editor**
4. Abra o arquivo `frontend/supabase_saas_usuarios.sql`
5. Copie TODO o conteúdo
6. Cole no SQL Editor
7. Clique em **Run**

Isso criará:
- ✅ Tabela `user_profiles`
- ✅ Políticas de segurança (RLS)
- ✅ Funções para suspender/reativar usuários
- ✅ Triggers automáticos
- ✅ View de estatísticas

---

## 2️⃣ Criar Primeiro Administrador

Após executar o SQL e criar sua conta no sistema:

```sql
-- No SQL Editor do Supabase, execute:
UPDATE user_profiles 
SET role = 'admin' 
WHERE email = 'seu-email@exemplo.com';
```

**IMPORTANTE:** Substitua `seu-email@exemplo.com` pelo seu email real!

---

## 3️⃣ Funcionalidades do Admin

### Dashboard de Usuários

O administrador terá acesso a:

- **Estatísticas em tempo real:**
  - Total de usuários ativos
  - Total de usuários suspensos
  - Número de administradores
  - Novos usuários (últimos 7 e 30 dias)

- **Gerenciamento de usuários:**
  - Listar todos os usuários
  - Filtrar por status (ativos/suspensos)
  - Buscar por nome ou email
  - Suspender usuários (com motivo)
  - Reativar usuários suspensos
  - Promover usuários a admin
  - Remover privilégios de admin

### Suspensão de Usuários

Quando um usuário é suspenso:
- ❌ Não pode fazer login
- ❌ Não pode acessar nenhuma funcionalidade
- ❌ Não pode enviar mensagens
- ❌ Não pode agendar envios
- ✅ Seus dados são preservados
- ✅ Pode ser reativado a qualquer momento

---

## 4️⃣ Segurança e Políticas

### Row Level Security (RLS)

Todas as tabelas têm políticas de segurança:

1. **Usuários comuns:**
   - Veem apenas seus próprios dados
   - Não podem acessar dados de outros usuários
   - Não podem modificar seu próprio status ou role

2. **Administradores:**
   - Veem todos os usuários
   - Podem modificar qualquer usuário
   - Não podem suspender a si mesmos

3. **Usuários suspensos:**
   - Não têm acesso a nenhuma funcionalidade
   - Não podem fazer queries no banco

---

## 5️⃣ Fluxo de Cadastro

### Novo Usuário

1. Usuário acessa o sistema
2. Clica em "Criar conta"
3. Preenche: nome, email, senha
4. Sistema cria conta no Supabase Auth
5. **Trigger automático** cria perfil em `user_profiles`
6. Usuário começa como `role: 'user'` e `status: 'active'`
7. Pode usar o sistema normalmente

### Promover a Admin

1. Admin acessa "Gerenciar Usuários"
2. Encontra o usuário desejado
3. Clica em "👑 Tornar Admin"
4. Usuário agora tem acesso ao painel administrativo

---

## 6️⃣ Diferenças entre Admin e User

| Funcionalidade | Admin | User |
|---|---|---|
| Enviar mensagens | ❌ | ✅ |
| Agendar envios | ❌ | ✅ |
| Configurar boas-vindas | ❌ | ✅ |
| Biblioteca de imagens | ❌ | ✅ |
| Gerenciar usuários | ✅ | ❌ |
| Ver estatísticas globais | ✅ | ❌ |
| Suspender usuários | ✅ | ❌ |
| Promover a admin | ✅ | ❌ |

---

## 7️⃣ Monetização (Sugestões)

### Planos de Assinatura

Você pode adicionar planos futuramente:

```sql
-- Adicionar coluna de plano
ALTER TABLE user_profiles ADD COLUMN plan TEXT DEFAULT 'free';
ALTER TABLE user_profiles ADD COLUMN plan_expires_at TIMESTAMP WITH TIME ZONE;

-- Planos sugeridos:
-- 'free' - Gratuito (limitado)
-- 'basic' - Básico (R$ 29/mês)
-- 'pro' - Profissional (R$ 79/mês)
-- 'enterprise' - Empresarial (R$ 199/mês)
```

### Limites por Plano

```sql
-- Tabela de limites
CREATE TABLE plan_limits (
  plan TEXT PRIMARY KEY,
  max_groups INTEGER,
  max_messages_per_day INTEGER,
  max_scheduled_messages INTEGER,
  max_storage_mb INTEGER
);

INSERT INTO plan_limits VALUES
  ('free', 3, 50, 5, 100),
  ('basic', 10, 200, 20, 500),
  ('pro', 50, 1000, 100, 2000),
  ('enterprise', -1, -1, -1, -1); -- ilimitado
```

---

## 8️⃣ Integração com Pagamentos

### Stripe (Recomendado)

```bash
npm install @stripe/stripe-js stripe
```

### Mercado Pago (Brasil)

```bash
npm install mercadopago
```

---

## 9️⃣ Notificações por Email

### Quando suspender usuário:

```javascript
// Enviar email via Supabase Edge Functions
await supabase.functions.invoke('send-email', {
  body: {
    to: user.email,
    subject: 'Sua conta foi suspensa',
    html: `<p>Olá ${user.nome},</p>
           <p>Sua conta foi suspensa. Motivo: ${reason}</p>`
  }
})
```

---

## 🔟 Backup e Segurança

### Backup Automático

Configure backup automático no Supabase:
1. Vá em **Settings > Database**
2. Ative **Point-in-time Recovery**
3. Configure retenção de 7 dias

### Logs de Auditoria

Crie tabela de logs:

```sql
CREATE TABLE audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  target_user_id UUID REFERENCES auth.users(id),
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## ✅ Checklist de Implementação

- [ ] Executar SQL de criação de tabelas
- [ ] Criar primeiro usuário admin
- [ ] Testar login como admin
- [ ] Testar criação de novo usuário
- [ ] Testar suspensão de usuário
- [ ] Testar reativação de usuário
- [ ] Testar promoção a admin
- [ ] Configurar backup automático
- [ ] Configurar notificações por email
- [ ] Implementar planos de assinatura (opcional)
- [ ] Integrar gateway de pagamento (opcional)

---

## 🆘 Troubleshooting

### Erro: "Apenas administradores podem..."

- Verifique se executou o UPDATE para tornar seu usuário admin
- Faça logout e login novamente
- Verifique no SQL Editor: `SELECT * FROM user_profiles WHERE email = 'seu-email'`

### Usuário não aparece na lista

- Verifique se o trigger foi criado corretamente
- Execute: `SELECT * FROM user_profiles`
- Se vazio, crie manualmente:

```sql
INSERT INTO user_profiles (id, email, nome, role, status)
SELECT id, email, raw_user_meta_data->>'nome', 'user', 'active'
FROM auth.users
WHERE id NOT IN (SELECT id FROM user_profiles);
```

### Políticas RLS não funcionam

- Verifique se RLS está ativado: `ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;`
- Recrie as políticas executando o SQL novamente

---

## 📚 Próximos Passos

1. **Implementar planos de assinatura**
2. **Adicionar gateway de pagamento**
3. **Criar sistema de notificações**
4. **Implementar logs de auditoria**
5. **Adicionar relatórios e analytics**
6. **Criar API para integrações**

---

## 💡 Dicas

- Sempre teste em ambiente de desenvolvimento primeiro
- Faça backup antes de executar SQLs em produção
- Monitore os logs do Supabase regularmente
- Configure alertas para ações críticas
- Documente todas as mudanças

---

**Pronto! Seu Groups Flow agora é um SaaS completo! 🎉**
