-- Adiciona a coluna categoria na tabela alimentos
ALTER TABLE alimentos ADD COLUMN IF NOT EXISTS categoria VARCHAR(50) DEFAULT 'Outros' NOT NULL;

