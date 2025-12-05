# 🚀 Sistema Multi-Atendimento WhatsApp

Sistema completo de gestão e agendamento de mensagens para WhatsApp integrado com Uazapi e Supabase.

## ✨ Funcionalidades

### 👥 Sistema Multi-Usuário
- Sistema SaaS com múltiplos usuários
- Autenticação via Supabase
- Painel administrativo completo
- Gestão de usuários e permissões
- Sistema de trial de 7 dias
- Controle de validade de contas

### 📱 Gerenciamento de Instância WhatsApp
- Conectar/Desconectar instância
- QR Code para autenticação
- Status em tempo real
- Editar nome da instância
- Reconexão automática

### 📅 Agendamento de Mensagens
- Agendar mensagens para grupos
- Suporte a múltiplos tipos de mídia:
  - Texto simples
  - Imagem com legenda
  - Áudio com descrição
  - Vídeo com legenda
- Menção automática (@todos)
- Histórico de envios
- Cancelar agendamentos
- Envio automático via cron job

### 📚 Biblioteca de Arquivos
- Upload de imagens, áudios e vídeos
- Armazenamento no Supabase Storage
- Reutilizar arquivos em agendamentos
- Organização por tipo de mídia

### 👋 Mensagens de Boas-Vindas
- Configurar mensagens automáticas
- Personalização com variáveis {nome}
- Webhook para novos membros
- Mensagens de entrada e saída

### 🎨 Fluxo de Automação
- Editor visual de fluxos
- Criar automações complexas
- Integração com React Flow

### ⚙️ Configurações
- Credenciais Uazapi por usuário
- Configuração de webhooks
- Personalização de mensagens

---

## 🛠️ Tecnologias

### Frontend
- React 18
- Vite
- Supabase Client
- Axios
- React Flow

### Backend
- Node.js + Express
- Supabase (PostgreSQL)
- Node-cron (agendamentos)
- Axios (integração Uazapi)

### Infraestrutura
- Supabase (banco de dados + storage + auth)
- Uazapi (API WhatsApp)
- Nginx (servidor web)
- PM2 (gerenciador de processos)

---

## 📦 Estrutura do Projeto

```
multi-atendimento/
├── frontend/
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   ├── services/          # Serviços (Supabase, Uazapi)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env                   # Variáveis de ambiente
│   └── package.json
├── backend/
│   ├── server.js              # Servidor Express
│   ├── .env                   # Variáveis de ambiente
│   └── package.json
└── GUIA_INSTALACAO_VPS.md     # Guia de instalação completo
```

---

## 🚀 Instalação

### Desenvolvimento Local

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Backend:**
```bash
cd backend
npm install
npm start
```

### Produção (VPS)

Siga o guia completo: **[GUIA_INSTALACAO_VPS.md](./GUIA_INSTALACAO_VPS.md)**

Resumo:
1. Instalar Node.js, PM2, Nginx
2. Fazer upload do projeto
3. Configurar variáveis de ambiente
4. Build do frontend
5. Iniciar backend com PM2
6. Configurar Nginx
7. Configurar SSL (opcional)

---

## 🔧 Configuração

### Variáveis de Ambiente

**Frontend (.env):**
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key
```

**Backend (.env):**
```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_KEY=sua-service-role-key
UAZAPI_URL=https://topconversa.uazapi.com
UAZAPI_TOKEN=seu-token-uazapi
PORT=3001
```

### Banco de Dados Supabase

Execute os scripts SQL na ordem:
1. `MIGRACAO_SUPABASE_COMPLETA.sql` - Estrutura completa
2. `CRIAR_PRIMEIRO_ADMIN.sql` - Criar usuário admin
3. Configure as políticas RLS conforme necessário

---

## 📱 Como Usar

### 1. Primeiro Acesso
- Acesse o sistema pelo navegador
- Faça login com usuário admin
- Configure suas credenciais Uazapi

### 2. Conectar WhatsApp
- Vá em "Conectar Instância"
- Insira URL e Token da Uazapi
- Escaneie o QR Code

### 3. Agendar Mensagens
- Clique em "Agendamentos"
- Selecione o grupo
- Escolha o tipo (texto, imagem, áudio, vídeo)
- Defina data e hora
- Agende a mensagem

### 4. Configurar Boas-Vindas
- Acesse "Admin" > "Boas-Vindas"
- Configure a mensagem
- Ative a funcionalidade
- Configure o webhook na Uazapi

---

## 🔗 URLs Importantes

Após instalação:
- **Frontend:** `https://seu-dominio.com`
- **API Status:** `https://seu-dominio.com/status`
- **Webhook:** `https://seu-dominio.com/webhook/novo-membro`

---

## 📞 Suporte

Para problemas ou dúvidas:
1. Verifique os logs: `pm2 logs`
2. Consulte o guia: `GUIA_INSTALACAO_VPS.md`
3. Verifique a documentação do Supabase
4. Verifique a documentação da Uazapi

---

## 📄 Licença

Este projeto é privado e proprietário.
