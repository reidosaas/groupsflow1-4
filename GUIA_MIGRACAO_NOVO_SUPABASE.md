## 🔄 Guia de Migração para Novo Projeto Supabase

### Passo 1: Criar Novo Projeto no Supabase

1. Acesse https://supabase.com/dashboard
2. Clique em "New Project"
3. Preencha:
   - Nome: `groups-flow-novo` (ou o nome que preferir)
   - Database Password: (anote essa senha!)
   - Region: Escolha a mais próxima
4. Aguarde a criação do projeto (2-3 minutos)

### Passo 2: Executar SQL de Migração

1. No novo projeto, vá em **SQL Editor**
2. Clique em **New Query**
3. Copie TODO o conteúdo do arquivo: `MIGRACAO_SUPABASE_COMPLETA.sql`
4. Cole no editor
5. Clique em **Run** (ou Ctrl+Enter)
6. Aguarde a execução (pode levar 10-20 segundos)

### Passo 3: Configurar Storage

1. Vá em **Storage** (menu lateral)
2. Clique em **Create a new bucket**
3. Preencha:
   - Name: `mensagens-imagens`
   - Public bucket: ✅ **Marque como público**
4. Clique em **Create bucket**

#### Configurar Políticas do Storage:

1. Clique no bucket `mensagens-imagens`
2. Vá na aba **Policies**
3. Clique em **New Policy**
4. Cole estas 3 políticas:

**Política 1 - Upload:**
```sql
CREATE POLICY "Usuários autenticados podem fazer upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'mensagens-imagens');
```

**Política 2 - Leitura:**
```sql
CREATE POLICY "Todos podem ver imagens"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'mensagens-imagens');
```

**Política 3 - Deletar:**
```sql
CREATE POLICY "Usuários podem deletar suas próprias imagens"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'mensagens-imagens' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### Passo 4: Obter Novas Credenciais

1. Vá em **Settings** → **API**
2. Copie:
   - **Project URL** (exemplo: `https://xxxxx.supabase.co`)
   - **anon public** key (a chave pública)

### Passo 5: Atualizar Credenciais no Projeto

#### Frontend (.env):

Abra `frontend/.env` e atualize:

```env
VITE_SUPABASE_URL=https://SEU_NOVO_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_NOVA_ANON_KEY_AQUI
```

#### Backend (.env):

Abra `backend/.env` e atualize:

```env
SUPABASE_URL=https://SEU_NOVO_PROJECT_ID.supabase.co
SUPABASE_KEY=SUA_NOVA_ANON_KEY_AQUI
```

### Passo 6: Criar Primeiro Usuário Admin

1. Acesse o frontend: http://localhost:3000
2. Clique em "Criar Conta"
3. Preencha seus dados e crie a conta
4. Após criar, vá no Supabase SQL Editor
5. Execute este SQL (substitua o email):

```sql
UPDATE user_profiles 
SET role = 'admin' 
WHERE email = 'seu-email@exemplo.com';
```

6. Faça logout e login novamente
7. Agora você é admin!

### Passo 7: Testar o Sistema

1. Faça login como admin
2. Vá em "Gerenciar Usuários"
3. Tente criar um novo usuário
4. Teste as outras funcionalidades:
   - Credenciais Uazapi
   - Agendamentos
   - Biblioteca de Imagens
   - Boas-vindas

### Passo 8: Reiniciar Aplicação

```bash
# Parar processos atuais (se estiverem rodando)
# Depois iniciar novamente:

# Backend
cd backend
npm start

# Frontend (em outro terminal)
cd frontend
npm run dev
```

### Resumo das Tabelas Criadas

✅ **user_profiles** - Perfis de usuários (SaaS)
✅ **credenciais_uazapi** - Credenciais Uazapi por usuário
✅ **agendamentos** - Agendamentos de mensagens
✅ **boas_vindas** - Configurações de boas-vindas
✅ **arquivos_biblioteca** - Biblioteca de arquivos (imagens, áudios, vídeos)

### Funções Criadas

✅ **create_user_by_admin** - Criar usuários pelo admin
✅ **suspend_user** - Suspender usuários
✅ **activate_user** - Reativar usuários
✅ **create_user_profile** - Criar perfil automaticamente
✅ **update_updated_at_column** - Atualizar timestamps

### Políticas RLS

✅ Todas as tabelas têm Row Level Security habilitado
✅ Usuários só veem seus próprios dados
✅ Admins podem gerenciar todos os usuários
✅ Usuários suspensos não podem acessar o sistema

### Troubleshooting

**Erro ao executar SQL:**
- Verifique se copiou TODO o conteúdo do arquivo
- Execute em partes se necessário

**Erro ao criar bucket:**
- Certifique-se de marcar como "Public"
- Nome deve ser exatamente: `mensagens-imagens`

**Erro ao fazer login:**
- Verifique se as credenciais no .env estão corretas
- Reinicie o frontend e backend

**Erro ao criar usuário:**
- Verifique se você é admin (role = 'admin')
- Execute o UPDATE para tornar seu usuário admin

### Vantagens da Migração

✅ Banco de dados limpo sem dados de teste
✅ Todas as tabelas e funções configuradas corretamente
✅ Sistema SaaS completo funcionando
✅ Criação de usuários pelo admin funcionando
✅ Sem conflitos de emails duplicados

### Próximos Passos

Após a migração bem-sucedida:
1. Teste todas as funcionalidades
2. Configure suas credenciais Uazapi
3. Crie usuários para sua equipe
4. Comece a usar o sistema!

---

**Dúvidas?** Consulte os outros guias:
- `GUIA_SAAS_SETUP.md` - Configuração SaaS
- `CRIAR_USUARIO_ADMIN.md` - Criar usuários
- `GUIA_INSTALACAO_VPS.md` - Deploy em produção
