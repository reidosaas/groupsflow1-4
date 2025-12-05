# 📁 Migração: Biblioteca de Imagens → Biblioteca de Arquivos

## 🎯 O que mudou

A "Biblioteca de Imagens" agora é "Biblioteca de Arquivos" e suporta:
- 🖼️ **Imagens** (JPG, PNG, GIF, WEBP)
- 🎵 **Áudios** (MP3, OGG, WAV, M4A)
- 🎬 **Vídeos** (MP4, WEBM, MOV)

## 📋 Passo a Passo da Migração

### Passo 1: Executar SQL no Supabase

1. Acesse Supabase → SQL Editor → New Query
2. Cole o conteúdo de `frontend/supabase_biblioteca_arquivos.sql`
3. Clique em **Run**

Este SQL vai:
- ✅ Renomear `imagens_biblioteca` para `arquivos_biblioteca`
- ✅ Adicionar coluna `tipo` (imagem, audio, video)
- ✅ Atualizar registros existentes para tipo 'imagem'
- ✅ Criar índices para performance

### Passo 2: Atualizar Storage no Supabase

1. Acesse Supabase → Storage
2. Renomeie o bucket:
   - De: `imagens-whatsapp`
   - Para: `arquivos-whatsapp`
3. Ou crie um novo bucket `arquivos-whatsapp` público

### Passo 3: Recarregar a Aplicação

Pressione **Ctrl + Shift + R** no navegador.

## 🎨 Mudanças na Interface

### Antes
```
Menu:
- 🖼️ Biblioteca de Imagens
```

### Depois
```
Menu:
- 📁 Biblioteca de Arquivos
```

## 📊 Estrutura da Tabela

### Antes: `imagens_biblioteca`
```sql
- id
- user_id
- nome
- descricao
- url
- storage_path
- tipo (mime type)
- tamanho
- largura
- altura
- created_at
```

### Depois: `arquivos_biblioteca`
```sql
- id
- user_id
- nome
- descricao
- url
- storage_path
- tipo (imagem/audio/video) ← NOVO!
- mime_type (image/jpeg, audio/mp3, etc)
- tamanho
- largura (apenas para imagens)
- altura (apenas para imagens)
- created_at
```

## 🔄 Compatibilidade

### Imagens Existentes
- ✅ Continuam funcionando
- ✅ Automaticamente marcadas como tipo 'imagem'
- ✅ Nenhuma ação necessária

### Novos Uploads
- ✅ Detecta automaticamente o tipo
- ✅ Salva com tipo correto
- ✅ Funciona para imagem, áudio e vídeo

## 🎯 Como Usar

### Upload de Imagem
1. Vá em **Biblioteca de Arquivos**
2. Clique em **Selecionar Arquivo**
3. Escolha uma imagem
4. Preencha nome e descrição
5. Clique em **Upload**

### Upload de Áudio
1. Vá em **Biblioteca de Arquivos**
2. Clique em **Selecionar Arquivo**
3. Escolha um áudio (MP3, OGG, WAV)
4. Preencha nome e descrição
5. Clique em **Upload**

### Upload de Vídeo
1. Vá em **Biblioteca de Arquivos**
2. Clique em **Selecionar Arquivo**
3. Escolha um vídeo (MP4, WEBM)
4. Preencha nome e descrição
5. Clique em **Upload**

## 📝 Filtros

A biblioteca agora suporta filtros por tipo:

```javascript
// Mostrar apenas imagens
<BibliotecaArquivos tipoFiltro="imagem" />

// Mostrar apenas áudios
<BibliotecaArquivos tipoFiltro="audio" />

// Mostrar apenas vídeos
<BibliotecaArquivos tipoFiltro="video" />

// Mostrar todos
<BibliotecaArquivos tipoFiltro="todos" />
```

## 🔍 Seleção de Arquivos

### Para Imagens (Enviar Mensagens)
```javascript
<BibliotecaArquivos 
  tipoFiltro="imagem"
  onSelectFile={handleSelectImage}
/>
```

### Para Áudios (Futuro)
```javascript
<BibliotecaArquivos 
  tipoFiltro="audio"
  onSelectFile={handleSelectAudio}
/>
```

### Para Vídeos (Futuro)
```javascript
<BibliotecaArquivos 
  tipoFiltro="video"
  onSelectFile={handleSelectVideo}
/>
```

## ⚠️ Troubleshooting

### Erro: "table imagens_biblioteca does not exist"
✅ Execute o SQL de migração

### Arquivos antigos não aparecem
✅ Execute o SQL novamente (ele atualiza registros existentes)

### Upload de áudio/vídeo não funciona
✅ Verifique se o bucket aceita esses tipos de arquivo

### Erro ao selecionar arquivo
✅ Recarregue a página (Ctrl+Shift+R)

## 📋 Checklist de Migração

- [ ] Executar SQL no Supabase
- [ ] Verificar se tabela foi renomeada
- [ ] Verificar se coluna `tipo` foi adicionada
- [ ] Recarregar aplicação
- [ ] Testar upload de imagem
- [ ] Testar upload de áudio
- [ ] Testar upload de vídeo
- [ ] Verificar arquivos antigos
- [ ] Testar seleção de arquivo

## 🎉 Benefícios

### Antes
- ✅ Upload de imagens
- ❌ Upload de áudios
- ❌ Upload de vídeos

### Depois
- ✅ Upload de imagens
- ✅ Upload de áudios
- ✅ Upload de vídeos
- ✅ Filtros por tipo
- ✅ Melhor organização
- ✅ Suporte a agendamento de áudio

## 🚀 Próximos Passos

Após a migração, você poderá:
1. ✅ Fazer upload de áudios na biblioteca
2. ✅ Selecionar áudios para envio
3. ✅ Agendar envio de áudios
4. ✅ Fazer upload de vídeos (futuro)
5. ✅ Agendar envio de vídeos (futuro)
