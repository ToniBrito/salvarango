package br.com.tonibrito.salvarango.dto;

import br.com.tonibrito.salvarango.models.LocalArmazenamento;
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

        @NotBlank(message = "A unidade de medida é obrigatória (ex: kg, g, un, ml, l).")
        String unidadeMedida,

        @NotNull(message = "A data de validade é obrigatória.")
        @FutureOrPresent(message = "A data de validade não pode ser retroativa.")
        LocalDate dataValidade,

        String categoria,

        LocalArmazenamento localArmazenamento
) {
}
