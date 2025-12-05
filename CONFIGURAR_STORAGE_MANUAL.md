# 🔧 Configurar Storage Manualmente

## ❌ Erro que você teve:

```
ERROR: 42601: syntax error at or near "1."
LINE 1: Supabase → Storage → New bucket
```

Isso acontece porque as políticas do Storage não podem ser criadas via SQL normal.

## ✅ Solução: 2 Passos

### PASSO 1: Executar SQL Simplificado

1. **Limpe o SQL Editor** (delete tudo)
2. **Abra o arquivo:** `frontend/supabase_storage_setup_simples.sql`
3. **Copie TODO o conteúdo**
4. **Cole no SQL Editor**
5. **Clique em [Run]**
6. **Deve aparecer:** ✅ "Tabela criada com sucesso!"

### PASSO 2: Configurar Políticas do Storage Manualmente

Agora vamos configurar as políticas do bucket via interface:

#### 2.1 Ir para o Bucket

```
1. Vá em: Storage (menu lateral)
2. Clique no bucket: mensagens-imagens
3. Clique na aba: Policies
```

#### 2.2 Criar Política 1: Upload (INSERT)

```
1. Clique em: [New Policy]
2. Escolha: "For full customization"
3. Preencha:

   Policy name: 
   Usuários podem fazer upload

   Allowed operation:
   ☑ INSERT

   Target roles:
   authenticated

   USING expression:
   bucket_id = 'mensagens-imagens'

   WITH CHECK expression:
   bucket_id = 'mensagens-imagens'

4. Clique em: [Review]
5. Clique em: [Save policy]
```

#### 2.3 Criar Política 2: Leitura (SELECT)

```
1. Clique em: [New Policy]
2. Escolha: "For full customization"
3. Preencha:

   Policy name:
   Todos podem ver imagens

   Allowed operation:
   ☑ SELECT

   Target roles:
   public

   USING expression:
   bucket_id = 'mensagens-imagens'

4. Clique em: [Review]
5. Clique em: [Save policy]
```

#### 2.4 Criar Política 3: Deletar (DELETE)

```
1. Clique em: [New Policy]
2. Escolha: "For full customization"
3. Preencha:

   Policy name:
   Usuários podem deletar suas imagens

   Allowed operation:
   ☑ DELETE

   Target roles:
   authenticated

   USING expression:
   bucket_id = 'mensagens-imagens'

4. Clique em: [Review]
5. Clique em: [Save policy]
```

## ✅ Verificar se Funcionou

Depois de criar as 3 políticas, você deve ver:

```
┌────────────────────────────────────────────┐
│ Policies for mensagens-imagens            │
├────────────────────────────────────────────┤
│ ✅ Usuários podem fazer upload (INSERT)   │
│ ✅ Todos podem ver imagens (SELECT)       │
│ ✅ Usuários podem deletar suas... (DELETE)│
└────────────────────────────────────────────┘
```

## 🎯 Resumo Rápido

**SQL:**
```sql
-- Execute: frontend/supabase_storage_setup_simples.sql
-- Cria apenas a tabela imagens_biblioteca
```

**Políticas do Storage (Manual):**
```
1. INSERT - authenticated - bucket_id = 'mensagens-imagens'
2. SELECT - public - bucket_id = 'mensagens-imagens'
3. DELETE - authenticated - bucket_id = 'mensagens-imagens'
```

## 🧪 Testar

Depois de configurar:

1. Volte para: http://localhost:3000
2. Recarregue (F5)
3. Vá em: 🖼️ Biblioteca de Imagens
4. Tente fazer upload
5. Deve funcionar! ✅

## 🐛 Se Ainda Não Funcionar

### Erro: "new row violates row-level security policy"

**Solução:**
1. Vá em: Database → Tables → imagens_biblioteca
2. Clique em: Policies
3. Verifique se as 4 políticas estão ativas
4. Se não estiver, execute o SQL novamente

### Erro: "Bucket not found"

**Solução:**
1. Vá em: Storage
2. Verifique se o bucket `mensagens-imagens` existe
3. Se não existir, crie novamente (PASSO 2 do checklist)

### Erro: "Permission denied"

**Solução:**
1. Vá em: Storage → mensagens-imagens → Policies
2. Verifique se as 3 políticas estão criadas
3. Se não estiver, crie manualmente (PASSO 2.2, 2.3, 2.4)

---

**Agora sim vai funcionar! 🚀**
