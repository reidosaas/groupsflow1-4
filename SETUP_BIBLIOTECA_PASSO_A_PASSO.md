# 📚 Setup da Biblioteca de Imagens - Passo a Passo

## 🎯 O que vamos fazer:

1. ✅ Criar bucket no Supabase Storage
2. ✅ Executar SQL para criar tabela
3. ✅ Testar upload de imagem
4. ✅ Enviar para grupos

**Tempo estimado: 5 minutos**

---

## 📍 PASSO 1: Acessar o Supabase

### 1.1 Abrir o Supabase
```
1. Abra seu navegador
2. Vá para: https://supabase.com
3. Faça login
4. Selecione seu projeto
```

### 1.2 Verificar qual projeto
```
Você deve estar no projeto que tem:
- As tabelas: usuarios, agendamentos, boas_vindas
- A mesma URL que está no arquivo frontend/.env
```

**✅ Checkpoint:** Você está no projeto correto?

---

## 📍 PASSO 2: Criar o Bucket

### 2.1 Ir para Storage
```
No menu lateral esquerdo:
┌─────────────────────┐
│ 🏠 Home             │
│ 🗄️  Database        │
│ 🔐 Authentication   │
│ 📦 Storage  ← AQUI  │
│ 🔧 Edge Functions   │
│ 📊 SQL Editor       │
└─────────────────────┘
```

### 2.2 Criar Novo Bucket
```
1. Clique no botão verde: [+ New bucket]
   (Fica no canto superior direito)

2. Preencha o formulário:
   ┌────────────────────────────────┐
   │ Create a new bucket            │
   ├────────────────────────────────┤
   │ Name:                          │
   │ mensagens-imagens              │ ← Digite exatamente isso
   │                                │
   │ ☑ Public bucket                │ ← MARQUE ESTA CAIXA
   │                                │
   │ File size limit (bytes):       │
   │ 5242880                        │ ← 5MB
   │                                │
   │ Allowed MIME types:            │
   │ (deixe vazio)                  │
   │                                │
   │ [Cancel]  [Create bucket]      │
   └────────────────────────────────┘

3. Clique em [Create bucket]
```

### 2.3 Verificar se foi criado
```
Você deve ver na lista:
┌────────────────────────────────┐
│ Buckets                        │
├────────────────────────────────┤
│ ✅ mensagens-imagens           │
│    Public                      │
│    0 objects                   │
└────────────────────────────────┘
```

**✅ Checkpoint:** O bucket aparece na lista?

---

## 📍 PASSO 3: Executar o SQL

### 3.1 Ir para SQL Editor
```
No menu lateral esquerdo:
┌─────────────────────┐
│ 🏠 Home             │
│ 🗄️  Database        │
│ 🔐 Authentication   │
│ 📦 Storage          │
│ 🔧 Edge Functions   │
│ 📊 SQL Editor ← AQUI│
└─────────────────────┘
```

### 3.2 Criar Nova Query
```
1. Clique em: [+ New query]
   (Botão no canto superior direito)

2. Você verá um editor de SQL vazio
```

### 3.3 Copiar o SQL
```
1. Abra o arquivo: frontend/supabase_storage_setup.sql
   (Está no seu projeto)

2. Copie TODO o conteúdo (Ctrl+A, Ctrl+C)

3. Cole no SQL Editor do Supabase (Ctrl+V)
```

### 3.4 Executar
```
1. Clique no botão: [Run] ou [▶ Run]
   (Canto inferior direito do editor)

2. Aguarde alguns segundos

3. Você deve ver:
   ✅ Success. No rows returned
```

**✅ Checkpoint:** Apareceu "Success"?

---

## 📍 PASSO 4: Verificar se Funcionou

### 4.1 Verificar Tabela
```
1. Vá em: Database → Tables
2. Procure por: imagens_biblioteca
3. Deve aparecer na lista
```

### 4.2 Verificar Políticas do Storage
```
1. Vá em: Storage → mensagens-imagens
2. Clique na aba: Policies
3. Deve ter 3 políticas:
   ✅ Usuários autenticados podem fazer upload
   ✅ Todos podem ver imagens
   ✅ Usuários podem deletar suas próprias imagens
```

**✅ Checkpoint:** Tabela e políticas criadas?

---

## 📍 PASSO 5: Testar na Aplicação

### 5.1 Recarregar a Aplicação
```
1. Volte para: http://localhost:3000
2. Pressione F5 para recarregar
3. Faça login se necessário
```

### 5.2 Ir para Biblioteca
```
1. No menu lateral, clique em:
   🖼️ Biblioteca de Imagens
```

### 5.3 Fazer Upload de Teste
```
1. Clique em: [📁 Escolher Imagem]

2. Selecione uma imagem do seu computador
   (Máximo 5MB, formatos: JPG, PNG, GIF)

3. Preencha:
   - Nome: "Teste"
   - Descrição: "Primeira imagem"

4. Clique em: [📤 Enviar Imagem]

5. Aguarde o upload

6. Deve aparecer:
   ✅ Imagem enviada com sucesso!
```

**✅ Checkpoint:** Upload funcionou?

---

## 📍 PASSO 6: Enviar para Grupo

### 6.1 Ir para Enviar Imagens
```
1. No menu lateral, clique em:
   📸 Enviar Imagens
```

### 6.2 Buscar Grupos
```
1. Clique em: [🔍 Buscar Grupos]
2. Aguarde carregar
3. Selecione um ou mais grupos
```

### 6.3 Selecionar Imagem
```
1. Clique em: [🖼️ Selecionar Imagem]
2. Escolha a imagem que você enviou
3. Clique nela
```

### 6.4 Enviar
```
1. Digite uma legenda (opcional)
2. Marque "📢 Mencionar todos" se quiser
3. Clique em: [📤 Enviar para X grupo(s)]
4. Confirme
5. Aguarde o envio
```

**✅ Checkpoint:** Imagem enviada para o grupo?

---

## 🎉 PRONTO!

Se chegou até aqui, está tudo funcionando!

### ✅ O que você tem agora:

- ✅ Bucket criado no Supabase
- ✅ Tabela para gerenciar imagens
- ✅ Upload funcionando
- ✅ Envio para grupos funcionando
- ✅ Menção funcionando

### 🎯 Próximos passos:

1. Faça upload de mais imagens
2. Organize sua biblioteca
3. Envie para seus grupos
4. Configure agendamentos

---

## 🐛 Problemas?

### Erro: "Bucket not found"
**Solução:** Volte ao PASSO 2 e crie o bucket

### Erro: "Permission denied"
**Solução:** Volte ao PASSO 3 e execute o SQL novamente

### Erro: "Invalid file type"
**Solução:** Use apenas JPG, PNG ou GIF

### Upload não funciona
**Solução:**
1. Verifique se o bucket é público
2. Faça logout e login novamente
3. Limpe o cache do navegador (Ctrl+Shift+Del)

---

## 📞 Precisa de Ajuda?

Se algo não funcionou:

1. Abra o console do navegador (F12)
2. Vá na aba "Console"
3. Copie a mensagem de erro
4. Me envie para eu ajudar

---

**Boa sorte! 🚀**
