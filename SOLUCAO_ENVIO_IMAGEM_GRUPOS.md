# Solução: Envio de Imagem para Grupos Não Funciona

## Problema Identificado

A API UAZapi está retornando erro 500 (Internal Server Error) ao tentar enviar imagens para grupos.

**Erro no console:**
```
POST https://groupsflow.uazapi.com/send/media 500 (Internal Server Error)
```

## Possíveis Causas

1. **API mudou o formato** - A UAZapi pode ter atualizado e mudado os endpoints/formatos
2. **Credenciais inválidas** - Token ou URL podem estar incorretos
3. **Instância desconectada** - WhatsApp pode estar desconectado
4. **Formato do payload incorreto** - API pode estar esperando outro formato

## Solução Passo a Passo

### PASSO 1: Verificar Conexão do WhatsApp

1. Acesse o painel da UAZapi
2. Verifique se a instância está conectada
3. Se não estiver, escaneie o QR Code novamente

### PASSO 2: Testar Endpoint Manualmente

Use o arquivo `teste-envio-imagem-mencao.html` para testar diferentes formatos:

1. Abra o arquivo no navegador
2. Preencha:
   - URL Base: `https://groupsflow.uazapi.com`
   - Token: seu token
   - ID do Grupo: um grupo de teste (ex: `120363XXXXXXXXX@g.us`)
   - URL da Imagem: uma imagem pública
   - Legenda: texto de teste
   - Marque "Mencionar todos"

3. Teste os 3 botões:
   - **Formato 1**: `/send/image` com `media` e `caption`
   - **Formato 2**: `/send/media` com `file` e `text`
   - **Formato 3**: `/send/image` com `file` e `caption`

4. Veja qual funciona e anote o formato

### PASSO 3: Consultar Documentação da UAZapi

Entre em contato com o suporte da UAZapi e pergunte:

**Perguntas importantes:**
1. Qual é o endpoint correto para enviar imagens para grupos?
2. Qual é o formato correto do payload?
3. Como fazer para mencionar todos os membros (@everyone)?
4. Existe alguma limitação ou configuração especial?

**Exemplo de pergunta:**
```
Olá, estou tentando enviar imagens para grupos via API mas está dando erro 500.

Estou usando:
- Endpoint: POST /send/media
- Payload: {
    "number": "120363XXXXXXXXX@g.us",
    "type": "image",
    "file": "https://url-da-imagem.jpg",
    "text": "legenda",
    "mentions": "all"
  }

Qual é o formato correto? Como faço para mencionar todos os membros?
```

### PASSO 4: Testar com cURL

Teste diretamente via linha de comando:

```bash
curl -X POST "https://groupsflow.uazapi.com/send/media" \
  -H "Content-Type: application/json" \
  -H "token: SEU_TOKEN_AQUI" \
  -d '{
    "number": "120363XXXXXXXXX@g.us",
    "type": "image",
    "file": "https://exemplo.com/imagem.jpg",
    "text": "Teste de legenda",
    "mentions": "all"
  }'
```

Se der erro, tente sem o campo `type`:

```bash
curl -X POST "https://groupsflow.uazapi.com/send/image" \
  -H "Content-Type: application/json" \
  -H "token: SEU_TOKEN_AQUI" \
  -d '{
    "number": "120363XXXXXXXXX@g.us",
    "media": "https://exemplo.com/imagem.jpg",
    "caption": "Teste de legenda",
    "mentions": "all"
  }'
```

### PASSO 5: Verificar Logs da API

Se você tem acesso aos logs da UAZapi:

1. Acesse o painel de logs
2. Veja qual é o erro exato retornado
3. Procure por mensagens como:
   - "Invalid payload"
   - "Missing required field"
   - "Unsupported media type"

## Formatos Alternativos para Testar

### Formato A (Atual)
```json
{
  "number": "120363XXXXXXXXX@g.us",
  "type": "image",
  "file": "https://url-da-imagem.jpg",
  "text": "legenda",
  "mentions": "all"
}
```
Endpoint: `POST /send/media`

### Formato B
```json
{
  "number": "120363XXXXXXXXX@g.us",
  "media": "https://url-da-imagem.jpg",
  "caption": "legenda",
  "mentions": "all"
}
```
Endpoint: `POST /send/image`

### Formato C
```json
{
  "number": "120363XXXXXXXXX@g.us",
  "file": "https://url-da-imagem.jpg",
  "caption": "legenda",
  "mentions": "all"
}
```
Endpoint: `POST /send/image`

### Formato D (Sem type)
```json
{
  "number": "120363XXXXXXXXX@g.us",
  "file": "https://url-da-imagem.jpg",
  "text": "legenda",
  "mentions": "all"
}
```
Endpoint: `POST /send/media`

### Formato E (Base64)
```json
{
  "number": "120363XXXXXXXXX@g.us",
  "image": "data:image/jpeg;base64,/9j/4AAQ...",
  "caption": "legenda",
  "mentions": "all"
}
```
Endpoint: `POST /send/image`

## Solução Temporária

Enquanto não descobrimos o formato correto, você pode:

### Opção 1: Usar Agendamento
O backend está funcionando e enviando imagens corretamente via agendamento. Use essa funcionalidade:

1. Vá em "Enviar Mensagens"
2. Selecione os grupos
3. Escolha "Imagem"
4. Marque "Agendar envio"
5. Agende para daqui a 1 minuto
6. O backend vai enviar automaticamente

### Opção 2: Enviar Texto com Link
Envie uma mensagem de texto com o link da imagem:

```
Confira nossa promoção!
👉 https://url-da-imagem.jpg
```

### Opção 3: Usar Outro Cliente
Se tiver acesso a outro cliente de API WhatsApp (Evolution API, Baileys, etc), teste com ele.

## Checklist de Verificação

- [ ] WhatsApp está conectado na UAZapi?
- [ ] Token está correto e válido?
- [ ] URL base está correta?
- [ ] Grupo existe e o bot está nele?
- [ ] Imagem é acessível publicamente?
- [ ] Testou os diferentes formatos?
- [ ] Consultou a documentação da UAZapi?
- [ ] Entrou em contato com o suporte?

## Próximos Passos

1. **Teste o arquivo HTML** (`teste-envio-imagem-mencao.html`)
2. **Anote qual formato funciona**
3. **Me informe o resultado** para eu ajustar o código
4. **Se nenhum funcionar**, entre em contato com o suporte da UAZapi

## Informações para o Suporte

Ao entrar em contato com o suporte, forneça:

- **Endpoint usado**: `/send/media`
- **Método**: POST
- **Headers**: `Content-Type: application/json`, `token: XXX`
- **Payload**: (cole o JSON que você está enviando)
- **Erro retornado**: 500 Internal Server Error
- **Versão da API**: (se souber)
- **Tipo de instância**: (se souber)

## Contato

Se precisar de ajuda adicional:
1. Teste os formatos no arquivo HTML
2. Me mostre qual funcionou
3. Eu ajusto o código para usar o formato correto
