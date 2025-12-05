# Resumo do Problema: Envio de Imagem para Grupos

## Situação Atual

### ✅ O que FUNCIONA
1. **Backend (server.js)** - Envia imagens perfeitamente via agendamento
2. **Listagem de grupos** - Frontend lista grupos corretamente
3. **Boas-vindas** - Envia mensagens de texto com sucesso
4. **Envio de texto** - Funciona normalmente

### ❌ O que NÃO FUNCIONA
1. **Envio direto de imagens pelo frontend** - Erro 500 Internal Server Error

## Código que Funciona (Backend)

```javascript
// backend/server.js - ESTE CÓDIGO FUNCIONA!
const payload = {
  number: agendamento.grupo_id,  // Ex: "120363123456789@g.us"
  type: 'image',
  file: agendamento.imagem_url    // URL pública da imagem
}

if (agendamento.grupo_id.includes('@g.us')) {
  payload.text = agendamento.mensagem
  payload.mentions = "all"
}

const response = await axios.post(
  `${baseURL}/send/media`,
  payload,
  {
    headers: {
      'Content-Type': 'application/json',
      'token': token
    }
  }
)
```

## Código que NÃO Funciona (Frontend)

```javascript
// frontend/src/components/EnviarComImagem.jsx - MESMO CÓDIGO, MAS DÁ ERRO!
const payload = {
  number: grupoId,              // Ex: "120363123456789@g.us"
  type: 'image',
  file: imagemSelecionada.url   // URL pública da imagem
}

if (grupoId.includes('@g.us')) {
  if (legenda) {
    payload.text = legenda
  }
  if (mencionarTodos) {
    payload.mentions = "all"
  }
}

const response = await fetch(`${baseURL}/send/media`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'token': token
  },
  body: JSON.stringify(payload)
})
```

## Erro Retornado

```
POST https://groupsflow.uazapi.com/send/media 500 (Internal Server Error)
```

## Diferenças Entre Backend e Frontend

| Aspecto | Backend (Funciona) | Frontend (Não Funciona) |
|---------|-------------------|------------------------|
| Biblioteca HTTP | axios | fetch |
| Credenciais | Banco de dados | localStorage |
| Payload | Idêntico | Idêntico |
| Headers | Idêntico | Idêntico |
| Endpoint | /send/media | /send/media |

## Possíveis Causas

### 1. Problema com CORS
- O backend pode ter permissões diferentes
- Solução: Verificar se a API UAZapi permite requisições do navegador

### 2. Credenciais Diferentes
- Backend pode estar usando credenciais diferentes
- Solução: Verificar se as credenciais do localStorage são as mesmas do banco

### 3. URL da Imagem
- Imagem pode não ser acessível publicamente
- Solução: Testar a URL da imagem diretamente no navegador

### 4. Limitação da API
- API pode ter rate limiting ou bloqueio por IP
- Solução: Consultar documentação ou suporte

## Testes Realizados

- [x] Formato do payload conforme documentação oficial
- [x] Mesmo código do backend que funciona
- [x] Diferentes formatos de payload (media, file, url, etc)
- [x] Com e sem campo `type`
- [x] Endpoints `/send/media` e `/send/image`
- [x] Com e sem menções
- [x] Busca de participantes para menções

## Solução Temporária

**Use o agendamento que está funcionando:**

1. Vá em "Enviar Mensagens"
2. Selecione os grupos
3. Escolha "Imagem"
4. Adicione legenda
5. Marque "Agendar envio"
6. Agende para daqui a 1 minuto
7. O backend enviará automaticamente

## Próximos Passos

### Para o Desenvolvedor

1. **Comparar credenciais:**
   ```javascript
   // No console do navegador
   console.log('Frontend:', localStorage.getItem('uazapi_url'))
   console.log('Frontend:', localStorage.getItem('uazapi_token'))
   
   // No backend, verificar .env ou banco de dados
   ```

2. **Testar com Postman/Insomnia:**
   - Use as mesmas credenciais do frontend
   - Teste o endpoint `/send/media`
   - Veja se funciona fora do código

3. **Verificar logs da UAZapi:**
   - Acesse o painel da UAZapi
   - Veja os logs de requisições
   - Identifique o erro específico

### Para o Suporte da UAZapi

**Pergunta para o suporte:**

```
Olá,

Estou tendo um problema específico com o envio de imagens via API.

SITUAÇÃO:
- Backend (Node.js com axios): Funciona perfeitamente
- Frontend (JavaScript com fetch): Erro 500

CÓDIGO (idêntico em ambos):
POST /send/media
Headers: Content-Type: application/json, token: XXX
Body: {
  "number": "120363XXXXXXXXX@g.us",
  "type": "image",
  "file": "https://url-publica-da-imagem.jpg",
  "text": "Legenda",
  "mentions": "all"
}

PERGUNTA:
Por que o mesmo código funciona no backend mas não no frontend?
Existe alguma restrição de CORS ou segurança que impede requisições do navegador?

Agradeço a ajuda!
```

## Informações Técnicas

- **API Base URL:** https://groupsflow.uazapi.com
- **Endpoint:** POST /send/media
- **Formato:** JSON
- **Autenticação:** Header `token`
- **Erro:** 500 Internal Server Error
- **Backend:** Node.js 18+ com Express e Axios
- **Frontend:** React com Vite e Fetch API

## Conclusão

O código está correto conforme a documentação oficial. O problema parece ser específico do ambiente (frontend vs backend) ou das credenciais utilizadas. Recomenda-se:

1. Usar o agendamento como solução temporária
2. Consultar o suporte da UAZapi sobre o erro 500
3. Verificar se há diferenças nas credenciais
4. Testar com Postman para isolar o problema
