# 📋 Como Executar SQL no Supabase - Passo a Passo

## 🎯 Objetivo
Adicionar a coluna `imagem_url` na tabela `agendamentos` para suportar agendamento de imagens.

---

## 📝 Passo a Passo Detalhado

### **Passo 1: Abrir o Supabase**

1. Abra seu navegador
2. Acesse: **https://supabase.com**
3. Faça login com sua conta
4. Você verá a lista dos seus projetos

---

### **Passo 2: Selecionar o Projeto**

1. Na lista de projetos, procure por: **dcckwpfurmrfdmgujrql**
2. Clique no projeto para abrir

---

### **Passo 3: Abrir o SQL Editor**

1. No menu lateral **ESQUERDO**, procure por **SQL Editor**
2. Clique em **SQL Editor**
3. Você verá uma tela com queries anteriores (se houver)

---

### **Passo 4: Criar Nova Query**

1. No canto superior direito, clique no botão **+ New query**
   - Pode aparecer como **"New query"** ou **"+ New"**
2. Uma nova aba será aberta com um editor de texto vazio

---

### **Passo 5: Copiar o SQL**

1. Volte para o VS Code
2. Abra o arquivo: **`frontend/supabase_agendamentos_add_imagem.sql`**
3. Selecione TODO o conteúdo (Ctrl+A)
4. Copie (Ctrl+C)

**O SQL que você vai copiar:**
```sql
-- Adicionar coluna imagem_url na tabela agendamentos
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS imagem_url TEXT;

-- Comentário explicativo
COMMENT ON COLUMN agendamentos.imagem_url IS 'URL da imagem para agendamentos do tipo imagem';
```

---

### **Passo 6: Colar no Supabase**

1. Volte para o Supabase (navegador)
2. Clique dentro do editor de SQL (área branca grande)
3. Cole o código (Ctrl+V)
4. Você deve ver o SQL aparecer no editor

---

### **Passo 7: Executar o SQL**

1. Procure o botão **Run** no canto inferior direito do editor
   - Ou use o atalho: **Ctrl + Enter**
2. Clique em **Run**
3. Aguarde alguns segundos

---

### **Passo 8: Verificar Sucesso**

Você verá uma das seguintes mensagens:

#### ✅ **Sucesso:**
```
Success. No rows returned
```
ou
```
Success
```

#### ✅ **Também é sucesso (se já executou antes):**
```
column "imagem_url" of relation "agendamentos" already exists
```

#### ❌ **Erro (se aparecer):**
```
relation "agendamentos" does not exist
```
**Solução:** Execute primeiro o SQL de criação da tabela agendamentos

---

### **Passo 9: Verificar a Coluna**

1. No menu lateral esquerdo, clique em **Table Editor**
2. Procure e clique na tabela **agendamentos**
3. Você verá as colunas da tabela
4. Procure pela coluna **imagem_url** - ela deve estar lá!

---

## 🎬 Resumo Visual

```
1. supabase.com → Login
2. Selecionar projeto (dcckwpfurmrfdmgujrql)
3. Menu lateral → SQL Editor
4. Botão "+ New query"
5. Copiar SQL do arquivo
6. Colar no editor
7. Clicar "Run" (ou Ctrl+Enter)
8. Ver mensagem "Success"
9. Verificar em Table Editor → agendamentos
```

---

## 🖼️ Onde Encontrar Cada Coisa

### Menu Lateral Esquerdo (Supabase):
```
🏠 Home
📊 Table Editor      ← Para ver as tabelas
🔍 SQL Editor        ← Para executar SQL
📦 Storage
🔐 Authentication
⚙️  Settings
```

### Botões no SQL Editor:
```
[+ New query]  ← Criar nova query
[Run]          ← Executar SQL (canto inferior direito)
[Save]         ← Salvar query (opcional)
```

---

## ⚠️ Troubleshooting

### Não encontro o SQL Editor
- Procure no menu lateral esquerdo
- Pode estar com ícone de **</> SQL**
- Ou procure por **"Database"** → **"SQL Editor"**

### Botão Run não aparece
- Certifique-se que colou o SQL
- Clique dentro do editor
- Tente o atalho: **Ctrl + Enter**

### Erro "permission denied"
- Você não é admin do projeto
- Peça ao dono do projeto para executar
- Ou verifique se está no projeto correto

### Erro "relation does not exist"
- A tabela `agendamentos` não existe
- Execute primeiro: `frontend/supabase_agendamentos.sql`
- Ou crie a tabela antes

---

## ✅ Como Saber que Funcionou

Depois de executar o SQL:

1. **No Supabase:**
   - Table Editor → agendamentos
   - Você vê a coluna `imagem_url`

2. **Na aplicação:**
   - Recarregue a página (F5)
   - Vá em Agendamentos → Nova Mensagem
   - Você vê a opção "Tipo de Mensagem"
   - Pode escolher "🖼️ Imagem com Texto"

3. **No teste:**
   - Agende uma imagem
   - Aguarde o horário
   - Imagem é enviada com legenda e @all

---

## 🆘 Precisa de Ajuda?

Se ainda tiver dúvidas:

1. Tire um print da tela do Supabase
2. Mostre onde está travado
3. Copie a mensagem de erro (se houver)

---

## 📚 Arquivos SQL Relacionados

Para referência, estes são os SQLs do projeto:

1. **`frontend/supabase_agendamentos.sql`**
   - Cria a tabela agendamentos (base)

2. **`frontend/supabase_agendamentos_add_imagem.sql`** ← **ESTE AQUI!**
   - Adiciona coluna para imagens

3. **`frontend/supabase_credenciais.sql`**
   - Cria tabela de credenciais (opcional)

4. **`frontend/supabase_storage_setup.sql`**
   - Configura storage para imagens

Execute na ordem se for setup completo!
