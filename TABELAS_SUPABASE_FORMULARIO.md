# Tabelas do Formulário Platform para Sincronização Supabase

## ✅ Problema Resolvido

**Erro anterior:** `storage.saveAppSettings is not a function`

**Solução implementada:** Adicionados os métodos `saveAppSettings()` e `getAppSettings()` ao módulo de storage (`server/modules/formulario/storage.ts`). Agora você pode salvar e recuperar as credenciais do Supabase corretamente.

## 📊 Tabelas Principais do Sistema de Formulários

### 1. **app_settings** (Credenciais)
**Localização PostgreSQL:** `app_settings`
**Campos:**
- `id` (uuid)
- `supabase_url` (text) - URL do projeto Supabase
- `supabase_anon_key` (text) - Chave anônima do Supabase
- `created_at` (timestamp)
- `updated_at` (timestamp)

**Função:** Armazena as credenciais do Supabase configuradas na interface `/formulario/configuracoes`.

---

### 2. **forms** (Formulários)
**Localização PostgreSQL:** `forms`
**Campos principais:**
- `id` (uuid)
- `title` (text) - Título do formulário
- `description` (text) - Descrição
- `questions` (jsonb) - Perguntas e configurações
- `passing_score` (integer) - Pontuação mínima para aprovação
- `score_tiers` (jsonb) - Níveis de pontuação
- `design_config` (jsonb) - Configurações de design (cores, tipografia, logo, espaçamento)
- `completion_page_id` (uuid) - ID da página de conclusão personalizada
- `created_at` (timestamp)
- `updated_at` (timestamp)

**Tabela Supabase recomendada:** `forms`

---

### 3. **form_submissions** (Respostas dos Formulários)
**Localização PostgreSQL:** `form_submissions`
**Campos principais:**
- `id` (uuid)
- `form_id` (uuid) - Referência ao formulário
- `answers` (jsonb) - Respostas do usuário
- `total_score` (integer) - Pontuação total obtida
- `passed` (boolean) - Se passou ou não
- `contact_name` (text) - Nome do contato
- `contact_email` (text) - Email do contato
- `contact_phone` (text) - Telefone do contato
- `created_at` (timestamp)

**Tabela Supabase recomendada:** `form_submissions`

**IMPORTANTE:** Esta é a tabela mais crítica para backup e sincronização, pois contém todas as respostas dos clientes.

---

### 4. **completion_pages** (Páginas de Conclusão Personalizadas)
**Localização PostgreSQL:** `completion_pages`
**Campos principais:**
- `id` (uuid)
- `name` (text) - Nome da página
- `success_title` (text) - Título de sucesso
- `success_message` (text) - Mensagem de sucesso
- `failure_title` (text) - Título de falha
- `failure_message` (text) - Mensagem de falha
- `logo` (text) - URL do logo
- `success_icon_color` (text)
- `failure_icon_color` (text)
- `cta_text` (text) - Texto do botão de ação
- `cta_url` (text) - URL do botão de ação
- `design_config` (jsonb) - Configurações de design
- `created_at` (timestamp)
- `updated_at` (timestamp)

**Tabela Supabase recomendada:** `completion_pages`

---

### 5. **form_templates** (Templates de Formulários)
**Localização PostgreSQL:** `form_templates`
**Campos principais:**
- `id` (uuid)
- `name` (text) - Nome do template
- `description` (text) - Descrição
- `thumbnail_url` (text) - URL da thumbnail
- `design_config` (jsonb) - Configurações de design
- `questions` (jsonb) - Perguntas pré-configuradas
- `is_default` (boolean) - Se é template padrão
- `created_at` (timestamp)
- `updated_at` (timestamp)

**Tabela Supabase recomendada:** `form_templates`

---

### 6. **leads** (Leads do WhatsApp integrados com Formulários)
**Localização PostgreSQL:** `leads`
**Campos relacionados a formulários:**
- `id` (uuid)
- `telefone` (text)
- `telefone_normalizado` (text, unique)
- `nome` (text)
- `email` (text)
- `origem` (text) - Origem do lead
- `formulario_url` (text) - URL do formulário enviado
- `formulario_enviado` (boolean)
- `formulario_enviado_em` (timestamp)
- `formulario_aberto` (boolean)
- `formulario_aberto_em` (timestamp)
- `formulario_visualizacoes` (integer)
- `formulario_iniciado` (boolean)
- `formulario_iniciado_em` (timestamp)
- `formulario_concluido` (boolean)
- `formulario_concluido_em` (timestamp)
- `form_status` (text) - Status: 'not_sent', 'sent', 'opened', 'incomplete', 'completed'
- `pontuacao` (integer)
- `status_qualificacao` (text) - 'approved', 'rejected', 'pending'
- `motivo_reprovacao` (text)

**Tabela Supabase recomendada:** `leads`

**IMPORTANTE:** Esta tabela rastreia todo o funil de conversão do formulário enviado via WhatsApp.

---

## 🎯 Prioridade de Sincronização

### **Alta Prioridade** (Dados críticos de negócio):
1. ✅ **form_submissions** - Respostas dos clientes
2. ✅ **leads** - Tracking de leads e conversões
3. ✅ **forms** - Formulários ativos

### **Média Prioridade** (Configurações e personalização):
4. ✅ **completion_pages** - Páginas personalizadas
5. ✅ **form_templates** - Templates reutilizáveis

### **Baixa Prioridade** (Configuração do sistema):
6. ✅ **app_settings** - Credenciais (já armazenadas no PostgreSQL local)

---

## 🔧 Como Criar as Tabelas no Supabase

### Opção 1: SQL Direto (Recomendado)
Execute este SQL no Supabase SQL Editor para criar todas as tabelas de uma vez:

```sql
-- 1. Completion Pages
CREATE TABLE completion_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  success_title TEXT,
  success_message TEXT,
  failure_title TEXT,
  failure_message TEXT,
  logo TEXT,
  logo_align TEXT DEFAULT 'center',
  success_icon_color TEXT DEFAULT 'hsl(142, 71%, 45%)',
  failure_icon_color TEXT DEFAULT 'hsl(0, 84%, 60%)',
  success_icon_image TEXT,
  failure_icon_image TEXT,
  success_icon_type TEXT DEFAULT 'check-circle',
  failure_icon_type TEXT DEFAULT 'x-circle',
  cta_text TEXT,
  cta_url TEXT,
  custom_content TEXT,
  design_config JSONB DEFAULT '{"colors": {"primary": "hsl(221, 83%, 53%)", "secondary": "hsl(210, 40%, 96%)", "background": "hsl(0, 0%, 100%)", "text": "hsl(222, 47%, 11%)"}, "typography": {"fontFamily": "Inter", "titleSize": "2xl", "textSize": "base"}, "spacing": "comfortable"}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Forms
CREATE TABLE forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  questions JSONB NOT NULL,
  passing_score INTEGER NOT NULL DEFAULT 0,
  score_tiers JSONB,
  design_config JSONB DEFAULT '{"colors": {"primary": "hsl(221, 83%, 53%)", "secondary": "hsl(210, 40%, 96%)", "background": "hsl(0, 0%, 100%)", "text": "hsl(222, 47%, 11%)"}, "typography": {"fontFamily": "Inter", "titleSize": "2xl", "textSize": "base"}, "logo": null, "spacing": "comfortable"}',
  completion_page_id UUID REFERENCES completion_pages(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Form Submissions (CRÍTICO - Dados dos clientes)
CREATE TABLE form_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  total_score INTEGER NOT NULL,
  passed BOOLEAN NOT NULL,
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Form Templates
CREATE TABLE form_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  design_config JSONB NOT NULL,
  questions JSONB NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Leads (Tracking de formulários via WhatsApp)
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telefone TEXT NOT NULL,
  telefone_normalizado TEXT NOT NULL UNIQUE,
  nome TEXT,
  email TEXT,
  origem TEXT DEFAULT 'whatsapp',
  whatsapp_id TEXT,
  whatsapp_instance TEXT,
  primeira_mensagem_em TIMESTAMPTZ,
  ultima_mensagem_em TIMESTAMPTZ,
  total_mensagens INTEGER DEFAULT 0,
  formulario_url TEXT,
  formulario_enviado BOOLEAN DEFAULT false,
  formulario_enviado_em TIMESTAMPTZ,
  formulario_aberto BOOLEAN DEFAULT false,
  formulario_aberto_em TIMESTAMPTZ,
  formulario_visualizacoes INTEGER DEFAULT 0,
  formulario_iniciado BOOLEAN DEFAULT false,
  formulario_iniciado_em TIMESTAMPTZ,
  formulario_concluido BOOLEAN DEFAULT false,
  formulario_concluido_em TIMESTAMPTZ,
  form_status TEXT DEFAULT 'not_sent',
  pontuacao INTEGER,
  status_qualificacao TEXT DEFAULT 'pending',
  qualification_status TEXT DEFAULT 'pending',
  motivo_reprovacao TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_completion_pages_created_at ON completion_pages(created_at DESC);
CREATE INDEX idx_forms_created_at ON forms(created_at DESC);
CREATE INDEX idx_forms_completion_page ON forms(completion_page_id);
CREATE INDEX idx_submissions_form_id ON form_submissions(form_id);
CREATE INDEX idx_submissions_created_at ON form_submissions(created_at DESC);
CREATE INDEX idx_leads_telefone_normalizado ON leads(telefone_normalizado);
CREATE INDEX idx_leads_form_status ON leads(form_status);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
```

### Opção 2: Via Interface do Supabase
1. Acesse o Supabase Dashboard
2. Vá em "Table Editor"
3. Crie cada tabela manualmente seguindo a estrutura acima

---

## 🔄 Sincronização Automática

Para implementar sincronização automática entre PostgreSQL e Supabase, você precisará:

1. **Criar triggers no PostgreSQL** que detectem INSERT/UPDATE/DELETE
2. **Enviar dados para Supabase** via API REST ou SDK
3. **Implementar sincronização bidirecional** se necessário

**Arquivo de referência:** `server/lib/supabaseHelper.ts` (já existe para Dashboard/Clients)

---

## ✅ Status Atual

- ✅ **Credenciais do Supabase podem ser salvas** via `/formulario/configuracoes`
- ✅ **Métodos de storage funcionando:** `saveAppSettings()` e `getAppSettings()`
- ✅ **Tabelas PostgreSQL locais criadas e funcionando**
- ⏳ **Próximo passo:** Criar tabelas no Supabase e implementar sincronização

---

## 📝 Notas Importantes

1. **Backup de Dados:** As respostas dos formulários (`form_submissions`) são dados críticos. Configure backup automático no Supabase.

2. **Performance:** Os índices criados no SQL acima otimizam queries por data e relacionamentos.

3. **Privacidade:** Certifique-se de configurar Row Level Security (RLS) no Supabase para proteger os dados dos clientes.

4. **Sincronização em Tempo Real:** O Supabase oferece Real-time subscriptions que podem ser usadas para atualizar a interface instantaneamente quando novos dados chegam.
