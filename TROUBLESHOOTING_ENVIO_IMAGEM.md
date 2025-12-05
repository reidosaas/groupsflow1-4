# 🔧 Troubleshooting: Envio de Imagens para Grupos WhatsApp

## Problema Identificado

O envio de imagens para grupos de WhatsApp não está funcionando.

## Possíveis Causas e Soluções

### 1. ❌ URL da API Uazapi Incorreta

**Sintoma:** Erro de conexão, timeout ou "Failed to fetch"

**Solução:**
1. Abra o Console do navegador (F12)
2. Vá em "Enviar Imagens"
3. Tente enviar
4. Verifique o erro no console
5. Se aparecer erro de CORS ou conexão:
   - Verifique se a URL está correta
   - Certifique-se que não tem `/` no final
   - Exemplo correto: `http://localhost:3000` (sem barra no final)

### 2. ❌ Formato do Payload Incorreto

**Sintoma:** API retorna erro 400 ou "Invalid payload"

**Solução:** A API Uazapi pode esperar formato diferente. Teste os seguintes formatos:

#### Formato 1 (Atual):
```json
{
  "number": "120363012345678901@g.us",
  "type": "image",
  "file": "https://url-da-imagem.jpg",
  "text": "Legenda",
  "mentions": "all"
}
```

#### Formato 2 (Alternativo):
```json
{
  "number": "120363012345678901@g.us",
  "mediaUrl": "https://url-da-imagem.jpg",
  "mediaCaption": "Legenda",
  "mentions": "all"
}
```

#### Formato 3 (Outro alternativo):
```json
{
  "chatId": "120363012345678901@g.us",
  "media": {
    "url": "https://url-da-imagem.jpg",
    "caption": "Legenda"
  },
  "mentions": ["all"]
}
```

### 3. ❌ URL da Imagem Não Acessível

**Sintoma:** API aceita mas imagem não aparece no WhatsApp

**Solução:**
1. Copie a URL da imagem
2. Cole em uma nova aba do navegador
3. A imagem deve carregar SEM pedir login
4. Se pedir login, o bucket do Supabase não está público

**Como tornar bucket público:**
1. Acesse Supabase → Storage
2. Clique no bucket `mensagens-imagens`
3. Vá em Settings
4. Marque "Public bucket"
5. Salve

### 4. ❌ Endpoint Errado

**Sintoma:** Erro 404 ou "Endpoint not found"

**Possíveis endpoints corretos:**
- `/send/media` ✅ (atual)
- `/message/media`
- `/messages/send-media`
- `/api/send-media`

**Como descobrir o correto:**
1. Verifique a documentação da sua API Uazapi
2. Ou teste cada endpoint usando a ferramenta de teste

### 5. ❌ Token Inválido ou Expirado

**Sintoma:** Erro 401 ou "Unauthorized"

**Solução:**
1. Vá em Configurações
2. Verifique o token Uazapi
3. Gere um novo token se necessário
4. Salve novamente

### 6. ❌ CORS Bloqueado

**Sintoma:** Erro "CORS policy" no console

**Solução:**
1. Se a API Uazapi está em outro domínio
2. Ela precisa ter CORS habilitado
3. Ou use o backend como proxy

## 🧪 Como Testar

### Teste 1: Usar Ferramenta de Diagnóstico

1. Abra: `teste-envio-imagem-grupos.html`
2. Preencha credenciais
3. Busque grupos
4. Selecione um grupo
5. Use URL de teste: `https://picsum.photos/400/300`
6. Clique em "Enviar"
7. Veja os logs detalhados

### Teste 2: Usar Teste Rápido

1. Abra: `teste-rapido-imagem.html`
2. Preencha os campos
3. Clique em "Enviar Teste"
4. Veja a resposta da API

### Teste 3: Verificar Console do Navegador

1. Abra a aplicação frontend
2. Pressione F12 (DevTools)
3. Vá na aba "Console"
4. Tente enviar uma imagem
5. Veja os logs:
   ```
   📤 Enviando para: [grupo_id]
   📦 Payload: {...}
   📥 Resposta: {...}
   ```

## 🔍 Identificando o Erro Específico

### Se o console mostrar:

**"Failed to fetch"**
→ Problema de conexão com a API
→ Verifique URL e se a API está rodando

**"400 Bad Request"**
→ Payload está incorreto
→ Teste formatos alternativos

**"401 Unauthorized"**
→ Token inválido
→ Gere novo token

**"404 Not Found"**
→ Endpoint incorreto
→ Verifique documentação da API

**"500 Internal Server Error"**
→ Erro no servidor da API
→ Verifique logs do servidor Uazapi

**Resposta OK mas imagem não aparece**
→ URL da imagem não é pública
→ Torne o bucket público

## 🛠️ Correções Rápidas

### Correção 1: Testar com Imagem Pública

Use uma imagem de teste que sabemos que funciona:
```
https://picsum.photos/400/300
```

Se funcionar com essa URL mas não com a do Supabase:
→ Problema é no Supabase Storage (não está público)

### Correção 2: Verificar Formato da URL

URL do Supabase deve ser assim:
```
https://[projeto].supabase.co/storage/v1/object/public/mensagens-imagens/[caminho]/[arquivo].jpg
```

Certifique-se que tem `/public/` no caminho!

### Correção 3: Adicionar Logs Extras

Se ainda não conseguir identificar, adicione mais logs no código:

```javascript
console.log('🔍 DEBUG - baseURL:', baseURL)
console.log('🔍 DEBUG - token:', token ? 'Presente' : 'Ausente')
console.log('🔍 DEBUG - imagemSelecionada:', imagemSelecionada)
console.log('🔍 DEBUG - Endpoint completo:', `${baseURL}/send/media`)
```

## 📝 Próximos Passos

1. ✅ Abra o console do navegador (F12)
2. ✅ Tente enviar uma imagem
3. ✅ Copie o erro exato que aparece
4. ✅ Use as soluções acima baseado no erro
5. ✅ Se não resolver, teste com as ferramentas HTML criadas

## 💡 Dica Final

A maneira mais rápida de identificar o problema:

1. Abra `teste-rapido-imagem.html`
2. Use URL de teste: `https://picsum.photos/400/300`
3. Se funcionar → problema é na URL da imagem do Supabase
4. Se não funcionar → problema é no endpoint ou payload da API
