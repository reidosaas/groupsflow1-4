# 🔧 Solução - Token Inválido ao Gerar QR Code

## ❌ Problema

Ao clicar em "Gerar QR Code", aparece erro: **"Invalid token"**

## 🎯 Causa

As credenciais (URL ou Token) que o admin salvou não estão corretas ou a API Uazapi não está respondendo.

## ✅ Solução

### Opção 1: Admin Corrige as Credenciais

1. **Admin faz login**
2. **Vai em "Gerenciar Usuários"**
3. **Clica no botão "📱 Instância"** do usuário
4. **Verifica e corrige**:
   - URL da API: `https://topconversa.uazapi.com` (ou a URL correta)
   - Token: O token correto fornecido pela Uazapi
5. **Clica em "Salvar Instância"**
6. **Usuário faz logout e login novamente**
7. **Tenta gerar QR Code novamente**

### Opção 2: Verificar no Supabase

1. **Acesse o Supabase Dashboard**
2. **Vá em "Table Editor"**
3. **Abra a tabela `credenciais_uazapi`**
4. **Encontre o registro do usuário**
5. **Verifique**:
   - `uazapi_url` está correto?
   - `uazapi_token` está correto?
6. **Se necessário, edite diretamente**
7. **Salve as alterações**

### Opção 3: Testar a API Manualmente

Teste se a API está funcionando:

```bash
curl -X GET "https://topconversa.uazapi.com/instance/status" \
  -H "Content-Type: application/json" \
  -H "token: SEU_TOKEN_AQUI"
```

**Se retornar erro 401**: Token está incorreto
**Se retornar erro 404**: URL está incorreta
**Se retornar sucesso**: Credenciais estão corretas, problema é no sistema

## 🔍 Como Obter as Credenciais Corretas

### URL da API Uazapi
Geralmente é algo como:
- `https://topconversa.uazapi.com`
- `https://api.uazapi.com`
- `https://seu-servidor.uazapi.com`

### Token da Instância
- Fornecido pela Uazapi ao criar a instância
- Geralmente é uma string longa alfanumérica
- Exemplo: `abc123def456ghi789jkl012mno345pqr678`

## 📋 Checklist de Verificação

- [ ] URL da API está correta (sem barra no final)
- [ ] Token está correto (sem espaços extras)
- [ ] API Uazapi está online
- [ ] Instância foi criada na Uazapi
- [ ] Token não expirou
- [ ] Usuário fez logout e login após admin salvar

## 🚨 Erros Comuns

### Erro: "Invalid token"
**Causa**: Token incorreto ou expirado
**Solução**: Admin deve atualizar o token

### Erro: "Network Error"
**Causa**: URL incorreta ou API offline
**Solução**: Verificar URL e status da API

### Erro: "Credenciais não configuradas"
**Causa**: Admin não criou a instância
**Solução**: Admin deve criar a instância primeiro

## 💡 Dica Importante

O sistema está funcionando corretamente! Ele está:
1. ✅ Pegando as credenciais do banco de dados
2. ✅ Fazendo a requisição para a API
3. ❌ Recebendo erro porque as credenciais estão incorretas

Basta corrigir as credenciais e vai funcionar!

## 🎯 Passo a Passo Completo

### Para o Admin:

```
1. Login como admin
2. Gerenciar Usuários
3. Botão "📱 Instância" do usuário
4. Verificar URL e Token
5. Corrigir se necessário
6. Salvar
```

### Para o Usuário:

```
1. Aguardar admin corrigir
2. Fazer logout
3. Fazer login novamente
4. Ir em "📱 Conectar WhatsApp"
5. Clicar em "Gerar QR Code"
6. Deve funcionar! ✅
```

## 📞 Suporte

Se após corrigir as credenciais ainda não funcionar:
1. Verifique se a API Uazapi está online
2. Teste as credenciais manualmente (curl)
3. Entre em contato com o suporte da Uazapi
4. Verifique os logs do console (F12)

---

**O sistema está pronto! Só precisa das credenciais corretas da API Uazapi! 🚀**
