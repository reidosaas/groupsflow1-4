# Troubleshooting - Envio de Imagem com Menção

## Problema
Envio de imagens com menção de todos os membros não está funcionando.

## Checklist de Verificação

### 1. Credenciais Configuradas
- [ ] Verificar se `uazapi_url` está no localStorage
- [ ] Verificar se `uazapi_token` está no localStorage

**Como verificar:**
Abra o console do navegador (F12) e digite:
```javascript
console.log('URL:', localStorage.getItem('uazapi_url'))
console.log('Token:', localStorage.getItem('uazapi_token'))
```

### 2. Grupos Carregados
- [ ] Verificar se os grupos estão sendo listados
- [ ] Verificar se os IDs dos grupos estão corretos (devem terminar com @g.us)

**Como verificar:**
No console, após carregar os grupos, você deve ver:
```
📋 Total de grupos: X
✅ Grupos carregados: X
```

### 3. Payload do Envio
Quando você clicar em "Enviar", deve aparecer no console:

```javascript
📤 Enviando para: 120363XXXXXXXXX@g.us
  - URL: https://...
  - Legenda: sua legenda
  - Mencionar: true
📦 Payload: {
  "number": "120363XXXXXXXXX@g.us",
  "type": "image",
  "file": "https://...",
  "text": "sua legenda",
  "mentions": "all"
}
```

### 4. Resposta da API
Após o envio, deve aparecer:
```
📥 Resposta: { ... }
✅ Sucesso!
```

Ou em caso de erro:
```
❌ Erro: { message: "..." }
```

## Possíveis Causas e Soluções

### Erro: "Configure as credenciais UAZapi primeiro!"
**Causa:** Credenciais não estão no localStorage
**Solução:** 
1. Vá em Configurações (⚙️)
2. Configure URL e Token da UAZapi
3. Clique em Salvar

### Erro: "Selecione uma imagem"
**Causa:** Nenhuma imagem foi selecionada
**Solução:** Clique em "Selecionar Imagem" e escolha uma da biblioteca

### Erro: "Selecione pelo menos um grupo"
**Causa:** Nenhum grupo foi marcado
**Solução:** Marque pelo menos um grupo na lista

### Erro 401 ou 403 na API
**Causa:** Token inválido ou expirado
**Solução:** 
1. Verifique se o token está correto
2. Gere um novo token na UAZapi se necessário
3. Atualize nas configurações

### Erro 404 na API
**Causa:** Endpoint não existe ou URL base incorreta
**Solução:**
1. Verifique se a URL base está correta (ex: https://api.uazapi.com)
2. Verifique se o endpoint `/send/media` existe na sua versão da API

### Imagem enviada mas sem menção
**Causa:** API não suporta o campo `mentions: "all"`
**Solução:**
Teste os diferentes formatos usando o arquivo `teste-envio-imagem-mencao.html`:
1. Abra o arquivo no navegador
2. Preencha suas credenciais
3. Teste os 3 formatos disponíveis
4. Veja qual funciona

## Formato Correto do Payload

### Formato 1 (Padrão atual)
```json
{
  "number": "120363XXXXXXXXX@g.us",
  "type": "image",
  "file": "https://url-da-imagem.jpg",
  "text": "Legenda da imagem",
  "mentions": "all"
}
```
Endpoint: `POST /send/media`

### Formato 2 (Alternativo)
```json
{
  "number": "120363XXXXXXXXX@g.us",
  "media": "https://url-da-imagem.jpg",
  "caption": "Legenda da imagem",
  "mentions": "all"
}
```
Endpoint: `POST /send/image`

### Formato 3 (Com array de menções)
```json
{
  "number": "120363XXXXXXXXX@g.us",
  "type": "image",
  "file": "https://url-da-imagem.jpg",
  "text": "Legenda da imagem",
  "mentions": ["all"]
}
```
Endpoint: `POST /send/media`

## Teste Manual via cURL

Para testar diretamente a API, use:

```bash
curl -X POST "https://sua-api.uazapi.com/send/media" \
  -H "Content-Type: application/json" \
  -H "token: seu-token-aqui" \
  -d '{
    "number": "120363XXXXXXXXX@g.us",
    "type": "image",
    "file": "https://url-da-imagem.jpg",
    "text": "Teste de legenda",
    "mentions": "all"
  }'
```

## Logs Importantes

Sempre verifique no console:
1. Se as credenciais foram carregadas
2. Se os grupos foram listados corretamente
3. Se o payload está sendo montado corretamente
4. Qual é a resposta exata da API

## Contato com Suporte UAZapi

Se nada funcionar, entre em contato com o suporte da UAZapi e pergunte:
1. Qual é o endpoint correto para enviar imagens?
2. Qual é o formato correto do payload?
3. Como fazer para mencionar todos os membros do grupo?
4. Existe alguma limitação ou configuração especial necessária?
