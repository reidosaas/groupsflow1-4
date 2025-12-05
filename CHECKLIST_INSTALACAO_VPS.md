# ✅ Checklist de Instalação VPS

Use este checklist para acompanhar o progresso da instalação.

---

## 📋 Pré-Instalação

- [ ] VPS contratada (Ubuntu 20.04+ ou Debian 10+)
- [ ] Acesso SSH funcionando
- [ ] Domínio configurado (opcional)
- [ ] Conta Supabase criada
- [ ] Token Uazapi obtido
- [ ] Projeto baixado/clonado

---

## 🔧 Instalação de Dependências

- [ ] Sistema atualizado (`apt update && apt upgrade`)
- [ ] Node.js 18+ instalado
- [ ] PM2 instalado globalmente
- [ ] Nginx instalado
- [ ] Git instalado

**Verificar:**
```bash
node -v    # v18.x.x
npm -v     # 9.x.x+
pm2 -v     # 5.x.x
nginx -v   # 1.x.x
git --version
```

---

## 📦 Upload do Projeto

- [ ] Diretório `/var/www` criado
- [ ] Projeto em `/var/www/multi-atendimento`
- [ ] Estrutura de pastas correta (frontend/ e backend/)

**Verificar:**
```bash
ls -la /var/www/multi-atendimento
ls -la /var/www/multi-atendimento/frontend
ls -la /var/www/multi-atendimento/backend
```

---

## ⚙️ Configuração Backend

- [ ] Dependências instaladas (`npm install`)
- [ ] Arquivo `.env` criado
- [ ] Variáveis de ambiente configuradas:
  - [ ] SUPABASE_URL
  - [ ] SUPABASE_KEY (service_role)
  - [ ] UAZAPI_URL
  - [ ] UAZAPI_TOKEN
  - [ ] PORT=3001
- [ ] Arquivo `ecosystem.config.js` criado
- [ ] Diretório `/var/log/pm2` criado
- [ ] Backend iniciado com PM2
- [ ] Status "online" no `pm2 status`
- [ ] PM2 configurado para auto-start (`pm2 startup` + `pm2 save`)

**Verificar:**
```bash
cd /var/www/multi-atendimento/backend
cat .env
pm2 status
pm2 logs multi-atendimento-backend --lines 20
curl http://localhost:3001/status
```

---

## 🎨 Configuração Frontend

- [ ] Dependências instaladas (`npm install`)
- [ ] Arquivo `.env` criado
- [ ] Variáveis de ambiente configuradas:
  - [ ] VITE_SUPABASE_URL
  - [ ] VITE_SUPABASE_ANON_KEY
- [ ] Build executado (`npm run build`)
- [ ] Pasta `dist/` criada com sucesso

**Verificar:**
```bash
cd /var/www/multi-atendimento/frontend
cat .env
ls -la dist/
ls -la dist/index.html
```

---

## 🌐 Configuração Nginx

- [ ] Arquivo de configuração criado em `/etc/nginx/sites-available/multi-atendimento`
- [ ] Domínio configurado no arquivo (ou `server_name _;`)
- [ ] Link simbólico criado em `/etc/nginx/sites-enabled/`
- [ ] Site padrão removido (opcional)
- [ ] Configuração testada (`nginx -t`)
- [ ] Nginx reiniciado
- [ ] Status "active (running)"

**Verificar:**
```bash
nginx -t
systemctl status nginx
curl http://localhost
```

---

## 🔒 Configuração SSL (Opcional)

- [ ] Certbot instalado
- [ ] Certificado SSL obtido
- [ ] Redirecionamento HTTP → HTTPS configurado
- [ ] Renovação automática testada

**Verificar:**
```bash
certbot certificates
curl https://seu-dominio.com
```

---

## 🔥 Configuração Firewall

- [ ] OpenSSH permitido
- [ ] Nginx Full permitido
- [ ] Firewall ativado
- [ ] Status verificado

**Verificar:**
```bash
ufw status
```

---

## 🗄️ Configuração Supabase

- [ ] Projeto Supabase criado
- [ ] Script `MIGRACAO_SUPABASE_COMPLETA.sql` executado
- [ ] Tabelas criadas:
  - [ ] user_profiles
  - [ ] credenciais_uazapi
  - [ ] agendamentos
  - [ ] boas_vindas
  - [ ] admin_welcome_config
  - [ ] biblioteca_arquivos
- [ ] Políticas RLS configuradas
- [ ] Storage bucket criado (biblioteca-arquivos)
- [ ] Usuário admin criado (`CRIAR_PRIMEIRO_ADMIN.sql`)

**Verificar no Supabase Dashboard:**
- Table Editor → Ver todas as tabelas
- Storage → Ver bucket biblioteca-arquivos
- Authentication → Ver usuário admin

---

## ✅ Testes Finais

### Teste 1: Acesso ao Sistema
- [ ] Abrir navegador
- [ ] Acessar `https://seu-dominio.com` ou `http://SEU_IP`
- [ ] Página carrega corretamente
- [ ] Sem erros no console do navegador

### Teste 2: Login
- [ ] Fazer login com usuário admin
- [ ] Dashboard carrega
- [ ] Menu lateral aparece

### Teste 3: Backend API
- [ ] Acessar `https://seu-dominio.com/status`
- [ ] Retorna JSON com status "online"

### Teste 4: Credenciais Uazapi
- [ ] Ir em "Configurações"
- [ ] Salvar credenciais Uazapi
- [ ] Credenciais salvas com sucesso

### Teste 5: Conectar Instância
- [ ] Ir em "Conectar Instância"
- [ ] Inserir URL e Token
- [ ] QR Code aparece
- [ ] Escanear QR Code
- [ ] Status muda para "connected"

### Teste 6: Agendamento
- [ ] Ir em "Agendamentos"
- [ ] Criar novo agendamento
- [ ] Selecionar grupo
- [ ] Definir mensagem e horário
- [ ] Agendar com sucesso
- [ ] Aguardar horário e verificar envio

### Teste 7: Logs
- [ ] Verificar logs do backend: `pm2 logs`
- [ ] Verificar logs do Nginx: `tail -f /var/log/nginx/multi-atendimento-error.log`
- [ ] Sem erros críticos

---

## 📊 Monitoramento

### Comandos para Verificar Status

```bash
# Status geral
pm2 status
systemctl status nginx
ufw status

# Logs em tempo real
pm2 logs multi-atendimento-backend
tail -f /var/log/nginx/multi-atendimento-access.log
tail -f /var/log/nginx/multi-atendimento-error.log

# Recursos do sistema
htop
df -h
free -h

# Portas em uso
netstat -tlnp | grep :3001
netstat -tlnp | grep :80
netstat -tlnp | grep :443
```

---

## 🎯 Checklist Resumido

**Essencial para funcionar:**
- [x] Node.js instalado
- [x] Backend rodando (PM2)
- [x] Frontend buildado
- [x] Nginx configurado
- [x] Supabase configurado
- [x] Site acessível

**Recomendado:**
- [ ] SSL configurado
- [ ] Firewall ativo
- [ ] PM2 auto-start
- [ ] Logs monitorados

**Opcional:**
- [ ] Domínio personalizado
- [ ] Backup automático
- [ ] Monitoramento avançado

---

## 🆘 Problemas Comuns

### Backend não inicia
```bash
pm2 logs multi-atendimento-backend --err
cd /var/www/multi-atendimento/backend
node server.js
```

### Frontend não carrega
```bash
cd /var/www/multi-atendimento/frontend
npm run build
tail -f /var/log/nginx/multi-atendimento-error.log
```

### Erro 502
```bash
pm2 status
curl http://localhost:3001/status
systemctl restart nginx
```

---

## ✅ Instalação Completa!

Se todos os itens estão marcados, sua instalação está completa e funcionando! 🎉

**Próximos passos:**
1. Criar usuários no sistema
2. Configurar mensagens de boas-vindas
3. Criar agendamentos
4. Monitorar logs regularmente
5. Fazer backups periódicos

---

**Data da Instalação:** ___/___/______

**Instalado por:** _____________________

**Domínio/IP:** _____________________

**Observações:**
_____________________________________________
_____________________________________________
_____________________________________________
