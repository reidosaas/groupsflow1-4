# 🔧 Solução: "Credenciais não configuradas"

## 📋 Problema
O sistema mostra "Erro ao carregar grupos: Credenciais não configuradas"

## ✅ Solução Rápida

### Opção 1: Usar o Modal de Configurações (Recomendado)

1. **Abra o sistema** e faça login
2. **Clique em "⚙️ Configurações"** no menu lateral
3. **Preencha os campos:**
   - Server URL: `https://free.uazapi.com`
   - Instance Token: `dbaef0e0-8-b1-a0dc-a911-6b2b2a7f92ee`
4. **Clique em "Salvar Configurações"**
5. **Aguarde a mensagem de sucesso**
6. **A página vai recarregar automaticamente**
7. **Pronto!** Os grupos devem carregar

### Opção 2: Inserir Manualmente no Supabase

Se o modal não funcionar, insira diretamente no banco:

#### Passo 1: Pegar seu User ID
No Supabase, vá em **SQL Editor** e execute:
```sql
SELECT id, email FROM auth.users;
```

Copie o `id` do seu usuário.

#### Passo 2: Inserir as Credenciais
Substitua `SEU_USER_ID_AQUI` pelo ID copiado e execute:
```sql
INSERT INTO credenciais_uazapi (user_id, uazapi_url, uazapi_token)
VALUES (
  'SEU_USER_ID_AQUI'::uuid,
  'https://free.uazapi.com',
  'dbaef0e0-8-b1-a0dc-a911-6b2b2a7f92ee'
)
ON CONFLICT (user_id) 
DO UPDATE SET 
  uazapi_url = EXCLUDED.uazapi_url,
  uazapi_token = EXCLUDED.uazapi_token,
  updated_at = NOW();
```

#### Passo 3: Verificar
```sql
SELECT * FROM credenciais_uazapi;
```

Deve aparecer um registro com suas credenciais.

#### Passo 4: Recarregar o Sistema
Volte ao sistema e recarregue a página (F5).

## 🔍 Verificar se Funcionou

Após salvar as credenciais:
1. Vá na aba **"Grupos"**
2. O sistema deve carregar os grupos automaticamente
3. Se aparecer a lista de grupos → ✅ **Funcionou!**
4. Se ainda der erro → Veja "Problemas Comuns" abaixo

## ⚠️ Problemas Comuns

### Erro: "new row violates row-level security policy"

**Causa:** As políticas RLS estão bloqueando a inserção.

**Solução:** Execute no SQL Editor do Supabase:
```sql
-- Recriar políticas
DROP POLICY IF EXISTS "Usuários podem inserir suas credenciais" ON credenciais_uazapi;

CREATE POLICY "Usuários podem inserir suas credenciais"
  ON credenciais_uazapi
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

### Erro: "relation credenciais_uazapi does not exist"

**Causa:** A tabela não foi criada.

**Solução:** Execute o SQL de criação:
```sql
-- Copie e cole TODO o conteúdo do arquivo:
-- frontend/supabase_credenciais.sql
```

### Erro: "Usuário não autenticado"

**Causa:** Você não está logado ou a sessão expirou.

**Solução:**
1. Faça logout
2. Faça login novamente
3. Tente salvar as credenciais novamente

## 📝 Arquivos de Referência

- `frontend/supabase_credenciais.sql` - SQL de criação da tabela
- `INSERIR_CREDENCIAIS_MANUAL.sql` - Script para inserir manualmente
- `VERIFICAR_CREDENCIAIS_SALVAS.md` - Como verificar se salvou

## 🎯 Resultado Esperado

Após configurar corretamente:
- ✅ Modal de configurações salva com sucesso
- ✅ Página recarrega automaticamente
- ✅ Aba "Grupos" carrega a lista de grupos
- ✅ Você pode enviar mensagens para os grupos
- ✅ Cada usuário usa suas próprias credenciais
