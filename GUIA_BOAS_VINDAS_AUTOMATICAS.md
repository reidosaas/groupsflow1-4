# 🎉 Guia: Boas-vindas Automáticas via WhatsApp

## 📋 Visão Geral

Este sistema permite que o administrador configure mensagens de boas-vindas automáticas que serão enviadas via WhatsApp para novos usuários assim que se cadastrarem no sistema.

## 🔧 Configuração

### Passo 1: Executar SQL no Supabase

Execute o arquivo `frontend/supabase_admin_welcome_config.sql` no SQL Editor do Supabase para criar a tabela de configurações.

```sql
-- Copie e cole o conteúdo do arquivo supabase_admin_welcome_config.sql
```

### Passo 2: Configurar Credenciais UAZapi

1. Faça login como **administrador**
2. No menu lateral, clique em **"⚙️ Configurações"**
3. Configure suas credenciais da API UAZapi:
   - **Server URL**: URL da sua API (ex: `https://topconversa.uazapi.com`)
   - **Instance Token**: Token de autenticação
4. Clique em **"Salvar Configurações"**

### Passo 3: Configurar Mensagem de Boas-vindas

1. No menu lateral, clique em **"👋 Boas-vindas Automáticas"**
2. Marque a opção **"Enviar mensagem automaticamente ao cadastrar novos usuários"**
3. Personalize a mensagem:
   - Use `{nome}` para incluir o nome do usuário
   - Exemplo:
     ```
     Olá {nome}! 👋
     
     Seja bem-vindo(a) ao Groups Flow! 🚀
     
     Sua conta foi criada com sucesso e você já pode começar a usar o sistema.
     
     Qualquer dúvida, estamos à disposição!
     ```
4. Clique em **"💾 Salvar Configuração"**

### Passo 4: Testar

1. Clique no botão **"🧪 Testar Envio"**
2. Você receberá uma mensagem de teste no seu WhatsApp cadastrado
3. Se receber a mensagem, está tudo configurado! ✅

## 🎯 Como Funciona

1. **Novo usuário se cadastra** no sistema informando:
   - Nome
   - Email
   - WhatsApp
   - Senha

2. **Sistema verifica** se existe configuração de boas-vindas ativa

3. **Busca credenciais** do admin que configurou

4. **Envia mensagem** automaticamente via WhatsApp para o novo usuário

5. **Usuário recebe** a mensagem de boas-vindas personalizada

## ⚙️ Requisitos

- ✅ Ser administrador do sistema
- ✅ Ter credenciais UAZapi configuradas em **⚙️ Configurações**
- ✅ Instância do WhatsApp conectada e funcionando
- ✅ Tabela `admin_welcome_config` criada no Supabase
- ✅ Tabela `credenciais_uazapi` criada no Supabase

## 🔍 Verificação

Para verificar se está funcionando:

1. Crie um usuário de teste com um número de WhatsApp válido
2. Verifique se a mensagem foi recebida
3. Confira os logs no console do navegador (F12)

## ⚠️ Observações Importantes

- A mensagem é enviada **automaticamente** após o cadastro
- Se o envio falhar, o cadastro **não é bloqueado**
- Apenas **um admin** precisa configurar (o primeiro que configurar)
- A mensagem usa as credenciais do admin que configurou
- O número de WhatsApp deve estar no formato correto (com DDD)

## 🐛 Troubleshooting

### Mensagem não está sendo enviada

1. Verifique se a configuração está **ativa** (checkbox marcado)
2. Confirme se as **credenciais** estão corretas
3. Teste se a **instância** está conectada
4. Verifique os **logs** no console (F12)
5. Confirme se o **número** está no formato correto

### Erro ao salvar configuração

1. Verifique se você é **administrador**
2. Confirme se a tabela foi **criada** no Supabase
3. Verifique as **políticas RLS**

### Teste funciona mas cadastro não envia

1. Verifique os **logs** no console durante o cadastro
2. Confirme se a configuração está **ativa**
3. Teste com um **número diferente**

## 📊 Estrutura do Banco de Dados

### Tabela: admin_welcome_config

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | UUID | ID único |
| admin_id | UUID | ID do admin |
| mensagem_boas_vindas | TEXT | Mensagem a ser enviada |
| ativo | BOOLEAN | Se está ativo |
| created_at | TIMESTAMP | Data de criação |
| updated_at | TIMESTAMP | Data de atualização |

## 🎨 Personalização

Você pode personalizar a mensagem com:

- **Emojis**: 👋 🚀 ✅ 💬
- **Quebras de linha**: Use Enter para pular linha
- **Variáveis**: `{nome}` será substituído pelo nome do usuário
- **Formatação**: Negrito, itálico (se suportado pelo WhatsApp)

## 📝 Exemplo de Mensagem

```
Olá {nome}! 👋

Seja bem-vindo(a) ao Groups Flow! 🚀

✅ Sua conta foi criada com sucesso!
✅ Você tem 7 dias de trial gratuito
✅ Acesse agora: https://seusite.com

📞 Suporte: (11) 99999-9999
📧 Email: suporte@seusite.com

Qualquer dúvida, estamos à disposição! 💬
```

## 🔐 Segurança

- As credenciais são armazenadas de forma segura no Supabase
- Apenas admins podem configurar
- RLS (Row Level Security) protege os dados
- Tokens não são expostos no frontend

## 🚀 Próximos Passos

Após configurar:

1. Teste com um usuário real
2. Monitore os envios
3. Ajuste a mensagem conforme necessário
4. Compartilhe o link de cadastro

---

**Dúvidas?** Consulte a documentação ou entre em contato com o suporte.
