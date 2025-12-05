# 🖼️ Agendamento com Imagem

## ✅ Implementado

Agora você pode agendar mensagens com imagens!

## 📋 Setup Necessário

### Passo 1: Atualizar tabela no Supabase

1. Acesse seu projeto no Supabase
2. Vá em **SQL Editor** → **New Query**
3. Cole o conteúdo do arquivo `frontend/supabase_agendamentos_add_imagem.sql`
4. Clique em **Run**

### Passo 2: Recarregar a aplicação

Recarregue a página do frontend (F5) para carregar o novo componente.

## 🎯 Como Usar

### 1. Criar Agendamento com Imagem

1. Vá em **Agendamentos**
2. Clique em **Nova Mensagem**
3. Selecione o grupo
4. Em **Tipo de Mensagem**, escolha **🖼️ Imagem com Texto**
5. Cole a **URL da imagem** (ex: URL do Supabase Storage)
6. Digite a **legenda** da imagem
7. Escolha **data e hora**
8. Clique em **Agendar**

### 2. Obter URL da Imagem

#### Opção A: Da Biblioteca de Imagens
1. Vá em **Biblioteca de Imagens**
2. Clique com botão direito na imagem
3. Selecione **Copiar URL da imagem**
4. Cole no campo URL

#### Opção B: Upload direto no Supabase
1. Acesse Supabase → Storage → imagens-whatsapp
2. Faça upload da imagem
3. Clique na imagem → **Get URL**
4. Copie a URL pública

#### Opção C: Usar serviço externo
- Imgur: https://imgur.com
- ImgBB: https://imgbb.com
- Qualquer URL pública de imagem

## 📝 Formato do Agendamento

### Texto Simples
```json
{
  "tipo": "texto",
  "mensagem": "Olá pessoal!",
  "imagem_url": null
}
```
**Resultado**: Texto com @all

### Imagem com Legenda
```json
{
  "tipo": "imagem",
  "mensagem": "Confira nossa promoção!",
  "imagem_url": "https://exemplo.com/imagem.jpg"
}
```
**Resultado**: Imagem + legenda + @all

## 🔍 Como Verificar

### No backend (logs):
```
⏰ Executando cron job...
📤 Encontrados 1 agendamento(s) para enviar
Enviando para: Meu Grupo
Tipo: imagem
🖼️ Enviando imagem com legenda
📢 Adicionando mentions: "all"
📤 Payload imagem: {
  "number": "120363123456789@g.us",
  "mediaUrl": "https://...",
  "mediaCaption": "Confira nossa promoção!",
  "mentions": "all"
}
✅ Mensagem enviada
```

### No WhatsApp:
- ✅ Imagem aparece no grupo
- ✅ Legenda abaixo da imagem
- ✅ Todos os membros marcados (@all)
- ✅ Notificação para todos

## ⚠️ Requisitos da Imagem

### URL deve ser:
- ✅ Pública (acessível sem login)
- ✅ HTTPS (não HTTP)
- ✅ Formato: JPG, PNG, GIF, WEBP
- ✅ Tamanho: Máximo 16MB

### Exemplos de URLs válidas:
```
✅ https://dcckwpfurmrfdmgujrql.supabase.co/storage/v1/object/public/imagens-whatsapp/promo.jpg
✅ https://i.imgur.com/abc123.jpg
✅ https://exemplo.com/imagens/foto.png
```

### URLs inválidas:
```
❌ http://exemplo.com/imagem.jpg (não é HTTPS)
❌ file:///C:/Users/imagem.jpg (arquivo local)
❌ https://site.com/imagem-privada.jpg (requer login)
```

## 🐛 Troubleshooting

### Imagem não aparece
1. Verifique se a URL é pública
2. Abra a URL no navegador - deve mostrar a imagem
3. Confirme que é HTTPS
4. Verifique os logs do backend

### Erro "Request failed"
1. URL pode estar incorreta
2. Imagem pode ser muito grande (>16MB)
3. Formato pode não ser suportado

### Apenas texto foi enviado
1. Verifique se selecionou tipo "Imagem"
2. Confirme que preencheu a URL
3. Execute o SQL para adicionar coluna `imagem_url`

## 💡 Dicas

### Usar Biblioteca de Imagens
1. Faça upload das imagens na **Biblioteca**
2. Copie a URL
3. Use no agendamento
4. Vantagem: imagens ficam organizadas

### Testar antes de agendar
1. Use **Enviar via URL** para testar
2. Confirme que imagem + menção funcionam
3. Depois agende com confiança

### Agendamentos em massa
1. Prepare várias imagens na Biblioteca
2. Copie as URLs
3. Agende múltiplas mensagens
4. Cada uma no seu horário
