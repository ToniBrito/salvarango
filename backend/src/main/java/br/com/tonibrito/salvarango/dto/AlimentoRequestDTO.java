package br.com.tonibrito.salvarango.dto;

import br.com.tonibrito.salvarango.enums.LocalArmazenamento;
import br.com.tonibrito.salvarango.enums.UnidadeMedida;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

public record AlimentoRequestDTO(
        @NotBlank(message = "O nome do alimento é obrigatório.")
        String nome,

        @NotNull(message = "A quantidade é obrigatória.")
        @Positive(message = "A quantidade deve ser maior que zero.")
        Double quantidade,

        @NotNull(message = "A unidade de medida é obrigatória (UN, G, KG, ML, L).")
        UnidadeMedida unidadeMedida,

        @NotNull(message = "A data de validade é obrigatória.")
        @FutureOrPresent(message = "A data de validade não pode ser retroativa.")
        LocalDate dataValidade,

        String categoria,

        LocalArmazenamento localArmazenamento
) {
}
