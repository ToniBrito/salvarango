package br.com.tonibrito.salvarango.dto;

import br.com.tonibrito.salvarango.models.LocalArmazenamento;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record AlimentoResponseDTO(
        Long id,
        String nome,
        Double quantidade,
        String unidadeMedida,
        LocalDate dataValidade,
        String categoria,
        LocalArmazenamento localArmazenamento,
        LocalDateTime dataCadastro,
        Long usuarioId
) {
}
