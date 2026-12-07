-- Adiciona coluna local_armazenamento na tabela alimentos
ALTER TABLE alimentos ADD COLUMN IF NOT EXISTS local_armazenamento VARCHAR(20) DEFAULT 'GELADEIRA' NOT NULL;
