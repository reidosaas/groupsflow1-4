# 🧪 Teste do Componente ConectarInstancia

## 🔍 Diagnóstico

Para descobrir o que está causando a tela branca, siga estes passos:

### 1. Abrir Console do Navegador
- Pressione `F12`
- Vá na aba "Console"
- Procure por erros em vermelho

### 2. Verificar Erros Comuns

#### Erro: "Cannot read property 'xxx' of undefined"
**Solução**: Alguma propriedade está sendo acessada antes de existir

#### Erro: "Module not found"
**Solução**: Algum import está errado

#### Erro: "Unexpected token"
**Solução**: Erro de sintaxe no código

### 3. Testar Passo a Passo

#### Teste 1: Componente Carrega?
1. Faça login no sistema
2. Vá em "📱 Conectar WhatsApp"
3. Veja se aparece "Carregando..." ou tela branca

**Se aparecer "Carregando..."**: Componente está funcionando, problema é na API
**Se tela branca**: Componente não está renderizando

#### Teste 2: Console Mostra Erro?
Procure no console por:
```
❌ Erro ao carregar credenciais
❌ Erro completo
❌ Response
```

#### Teste 3: Network Tab
1. Abra aba "Network" no F12
2. Clique em "Gerar QR Code"
3. Veja se aparece requisição para `/instance/status`

**Se aparecer**: API está sendo chamada
**Se não aparecer**: Erro antes da chamada

## 🔧 Soluções Rápidas

### Solução 1: Limpar Cache
```
1. Pressione Ctrl + Shift + Delete
2. Marque "Cache" e "Cookies"
3. Clique em "Limpar dados"
4. Recarregue a página (F5)
```

### Solução 2: Modo Anônimo
```
1. Abra janela anônima (Ctrl + Shift + N)
2. Acesse o sistema
3. Faça login
4. Teste novamente
```

### Solução 3: Verificar Build
```
1. Pare o servidor (Ctrl + C)
2. Execute: npm run build
3. Veja se há erros
4. Inicie novamente: npm run dev
```

## 📋 Checklist de Debug

- [ ] Console aberto (F12)
- [ ] Erros em vermelho no console?
- [ ] Network tab mostra requisições?
- [ ] Componente aparece "Carregando..."?
- [ ] Credenciais existem no banco?
- [ ] URL da API está correta?
- [ ] Token está correto?

## 🎯 Próximos Passos

### Se Console Mostrar Erro
Copie o erro completo e me envie

### Se Não Mostrar Nada
O componente não está renderizando, pode ser:
1. Erro de importação
2. Erro de sintaxe
3. Conflito de dependências

### Se Mostrar "Carregando..." Infinito
Problema na query do Supabase ou credenciais

## 💡 Dica Importante

Antes de testar, certifique-se de:
1. ✅ Ter executado o SQL de adicionar coluna `instance_name`
2. ✅ Ter feito logout e login novamente
3. ✅ Admin ter criado a instância para seu usuário
4. ✅ Credenciais estarem salvas no banco

## 🚨 Erro Mais Comum

**"Cannot read property 'uazapi_url' of null"**

Significa que `credenciais` está null. Soluções:
1. Admin precisa criar a instância
2. Fazer logout e login
3. Verificar políticas RLS no Supabase

---

**Me envie o erro do console para eu poder ajudar melhor! 🔍**
