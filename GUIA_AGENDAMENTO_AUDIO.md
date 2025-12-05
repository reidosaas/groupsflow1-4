# 🎵 Guia: Agendamento de Áudio com Menção

## ✅ Implementado

Agora você pode agendar áudios com descrição e menção @all!

## 📋 Setup Necessário

### Passo 1: Executar SQL no Supabase

1. Acesse Supabase → SQL Editor → New Query
2. Cole o conteúdo de `frontend/supabase_agendamentos_add_audio.sql`
3. Clique em **Run**

```sql
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS audio_url TEXT;
```

### Passo 2: Recarregar a Aplicação

Pressione **Ctrl + Shift + R** no navegador para recarregar completamente.

## 🎯 Como Usar

### Agendar Áudio com Descrição

1. **Vá em "Enviar Mensagens"**
2. **Clique em "Buscar Grupos"**
3. **Selecione um ou mais grupos**
4. **Tipo de Envio**: Escolha **"🎵 Áudio"**
5. **Cole a URL do áudio** (MP3, OGG, WAV)
6. **Digite a descrição** (opcional)
7. **Marque "Agendar envio"**
8. **Escolha data e hora**
9. **Clique em "Enviar"**

## 📝 Formatos de Áudio Suportados

### Formatos Aceitos
- ✅ MP3 (mais comum)
- ✅ OGG
- ✅ WAV
- ✅ M4A
- ✅ AAC

### Requisitos da URL
- ✅ Deve ser pública (acessível sem login)
- ✅ Deve ser HTTPS
- ✅ Tamanho máximo: 16MB

### Exemplos de URLs Válidas
```
✅ https://exemplo.com/audio.mp3
✅ https://storage.googleapis.com/audio/musica.mp3
✅ https://supabase.co/storage/v1/object/public/audios/audio.mp3
```

### URLs Inválidas
```
❌ http://exemplo.com/audio.mp3 (não é HTTPS)
❌ file:///C:/Users/audio.mp3 (arquivo local)
❌ https://site.com/audio-privado.mp3 (requer login)
```

## 🔍 Como Funciona

### No Frontend
Salva o agendamento com:
```json
{
  "tipo": "audio",
  "mensagem": "Ouça este áudio importante!",
  "audio_url": "https://exemplo.com/audio.mp3",
  "data_hora": "2025-01-28T10:00:00Z",
  "status": "pendente"
}
```

### No Backend
Quando chega a hora:
```javascript
{
  "number": "120363123456789@g.us",
  "type": "audio",
  "file": "https://exemplo.com/audio.mp3",
  "text": "Ouça este áudio importante!",
  "mentions": "all"
}
```

## 📊 Logs do Backend

```
📤 Encontrados 1 agendamento(s) para enviar
Enviando para: Meu Grupo
Tipo: audio
Áudio URL: https://exemplo.com/audio.mp3
Mensagem: Ouça este áudio importante!
🎵 Enviando áudio com descrição
📢 Adicionando texto e mentions: "all"
✅ Mensagem enviada
```

## 🎯 Resultado no WhatsApp

- ✅ Áudio aparece no grupo
- ✅ Descrição aparece como mensagem de texto ANTES do áudio
- ✅ Todos os membros são marcados (@all)
- ✅ Todos recebem notificação

## 💡 Dicas

### Onde Hospedar Áudios

#### Opção 1: Supabase Storage
1. Crie um bucket público no Supabase
2. Faça upload do áudio
3. Copie a URL pública

#### Opção 2: Google Drive
1. Faça upload do áudio
2. Compartilhe como "Qualquer pessoa com o link"
3. Use ferramenta para gerar link direto

#### Opção 3: Serviços de Hospedagem
- Dropbox (com link direto)
- OneDrive (com link direto)
- AWS S3 (bucket público)

### Converter Áudio para MP3

Se seu áudio está em outro formato:
1. Use https://cloudconvert.com/
2. Converta para MP3
3. Faça upload e use a URL

### Testar Antes de Agendar

1. Cole a URL no navegador
2. Deve fazer download ou tocar o áudio
3. Se abrir uma página, não é link direto

## 🧪 Exemplo Completo

### 1. Preparar o Áudio
```
Arquivo: anuncio.mp3
Tamanho: 2.5 MB
Duração: 1:30
```

### 2. Fazer Upload
```
Supabase Storage → audios → Upload
URL: https://supabase.co/.../anuncio.mp3
```

### 3. Agendar
```
Tipo: 🎵 Áudio
URL: https://supabase.co/.../anuncio.mp3
Descrição: "🔊 Atenção! Novo anúncio importante"
Grupos: 3 selecionados
Data/Hora: Hoje às 15:00
```

### 4. Resultado
```
15:00 - Mensagem enviada:
"🔊 Atenção! Novo anúncio importante @todos"
[Áudio: 1:30]
```

## ⚠️ Troubleshooting

### Áudio não envia
1. Verifique se a URL é pública
2. Teste a URL no navegador
3. Confirme que é HTTPS
4. Verifique o tamanho (máx 16MB)

### Descrição não aparece
1. Verifique se digitou a descrição
2. Confirme que marcou "Mencionar todos"
3. Veja os logs do backend

### Erro 405
1. URL pode estar incorreta
2. Formato pode não ser suportado
3. Tente converter para MP3

## 📋 Checklist de Setup

- [ ] Executar SQL no Supabase
- [ ] Recarregar aplicação (Ctrl+Shift+R)
- [ ] Backend rodando
- [ ] Testar URL do áudio no navegador
- [ ] Criar agendamento de teste
- [ ] Verificar logs do backend
- [ ] Confirmar recebimento no WhatsApp

## 🎉 Tipos de Mensagem Disponíveis

Agora você tem 3 tipos:

1. **💬 Texto**
   - Mensagem simples
   - Com menção @all

2. **🖼️ Imagem**
   - Imagem da biblioteca
   - Legenda opcional
   - Com menção @all

3. **🎵 Áudio** ← NOVO!
   - URL do áudio
   - Descrição opcional
   - Com menção @all

Todos podem ser agendados para envio automático! 🚀
