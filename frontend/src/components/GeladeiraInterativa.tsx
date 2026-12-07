import React, { useRef, useState, useMemo } from 'react';
import { Plus, ChevronRight, AlertTriangle } from 'lucide-react';
import type { Alimento } from '../types';
import { obterConfigCategoria } from '../data/categorias';
import { calcularDiasRestantes } from '../utils/date';

interface GeladeiraInterativaProps {
  alimentos: Alimento[];
  categoriaAtiva: string | null;
  onSelecionarCategoria: (categoriaId: string | null) => void;
  onAdicionarAlimento: () => void;
}

type Posicao = { x: number; y: number };

const STORAGE_KEY = 'salvarango.geladeira.grupos.layout.v2';

function lerPosicoes(): Record<string, Posicao> {
  try {
    const bruto = localStorage.getItem(STORAGE_KEY);
    if (!bruto) return {};
    return JSON.parse(bruto) as Record<string, Posicao>;
  } catch {
    return {};
  }
}

function posicaoPadrao(index: number): Posicao {
  const colunas = 4;
  const coluna = index % colunas;
  const linha = Math.floor(index / colunas) % 4;
  return {
    x: 8 + coluna * 11,
    y: 12 + linha * 14,
  };
}

function limitar(valor: number, min: number, max: number) {
  return Math.min(max, Math.max(min, valor));
}

export const GeladeiraInterativa: React.FC<GeladeiraInterativaProps> = ({
  alimentos,
  categoriaAtiva,
  onSelecionarCategoria,
  onAdicionarAlimento,
}) => {
  const [aberta, setAberta] = useState(false);
  const [posicoes, setPosicoes] = useState<Record<string, Posicao>>(lerPosicoes);
  const [arrastandoCat, setArrastandoCat] = useState<string | null>(null);
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const posicoesRef = useRef(posicoes);
  const dragRef = useRef<{
    categoria: string;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const grupos = useMemo(() => {
    return alimentos.reduce((acc, alim) => {
      const cat = alim.categoria || 'Outros';
      if (!acc[cat]) {
        acc[cat] = [];
      }
      acc[cat].push(alim);
      return acc;
    }, {} as Record<string, Alimento[]>);
  }, [alimentos]);

  const categoriasPresentes = useMemo(() => Object.keys(grupos), [grupos]);

  const salvar = (proximas: Record<string, Posicao>) => {
    const limpas = Object.fromEntries(
      Object.entries(proximas).filter(([cat]) => categoriasPresentes.includes(cat))
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(limpas));
  };

  const iniciarArraste = (
    event: React.PointerEvent<HTMLButtonElement>,
    categoria: string,
    posicao: Posicao
  ) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      categoria,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: posicao.x,
      originY: posicao.y,
      moved: false,
    };
    setArrastandoCat(categoria);
  };

  const moverArraste = (event: React.PointerEvent<HTMLButtonElement>) => {
    const arraste = dragRef.current;
    const stage = stageRef.current;
    if (!arraste || !stage || event.pointerId !== arraste.pointerId) return;

    const rect = stage.getBoundingClientRect();
    const deltaX = event.clientX - arraste.startX;
    const deltaY = event.clientY - arraste.startY;
    if (Math.hypot(deltaX, deltaY) > 5) arraste.moved = true;

    const x = limitar(arraste.originX + (deltaX / rect.width) * 100, 1, 92);
    const y = limitar(arraste.originY + (deltaY / rect.height) * 100, 2, 90);
    const proximas = { ...posicoesRef.current, [arraste.categoria]: { x, y } };
    posicoesRef.current = proximas;
    setPosicoes(proximas);
  };

  const soltarArraste = (
    event: React.PointerEvent<HTMLButtonElement>,
    categoria: string
  ) => {
    const arraste = dragRef.current;
    if (!arraste || event.pointerId !== arraste.pointerId) return;
    dragRef.current = null;
    setArrastandoCat(null);

    if (!arraste.moved) {
      onSelecionarCategoria(categoriaAtiva === categoria ? null : categoria);
      return;
    }

    salvar(posicoesRef.current);
  };
  return (
    <section className="mb-8 w-full">
      <style>{`
        @keyframes gv-door-swing {
          from { transform: perspective(900px) rotateY(62deg); opacity: 0.35; }
          to { transform: none; opacity: 1; }
        }
        @keyframes gv-tooltip-in {
          from { opacity: 0; transform: translate(-50%, 4px) scale(0.96); }
          to { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }
      `}</style>

      {/* TOOLBAR SUPERIOR */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="m-0 text-[1.15rem] font-bold leading-[1.15] text-[var(--color-text-primary)]">
            Geladeira
          </h3>
          <p className="mt-[0.2rem] text-[0.82rem] font-semibold text-[var(--color-text-secondary)]">
            {alimentos.length === 0
              ? 'Vazia no momento. Abra a porta para guardar o primeiro item.'
              : aberta
                ? `${alimentos.length} ${alimentos.length === 1 ? 'item' : 'itens'} organizados em ${categoriasPresentes.length} ${categoriasPresentes.length === 1 ? 'tipo' : 'tipos'}. Arraste os ícones para organizar ou clique para filtrar.`
                : `${alimentos.length} ${alimentos.length === 1 ? 'item guardado' : 'itens guardados'}. Clique na geladeira para abrir.`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {categoriaAtiva && (
            <button
              type="button"
              onClick={() => onSelecionarCategoria(null)}
              className="cursor-pointer rounded-full border border-[var(--color-border)] bg-white px-[0.9rem] py-[0.45rem] text-[0.78rem] font-bold text-[var(--color-text-primary)] transition-all duration-150 hover:bg-[#f3efe6] active:scale-[0.97]"
            >
              Ver todos
            </button>
          )}
          {aberta && (
            <button
              type="button"
              onClick={() => setAberta(false)}
              className="cursor-pointer rounded-full border border-[var(--color-border)] bg-white px-[0.9rem] py-[0.45rem] text-[0.78rem] font-bold text-[var(--color-text-primary)] transition-all duration-150 hover:bg-[#f3efe6] active:scale-[0.97]"
            >
              Fechar porta
            </button>
          )}
          <button
            type="button"
            onClick={onAdicionarAlimento}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-none bg-[#0284c7] px-[0.9rem] py-[0.45rem] text-[0.78rem] font-bold text-white transition-all duration-150 hover:bg-[#0369a1] active:scale-[0.97]"
          >
            <Plus size={14} />
            Adicionar item
          </button>
        </div>
      </div>

      {/* PALCO DA GELADEIRA */}
      <div className="relative flex min-h-0 items-center justify-center md:min-h-[560px]">
        
        {/* ——— GELADEIRA FECHADA ——— */}
        <button
          type="button"
          onClick={() => setAberta(true)}
          aria-label="Abrir geladeira"
          tabIndex={aberta ? -1 : 0}
          className={`cursor-pointer border-none bg-transparent p-0 transition-all duration-300 ease-out focus-visible:rounded-[28px] focus-visible:outline-[3px] focus-visible:outline-offset-[6px] focus-visible:outline-[#0284c7] motion-reduce:transition-none ${
            aberta ? 'pointer-events-none absolute scale-90 opacity-0' : 'opacity-100'
          }`}
        >
          <div
            aria-hidden="true"
            className="relative flex h-[520px] w-[230px] flex-col rounded-t-[18px] rounded-b-[16px] border-[3px] border-[#9aabba] bg-gradient-to-b from-[#d5dee7] via-[#c5d0db] to-[#b7c4d1] shadow-[inset_8px_0_0_rgba(255,255,255,0.35),inset_-8px_0_0_rgba(120,140,158,0.18),0_18px_40px_rgba(18,55,42,0.12)]"
          >
            <div className="relative flex-[1.55] border-b-[3px] border-[#a9b8c6]">
              <div className="absolute top-[54px] left-1/2 flex w-[58px] -translate-x-1/2 flex-col items-center gap-[2px] rounded-[4px] bg-[#243140] px-[6px] pt-[7px] pb-[6px] shadow-[inset_0_0_0_2px_#1a2533]">
                <span className="font-mono text-[15px] font-bold leading-none tracking-[0.04em] text-[#3ad4ea]">
                  4
                </span>
                <span className="mt-[2px] font-mono text-[13px] font-bold leading-none tracking-[0.04em] text-[#3ad4ea]">
                  -16
                </span>
                <div className="mt-1 grid w-full grid-cols-3 gap-[3px]">
                  {[0, 1, 2, 3, 4, 5].map((k) => (
                    <span key={k} className="h-[7px] rounded-[1px] bg-[#3a4b5e]" />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center rounded-b-[13px] bg-gradient-to-b from-[#c9d4de] to-[#b9c6d2]">
              <div className="h-[10px] w-[78%] rounded-[6px] bg-gradient-to-b from-[#8ea2b6] to-[#6f869b] shadow-[0_1px_0_rgba(255,255,255,0.45)]" />
            </div>

            <div className="absolute right-[22px] -bottom-[7px] left-[22px] flex justify-between">
              <i className="block h-[10px] w-[28px] rounded-[8px] bg-[#2a3036]" />
              <i className="block h-[10px] w-[28px] rounded-[8px] bg-[#2a3036]" />
            </div>
          </div>

          <div className="mt-[0.85rem] text-center text-[0.8rem] font-bold text-[var(--color-text-secondary)]">
            Clique para abrir
          </div>
        </button>
        {/* ——— GELADEIRA ABERTA ——— */}
        <div
          ref={stageRef}
          className={`grid min-h-[560px] w-full max-w-[920px] grid-cols-1 items-stretch gap-[18px] transition-all duration-[450ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none md:grid-cols-[1.15fr_0.92fr] ${
            aberta
              ? 'relative translate-x-0 scale-100 opacity-100'
              : 'pointer-events-none absolute translate-x-7 scale-[0.98] opacity-0'
          }`}
        >
          {/* Gabinete Esquerdo */}
          <div
            aria-hidden="true"
            className="relative flex min-h-[480px] flex-col overflow-hidden rounded-[16px] border-[3px] border-[#9aabba] bg-gradient-to-b from-[#d7e0e8] to-[#c5d0db] shadow-[0_16px_36px_rgba(18,55,42,0.1)] md:min-h-[560px]"
          >
            <div className="relative mx-[14px] mt-[14px] mb-[8px] flex-[1.65] rounded-[8px] border-2 border-[#b7c5d2] bg-gradient-to-b from-[#e7eef5] to-[#d5e0ea] shadow-[inset_0_18px_24px_rgba(255,255,255,0.45)]">
              <div className="absolute top-[8px] left-1/2 h-[8px] w-[42%] -translate-x-1/2 rounded-[8px] bg-[#f8fbfe] shadow-[0_0_18px_rgba(186,230,253,0.9)]" />
              {['top-[22%]', 'top-[40%]', 'top-[58%]', 'top-[76%]'].map((topClass) => (
                <div
                  key={topClass}
                  className={`absolute right-[8px] left-[8px] h-[12px] rounded-[3px] border border-[#b0c4d6]/90 bg-gradient-to-b from-white/95 to-[#d6e4f0]/85 shadow-[0_6px_0_rgba(160,180,198,0.18)] ${topClass}`}
                />
              ))}
            </div>

            <div className="mx-[14px] mb-[18px] flex flex-[0.95] flex-col gap-[8px]">
              {[0, 1, 2].map((drawer) => (
                <div
                  key={drawer}
                  className="flex flex-1 items-center justify-center rounded-[6px] border-2 border-[#aebfd0] bg-gradient-to-b from-[#d5dee8] to-[#c3d0dc] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                >
                  <span className="h-[7px] w-[34%] rounded-[4px] bg-[#8ea0b2]" />
                </div>
              ))}
            </div>

            <div className="absolute right-[28px] -bottom-[6px] left-[28px] flex justify-between">
              <i className="block h-[10px] w-[28px] rounded-[8px] bg-[#2a3036]" />
              <i className="block h-[10px] w-[28px] rounded-[8px] bg-[#2a3036]" />
            </div>
          </div>

          {/* Porta Direita */}
          <div
            aria-hidden="true"
            className={`relative flex min-h-[480px] origin-left flex-col overflow-hidden rounded-[16px] border-[3px] border-[#9aabba] bg-gradient-to-b from-[#d7e0e8] to-[#c5d0db] shadow-[0_16px_36px_rgba(18,55,42,0.1)] md:min-h-[560px] ${
              aberta ? 'animate-[gv-door-swing_0.55s_cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:animate-none' : ''
            }`}
          >
            <div className="mx-[14px] mt-[14px] mb-[8px] flex flex-[1.65] flex-col justify-between gap-[10px] rounded-[8px] border-2 border-[#b7c5d2] bg-gradient-to-b from-[#eef3f8] to-[#dce5ee] px-[14px] py-[16px]">
              {[0, 1, 2, 3].map((bin) => (
                <div
                  key={bin}
                  className="h-[46px] rounded-[8px] border-2 border-[#d5e3ee] bg-gradient-to-b from-white to-[#e7f1f8] shadow-[0_4px_0_rgba(176,196,214,0.35)]"
                />
              ))}
            </div>

            <div className="mx-[14px] mb-[18px] flex-[0.95] rounded-[8px] border-2 border-[#b7c5d2] bg-[repeating-linear-gradient(180deg,#f7fafc_0px,#f7fafc_7px,#d5e0ea_8px,#e8eef4_14px)]" />
          </div>

          {/* CAMADA INTERATIVA DOS ÍCONES */}
          <div className="absolute inset-0 z-[5]">
            {categoriasPresentes.map((categoria, index) => {
              const itens = grupos[categoria] || [];
              const posicao = posicoes[categoria] ?? posicaoPadrao(index);
              const config = obterConfigCategoria(categoria);
              const Icone = config.icone;
              const isHovered = hoveredCat === categoria;
              const isArrastando = arrastandoCat === categoria;
              const isSelecionado = categoriaAtiva === categoria;

              const itensUrgentes = itens.filter((i) => calcularDiasRestantes(i.dataValidade) <= 3);

              return (
                <div
                  key={categoria}
                  className="absolute z-10 flex h-[44px] w-[44px] items-center justify-center"
                  style={{ left: `${posicao.x}%`, top: `${posicao.y}%` }}
                  onMouseEnter={() => setHoveredCat(categoria)}
                  onMouseLeave={() => setHoveredCat(null)}
                >
                  {isHovered && !isArrastando && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-[100] min-w-[175px] max-w-[220px] -translate-x-1/2 animate-[gv-tooltip-in_0.16s_ease-out] rounded-[12px] border border-[var(--color-border)] bg-white px-3 py-2 shadow-[0_12px_28px_rgba(18,55,42,0.22)] after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-[6px] after:border-transparent after:border-t-white after:content-['']"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span
                          className="flex items-center gap-[5px] text-[0.85rem] font-extrabold"
                          style={{ color: config.corReal }}
                        >
                          <Icone size={16} color={config.corReal} fill={config.corPreenchimento} />
                          {categoria}
                        </span>
                        <span
                          className="rounded-full px-[7px] py-[1px] text-[0.7rem] font-bold"
                          style={{
                            backgroundColor: config.corPreenchimento,
                            color: config.corReal,
                          }}
                        >
                          {itens.length} {itens.length === 1 ? 'item' : 'itens'}
                        </span>
                      </div>

                      {itensUrgentes.length > 0 && (
                        <div className="my-1 flex items-center gap-1 rounded-[6px] border border-[#ffe0b2] bg-[#fff3e0] px-[6px] py-[3px] text-[0.7rem] font-bold text-[#bf360c]">
                          <AlertTriangle size={12} />
                          <span>{itensUrgentes.length} próximo(s) do vencimento!</span>
                        </div>
                      )}

                      <div className="mt-[5px] flex items-center justify-center gap-[3px] border-t border-[#f0ece3] pt-1 text-[0.68rem] font-bold text-[#43a047]">
                        <span>Clique para ver os itens detalhadamente</span>
                        <ChevronRight size={12} />
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    style={{ color: config.corReal }}
                    onPointerDown={(event) => iniciarArraste(event, categoria, posicao)}
                    onPointerMove={moverArraste}
                    onPointerUp={(event) => soltarArraste(event, categoria)}
                    onPointerCancel={() => {
                      dragRef.current = null;
                      setArrastandoCat(null);
                    }}
                    aria-label={`${categoria}: ${itens.length} itens. Clique para ver ou arraste para organizar.`}
                    className={`relative m-0 flex touch-none select-none items-center justify-center border-none bg-transparent p-0 transition-[transform,filter] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                      isArrastando
                        ? 'z-50 scale-[1.3] cursor-grabbing drop-shadow-[0_12px_16px_rgba(18,55,42,0.4)]'
                        : isSelecionado
                          ? 'scale-[1.25] cursor-grab drop-shadow-[0_0_10px_rgba(18,55,42,0.6)]'
                          : 'cursor-grab drop-shadow-[0_4px_6px_rgba(18,55,42,0.25)] hover:-translate-y-[2px] hover:scale-[1.22] hover:drop-shadow-[0_8px_12px_rgba(18,55,42,0.35)]'
                    }`}
                  >
                    <Icone
                      size={40}
                      strokeWidth={2.4}
                      color={config.corReal}
                      fill={config.corPreenchimento}
                      className="pointer-events-none"
                    />

                    <span
                      className={`pointer-events-none absolute -top-1 -right-2 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white px-1 text-[0.68rem] font-extrabold text-white shadow-[0_2px_5px_rgba(0,0,0,0.25)] ${
                        itensUrgentes.length > 0 ? 'animate-pulse bg-[#e65100]' : ''
                      }`}
                      style={{
                        backgroundColor: itensUrgentes.length > 0 ? '#E65100' : config.corReal,
                      }}
                    >
                      {itens.length}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};