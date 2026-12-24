package br.com.tonibrito.salvarango.dto;

import br.com.tonibrito.salvarango.enums.LocalArmazenamento;
import br.com.tonibrito.salvarango.enums.UnidadeMedida;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record AlimentoResponseDTO(
        Long id,
        String nome,
        Double quantidade,
        UnidadeMedida unidadeMedida,
        LocalDate dataValidade,
        String categoria,
        LocalArmazenamento localArmazenamento,
        LocalDateTime dataCadastro,
        Long usuarioId
) {
}
