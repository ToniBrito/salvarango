import React, { useState, useEffect, useMemo } from 'react';
import {
  Refrigerator,
  Package,
  Plus,
  AlertTriangle,
  Search,
  CheckCircle2,
  RefreshCw,
  X,
} from 'lucide-react';
import type { Alimento, AlimentoFormData, LocalArmazenamento } from '../types';
import { api } from '../services/api';
import { Navbar } from '../components/Navbar';
import { AlimentoCard } from '../components/AlimentoCard';
import { AlimentoModal } from '../components/AlimentoModal';
import { ArmazenamentoVisual } from '../components/ArmazenamentoVisual';
import { Button } from '../components/ui/button';
import { calcularDiasRestantes } from '../utils/date';
import { obterConfigCategoria } from '../data/categorias';

interface DashboardProps {
  usuario: { token: string; nome: string; email: string };
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ usuario, onLogout }) => {
  const [alimentos, setAlimentos] = useState<Alimento[]>([]);
  const [alertas, setAlertas] = useState<Alimento[]>([]);
  const [abaAtiva, setAbaAtiva] = useState<LocalArmazenamento>('GELADEIRA');
  const [categoriaAtiva, setCategoriaAtiva] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [filtroValidade, setFiltroValidade] = useState<'todos' | 'urgentes' | 'ok'>('todos');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [alimentoParaEditar, setAlimentoParaEditar] = useState<Alimento | null>(null);
  const [categoriaPadraoModal, setCategoriaPadraoModal] = useState<string | undefined>(undefined);
  const [feedback, setFeedback] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [listaAlimentos, listaAlertas] = await Promise.all([
        api.getMeusAlimentos(),
        api.getAlertas(),
      ]);
      setAlimentos(listaAlimentos);
      setAlertas(listaAlertas);
    } catch (err: any) {
      setFeedback({ tipo: 'erro', texto: 'Falha ao carregar alimentos: ' + err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  // Se trocar de aba (Geladeira / Despensa), limpa o filtro de categoria específico
  const handleTrocarAba = (novaAba: LocalArmazenamento) => {
    setAbaAtiva(novaAba);
    setCategoriaAtiva(null);
  };

  const totalGeladeira = useMemo(
    () => alimentos.filter((a) => a.localArmazenamento === 'GELADEIRA').length,
    [alimentos]
  );
  const totalDespensa = useMemo(
    () => alimentos.filter((a) => a.localArmazenamento === 'DESPENSA').length,
    [alimentos]
  );

  // Filtra alimentos conforme aba, categoria clicada na prateleira, busca e validade
  const alimentosFiltrados = useMemo(() => {
    return alimentos.filter((alimento) => {
      const bateArmazenamento = alimento.localArmazenamento === abaAtiva;
      if (!bateArmazenamento) return false;

      // Filtro de categoria selecionada pelo clique na prateleira
      if (categoriaAtiva) {
        const catAlim = alimento.categoria || 'Outros';
        if (catAlim.toLowerCase() !== categoriaAtiva.toLowerCase()) return false;
      }

      if (busca.trim()) {
        const termo = busca.toLowerCase();
        if (!alimento.nome.toLowerCase().includes(termo)) return false;
      }

      if (filtroValidade !== 'todos') {
        const dias = calcularDiasRestantes(alimento.dataValidade);
        if (filtroValidade === 'urgentes') return dias <= 3;
        if (filtroValidade === 'ok') return dias > 3;
      }
      return true;
    });
  }, [alimentos, abaAtiva, categoriaAtiva, busca, filtroValidade]);

  const handleNovoAlimento = (local?: LocalArmazenamento, categoriaSugerida?: string) => {
    if (local) setAbaAtiva(local);
    setCategoriaPadraoModal(categoriaSugerida);
    setAlimentoParaEditar(null);
    setIsModalOpen(true);
  };

  const handleEditarAlimento = (alimento: Alimento) => {
    setAlimentoParaEditar(alimento);
    setIsModalOpen(true);
  };

  const handleSalvarAlimento = async (dados: AlimentoFormData) => {
    if (alimentoParaEditar) {
      await api.atualizarAlimento(alimentoParaEditar.id, dados);
      setFeedback({ tipo: 'sucesso', texto: `"${dados.nome}" atualizado com sucesso!` });
    } else {
      await api.criarAlimento(dados);
      setFeedback({ tipo: 'sucesso', texto: `"${dados.nome}" adicionado com sucesso!` });
    }
    await carregarDados();
  };

  const handleDeletarAlimento = async (id: number, nome: string) => {
    if (window.confirm(`Tem certeza de que deseja remover "${nome}"?`)) {
      try {
        await api.deletarAlimento(id);
        setFeedback({ tipo: 'sucesso', texto: `"${nome}" foi removido.` });
        await carregarDados();
      } catch (err: any) {
        setFeedback({ tipo: 'erro', texto: 'Erro ao deletar: ' + err.message });
      }
    }
  };

  // Config da categoria ativa selecionada no momento
  const catConfigAtiva = categoriaAtiva ? obterConfigCategoria(categoriaAtiva) : null;
  const CatIconAtiva = catConfigAtiva?.icone;

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar
        usuarioNome={usuario.nome}
        totalAlertas={alertas.length}
        onLogout={onLogout}
        onVerAlertas={() => {
          setFiltroValidade('urgentes');
          window.scrollTo({ top: 500, behavior: 'smooth' });
        }}
      />

      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-6 pb-16 pt-8">
        {/* Toast de Feedback */}
        {feedback && (
          <div
            className={`fixed bottom-8 right-8 z-[1000] flex items-center gap-[0.65rem] rounded-[var(--radius-sm)] px-5 py-3.5 text-[0.92rem] font-semibold shadow-[var(--shadow-lg)] animate-in slide-in-from-bottom-5 ${
              feedback.tipo === 'sucesso'
                ? 'border-l-[5px] border-secondary bg-primary text-white'
                : 'bg-danger text-white'
            }`}
          >
            {feedback.tipo === 'sucesso' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span>{feedback.texto}</span>
          </div>
        )}

        {/* Banner de Alerta Crítico */}
        {alertas.length > 0 && (
          <section className="flex items-center justify-between gap-5 rounded-[var(--radius-md)] bg-gradient-to-br from-[#E65100] to-[#BF360C] px-7 py-5 text-white shadow-[var(--shadow-accent)]">
            <div className="flex shrink-0 items-center justify-center rounded-xl bg-white/20 p-3">
              <AlertTriangle size={24} color="#FFFFFF" />
            </div>
            <div className="flex-1">
              <h4 className="mb-1 text-[1.15rem] font-bold text-white">Atenção ao Desperdício!</h4>
              <p className="m-0 text-[0.9rem] text-[#FFE0B2]">
                Você tem <strong>{alertas.length}</strong> {alertas.length === 1 ? 'item' : 'itens'} precisando de consumo urgente.
              </p>
            </div>
            <button
              className="whitespace-nowrap rounded-[var(--radius-sm)] bg-white px-5 py-2.5 font-bold text-[#BF360C] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FFF3E0]"
              onClick={() => {
                setFiltroValidade('urgentes');
                setCategoriaAtiva(null);
              }}
            >
              Ver Alimentos Críticos
            </button>
          </section>
        )}

        {/* Seletor de Ambiente (Geladeira vs Despensa) e Botão de Adicionar */}
        <section className="flex flex-wrap items-center justify-between gap-4 max-md:flex-col max-md:items-stretch">
          <div className="flex items-center gap-2 rounded-[var(--radius-md)] bg-[#EFE9DC] p-1.5 shadow-sm">
            <button
              className={`flex items-center gap-3 rounded-xl px-5 py-2.5 transition-all duration-200 ${
                abaAtiva === 'GELADEIRA'
                  ? 'bg-white text-[#0369A1] shadow-md font-bold'
                  : 'text-text-secondary hover:bg-white/60 hover:text-text-primary font-semibold'
              }`}
              onClick={() => handleTrocarAba('GELADEIRA')}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  abaAtiva === 'GELADEIRA' ? 'bg-[#E0F2FE] text-[#0284C7]' : ''
                }`}
              >
                <Refrigerator size={20} />
              </div>
              <div className="flex flex-col items-start text-left">
                <span className="text-[1rem] font-extrabold leading-tight">Geladeira</span>
                <span className="text-[0.72rem] opacity-80">
                  {totalGeladeira} {totalGeladeira === 1 ? 'item' : 'itens'}
                </span>
              </div>
            </button>

            <button
              className={`flex items-center gap-3 rounded-xl px-5 py-2.5 transition-all duration-200 ${
                abaAtiva === 'DESPENSA'
                  ? 'bg-white text-[#B45309] shadow-md font-bold'
                  : 'text-text-secondary hover:bg-white/60 hover:text-text-primary font-semibold'
              }`}
              onClick={() => handleTrocarAba('DESPENSA')}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  abaAtiva === 'DESPENSA' ? 'bg-[#FEF3C7] text-[#D97706]' : ''
                }`}
              >
                <Package size={20} />
              </div>
              <div className="flex flex-col items-start text-left">
                <span className="text-[1rem] font-extrabold leading-tight">Despensa</span>
                <span className="text-[0.72rem] opacity-80">
                  {totalDespensa} {totalDespensa === 1 ? 'item' : 'itens'}
                </span>
              </div>
            </button>
          </div>

          <Button
            variant="primary"
            onClick={() => handleNovoAlimento(abaAtiva)}
            className="px-6 py-3 max-md:w-full shadow-md"
          >
            <Plus size={20} />
            <span>Adicionar Novo Alimento</span>
          </Button>
        </section>

        {/* CENÁRIO INTERATIVO: A Geladeira ou a Despensa com Prateleiras */}
        <ArmazenamentoVisual
          local={abaAtiva}
          alimentos={alimentos}
          categoriaAtiva={categoriaAtiva}
          onSelecionarCategoria={(cat) => setCategoriaAtiva(cat)}
          onAdicionarAlimento={(loc, catSugerida) => handleNovoAlimento(loc, catSugerida)}
        />

        {/* Cabeçalho da Listagem de Cards */}
        <div className="flex items-center justify-between border-b border-border/80 pb-3 pt-2">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-primary m-0 flex items-center gap-2">
              <span>Alimentos em Estoque</span>
              {categoriaAtiva && CatIconAtiva && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary text-white">
                  <CatIconAtiva size={14} />
                  Filtrado por: {categoriaAtiva}
                </span>
              )}
            </h2>
          </div>

          {categoriaAtiva && (
            <button
              onClick={() => setCategoriaAtiva(null)}
              className="flex items-center gap-1 text-xs font-bold text-text-secondary hover:text-danger transition-colors bg-white px-3 py-1.5 rounded-lg border border-border"
            >
              <X size={14} />
              <span>Remover filtro de categoria</span>
            </button>
          )}
        </div>

        {/* Barra de Filtros e Busca */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border border-border bg-surface px-5 py-[0.85rem]">
          <div className="relative flex min-w-[240px] flex-1 items-center">
            <Search size={18} className="absolute left-3.5 text-text-muted" />
            <input
              type="text"
              placeholder={`Buscar em ${abaAtiva.toLowerCase()}...`}
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] py-2.5 pl-10 pr-3.5 text-[0.9rem] transition-all duration-200 focus:border-secondary focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              className={`rounded-[var(--radius-full)] border border-transparent px-3.5 py-2 text-[0.82rem] font-semibold transition-all duration-200 ${
                filtroValidade === 'todos'
                  ? 'bg-primary text-white'
                  : 'bg-[#F3EFE6] text-text-secondary hover:bg-[#E8E2D4]'
              }`}
              onClick={() => setFiltroValidade('todos')}
            >
              Todos
            </button>
            <button
              className={`rounded-[var(--radius-full)] border border-transparent px-3.5 py-2 text-[0.82rem] font-semibold transition-all duration-200 ${
                filtroValidade === 'urgentes'
                  ? 'bg-accent text-white'
                  : 'bg-[#F3EFE6] text-text-secondary hover:bg-[#E8E2D4]'
              }`}
              onClick={() => setFiltroValidade('urgentes')}
            >
              Próximos do Vencimento
            </button>
            <button
              className={`rounded-[var(--radius-full)] border border-transparent px-3.5 py-2 text-[0.82rem] font-semibold transition-all duration-200 ${
                filtroValidade === 'ok'
                  ? 'bg-primary text-white'
                  : 'bg-[#F3EFE6] text-text-secondary hover:bg-[#E8E2D4]'
              }`}
              onClick={() => setFiltroValidade('ok')}
            >
              No Prazo
            </button>
            <button
              className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-border bg-transparent text-text-secondary transition-all duration-200 hover:bg-[#F3EFE6] hover:text-primary"
              onClick={carregarDados}
              title="Recarregar lista"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </section>

        {/* Grid de Alimentos */}
        <section className="w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border bg-surface px-8 py-16 text-center">
              <RefreshCw size={32} className="mb-4 animate-spin text-primary" />
              <p className="font-semibold text-text-secondary">Carregando seus alimentos...</p>
            </div>
          ) : alimentosFiltrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border bg-surface px-8 py-16 text-center">
              <div className="mb-5 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#F3EFE6] text-text-secondary">
                {abaAtiva === 'GELADEIRA' ? <Refrigerator size={44} /> : <Package size={44} />}
              </div>
              <h3 className="mb-1 text-[1.3rem] font-bold text-primary">
                {categoriaAtiva
                  ? `Nenhum alimento cadastrado na categoria "${categoriaAtiva}"`
                  : `Nenhum alimento encontrado na sua ${abaAtiva.toLowerCase()}`}
              </h3>
              <p className="mb-4 max-w-[420px] text-[0.95rem] text-text-secondary">
                {categoriaAtiva
                  ? 'Você pode adicionar um item agora mesmo para esta categoria!'
                  : busca || filtroValidade !== 'todos'
                  ? 'Nenhum resultado corresponde aos filtros aplicados.'
                  : 'Que tal cadastrar o primeiro alimento para acompanhar a validade?'}
              </p>
              <Button
                variant="primary"
                onClick={() => handleNovoAlimento(abaAtiva, categoriaAtiva || undefined)}
                className="mt-2"
              >
                <Plus size={18} />
                <span>Adicionar {categoriaAtiva ? `em ${categoriaAtiva}` : 'Alimento'}</span>
              </Button>
            </div>
          ) : (
            <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
              {alimentosFiltrados.map((alimento) => (
                <AlimentoCard
                  key={alimento.id}
                  alimento={alimento}
                  onEditar={handleEditarAlimento}
                  onDeletar={handleDeletarAlimento}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <AlimentoModal
        isOpen={isModalOpen}
        alimentoParaEditar={alimentoParaEditar}
        abaAtivaPadrao={abaAtiva}
        categoriaPadrao={categoriaPadraoModal}
        onClose={() => setIsModalOpen(false)}
        onSalvar={handleSalvarAlimento}
      />
    </div>
  );
};

export default Dashboard;
