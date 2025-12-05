# 🔧 Criar Usuários - Solução Provisória

## Método Atual (Funciona!)

### Passo 1: Criar usuário no Supabase
1. Acesse o Supabase Dashboard
2. Vá em **Authentication** → **Users**
3. Clique em **Add user** → **Create new user**
4. Preencha:
   - Email: email do usuário
   - Password: senha desejada
   - ✅ **Auto Confirm User** (importante!)
5. Clique em **Create user**
6. **Copie o ID do usuário** criado

### Passo 2: Criar perfil no banco
Execute este SQL no SQL Editor:

```sql
-- Substitua os valores
INSERT INTO user_profiles (id, email, nome, whatsapp, role, status)
VALUES (
  'ID_DO_USUARIO_AQUI',
  'email@exemplo.com',
  'Nome do Usuario',
  '11999999999',
  'user',  -- ou 'admin' para administrador
  'active'
)
ON CONFLICT (id) DO UPDATE SET
  nome = 'Nome do Usuario',
  whatsapp = '11999999999',
  role = 'user',
  status = 'active';
```

### Passo 3: Pronto!
O usuário já pode fazer login com o email e senha cadastrados.

## Tornar Usuário Admin

Se precisar tornar um usuário admin:

```sql
UPDATE user_profiles 
SET role = 'admin' 
WHERE email = 'email@exemplo.com';
```

## Resumo

✅ **Funciona:** Criar pela interface do Supabase + SQL para perfil
❌ **Não funciona:** Criar pelo painel admin do frontend (por enquanto)
❌ **Não funciona:** Criar pela tela de cadastro público

## Próximos Passos (Futuro)

Para resolver definitivamente, seria necessário:
1. Configurar Supabase Edge Functions
2. Ou usar a API Admin do Supabase no backend
3. Ou habilitar o cadastro público com trigger funcionando

Por enquanto, essa solução manual funciona perfeitamente! 🚀
