# 🔍 Comandos de Diagnóstico - Execute um por vez

## 1️⃣ Verificar PM2
```bash
pm2 status
```

## 2️⃣ Ver logs do backend (erros)
```bash
pm2 logs novowtt-backend --err --lines 30
```

## 3️⃣ Ver logs do backend (todos)
```bash
pm2 logs novowtt-backend --lines 30 --nostream
```

## 4️⃣ Testar backend diretamente
```bash
curl http://localhost:3001/api/status
```

## 5️⃣ Ver logs do Nginx
```bash
tail -n 20 /var/log/nginx/novowtt-error.log
```

## 6️⃣ Verificar porta 3001
```bash
netstat -tlnp | grep :3001
```

## 7️⃣ Verificar arquivo .env
```bash
cat /var/www/novowtt/backend/.env
```

## 8️⃣ Verificar pasta dist
```bash
ls -la /var/www/novowtt/frontend/dist
```

---

## ⚡ SOLUÇÃO RÁPIDA (se backend estiver com erro)

Se o PM2 mostrar erro, execute:

```bash
# Parar backend
pm2 stop novowtt-backend

# Ver erro detalhado
pm2 logs novowtt-backend --err --lines 50

# Deletar processo
pm2 delete novowtt-backend

# Ir para pasta do backend
cd /var/www/novowtt/backend

# Testar manualmente
node server.js
```

Se aparecer erro ao executar `node server.js`, me envie o erro completo.

Se funcionar, pressione `Ctrl+C` e execute:

```bash
# Iniciar com PM2
pm2 start server.js --name novowtt-backend
pm2 save
pm2 status
```

---

**Por favor, execute os comandos acima e me envie os resultados!**
