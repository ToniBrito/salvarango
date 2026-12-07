import React, { useRef, useState, useMemo } from 'react';
import { Plus, ChevronRight, AlertTriangle } from 'lucide-react';
import type { Alimento } from '../types';
import { obterConfigCategoria } from '../data/categorias';
import { calcularDiasRestantes } from '../utils/date';

interface DespensaInterativaProps {
  alimentos: Alimento[];
  categoriaAtiva: string | null;
  onSelecionarCategoria: (categoriaId: string | null) => void;
  onAdicionarAlimento: () => void;
}

type Posicao = { x: number; y: number };

const STORAGE_KEY = 'salvarango.despensa.grupos.layout.v1';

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
  const slot = index % 8;
  if (slot < 6) {
    const col = slot % 3;
    const linha = Math.floor(index / 3) % 5;
    return {
      x: 35 + col * 15,
      y: 18 + linha * 16,
    };
  } else if (slot === 6) {
    const linha = Math.floor(index / 4) % 5;
    return {
      x: 12.5,
      y: 18 + linha * 17,
    };
  } else {
    const linha = Math.floor(index / 4) % 5;
    return {
      x: 87.5,
      y: 18 + linha * 17,
    };
  }
}

function limitar(valor: number, min: number, max: number) {
  return Math.min(max, Math.max(min, valor));
}

export const DespensaInterativa: React.FC<DespensaInterativaProps> = ({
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

    const x = limitar(arraste.originX + (deltaX / rect.width) * 100, 2, 96);
    const y = limitar(arraste.originY + (deltaY / rect.height) * 100, 4, 94);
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
        @keyframes dp-door-left-swing {
          from { transform: perspective(900px) rotateY(-65deg); opacity: 0.35; }
          to { transform: none; opacity: 1; }
        }
        @keyframes dp-door-right-swing {
          from { transform: perspective(900px) rotateY(65deg); opacity: 0.35; }
          to { transform: none; opacity: 1; }
        }
        @keyframes dp-tooltip-in {
          from { opacity: 0; transform: translate(-50%, 4px) scale(0.96); }
          to { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }
      `}</style>

      {/* TOOLBAR SUPERIOR */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="m-0 text-[1.15rem] font-bold leading-[1.15] text-[var(--color-text-primary)]">
            Despensa de Mantimentos
          </h3>
          <p className="mt-[0.2rem] text-[0.82rem] font-semibold text-[var(--color-text-secondary)]">
            {alimentos.length === 0
              ? 'Vazia no momento. Abra a despensa para guardar o primeiro item.'
              : aberta
                ? `${alimentos.length} ${alimentos.length === 1 ? 'item' : 'itens'} organizados em ${categoriasPresentes.length} ${categoriasPresentes.length === 1 ? 'tipo' : 'tipos'}. Arraste os ícones para organizar ou clique para filtrar.`
                : `${alimentos.length} ${alimentos.length === 1 ? 'item guardado' : 'itens guardados'}. Clique na despensa para abrir.`}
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
              Fechar portas
            </button>
          )}
          <button
            type="button"
            onClick={onAdicionarAlimento}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-none bg-[#b45309] px-[0.9rem] py-[0.45rem] text-[0.78rem] font-bold text-white transition-all duration-150 hover:bg-[#92400e] active:scale-[0.97]"
          >
            <Plus size={14} />
            Adicionar item
          </button>
        </div>
      </div>

      {/* PALCO DA DESPENSA */}
      <div className="relative flex min-h-0 items-center justify-center md:min-h-[560px]">
        
        {/* ——— DESPENSA FECHADA ——— */}
        <button
          type="button"
          onClick={() => setAberta(true)}
          aria-label="Abrir despensa"
          tabIndex={aberta ? -1 : 0}
          className={`group flex cursor-pointer flex-col items-center border-none bg-transparent p-0 transition-all duration-300 ease-out focus-visible:rounded-[18px] focus-visible:outline-[3px] focus-visible:outline-offset-[6px] focus-visible:outline-[#b45309] motion-reduce:transition-none ${
            aberta ? 'pointer-events-none absolute scale-90 opacity-0' : 'opacity-100'
          }`}
        >
          <div
            aria-hidden="true"
            className="relative flex h-[530px] w-[270px] flex-col rounded-t-[8px] rounded-b-[6px] border-[3px] border-[#57290d] bg-gradient-to-b from-[#9b582b] via-[#87481f] to-[#763b15] shadow-[inset_6px_0_0_rgba(255,255,255,0.15),inset_-6px_0_0_rgba(0,0,0,0.35),0_18px_40px_rgba(69,26,3,0.24)] transition-all duration-[220ms] ease-out group-hover:-translate-y-1 group-hover:scale-[1.02] group-hover:shadow-[inset_6px_0_0_rgba(255,255,255,0.2),inset_-6px_0_0_rgba(0,0,0,0.4),0_24px_48px_rgba(69,26,3,0.32)]"
          >
            <div className="h-[18px] border-b-2 border-[#522509] bg-gradient-to-b from-[#a76031] to-[#7e3e15] shadow-[0_2px_4px_rgba(0,0,0,0.3)]" />

            <div className="relative flex flex-1">
              <div className="relative flex flex-1 flex-col border-r-2 border-[#4a1f07] px-[10px] py-[12px] shadow-[inset_-1px_0_0_rgba(255,255,255,0.1)]">
                <div className="flex flex-1 flex-col gap-[12px] rounded-[6px] border-2 border-[#6b3310] bg-black/[0.08] px-[6px] py-[8px]">
                  <div className="flex-1 rounded-[4px] border-2 border-[#5d2b0b] bg-gradient-to-b from-[#995528] to-[#83441a] shadow-[inset_2px_2px_4px_rgba(0,0,0,0.25),inset_-1px_-1px_2px_rgba(255,255,255,0.1)]" />
                  <div className="flex-1 rounded-[4px] border-2 border-[#5d2b0b] bg-gradient-to-b from-[#995528] to-[#83441a] shadow-[inset_2px_2px_4px_rgba(0,0,0,0.25),inset_-1px_-1px_2px_rgba(255,255,255,0.1)]" />
                </div>
                <div className="absolute top-1/2 right-[5px] h-[80px] w-[8px] -translate-y-1/2 rounded-[4px] border border-[#2e1203] bg-gradient-to-r from-[#5c2d11] to-[#3e1b07] shadow-[1px_2px_4px_rgba(0,0,0,0.4)]" />
              </div>

              <div className="relative flex flex-1 flex-col border-l-2 border-[#6c3411] px-[10px] py-[12px]">
                <div className="flex flex-1 flex-col gap-[12px] rounded-[6px] border-2 border-[#6b3310] bg-black/[0.08] px-[6px] py-[8px]">
                  <div className="flex-1 rounded-[4px] border-2 border-[#5d2b0b] bg-gradient-to-b from-[#995528] to-[#83441a] shadow-[inset_2px_2px_4px_rgba(0,0,0,0.25),inset_-1px_-1px_2px_rgba(255,255,255,0.1)]" />
                  <div className="flex-1 rounded-[4px] border-2 border-[#5d2b0b] bg-gradient-to-b from-[#995528] to-[#83441a] shadow-[inset_2px_2px_4px_rgba(0,0,0,0.25),inset_-1px_-1px_2px_rgba(255,255,255,0.1)]" />
                </div>
                <div className="absolute top-1/2 left-[5px] h-[80px] w-[8px] -translate-y-1/2 rounded-[4px] border border-[#2e1203] bg-gradient-to-r from-[#5c2d11] to-[#3e1b07] shadow-[1px_2px_4px_rgba(0,0,0,0.4)]" />
              </div>
            </div>

            <div className="h-[22px] border-t-2 border-[#421c07] bg-[#5c2b0e] shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]" />
          </div>

          <div className="mt-[0.85rem] text-center text-[0.8rem] font-bold text-[var(--color-text-secondary)]">
            Clique para abrir
          </div>
        </button>
        {/* ——— DESPENSA ABERTA ——— */}
        <div
          ref={stageRef}
          className={`grid min-h-[560px] w-full max-w-[940px] grid-cols-1 items-stretch gap-[14px] transition-all duration-[450ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none md:grid-cols-[0.55fr_1.3fr_0.55fr] ${
            aberta
              ? 'relative translate-x-0 scale-100 opacity-100'
              : 'pointer-events-none absolute translate-x-7 scale-[0.98] opacity-0'
          }`}
        >
          {/* PORTA ESQUERDA ABERTA */}
          <div
            aria-hidden="true"
            className={`relative flex min-h-[460px] origin-right flex-col overflow-hidden rounded-[12px] border-[3px] border-[#57290d] bg-gradient-to-b from-[#8f4f24] to-[#7d3f18] shadow-[0_16px_36px_rgba(69,26,3,0.16)] md:min-h-[560px] ${
              aberta ? 'animate-[dp-door-left-swing_0.6s_cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:animate-none' : ''
            }`}
          >
            <div className="mx-[10px] my-[14px] flex flex-1 flex-col justify-between gap-[12px] rounded-[8px] border-2 border-[#421c07] bg-gradient-to-b from-[#6c3412] to-[#56270b] px-[8px] py-[14px] shadow-[inset_0_4px_12px_rgba(0,0,0,0.5)]">
              {[0, 1, 2, 3, 4].map((bin) => (
                <div
                  key={bin}
                  className="relative flex h-[54px] items-center justify-center rounded-[6px] border-2 border-[#5b2809] bg-gradient-to-b from-[#9d5929] to-[#84451b] px-1 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2),0_4px_6px_rgba(0,0,0,0.35)]"
                >
                  <span className="block h-[6px] w-[90%] rounded-[3px] bg-[#502107] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
                </div>
              ))}
            </div>
          </div>

          {/* CORPO CENTRAL DO ARMÁRIO */}
          <div
            aria-hidden="true"
            className="relative flex min-h-[460px] flex-col overflow-hidden rounded-[14px] border-[3px] border-[#57290d] bg-gradient-to-b from-[#8f4f24] to-[#7d3f18] shadow-[0_18px_40px_rgba(69,26,3,0.2)] md:min-h-[560px]"
          >
            <div className="h-[18px] border-b-2 border-[#522509] bg-gradient-to-b from-[#a76031] to-[#7e3e15] shadow-[0_2px_4px_rgba(0,0,0,0.3)]" />

            <div className="relative m-[14px] flex-1 rounded-[8px] border-2 border-[#381504] bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.05)_0px,rgba(0,0,0,0.05)_30px,transparent_30px,transparent_60px),linear-gradient(180deg,#5c2b0c_0%,#4a2107_100%)] shadow-[inset_0_8px_24px_rgba(0,0,0,0.55)]">
              {['top-[16%]', 'top-[34%]', 'top-[52%]', 'top-[70%]', 'top-[88%]'].map((topClass) => (
                <div
                  key={topClass}
                  className={`absolute right-[6px] left-[6px] h-[14px] rounded-[4px] border border-[#612d0a] bg-gradient-to-b from-[#a45f2e] to-[#874619] shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_6px_8px_rgba(0,0,0,0.45)] ${topClass}`}
                />
              ))}
            </div>

            <div className="h-[22px] border-t-2 border-[#421c07] bg-[#5c2b0e] shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]" />
          </div>

          {/* PORTA DIREITA ABERTA */}
          <div
            aria-hidden="true"
            className={`relative flex min-h-[460px] origin-left flex-col overflow-hidden rounded-[12px] border-[3px] border-[#57290d] bg-gradient-to-b from-[#8f4f24] to-[#7d3f18] shadow-[0_16px_36px_rgba(69,26,3,0.16)] md:min-h-[560px] ${
              aberta ? 'animate-[dp-door-right-swing_0.6s_cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:animate-none' : ''
            }`}
          >
            <div className="mx-[10px] my-[14px] flex flex-1 flex-col justify-between gap-[12px] rounded-[8px] border-2 border-[#421c07] bg-gradient-to-b from-[#6c3412] to-[#56270b] px-[8px] py-[14px] shadow-[inset_0_4px_12px_rgba(0,0,0,0.5)]">
              {[0, 1, 2, 3, 4].map((bin) => (
                <div
                  key={bin}
                  className="relative flex h-[54px] items-center justify-center rounded-[6px] border-2 border-[#5b2809] bg-gradient-to-b from-[#9d5929] to-[#84451b] px-1 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2),0_4px_6px_rgba(0,0,0,0.35)]"
                >
                  <span className="block h-[6px] w-[90%] rounded-[3px] bg-[#502107] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
                </div>
              ))}
            </div>
          </div>
          {/* CAMADA INTERATIVA DOS ÍCONES */}
          <div className="pointer-events-none absolute inset-0 z-[5]">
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
                  style={{ left: `${posicao.x}%`, top: `${posicao.y}%` }}
                  onMouseEnter={() => setHoveredCat(categoria)}
                  onMouseLeave={() => setHoveredCat(null)}
                  className={`pointer-events-auto absolute flex h-[44px] w-[44px] -translate-x-1/2 -translate-y-1/2 touch-none select-none items-center justify-center ${
                    isArrastando ? 'z-50 cursor-grabbing' : 'z-10 cursor-grab'
                  }`}
                >
                  {/* TOOLTIP FLUTUANTE */}
                  {isHovered && !isArrastando && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-[100] min-w-[175px] max-w-[220px] -translate-x-1/2 animate-[dp-tooltip-in_0.16s_ease-out] rounded-[12px] border border-[var(--color-border)] bg-white px-3 py-2 shadow-[0_12px_28px_rgba(41,15,2,0.24)] after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-[6px] after:border-transparent after:border-t-white after:content-['']"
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

                      <div className="mt-[5px] flex items-center justify-center gap-[3px] border-t border-[#f0ece3] pt-1 text-[0.68rem] font-bold text-[#15803d]">
                        <span>Clique para ver os itens detalhadamente</span>
                        <ChevronRight size={12} />
                      </div>
                    </div>
                  )}

                  {/* BOTÃO DO ÍCONE */}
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
                    className={`relative flex items-center justify-center border-none bg-transparent p-0 transition-[transform,filter] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                      isArrastando
                        ? 'scale-[1.3] cursor-grabbing drop-shadow-[0_12px_18px_rgba(0,0,0,0.7)]'
                        : isSelecionado
                          ? 'scale-[1.22] cursor-grab drop-shadow-[0_0_12px_rgba(245,158,11,0.95)]'
                          : 'cursor-grab drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)] hover:-translate-y-[2px] hover:scale-[1.2] hover:drop-shadow-[0_8px_12px_rgba(0,0,0,0.55)]'
                    }`}
                  >
                    <Icone
                      size={40}
                      color={config.corReal}
                      fill={config.corPreenchimento}
                      strokeWidth={2.4}
                    />
                    <span className="pointer-events-none absolute -top-1 -right-2 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#1e3a2f] px-1 text-[0.68rem] font-extrabold text-white shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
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