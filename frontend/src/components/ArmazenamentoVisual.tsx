import React from 'react';
import type { Alimento, LocalArmazenamento } from '../types';
import { GeladeiraInterativa } from './GeladeiraInterativa';
import { DespensaInterativa } from './DespensaInterativa';

interface ArmazenamentoVisualProps {
  local: LocalArmazenamento;
  alimentos: Alimento[];
  categoriaAtiva: string | null;
  onSelecionarCategoria: (categoriaId: string | null) => void;
  onAdicionarAlimento: (localPadrao: LocalArmazenamento, categoriaPadrao?: string) => void;
}

export const ArmazenamentoVisual: React.FC<ArmazenamentoVisualProps> = ({
  local,
  alimentos,
  categoriaAtiva,
  onSelecionarCategoria,
  onAdicionarAlimento,
}) => {
  // Filtra apenas alimentos deste ambiente
  const alimentosDoLocal = alimentos.filter((a) => a.localArmazenamento === local);

  const isGeladeira = local === 'GELADEIRA';

  if (isGeladeira) {
    return (
      <GeladeiraInterativa
        alimentos={alimentosDoLocal}
        categoriaAtiva={categoriaAtiva}
        onSelecionarCategoria={onSelecionarCategoria}
        onAdicionarAlimento={() => onAdicionarAlimento(local)}
      />
    );
  }

  return (
    <DespensaInterativa
      alimentos={alimentosDoLocal}
      categoriaAtiva={categoriaAtiva}
      onSelecionarCategoria={onSelecionarCategoria}
      onAdicionarAlimento={() => onAdicionarAlimento(local)}
    />
  );
};
