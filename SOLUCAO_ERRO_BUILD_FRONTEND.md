# 🔧 SOLUÇÃO: Pasta dist não foi criada (Etapa 10.7)

## ❌ Problema Identificado

O build falhou com erros:
```
Unsupported engine
package: "@supabase/storage-js@2.84.0"
required: { node: ">=20.0.0" }
current: { node: "v18.20.5", npm: "10.8.2" }
```

**Causa**: O Node.js 18 instalado é muito antigo. O Vite e Supabase precisam do Node.js 20+.

---

## ✅ SOLUÇÃO 1: Atualizar Node.js para v20 (Recomendado)

### Passo 1: Remover Node.js 18
```bash
apt remove -y nodejs
```

### Passo 2: Limpar cache do apt
```bash
apt autoremove -y
apt clean
```

### Passo 3: Instalar Node.js 20
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

### Passo 4: Verificar versão
```bash
node -v
```
> Deve mostrar: v20.x.x

### Passo 5: Voltar para pasta do frontend
```bash
cd /var/www/novowtt/frontend
```

### Passo 6: Limpar node_modules e reinstalar
```bash
rm -rf node_modules package-lock.json
npm install
```

### Passo 7: Fazer build novamente
```bash
npm run build
```

### Passo 8: Verificar se dist foi criada
```bash
ls -la dist
```
> Agora deve mostrar os arquivos!

---

## ✅ SOLUÇÃO 2: Usar --force (Alternativa Rápida)

Se não quiser atualizar o Node.js, force a instalação:

### Passo 1: Voltar para pasta do frontend
```bash
cd /var/www/novowtt/frontend
```

### Passo 2: Limpar e reinstalar com --force
```bash
rm -rf node_modules package-lock.json
npm install --force
```

### Passo 3: Fazer build
```bash
npm run build
```

### Passo 4: Verificar dist
```bash
ls -la dist
```

---

## ✅ SOLUÇÃO 3: Fazer Build Local e Enviar

Se as soluções acima não funcionarem, faça o build no seu Windows:

### No seu computador Windows:

#### Passo 1: Abrir PowerShell na pasta do frontend
```powershell
cd C:\Users\bruni\OneDrive\Documentos\novowtt\frontend
```

#### Passo 2: Fazer build local
```powershell
npm run build
```

#### Passo 3: Comprimir pasta dist
```powershell
Compress-Archive -Path dist -DestinationPath C:\Users\bruni\Desktop\frontend-dist.zip
```

### No servidor VPS:

#### Passo 4: Enviar arquivo via WinSCP/FileZilla
- Envie `frontend-dist.zip` para `/var/www/novowtt/frontend/`

#### Passo 5: Descompactar no servidor
```bash
cd /var/www/novowtt/frontend
apt install -y unzip
unzip frontend-dist.zip
```

#### Passo 6: Verificar
```bash
ls -la dist
```

---

## 🎯 RECOMENDAÇÃO

**Use a SOLUÇÃO 1** (atualizar para Node.js 20):

É a melhor opção porque:
- ✅ Resolve o problema definitivamente
- ✅ Evita problemas futuros
- ✅ Node.js 20 é LTS (suporte de longo prazo)
- ✅ Compatível com todas as dependências modernas

### Comandos Completos (copie e cole):

```bash
# 1. Remover Node.js 18
apt remove -y nodejs
apt autoremove -y

# 2. Instalar Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# 3. Verificar
node -v

# 4. Reinstalar dependências do backend
cd /var/www/novowtt/backend
rm -rf node_modules package-lock.json
npm install

# 5. Reiniciar backend
pm2 restart novowtt-backend

# 6. Reinstalar dependências do frontend
cd /var/www/novowtt/frontend
rm -rf node_modules package-lock.json
npm install

# 7. Fazer build
npm run build

# 8. Verificar dist
ls -la dist
```

---

## ✅ Verificar se Funcionou

Após fazer o build, você deve ver:

```bash
ls -la dist
```

Saída esperada:
```
total XX
drwxr-xr-x 3 root root  4096 Dec  5 11:00 .
drwxr-xr-x 8 root root  4096 Dec  5 10:45 ..
drwxr-xr-x 2 root root  4096 Dec  5 11:00 assets
-rw-r--r-- 1 root root   XXX Dec  5 11:00 index.html
-rw-r--r-- 1 root root   XXX Dec  5 11:00 vite.svg
```

---

## 🔄 Continuar Deploy

Depois que a pasta `dist` for criada, continue na **Etapa 11** do guia principal (Configurar Nginx).
