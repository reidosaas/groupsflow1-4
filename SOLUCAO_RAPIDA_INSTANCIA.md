# ⚡ Solução Rápida - Erro ao Criar Instância

## 🎯 Problema
Ao clicar em **📱 Instância** aparece erro: `Could not find the 'instance_name' column`

## ✅ Solução em 3 Passos

### 1️⃣ Abrir SQL Editor no Supabase
```
Supabase Dashboard → SQL Editor → New Query
```

### 2️⃣ Copiar e Colar este SQL
```sql
-- Adicionar coluna instance_name
ALTER TABLE credenciais_uazapi 
ADD COLUMN IF NOT EXISTS instance_name TEXT;

-- Permitir admins criarem instâncias para usuários
CREATE POLICY "Admins podem inserir credenciais para usuários"
  ON credenciais_uazapi FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins podem atualizar credenciais de usuários"
  ON credenciais_uazapi FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins podem ver todas as credenciais"
  ON credenciais_uazapi FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );
```

### 3️⃣ Clicar em RUN
Aguarde a mensagem de sucesso e pronto!

## 🎉 Testar

1. Faça **logout** e **login** novamente
2. Vá em **Gerenciar Usuários**
3. Clique em **📱 Instância**
4. Preencha os dados
5. Clique em **Criar Instância**

**Deve funcionar! ✅**

---

## 📁 Arquivos Relacionados

- SQL completo: `frontend/supabase_add_instance_name.sql`
- Guia detalhado: `CORRIGIR_ERRO_INSTANCIA.md`
- Documentação: `GUIA_CRIACAO_INSTANCIA.md`

---

**Tempo estimado: 2 minutos ⏱️**
