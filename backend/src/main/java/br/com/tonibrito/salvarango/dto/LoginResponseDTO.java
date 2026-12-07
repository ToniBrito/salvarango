package br.com.tonibrito.salvarango.dto;

public record LoginResponseDTO(
        String token,
        String nome,
        String email
) {
}
