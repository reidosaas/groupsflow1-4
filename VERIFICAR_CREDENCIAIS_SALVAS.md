# ✅ Verificar se Credenciais Foram Salvas

## Passo 1: Verificar no Supabase

Acesse o Supabase Dashboard:
1. Vá em **Table Editor**
2. Selecione a tabela **`credenciais_uazapi`**
3. Verifique se há um registro com:
   - `user_id` = seu ID de usuário
   - `uazapi_url` = https://free.uazapi.com
   - `uazapi_token` = dbaef0e0-8-b1-a0dc-a911-6b2b2a7f92ee

## Passo 2: Testar no Sistema

1. **Feche o modal de Configurações** (clique no X)
2. **Recarregue a página** (F5)
3. **Vá na aba "Grupos"**
4. O sistema deve carregar os grupos automaticamente

## Se Ainda Não Funcionar

### Verificar se a tabela existe:
```sql
SELECT * FROM credenciais_uazapi;
```

### Se a tabela não existir, execute:
```sql
-- Copie e cole o conteúdo do arquivo:
-- frontend/supabase_credenciais.sql
```

### Verificar políticas RLS:
```sql
-- Ver políticas da tabela
SELECT * FROM pg_policies WHERE tablename = 'credenciais_uazapi';
```

## Erro Comum: "new row violates row-level security policy"

Se você ver esse erro, significa que as políticas RLS estão bloqueando. Solução:

### Opção 1: Inserir manualmente via SQL Editor
```sql
INSERT INTO credenciais_uazapi (user_id, uazapi_url, uazapi_token)
VALUES (
  auth.uid(),
  'https://free.uazapi.com',
  'dbaef0e0-8-b1-a0dc-a911-6b2b2a7f92ee'
);
```

### Opção 2: Desabilitar RLS temporariamente (NÃO RECOMENDADO EM PRODUÇÃO)
```sql
ALTER TABLE credenciais_uazapi DISABLE ROW LEVEL SECURITY;
```

Depois de inserir, reabilite:
```sql
ALTER TABLE credenciais_uazapi ENABLE ROW LEVEL SECURITY;
```

## Debug no Console

Abra o Console do navegador (F12) e veja se há erros ao salvar:
- ❌ "new row violates row-level security policy" → Problema com RLS
- ❌ "relation credenciais_uazapi does not exist" → Tabela não foi criada
- ✅ "Credenciais salvas no Supabase" → Sucesso!
