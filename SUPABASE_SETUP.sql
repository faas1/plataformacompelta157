-- =====================================================
-- SUPABASE SETUP - ExecutiveAI Pro
-- =====================================================
-- Este script cria as tabelas necessárias no Supabase
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- TABELA: dashboard_completo_v5_base
-- Armazena dados de clientes e interações
CREATE TABLE IF NOT EXISTS dashboard_completo_v5_base (
  idx BIGSERIAL PRIMARY KEY,
  telefone TEXT NOT NULL UNIQUE,
  nome_completo TEXT NOT NULL,
  email_principal TEXT,
  status_atendimento TEXT DEFAULT 'active',
  setor_atual TEXT,
  ativo BOOLEAN DEFAULT true,
  tipo_reuniao_atual TEXT,
  primeiro_contato TIMESTAMPTZ DEFAULT NOW(),
  ultimo_contato TIMESTAMPTZ DEFAULT NOW(),
  total_registros INTEGER DEFAULT 0,
  registros_dados_cliente INTEGER DEFAULT 0,
  total_mensagens_chat INTEGER DEFAULT 0,
  total_transcricoes INTEGER DEFAULT 0,
  fontes_dados INTEGER DEFAULT 0,
  tem_dados_cliente BOOLEAN DEFAULT false,
  tem_historico_chat BOOLEAN DEFAULT false,
  tem_transcricoes BOOLEAN DEFAULT false,
  ultima_atividade TIMESTAMPTZ DEFAULT NOW(),
  id_reuniao_atual TEXT,
  ultima_transcricao TIMESTAMPTZ,
  mensagens_cliente TEXT,
  mensagens_agente TEXT,
  todas_mensagens_chat TEXT,
  primeira_mensagem TEXT,
  ultima_mensagem TEXT,
  ultima_transcricao_completa TEXT,
  ultimo_resumo_estruturado TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_dashboard_telefone ON dashboard_completo_v5_base(telefone);
CREATE INDEX IF NOT EXISTS idx_dashboard_status ON dashboard_completo_v5_base(status_atendimento);
CREATE INDEX IF NOT EXISTS idx_dashboard_ultimo_contato ON dashboard_completo_v5_base(ultimo_contato DESC);
CREATE INDEX IF NOT EXISTS idx_dashboard_ativo ON dashboard_completo_v5_base(ativo);

-- =====================================================

-- TABELA: files
-- Armazena informações de arquivos/anexos
CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  user_id TEXT,
  file_name TEXT NOT NULL,
  file_url TEXT,
  file_size INTEGER,
  mime_type TEXT,
  type TEXT DEFAULT 'receipt',
  category TEXT,
  amount DECIMAL(15, 2),
  date TEXT,
  description TEXT,
  storage_type TEXT DEFAULT 'disk',
  n8n_processed TEXT DEFAULT 'pending',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id);
CREATE INDEX IF NOT EXISTS idx_files_category ON files(category);
CREATE INDEX IF NOT EXISTS idx_files_date ON files(date);
CREATE INDEX IF NOT EXISTS idx_files_created_at ON files(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_files_type ON files(type);

-- =====================================================

-- POLÍTICAS DE SEGURANÇA (RLS - Row Level Security)
-- Habilitar RLS para segurança
ALTER TABLE dashboard_completo_v5_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

-- Política: Permitir SELECT para todos (ou ajuste conforme necessário)
CREATE POLICY IF NOT EXISTS "Permitir leitura pública" ON dashboard_completo_v5_base
  FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Permitir escrita pública" ON dashboard_completo_v5_base
  FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Permitir atualização pública" ON dashboard_completo_v5_base
  FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Permitir leitura pública files" ON files
  FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Permitir escrita pública files" ON files
  FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Permitir atualização pública files" ON files
  FOR UPDATE USING (true);

-- =====================================================
-- TRIGGERS PARA ATUALIZAÇÃO AUTOMÁTICA DE updated_at
-- =====================================================

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para dashboard_completo_v5_base
DROP TRIGGER IF EXISTS update_dashboard_updated_at ON dashboard_completo_v5_base;
CREATE TRIGGER update_dashboard_updated_at
    BEFORE UPDATE ON dashboard_completo_v5_base
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para files
DROP TRIGGER IF EXISTS update_files_updated_at ON files;
CREATE TRIGGER update_files_updated_at
    BEFORE UPDATE ON files
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- DADOS DE TESTE (OPCIONAL)
-- =====================================================

-- Inserir um cliente de exemplo (descomente se desejar)
-- INSERT INTO dashboard_completo_v5_base (
--   telefone, nome_completo, email_principal, status_atendimento,
--   mensagens_cliente, mensagens_agente
-- ) VALUES (
--   '553172380072@s.whatsapp.net',
--   'Cliente Teste',
--   'teste@exemplo.com',
--   'active',
--   'Olá, gostaria de agendar uma reunião',
--   'Claro! Quando seria melhor para você?'
-- ) ON CONFLICT (telefone) DO NOTHING;

-- =====================================================
-- VERIFICAÇÃO
-- =====================================================

-- Verificar se as tabelas foram criadas
SELECT 
  'dashboard_completo_v5_base' as tabela,
  COUNT(*) as total_registros
FROM dashboard_completo_v5_base
UNION ALL
SELECT 
  'files' as tabela,
  COUNT(*) as total_registros
FROM files;

-- =====================================================
-- SETUP CONCLUÍDO!
-- =====================================================
-- Após executar este script:
-- 1. Anote a URL do Supabase (Project Settings → API → Project URL)
-- 2. Anote a Anon Key (Project Settings → API → Project API keys)
-- 3. Vá em /configuracoes no app
-- 4. Cole as credenciais na seção Supabase
-- 5. Salve e teste!
-- =====================================================
