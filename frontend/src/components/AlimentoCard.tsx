import React from "react";
import {
  Calendar,
  Trash2,
  Edit3,
  Refrigerator,
  Package,
  AlertTriangle,
} from "lucide-react";
import { Card } from "./ui/card";
import { IconButton } from "./ui/icon-button";
import { Badge } from "./ui/badge";
import type { Alimento } from "../types";
import {
  calcularDiasRestantes,
  formatarData,
  obterStatusValidade,
} from "../utils/date";

const statusToneMap = {
  ok: "success",
  atencao: "warning",
  urgente: "warning",
  vencido: "danger",
} as const;

interface AlimentoCardProps {
  alimento: Alimento;
  onEditar: (alimento: Alimento) => void;
  onDeletar: (id: number, nome: string) => void;
}

export const AlimentoCard: React.FC<AlimentoCardProps> = ({
  alimento,
  onEditar,
  onDeletar,
}) => {
  const diasRestantes = calcularDiasRestantes(alimento.dataValidade);
  const statusInfo = obterStatusValidade(diasRestantes);
  const isGeladeira = alimento.localArmazenamento === "GELADEIRA";

  return (
    <Card
      variant={statusInfo.status as "ok" | "atencao" | "urgente" | "vencido"}
      id={`card-alimento-${alimento.id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-[0.45rem]">
          <Badge
            tone={isGeladeira ? "info" : "neutral"}
            variant="soft"
            icon={
              isGeladeira ? <Refrigerator size={14} /> : <Package size={14} />
            }
          >
            {isGeladeira ? "Geladeira" : "Despensa"}
          </Badge>
          <h3
            className="m-0 max-w-[210px] truncate text-[1.05rem] text-[var(--color-text-primary)]"
            title={alimento.nome}
          >
            {alimento.nome}
          </h3>
        </div>

        <div className="flex flex-shrink-0 items-center gap-[0.3rem]">
          <IconButton
            variant="edit"
            onClick={() => onEditar(alimento)}
            title="Editar alimento"
            id={`btn-edit-${alimento.id}`}
          >
            <Edit3 size={15} />
          </IconButton>
          <IconButton
            variant="delete"
            onClick={() => onDeletar(alimento.id, alimento.nome)}
            title="Excluir alimento"
            id={`btn-del-${alimento.id}`}
          >
            <Trash2 size={15} />
          </IconButton>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-[0.45rem]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[0.8rem] font-semibold text-[var(--color-text-muted)]">
            Quantidade:
          </span>
          <span className="text-[0.88rem] font-bold text-[var(--color-text-primary)]">
            {alimento.quantidade} {alimento.unidadeMedida}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[0.8rem] font-semibold text-[var(--color-text-muted)]">
            Validade:
          </span>
          <span className="flex items-center gap-[0.35rem] text-[0.88rem] font-bold text-[var(--color-text-secondary)]">
            <Calendar size={14} />
            {formatarData(alimento.dataValidade)}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--color-border)] pt-[0.55rem]">
        <Badge
          tone={statusToneMap[statusInfo.status as keyof typeof statusToneMap]}
          variant="soft"
          icon={
            statusInfo.status === "urgente" || statusInfo.status === "vencido" ? (
              <AlertTriangle size={13} />
            ) : undefined
          }
        >
          {statusInfo.label}
        </Badge>
      </div>
    </Card>
  );
};
