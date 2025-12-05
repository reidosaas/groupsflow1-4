# 🔧 Criar Tabela credenciais_uazapi no Supabase

## ❌ Erro Atual
```
sync Could not find the table 'public.credenciais_uazapi' in the schema cache
```

## ✅ Solução: Criar a Tabela

### Passo 1: Acessar o Supabase
1. Abra o **Supabase Dashboard**
2. Selecione seu projeto
3. Vá em **SQL Editor** (ícone de banco de dados no menu lateral)

### Passo 2: Executar o SQL de Criação
Copie e cole o SQL abaixo no editor e clique em **RUN**:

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

### Passo 3: Verificar se a Tabela Foi Criada
Execute esta query:
```sql
SELECT * FROM credenciais_uazapi;
```

Deve retornar uma tabela vazia (sem erros).

### Passo 4: Voltar ao Sistema
1. Volte ao sistema Groups Flow
2. Clique em **⚙️ Configurações**
3. Preencha:
   - Server URL: `https://free.uazapi.com`
   - Instance Token: `fdff4b2-d974-42ce-a12c-8cbc1f7f00-f`
4. Clique em **Salvar Configurações**
5. Aguarde a mensagem de sucesso
6. A página vai recarregar automaticamente

### Passo 5: Testar
1. Vá na aba **"Grupos"**
2. O sistema deve carregar os grupos automaticamente
3. ✅ **Funcionou!**

## 📝 Alternativa: Usar o SQL Completo

Se preferir, você pode executar o SQL completo do arquivo:
- Abra o arquivo: `frontend/supabase_credenciais.sql`
- Copie TODO o conteúdo
- Cole no SQL Editor do Supabase
- Clique em RUN

## ⚠️ Se Ainda Não Funcionar

### Verificar se a tabela existe:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'credenciais_uazapi';
```

Se retornar vazio, a tabela não foi criada. Execute o SQL de criação novamente.

### Verificar políticas RLS:
```sql
SELECT * FROM pg_policies WHERE tablename = 'credenciais_uazapi';
```

Deve retornar 3 políticas (SELECT, INSERT, UPDATE).

## 🎯 Resultado Esperado

Após criar a tabela e salvar as credenciais:
- ✅ Tabela `credenciais_uazapi` existe
- ✅ Políticas RLS configuradas
- ✅ Credenciais salvas com sucesso
- ✅ Sistema carrega os grupos
- ✅ Você pode enviar mensagens
