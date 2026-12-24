package br.com.tonibrito.salvarango.models;

import br.com.tonibrito.salvarango.enums.LocalArmazenamento;
import br.com.tonibrito.salvarango.enums.UnidadeMedida;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "alimentos")
@Getter
@Setter
@ToString
@EqualsAndHashCode
public class Alimento {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(nullable = false)
    private Double quantidade;

    @Enumerated(EnumType.STRING)
    @Column(name = "unidade_medida", nullable = false, length = 20)
    private UnidadeMedida unidadeMedida = UnidadeMedida.UN;

    @Column(name = "data_validade", nullable = false)
    private LocalDate dataValidade;

    @Column(length = 50, nullable = false)
    private String categoria = "Outros"; // Ex: "Laticínios", "Frutas", "Grãos"

    @Enumerated(EnumType.STRING)
    @Column(name = "local_armazenamento", nullable = false, length = 20)
    private LocalArmazenamento localArmazenamento = LocalArmazenamento.GELADEIRA;

    @Column(name = "data_cadastro", updatable = false)
    private LocalDateTime dataCadastro = LocalDateTime.now();

    // Mapeamento Muitos-para-Um: liga este alimento à tabela de usuários
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", nullable = false) // Nome da FK no banco de dados
    @JsonIgnoreProperties("alimentos") // Evita recursão infinita no JSON
    private Usuario usuario;
}
