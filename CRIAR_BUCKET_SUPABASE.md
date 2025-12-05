# 🗄️ Como Criar o Bucket no Supabase

## ❌ Erro Atual

```
Error: Bucket not found
```

Isso significa que o bucket `mensagens-imagens` não foi criado ainda.

## ✅ Solução: Criar o Bucket

### Passo 1: Acessar o Supabase

1. Abra seu navegador
2. Acesse: https://supabase.com
3. Faça login
4. Selecione seu projeto

### Passo 2: Criar o Bucket

1. No menu lateral, clique em **"Storage"**
2. Clique no botão **"Create a new bucket"** (ou "New bucket")
3. Preencha:
   - **Name:** `mensagens-imagens`
   - **Public bucket:** ✅ **MARQUE ESTA OPÇÃO** (muito importante!)
   - **File size limit:** 5242880 (5MB)
   - **Allowed MIME types:** deixe vazio (aceita todos)
4. Clique em **"Create bucket"**

### Passo 3: Verificar se foi Criado

1. Você deve ver o bucket `mensagens-imagens` na lista
2. Clique nele
3. Deve estar vazio (sem arquivos)

### Passo 4: Configurar Políticas (Opcional)

Se quiser configurar manualmente as políticas:

1. Clique no bucket `mensagens-imagens`
2. Vá na aba **"Policies"**
3. Clique em **"New Policy"**

**Política 1: Permitir Upload**
```
Policy name: Usuários podem fazer upload
Allowed operation: INSERT
Target roles: authenticated
USING expression: bucket_id = 'mensagens-imagens'
```

**Política 2: Permitir Leitura**
```
Policy name: Todos podem ler
Allowed operation: SELECT
Target roles: public
USING expression: bucket_id = 'mensagens-imagens'
```

**Política 3: Permitir Deletar**
```
Policy name: Usuários podem deletar suas imagens
Allowed operation: DELETE
Target roles: authenticated
USING expression: bucket_id = 'mensagens-imagens' AND auth.uid()::text = (storage.foldername(name))[1]
```

### Passo 5: Executar o SQL

1. Vá em **"SQL Editor"** no Supabase
2. Clique em **"New query"**
3. Cole o conteúdo do arquivo `frontend/supabase_storage_setup.sql`
4. Clique em **"Run"**

Isso vai criar:
- ✅ Tabela `imagens_biblioteca`
- ✅ Políticas RLS
- ✅ Triggers

### Passo 6: Testar

1. Volte para a aplicação
2. Recarregue a página (F5)
3. Tente fazer upload novamente

## 🎯 Checklist Rápido

- [ ] Acessei o Supabase
- [ ] Fui em Storage
- [ ] Criei bucket `mensagens-imagens`
- [ ] Marquei como **Public**
- [ ] Executei o SQL
- [ ] Recarreguei a aplicação
- [ ] Testei o upload

## 🐛 Se Ainda Não Funcionar

### Erro: "Bucket not found"

**Causa:** Nome do bucket está errado

**Solução:**
1. Verifique se o nome é exatamente: `mensagens-imagens` (com hífen)
2. Não use espaços ou underscores

### Erro: "Permission denied"

**Causa:** Bucket não está público

**Solução:**
1. Vá em Storage → mensagens-imagens
2. Clique em "Settings" (engrenagem)
3. Marque "Public bucket"
4. Salve

### Erro: "Invalid file type"

**Causa:** Tipo de arquivo não permitido

**Solução:**
1. Use apenas imagens: JPG, PNG, GIF
2. Tamanho máximo: 5MB

## 📸 Screenshots do Processo

### 1. Menu Storage
```
┌─────────────────────────────┐
│ Supabase Dashboard          │
├─────────────────────────────┤
│ > Database                  │
│ > Auth                      │
│ > Storage  ← CLIQUE AQUI    │
│ > Edge Functions            │
│ > SQL Editor                │
└─────────────────────────────┘
```

### 2. Criar Bucket
```
┌─────────────────────────────────────┐
│ Storage                             │
├─────────────────────────────────────┤
│ [+ New bucket]  ← CLIQUE AQUI       │
│                                     │
│ Buckets:                            │
│ (vazio)                             │
└─────────────────────────────────────┘
```

### 3. Formulário
```
┌─────────────────────────────────────┐
│ Create a new bucket                 │
├─────────────────────────────────────┤
│ Name: mensagens-imagens             │
│                                     │
│ ☑ Public bucket  ← MARQUE AQUI      │
│                                     │
│ File size limit: 5242880            │
│                                     │
│ [Cancel]  [Create bucket]           │
└─────────────────────────────────────┘
```

### 4. Bucket Criado
```
┌─────────────────────────────────────┐
│ Storage                             │
├─────────────────────────────────────┤
│ [+ New bucket]                      │
│                                     │
│ Buckets:                            │
│ ✅ mensagens-imagens (public)       │
│    0 objects                        │
└─────────────────────────────────────┘
```

## 🎓 Vídeo Tutorial

Se preferir, assista ao vídeo oficial do Supabase:
https://supabase.com/docs/guides/storage

## 📞 Suporte

Se continuar com problemas:

1. Verifique o console do navegador (F12)
2. Copie a mensagem de erro completa
3. Verifique se está autenticado
4. Tente fazer logout e login novamente

---

**Depois de criar o bucket, tudo vai funcionar! 🚀**
