# 📱 Guia de Criação de Instância WhatsApp

## 🎯 Visão Geral

O sistema agora possui um fluxo completo para criação de instâncias WhatsApp diretamente pelo painel administrativo. O administrador pode criar e configurar instâncias para cada usuário de forma simples e rápida.

## ✨ Funcionalidades

### 1. Botão de Criação de Instância
- Localizado na tabela de usuários, ao lado dos outros botões de ação
- Ícone: 📱 Instância
- Disponível para todos os usuários (ativos ou suspensos)

### 2. Modal de Configuração
Ao clicar no botão, abre um modal com os seguintes campos:

#### Campos do Formulário:
1. **Nome da Instância**
   - Pré-preenchido com: `[Nome do Usuário] - WhatsApp`
   - Exemplo: `João Silva - WhatsApp`
   - Identificador único da instância

2. **URL da API Uazapi**
   - Exemplo: `https://topconversa.uazapi.com`
   - URL base da API Uazapi

3. **Token da Instância**
   - Token de autenticação fornecido pela Uazapi
   - Necessário para conectar com a API

## 🔄 Fluxo de Uso

### Passo 1: Acessar Gerenciamento de Usuários
```
Dashboard → Gerenciar Usuários
```

### Passo 2: Selecionar Usuário
- Localize o usuário na tabela
- Clique no botão **📱 Instância**

### Passo 3: Preencher Dados da Instância
1. Verifique o nome da instância (pode editar se necessário)
2. Cole a URL da API Uazapi
3. Cole o Token da instância
4. Clique em **📱 Criar Instância**

### Passo 4: Confirmação
- Sistema salva as credenciais no banco de dados
- Usuário poderá usar a instância imediatamente
- Mensagem de sucesso é exibida

## 💾 Estrutura de Dados

As credenciais são salvas na tabela `credenciais_uazapi`:

```sql
{
  user_id: UUID,           -- ID do usuário
  uazapi_url: TEXT,        -- URL da API
  uazapi_token: TEXT,      -- Token de autenticação
  instance_name: TEXT,     -- Nome da instância
  created_at: TIMESTAMP    -- Data de criação
}
```

## 🎨 Interface

### Botão na Tabela
- Cor: Verde (WhatsApp)
- Gradiente: #25D366 → #128C7E
- Efeito hover: Elevação + sombra

### Modal
- Design limpo e moderno
- Info box com nome do usuário
- Campos com validação
- Mensagens de ajuda (hints)
- Aviso importante sobre uso

## ⚠️ Validações

O sistema valida:
- ✅ Todos os campos são obrigatórios
- ✅ URL deve ser válida
- ✅ Token não pode estar vazio
- ✅ Nome da instância deve ser único

## 🔐 Segurança

- Apenas administradores podem criar instâncias
- Credenciais são armazenadas de forma segura
- Cada usuário tem acesso apenas às suas próprias credenciais
- RLS (Row Level Security) do Supabase protege os dados

## 📊 Benefícios

1. **Centralização**: Admin gerencia todas as instâncias em um só lugar
2. **Rapidez**: Criação em menos de 1 minuto
3. **Organização**: Cada usuário tem sua própria instância
4. **Rastreabilidade**: Histórico de criação no banco
5. **Facilidade**: Interface intuitiva e amigável

## 🚀 Próximos Passos

Após criar a instância, o usuário pode:
1. Fazer login no sistema
2. Acessar Configurações (⚙️)
3. Ver suas credenciais já configuradas
4. Conectar o WhatsApp via QR Code
5. Começar a usar o sistema

## 🛠️ Troubleshooting

### Erro ao criar instância
- Verifique se a URL está correta
- Confirme que o token é válido
- Certifique-se de que a tabela `credenciais_uazapi` existe

### Usuário não vê a instância
- Verifique se o user_id está correto
- Confirme que as políticas RLS estão configuradas
- Peça ao usuário para fazer logout e login novamente

## 📝 Notas Importantes

- Uma instância por usuário (pode ser atualizada)
- Credenciais podem ser alteradas pelo admin ou pelo próprio usuário
- Sistema suporta múltiplas instâncias por usuário (futuro)
- Integração completa com o sistema de agendamentos e envios

## 🎯 Exemplo Prático

```
Cenário: Novo cliente contratou o serviço

1. Admin cria usuário: João Silva
2. Admin clica em 📱 Instância
3. Preenche:
   - Nome: João Silva - WhatsApp
   - URL: https://topconversa.uazapi.com
   - Token: abc123xyz789
4. Clica em Criar Instância
5. João recebe credenciais por email
6. João faz login e já pode usar o sistema
```

## ✅ Checklist de Implementação

- [x] Botão na tabela de usuários
- [x] Modal de criação
- [x] Validação de campos
- [x] Salvamento no banco
- [x] Feedback visual
- [x] Estilos responsivos
- [x] Modo escuro
- [x] Documentação

---

**Desenvolvido com ❤️ para facilitar o gerenciamento de instâncias WhatsApp**
