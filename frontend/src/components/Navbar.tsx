import React from "react";
import { Leaf, LogOut, User as UserIcon, Bell } from "lucide-react";
import { IconButton } from "./ui/icon-button";

interface NavbarProps {
  usuarioNome: string;
  totalAlertas: number;
  onLogout: () => void;
  onVerAlertas: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  usuarioNome,
  totalAlertas,
  onLogout,
  onVerAlertas,
}) => {
  return (
    <header className="sticky top-0 z-[100] w-full border-b border-white/10 bg-primary shadow-[0_4px_20px_rgba(18,55,42,0.18)]">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-5 px-6 py-[0.85rem]">
        
        {/* LOGO E TEXTOS */}
        <div className="flex items-center gap-[0.85rem]">
          {/* Ícone da folha com o gradiente verde */}
          <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-[#2E7D32] shadow-[0_4px_12px_rgba(67,160,71,0.35)]">
            <Leaf size={24} color="#FFFFFF" />
          </div>
          
          <div className="flex flex-col justify-center leading-[1.1]">
            <h1 className="m-0 !text-[1.25rem] !font-bold tracking-[-0.03em] !text-white">
              SalvaRango
            </h1>
            <span className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-white/65">
              Desperdício Zero
            </span>
          </div>
        </div>

        {/* AÇÕES À DIREITA */}
        <div className="flex items-center gap-[0.75rem]">
          
          {/* Botão de Notificação (Sino) */}
          {totalAlertas > 0 && (
            <IconButton
              variant="overlay"
              badge={totalAlertas}
              onClick={onVerAlertas}
              title={`${totalAlertas} alimento(s) precisam de atenção!`}
              id="btn-ver-alertas"
            >
              <Bell size={18} />
            </IconButton>
          )}

          {/* Chip do Usuário */}
          <div className="flex items-center gap-[0.55rem] rounded-full border border-white/10 bg-white/10 py-[0.3rem] pl-[0.3rem] pr-[0.85rem]">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-white">
              <UserIcon size={16} />
            </div>
            <span className="max-w-[160px] truncate text-[0.88rem] font-semibold text-white">
              {usuarioNome}
            </span>
          </div>

          {/* Botão Sair */}
          <button
            type="button"
            onClick={onLogout}
            title="Sair da conta"
            id="btn-logout"
            className="flex cursor-pointer items-center justify-center gap-[0.4rem] rounded-[var(--radius-sm)] border border-white/20 bg-transparent px-[0.9rem] py-2 text-[0.85rem] font-bold text-white/85 transition-all duration-200 hover:border-red-200/40 hover:bg-red-600/20 hover:text-red-200"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Sair</span>
          </button>
          
        </div>
      </div>
    </header>
  );
};