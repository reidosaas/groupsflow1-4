# 🎬 Passo a Passo: Setup Completo de Áudio e Vídeo

## 📋 O que vamos fazer

Vamos executar 3 SQLs no Supabase para habilitar:
1. ✅ Agendamento de áudio
2. ✅ Agendamento de vídeo
3. ✅ Upload de áudio e vídeo na biblioteca

---

## 🎯 SQL 1: Adicionar coluna audio_url

### Passo 1.1: Abrir o Supabase
1. Acesse: **https://supabase.com**
2. Faça login
3. Selecione seu projeto: **dcckwpfurmrfdmgujrql**

### Passo 1.2: Abrir SQL Editor
1. No menu lateral esquerdo, clique em **SQL Editor**
2. Clique em **+ New query**

### Passo 1.3: Copiar o SQL
1. No VS Code, abra o arquivo: **`frontend/supabase_agendamentos_add_audio.sql`**
2. Copie TODO o conteúdo (Ctrl+A, Ctrl+C)

**O SQL é:**
```sql
-- Adicionar coluna audio_url na tabela agendamentos
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS audio_url TEXT;

-- Comentário explicativo
COMMENT ON COLUMN agendamentos.audio_url IS 'URL do áudio para agendamentos do tipo audio';
```

### Passo 1.4: Colar e Executar
1. Volte para o Supabase
2. Cole o SQL no editor (Ctrl+V)
3. Clique em **Run** (ou Ctrl+Enter)
4. Aguarde a mensagem: **"Success. No rows returned"**

✅ **SQL 1 concluído!**

---

## 🎬 SQL 2: Adicionar coluna video_url

### Passo 2.1: Nova Query
1. No Supabase, clique em **+ New query** novamente

### Passo 2.2: Copiar o SQL
1. No VS Code, abra o arquivo: **`frontend/supabase_agendamentos_add_video.sql`**
2. Copie TODO o conteúdo (Ctrl+A, Ctrl+C)

**O SQL é:**
```sql
-- Adicionar coluna video_url na tabela agendamentos
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS video_url TEXT;

-- Comentário explicativo
COMMENT ON COLUMN agendamentos.video_url IS 'URL do vídeo para agendamentos do tipo video';
```

### Passo 2.3: Colar e Executar
1. Cole o SQL no editor (Ctrl+V)
2. Clique em **Run** (ou Ctrl+Enter)
3. Aguarde a mensagem: **"Success. No rows returned"**

✅ **SQL 2 concluído!**

---

## 📁 SQL 3: Adicionar coluna tipo_arquivo na biblioteca

### Passo 3.1: Nova Query
1. No Supabase, clique em **+ New query** novamente

### Passo 3.2: Copiar o SQL
1. No VS Code, abra o arquivo: **`frontend/supabase_add_tipo_biblioteca.sql`**
2. Copie TODO o conteúdo (Ctrl+A, Ctrl+C)

**O SQL é:**
```sql
-- Adicionar coluna tipo_arquivo na tabela imagens_biblioteca para suportar áudio e vídeo
ALTER TABLE imagens_biblioteca 
ADD COLUMN IF NOT EXISTS tipo_arquivo TEXT DEFAULT 'imagem';

-- Atualizar registros existentes
UPDATE imagens_biblioteca 
SET tipo_arquivo = 'imagem' 
WHERE tipo_arquivo IS NULL;

-- Comentário
COMMENT ON COLUMN imagens_biblioteca.tipo_arquivo IS 'Tipo do arquivo: imagem, audio, video';

-- Criar índice
CREATE INDEX IF NOT EXISTS idx_imagens_tipo_arquivo ON imagens_biblioteca(tipo_arquivo);
```

### Passo 3.3: Colar e Executar
1. Cole o SQL no editor (Ctrl+V)
2. Clique em **Run** (ou Ctrl+Enter)
3. Aguarde a mensagem: **"Success"** ou **"Success. No rows returned"**

✅ **SQL 3 concluído!**

---

## ✅ Verificar se Funcionou

### Verificação 1: Verificar Colunas na Tabela agendamentos

1. No Supabase, vá em **Table Editor**
2. Clique na tabela **agendamentos**
3. Você deve ver as colunas:
   - ✅ `audio_url`
   - ✅ `video_url`

### Verificação 2: Verificar Coluna na Tabela imagens_biblioteca

1. No Supabase, vá em **Table Editor**
2. Clique na tabela **imagens_biblioteca**
3. Você deve ver a coluna:
   - ✅ `tipo_arquivo`

---

## 🎉 Testar o Sistema

### Teste 1: Agendar Áudio

1. Recarregue a aplicação (Ctrl+Shift+R)
2. Vá em **Enviar Mensagens**
3. Selecione um grupo
4. Escolha tipo **🎵 Áudio**
5. Clique em **"Selecionar Áudio da Biblioteca"**
6. Selecione um áudio (ou faça upload de um novo)
7. Digite uma descrição
8. Marque **"Agendar envio"**
9. Escolha data/hora (daqui 2 minutos)
10. Clique em **"Enviar"**

**Resultado esperado:**
- ✅ Agendamento criado
- ✅ No horário, áudio é enviado
- ✅ Descrição aparece como texto
- ✅ Todos são mencionados (@all)

### Teste 2: Agendar Vídeo

1. Vá em **Enviar Mensagens**
2. Selecione um grupo
3. Escolha tipo **🎬 Vídeo**
4. Clique em **"Selecionar Vídeo da Biblioteca"**
5. Selecione um vídeo (ou faça upload de um novo)
6. Digite uma legenda
7. Marque **"Agendar envio"**
8. Escolha data/hora (daqui 2 minutos)
9. Clique em **"Enviar"**

**Resultado esperado:**
- ✅ Agendamento criado
- ✅ No horário, vídeo é enviado
- ✅ Legenda aparece como texto
- ✅ Todos são mencionados (@all)

### Teste 3: Upload de Áudio na Biblioteca

1. Vá em **Biblioteca de Imagens**
2. Clique em **"Escolher Arquivo"**
3. Selecione um arquivo de áudio (MP3, OGG, WAV)
4. Preencha nome e descrição
5. Clique em **"Enviar Áudio"**

**Resultado esperado:**
- ✅ Áudio é enviado
- ✅ Aparece na lista com ícone 🎵
- ✅ Pode ser selecionado para envio

### Teste 4: Upload de Vídeo na Biblioteca

1. Vá em **Biblioteca de Imagens**
2. Clique em **"Escolher Arquivo"**
3. Selecione um arquivo de vídeo (MP4, WEBM, MOV)
4. Preencha nome e descrição
5. Clique em **"Enviar Vídeo"**

**Resultado esperado:**
- ✅ Vídeo é enviado
- ✅ Aparece na lista com ícone 🎬
- ✅ Pode ser selecionado para envio

---

## 📊 Logs do Backend

Quando o agendamento for enviado, você verá nos logs:

### Para Áudio:
```
Tipo: audio
Áudio URL: https://supabase.co/.../audio.mp3
🎵 Enviando áudio com descrição
📢 Adicionando texto e mentions: "all"
✅ Mensagem enviada
```

### Para Vídeo:
```
Tipo: video
Vídeo URL: https://supabase.co/.../video.mp4
🎬 Enviando vídeo com legenda
📢 Adicionando texto e mentions: "all"
✅ Mensagem enviada
```

---

## ⚠️ Troubleshooting

### Erro: "column already exists"
✅ Tudo bem! A coluna já foi criada. Continue para o próximo SQL.

### Erro: "permission denied"
❌ Você não tem permissão. Verifique se está no projeto correto.

### Áudio/Vídeo não aparece na biblioteca
1. Execute o SQL 3 novamente
2. Recarregue a página (Ctrl+Shift+R)
3. Tente fazer upload novamente

### Agendamento não envia áudio/vídeo
1. Verifique se executou os SQLs 1 e 2
2. Crie um NOVO agendamento (os antigos não têm URL)
3. Verifique os logs do backend

---

## 📝 Resumo

Depois de executar os 3 SQLs, você terá:

| Tipo | Upload | Agendamento | Menção @all |
|------|--------|-------------|-------------|
| 💬 Texto | - | ✅ | ✅ |
| 🖼️ Imagem | ✅ | ✅ | ✅ |
| 🎵 Áudio | ✅ | ✅ | ✅ |
| 🎬 Vídeo | ✅ | ✅ | ✅ |

**Tudo funcionando perfeitamente!** 🎉
