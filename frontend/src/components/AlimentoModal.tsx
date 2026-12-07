import React, { useState, useEffect } from 'react';
import { X, Save, Refrigerator, Package } from 'lucide-react';
import type { Alimento, AlimentoFormData, LocalArmazenamento } from '../types';
import { CATEGORIAS } from '../data/categorias';
import { IconButton } from './ui/icon-button';
import { Button } from './ui/button';

interface AlimentoModalProps {
  isOpen: boolean;
  alimentoParaEditar: Alimento | null;
  abaAtivaPadrao: LocalArmazenamento;
  categoriaPadrao?: string;
  onClose: () => void;
  onSalvar: (dados: AlimentoFormData) => Promise<void>;
}

export const AlimentoModal: React.FC<AlimentoModalProps> = ({
  isOpen,
  alimentoParaEditar,
  abaAtivaPadrao,
  categoriaPadrao,
  onClose,
  onSalvar,
}) => {
  const [nome, setNome] = useState('');
  const [quantidade, setQuantidade] = useState<number | ''>('');
  const [unidadeMedida, setUnidadeMedida] = useState('un');
  const [dataValidade, setDataValidade] = useState('');
  const [localArmazenamento, setLocalArmazenamento] = useState<LocalArmazenamento>(abaAtivaPadrao);
  const [categoria, setCategoria] = useState('Outros');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Filtra categorias sugeridas conforme o local selecionado
  const categoriasDoLocal = CATEGORIAS.filter(
    (c) => c.localPadrao === localArmazenamento || c.id === 'Outros'
  );

  useEffect(() => {
    if (alimentoParaEditar) {
      setNome(alimentoParaEditar.nome);
      setQuantidade(alimentoParaEditar.quantidade);
      setUnidadeMedida(alimentoParaEditar.unidadeMedida);
      setDataValidade(alimentoParaEditar.dataValidade);
      setLocalArmazenamento(alimentoParaEditar.localArmazenamento || 'GELADEIRA');
      setCategoria(alimentoParaEditar.categoria || 'Outros');
    } else {
      setNome('');
      setQuantidade(1);
      setUnidadeMedida('un');
      const proximaSemana = new Date();
      proximaSemana.setDate(proximaSemana.getDate() + 7);
      setDataValidade(proximaSemana.toISOString().split('T')[0]);
      setLocalArmazenamento(abaAtivaPadrao);
      setCategoria(categoriaPadrao || (abaAtivaPadrao === 'GELADEIRA' ? 'Leite' : 'Grãos'));
    }
    setErro(null);
  }, [alimentoParaEditar, abaAtivaPadrao, categoriaPadrao, isOpen]);

  // Se trocar o local, ajusta a categoria default se a atual não pertencer
  const handleTrocarLocal = (novoLocal: LocalArmazenamento) => {
    setLocalArmazenamento(novoLocal);
    if (!alimentoParaEditar) {
      setCategoria(novoLocal === 'GELADEIRA' ? 'Leite' : 'Grãos');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return setErro('Por favor, informe o nome do alimento.');
    if (!quantidade || Number(quantidade) <= 0) return setErro('A quantidade deve ser maior que zero.');
    if (!dataValidade) return setErro('Informe a data de validade.');

    try {
      setLoading(true);
      setErro(null);
      await onSalvar({
        nome: nome.trim(),
        quantidade: Number(quantidade),
        unidadeMedida,
        dataValidade,
        categoria: categoria || 'Outros',
        localArmazenamento,
      });
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao salvar alimento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Backdrop
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Modal Content */}
      <div 
        className="w-full max-w-[480px] rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-[var(--shadow-lg)] animate-in slide-in-from-bottom-4 duration-300 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="m-0 text-[1.35rem] !text-primary font-bold">
            {alimentoParaEditar ? 'Editar Alimento' : 'Novo Alimento'}
          </h2>
          
          <IconButton 
            variant="delete" 
            onClick={onClose} 
            id="btn-close-modal"
            className="h-9 w-9 rounded-[10px]"
          >
            <X size={20} />
          </IconButton>
        </div>

        {/* Error Banner */}
        {erro && (
          <div className="mb-4 rounded-[var(--radius-sm)] border border-[#FFCDD2] bg-danger-light px-3.5 py-2.5 text-[0.88rem] font-semibold text-danger">
            {erro}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Seletor de Local */}
          <div className="flex flex-col gap-[0.4rem]">
            <label className="text-[0.85rem] font-bold text-text-primary">Onde você vai guardar?</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                className={`flex flex-col items-center justify-center gap-[0.4rem] rounded-[var(--radius-md)] border-[1.5px] px-3 py-3 font-bold transition-all duration-200 ${
                  localArmazenamento === 'GELADEIRA'
                    ? 'border-[#0284C7] bg-[#E0F2FE] text-[#0369A1]'
                    : 'border-border bg-[#FAFAFA] text-text-secondary hover:border-[#D5CEBE] hover:bg-surface-hover'
                }`}
                onClick={() => handleTrocarLocal('GELADEIRA')}
                id="select-storage-geladeira"
              >
                <Refrigerator size={20} />
                <span>Geladeira</span>
              </button>
              <button
                type="button"
                className={`flex flex-col items-center justify-center gap-[0.4rem] rounded-[var(--radius-md)] border-[1.5px] px-3 py-3 font-bold transition-all duration-200 ${
                  localArmazenamento === 'DESPENSA'
                    ? 'border-[#D97706] bg-[#FEF3C7] text-[#B45309]'
                    : 'border-border bg-[#FAFAFA] text-text-secondary hover:border-[#D5CEBE] hover:bg-surface-hover'
                }`}
                onClick={() => handleTrocarLocal('DESPENSA')}
                id="select-storage-despensa"
              >
                <Package size={20} />
                <span>Despensa</span>
              </button>
            </div>
          </div>

          {/* Seletor de Categoria / Tipo */}
          <div className="flex flex-col gap-[0.4rem]">
            <label className="text-[0.85rem] font-bold text-text-primary" htmlFor="select-categoria">
              Tipo / Categoria do Alimento
            </label>
            <select
              id="select-categoria"
              className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] px-3.5 py-3 text-[0.95rem] text-text-primary font-medium transition-all duration-200 focus:border-secondary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-secondary/15"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              {categoriasDoLocal.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
          </div>

          {/* Input Nome */}
          <div className="flex flex-col gap-[0.4rem]">
            <label className="text-[0.85rem] font-bold text-text-primary" htmlFor="input-nome">
              Nome do Alimento
            </label>
            <input
              id="input-nome"
              type="text"
              className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] px-3.5 py-3 text-[0.95rem] text-text-primary transition-all duration-200 focus:border-secondary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-secondary/15"
              placeholder="Ex: Leite Integral, Arroz Tio João, Queijo Mussarela..."
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>

          {/* Inputs Qtd e Unidade */}
          <div className="flex gap-3.5 max-[520px]:flex-col">
            <div className="flex flex-1 flex-col gap-[0.4rem]">
              <label className="text-[0.85rem] font-bold text-text-primary" htmlFor="input-qtd">
                Quantidade
              </label>
              <input
                id="input-qtd"
                type="number"
                step="any"
                min="0.01"
                className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] px-3.5 py-3 text-[0.95rem] text-text-primary transition-all duration-200 focus:border-secondary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-secondary/15"
                placeholder="1"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value === '' ? '' : Number(e.target.value))}
                required
              />
            </div>

            <div className="flex flex-1 flex-col gap-[0.4rem]">
              <label className="text-[0.85rem] font-bold text-text-primary" htmlFor="select-unidade">
                Unidade
              </label>
              <select
                id="select-unidade"
                className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] px-3.5 py-3 text-[0.95rem] text-text-primary transition-all duration-200 focus:border-secondary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-secondary/15"
                value={unidadeMedida}
                onChange={(e) => setUnidadeMedida(e.target.value)}
              >
                <option value="un">un (unidades)</option>
                <option value="kg">kg (quilos)</option>
                <option value="g">g (gramas)</option>
                <option value="l">L (litros)</option>
                <option value="ml">ml (mililitros)</option>
                <option value="pct">pct (pacote)</option>
                <option value="cx">cx (caixa)</option>
              </select>
            </div>
          </div>

          {/* Input Validade */}
          <div className="flex flex-col gap-[0.4rem]">
            <label className="text-[0.85rem] font-bold text-text-primary" htmlFor="input-validade">
              Data de Validade
            </label>
            <input
              id="input-validade"
              type="date"
              className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] px-3.5 py-3 text-[0.95rem] text-text-primary transition-all duration-200 focus:border-secondary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-secondary/15"
              value={dataValidade}
              onChange={(e) => setDataValidade(e.target.value)}
              required
            />
          </div>

          {/* Botões de Ação */}
          <div className="mt-2 flex justify-end gap-[0.7rem] max-[520px]:flex-col-reverse max-[520px]:gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-[var(--radius-sm)] border border-border font-semibold text-text-secondary hover:bg-surface-hover transition-colors justify-center max-[520px]:w-full"
            >
              Cancelar
            </button>
            
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              id="btn-salvar-alimento"
              className="justify-center max-[520px]:w-full"
            >
              <Save size={18} />
              <span>{loading ? 'Salvando...' : 'Salvar Alimento'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
