# 🔧 SOLUÇÃO: Erro 500 Internal Server Error

## ❌ Problema
Nginx retorna erro 500 ao acessar o site.

## 🔍 DIAGNÓSTICO - Execute estes comandos

### 1. Verificar logs do Nginx
```bash
tail -n 50 /var/log/nginx/novowtt-error.log
```

### 2. Verificar se backend está rodando
```bash
pm2 status
```

### 3. Ver logs do backend
```bash
pm2 logs novowtt-backend --lines 50
```

### 4. Testar backend diretamente
```bash
curl http://localhost:3001/api/status
```

### 5. Verificar se a porta 3001 está aberta
```bash
netstat -tlnp | grep :3001
```

---

## ✅ SOLUÇÕES COMUNS

### Solução 1: Backend não está rodando

Se `pm2 status` mostrar "stopped" ou "errored":

```bash
# Ver erro específico
pm2 logs novowtt-backend --err --lines 100

# Reiniciar backend
pm2 restart novowtt-backend

# Se não funcionar, deletar e recriar
pm2 delete novowtt-backend
cd /var/www/novowtt/backend
pm2 start server.js --name novowtt-backend
pm2 save
```

---

### Solução 2: Erro no arquivo .env

Verificar se o .env está correto:

```bash
cd /var/www/novowtt/backend
cat .env
```

Deve conter:
```
SUPABASE_URL=https://dcckwpfurmrfdmgujrql.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjY2t3cGZ1cm1yZmRtZ3VqcnFsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDA5NTYwOSwiZXhwIjoyMDc5NjcxNjA5fQ.rzfAqNIrKrfruTnW0QvTH42mIMP5W_s68f-hZHdQj-U
UAZAPI_URL=https://topconversa.uazapi.com
UAZAPI_TOKEN=cbb9b248-8e0b-45d9-9ee8-10b236bbcf2f
PORT=3001
```

Se estiver faltando algo, recriar:
```bash
nano .env
# Cole o conteúdo acima
# Ctrl+O, Enter, Ctrl+X

# Reiniciar
pm2 restart novowtt-backend
```

---

### Solução 3: Erro de módulos ES

Se os logs mostrarem erro de "import" ou "require":

```bash
cd /var/www/novowtt/backend

# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install

# Reiniciar
pm2 restart novowtt-backend
```

---

### Solução 4: Configuração do Nginx incorreta

Verificar configuração:

```bash
cat /etc/nginx/sites-available/novowtt
```

A configuração deve ter:
```nginx
location /api/ {
    proxy_pass http://localhost:3001/api/;
    # ... resto da config
}
```

Se estiver errado, editar:
```bash
nano /etc/nginx/sites-available/novowtt
# Corrigir
# Ctrl+O, Enter, Ctrl+X

# Testar
nginx -t

# Reiniciar
systemctl restart nginx
```

---

### Solução 5: Permissões de arquivos

```bash
# Dar permissões corretas
chown -R root:root /var/www/novowtt
chmod -R 755 /var/www/novowtt
```

---

### Solução 6: Frontend com erro

Se o erro for no frontend (não na API):

```bash
# Verificar se dist existe
ls -la /var/www/novowtt/frontend/dist

# Se não existir, fazer build novamente
cd /var/www/novowtt/frontend
npm run build

# Dar permissões
chmod -R 755 dist
```

---

## 🎯 DIAGNÓSTICO RÁPIDO

Execute este script completo para diagnóstico:

```bash
echo "=== VERIFICANDO PM2 ==="
pm2 status

echo ""
echo "=== LOGS DO BACKEND (últimas 20 linhas) ==="
pm2 logs novowtt-backend --lines 20 --nostream

echo ""
echo "=== TESTANDO BACKEND DIRETAMENTE ==="
curl http://localhost:3001/api/status

echo ""
echo "=== LOGS DO NGINX (últimas 10 linhas) ==="
tail -n 10 /var/log/nginx/novowtt-error.log

echo ""
echo "=== VERIFICANDO PORTA 3001 ==="
netstat -tlnp | grep :3001

echo ""
echo "=== VERIFICANDO DIST DO FRONTEND ==="
ls -la /var/www/novowtt/frontend/dist
```

---

## 📋 CHECKLIST DE VERIFICAÇÃO

Execute e marque:

- [ ] `pm2 status` mostra "online"
- [ ] `curl http://localhost:3001/api/status` retorna JSON
- [ ] `/var/www/novowtt/backend/.env` existe e está correto
- [ ] `/var/www/novowtt/frontend/dist` existe e tem arquivos
- [ ] `nginx -t` mostra "syntax is ok"
- [ ] `netstat -tlnp | grep :3001` mostra o processo Node

---

## 🔄 SOLUÇÃO DEFINITIVA (se nada funcionar)

Reiniciar tudo do zero:

```bash
# 1. Parar tudo
pm2 delete all
systemctl stop nginx

# 2. Backend
cd /var/www/novowtt/backend
rm -rf node_modules package-lock.json
npm install
pm2 start server.js --name novowtt-backend
pm2 save

# 3. Verificar se backend está OK
sleep 3
curl http://localhost:3001/api/status

# 4. Frontend
cd /var/www/novowtt/frontend
rm -rf node_modules package-lock.json dist
npm install
npm run build

# 5. Reiniciar Nginx
systemctl start nginx
systemctl status nginx

# 6. Testar
curl -I https://marketing.topconversa.com.br
```

---

## 📞 PRÓXIMOS PASSOS

1. Execute o **DIAGNÓSTICO RÁPIDO** acima
2. Copie e cole a saída aqui
3. Vou identificar o problema exato

**Me envie a saída dos comandos de diagnóstico!**
