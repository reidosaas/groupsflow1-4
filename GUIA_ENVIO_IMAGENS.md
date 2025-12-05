# 📸 Guia Completo: Envio de Imagens para Grupos

## 🎯 Funcionalidades Criadas

1. **🖼️ Biblioteca de Imagens** - Armazene e gerencie suas imagens
2. **📸 Enviar Imagens** - Envie imagens para múltiplos grupos
3. **📢 Menção com Imagens** - Mencione todos ao enviar imagens

## 📋 Setup Inicial

### 1. Configurar Supabase Storage

1. Acesse seu projeto no Supabase
2. Vá em **Storage** → **Create a new bucket**
3. Configure:
   - **Name:** `mensagens-imagens`
   - **Public:** ✅ Marque como público
   - Clique em **Create bucket**

### 2. Executar SQL

1. Vá em **SQL Editor** no Supabase
2. Abra o arquivo `frontend/supabase_storage_setup.sql`
3. Copie todo o conteúdo
4. Cole no SQL Editor
5. Clique em **Run**

Isso vai criar:
- ✅ Políticas de acesso ao Storage
- ✅ Tabela `imagens_biblioteca`
- ✅ Políticas RLS (Row Level Security)
- ✅ Triggers automáticos

## 🎯 Como Usar

### 1️⃣ Biblioteca de Imagens

**Acessar:**
```
Dashboard → 🖼️ Biblioteca de Imagens
```

**Enviar Imagem:**
1. Clique em **"📁 Escolher Imagem"**
2. Selecione uma imagem (máx 5MB)
3. Digite um nome
4. Adicione descrição (opcional)
5. Clique em **"📤 Enviar Imagem"**

**Gerenciar Imagens:**
- **📋 Copiar URL** - Copia a URL pública da imagem
- **🗑️ Deletar** - Remove a imagem

### 2️⃣ Enviar Imagens para Grupos

**Acessar:**
```
Dashboard → 📸 Enviar Imagens
```

**Passo a Passo:**
1. Clique em **"🔍 Buscar Grupos"**
2. Selecione os grupos desejados
3. Clique em **"🖼️ Selecionar Imagem"**
4. Escolha uma imagem da biblioteca
5. Digite uma legenda (opcional)
6. ✅ Marque **"📢 Mencionar todos"** se desejar
7. Clique em **"📤 Enviar"**

## 📊 Estrutura de Dados

### Tabela: imagens_biblioteca

```sql
{
  id: UUID,
  user_id: UUID,
  nome: "Banner Promoção",
  descricao: "Banner para Black Friday",
  url: "https://...",
  storage_path: "user-id/timestamp.jpg",
  tipo: "image/jpeg",
  tamanho: 245678,
  largura: 1920,
  altura: 1080,
  created_at: "2024-12-20T10:00:00Z"
}
```

### Payload de Envio

```json
{
  "number": "120363012345678901@g.us",
  "type": "image",
  "file": "https://supabase.co/storage/...",
  "text": "Legenda da imagem",
  "mentions": "all"
}
```

## 🎓 Exemplos de Uso

### Exemplo 1: Enviar Banner Promocional

```javascript
// 1. Upload da imagem na biblioteca
// 2. Selecionar grupos
// 3. Enviar com legenda

const result = await uazapiService.sendMediaToGroup(
  '120363012345678901@g.us',
  'image',
  'https://supabase.co/storage/mensagens-imagens/banner.jpg',
  '🔥 PROMOÇÃO IMPERDÍVEL! Até 50% OFF',
  null,
  true  // Menciona todos
)
```

### Exemplo 2: Enviar para Múltiplos Grupos

```javascript
const grupos = ['grupo1@g.us', 'grupo2@g.us', 'grupo3@g.us']
const imagemUrl = 'https://...'
const legenda = 'Confira nossa novidade!'

for (const grupoId of grupos) {
  await uazapiService.sendMediaToGroup(
    grupoId,
    'image',
    imagemUrl,
    legenda,
    null,
    true
  )
  
  // Aguardar 2 segundos
  await new Promise(r => setTimeout(r, 2000))
}
```

### Exemplo 3: Agendar Envio de Imagem

```javascript
const dataHora = new Date('2024-12-25T10:00:00').getTime()

await uazapiService.sendMediaToGroup(
  '120363012345678901@g.us',
  'image',
  imagemUrl,
  'Feliz Natal! 🎄',
  dataHora,
  true
)
```

## 🎨 Tipos de Mídia Suportados

| Tipo | Extensões | Tamanho Máx |
|------|-----------|-------------|
| **image** | jpg, jpeg, png, gif | 5MB |
| **video** | mp4, avi, mov | 16MB |
| **document** | pdf, doc, docx, xls | 100MB |

## 📱 Como Aparece no WhatsApp

### Com Legenda
```
┌─────────────────────────────────┐
│ Você                            │
│ [IMAGEM]                        │
│                                 │
│ 🔥 PROMOÇÃO IMPERDÍVEL!         │
│ Até 50% OFF                     │
│                                 │
│ 18:30 ✓✓                        │
└─────────────────────────────────┘
```

### Com Menção
```
┌─────────────────────────────────┐
│ Você                            │
│ [IMAGEM]                        │
│                                 │
│ Confira nossa novidade!         │
│                                 │
│ 🔔 Todos os membros foram       │
│    mencionados                  │
│                                 │
│ 18:30 ✓✓                        │
└─────────────────────────────────┘
```

## 🔧 Configurações Avançadas

### Limites de Upload

Edite em `BibliotecaImagens.jsx`:

```javascript
// Tamanho máximo (padrão: 5MB)
if (file.size > 5 * 1024 * 1024) {
  alert('Imagem muito grande! Máximo 5MB')
  return
}
```

### Tipos de Arquivo Aceitos

```javascript
// Apenas imagens
accept="image/*"

// Imagens e vídeos
accept="image/*,video/*"

// Todos os tipos
accept="*"
```

## 🐛 Troubleshooting

### Erro ao fazer upload

**Causa:** Bucket não criado ou não público

**Solução:**
1. Vá em Storage no Supabase
2. Verifique se o bucket `mensagens-imagens` existe
3. Verifique se está marcado como público
4. Execute o SQL novamente

### Erro de permissão

**Causa:** Políticas RLS não configuradas

**Solução:**
1. Execute o SQL do arquivo `supabase_storage_setup.sql`
2. Verifique se as políticas foram criadas
3. Faça logout e login novamente

### Imagem não aparece

**Causa:** URL não é pública

**Solução:**
1. Verifique se o bucket é público
2. Teste a URL no navegador
3. Recrie o bucket se necessário

### Erro ao enviar para grupo

**Causa:** URL inválida ou formato não suportado

**Solução:**
1. Verifique se a URL é acessível
2. Teste a URL no navegador
3. Verifique o formato da imagem

## 📊 Monitoramento

### Ver Imagens no Storage

```
Supabase → Storage → mensagens-imagens
```

### Ver Registros no Banco

```sql
SELECT * FROM imagens_biblioteca
ORDER BY created_at DESC;
```

### Ver Uso de Storage

```
Supabase → Settings → Usage
```

## 🎯 Boas Práticas

1. **Otimize Imagens** - Comprima antes de enviar
2. **Use Nomes Descritivos** - Facilita organização
3. **Adicione Descrições** - Ajuda a encontrar depois
4. **Delete Imagens Antigas** - Economiza espaço
5. **Aguarde Entre Envios** - Evite rate limiting

## 🚀 Próximos Passos

1. ✅ Configure o Supabase Storage
2. ✅ Execute o SQL
3. ✅ Faça upload de imagens
4. ✅ Teste o envio
5. ✅ Configure agendamentos

## 📚 Arquivos Criados

| Arquivo | Descrição |
|---------|-----------|
| `BibliotecaImagens.jsx` | Componente de gerenciamento |
| `BibliotecaImagens.css` | Estilos da biblioteca |
| `EnviarComImagem.jsx` | Componente de envio |
| `EnviarComImagem.css` | Estilos do envio |
| `supabase_storage_setup.sql` | Setup do banco |
| `GUIA_ENVIO_IMAGENS.md` | Este guia |

## ✅ Checklist de Setup

- [ ] Criar bucket `mensagens-imagens` no Supabase
- [ ] Marcar bucket como público
- [ ] Executar SQL do setup
- [ ] Verificar políticas criadas
- [ ] Fazer upload de teste
- [ ] Testar envio para grupo
- [ ] Testar menção com imagem

---

**Pronto! Sistema de envio de imagens 100% funcional! 🎉**
