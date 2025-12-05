# 🔧 Corrigir Erro do Nginx - "Too many symbolic links"

## Problema
```
Job for nginx.service failed because the control process exited with error code.
See "systemctl status nginx.service" and "journalctl -xe" for details.
```

Erro: Muitos links simbólicos em `/etc/nginx/sites-enabled/`

---

## Solução

### 1. Verificar links simbólicos existentes
```bash
ls -la /etc/nginx/sites-enabled/
```

### 2. Remover TODOS os links simbólicos antigos
```bash
sudo rm /etc/nginx/sites-enabled/*
```

### 3. Verificar se o arquivo de configuração existe
```bash
ls -la /etc/nginx/sites-available/multi-atendimento
```

### 4. Criar o link simbólico corretamente
```bash
sudo ln -s /etc/nginx/sites-available/multi-atendimento /etc/nginx/sites-enabled/multi-atendimento
```

### 5. Verificar se o link foi criado
```bash
ls -la /etc/nginx/sites-enabled/
```

Deve mostrar algo como:
```
lrwxrwxrwx 1 root root 45 Nov 28 10:00 multi-atendimento -> /etc/nginx/sites-available/multi-atendimento
```

### 6. Testar a configuração do Nginx
```bash
sudo nginx -t
```

Deve retornar:
```
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

### 7. Reiniciar o Nginx
```bash
sudo systemctl restart nginx
```

### 8. Verificar status
```bash
sudo systemctl status nginx
```

---

## Se ainda der erro, verificar o arquivo de configuração

### Ver erros detalhados
```bash
sudo journalctl -xe | grep nginx
```

### Verificar sintaxe do arquivo
```bash
sudo cat /etc/nginx/sites-available/multi-atendimento
```

### Recriar o arquivo se necessário
```bash
sudo nano /etc/nginx/sites-available/multi-atendimento
```

Cole esta configuração (SEM domínio):
```nginx
server {
    listen 80;
    server_name _;

    # Frontend
    location / {
        root /var/www/multi-atendimento/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3001/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Salvar: `Ctrl + O`, Enter, `Ctrl + X`

---

## Comandos em sequência (copie e cole tudo)

```bash
# Limpar links antigos
sudo rm /etc/nginx/sites-enabled/*

# Criar novo link
sudo ln -s /etc/nginx/sites-available/multi-atendimento /etc/nginx/sites-enabled/multi-atendimento

# Testar configuração
sudo nginx -t

# Se OK, reiniciar
sudo systemctl restart nginx

# Verificar status
sudo systemctl status nginx
```

---

## Verificar se está funcionando

### Testar frontend
```bash
curl http://localhost
```

### Testar backend
```bash
curl http://localhost/api/webhook/test
```

### Ver logs em tempo real
```bash
sudo tail -f /var/log/nginx/error.log
```

---

## Troubleshooting adicional

### Se o Nginx não iniciar
```bash
# Ver porta 80
sudo netstat -tulpn | grep :80

# Matar processo na porta 80 (se houver)
sudo fuser -k 80/tcp

# Tentar iniciar novamente
sudo systemctl start nginx
```

### Verificar permissões dos arquivos
```bash
sudo chown -R www-data:www-data /var/www/multi-atendimento/frontend/dist
sudo chmod -R 755 /var/www/multi-atendimento/frontend/dist
```

### Verificar se o diretório dist existe
```bash
ls -la /var/www/multi-atendimento/frontend/dist
```

Se não existir:
```bash
cd /var/www/multi-atendimento/frontend
npm run build
```
