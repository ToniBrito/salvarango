package br.com.tonibrito.salvarango.services;

import br.com.tonibrito.salvarango.dto.AlimentoRequestDTO;
import br.com.tonibrito.salvarango.dto.AlimentoResponseDTO;
import br.com.tonibrito.salvarango.models.Alimento;
import br.com.tonibrito.salvarango.models.Usuario;
import br.com.tonibrito.salvarango.repositories.AlimentoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class AlimentoService {

    @Autowired
    private AlimentoRepository repository;

    // Listar todos os alimentos cadastrados
    public List<AlimentoResponseDTO> listarTodos() {
        return repository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    // Listar por ID
    public AlimentoResponseDTO buscarPorId(Long id) {
        Alimento alimento = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Alimento não encontrado com ID: " + id));
        return toResponseDTO(alimento);
    }

    // Retorna todos os alimentos de um usuário específico ordenados pela validade mais próxima
    public List<AlimentoResponseDTO> listarPorUsuario(Long usuarioId) {
        return repository.findByUsuarioIdOrderByDataValidadeAsc(usuarioId)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    // Retorna alertas de alimentos críticos do usuário (vencendo em até 3 dias ou vencidos recentemente)
    public List<AlimentoResponseDTO> listarAlertasPorUsuario(Long usuarioId) {
        LocalDate hoje = LocalDate.now();
        LocalDate limiteAlerta = hoje.plusDays(3); // Janela crítica dos próximos 3 dias
        LocalDate limitePassado = hoje.minusDays(7); // Inclui itens vencidos nos últimos 7 dias

        return repository.findByUsuarioIdAndDataValidadeBetweenOrderByDataValidadeAsc(usuarioId, limitePassado, limiteAlerta)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    // Salva um novo alimento associado ao usuário
    public AlimentoResponseDTO salvar(AlimentoRequestDTO dto, Usuario usuario) {
        Alimento alimento = new Alimento();
        alimento.setNome(dto.nome());
        alimento.setQuantidade(dto.quantidade());
        alimento.setUnidadeMedida(dto.unidadeMedida());
        alimento.setDataValidade(dto.dataValidade());
        alimento.setCategoria(dto.categoria() != null && !dto.categoria().isBlank() ? dto.categoria() : "Outros");
        alimento.setLocalArmazenamento(dto.localArmazenamento() != null ? dto.localArmazenamento() : br.com.tonibrito.salvarango.models.LocalArmazenamento.GELADEIRA);
        alimento.setUsuario(usuario);

        Alimento salvo = repository.save(alimento);
        return toResponseDTO(salvo);
    }

    // Atualiza alimento existente garantindo que pertence ao usuário logado ou permissão
    public AlimentoResponseDTO atualizar(Long id, AlimentoRequestDTO dto, Usuario usuarioLogado) {
        Alimento alimento = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Alimento não encontrado com ID: " + id));

        if (!alimento.getUsuario().getId().equals(usuarioLogado.getId())) {
            throw new SecurityException("Você não tem permissão para alterar este alimento!");
        }

        alimento.setNome(dto.nome());
        alimento.setQuantidade(dto.quantidade());
        alimento.setUnidadeMedida(dto.unidadeMedida());
        alimento.setDataValidade(dto.dataValidade());
        if (dto.categoria() != null && !dto.categoria().isBlank()) {
            alimento.setCategoria(dto.categoria());
        }
        if (dto.localArmazenamento() != null) {
            alimento.setLocalArmazenamento(dto.localArmazenamento());
        }

        Alimento atualizado = repository.save(alimento);
        return toResponseDTO(atualizado);
    }

    // Remove o alimento verificando a posse
    public void deletar(Long id, Usuario usuarioLogado) {
        Alimento alimento = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Alimento não encontrado com ID: " + id));

        if (!alimento.getUsuario().getId().equals(usuarioLogado.getId())) {
            throw new SecurityException("Você não tem permissão para deletar este alimento!");
        }

        repository.delete(alimento);
    }

    /**
     * Alerta Agendado Automático
     * Executa todos os dias à meia-noite (00:00:00).
     */
    @Scheduled(cron = "0 0 0 * * *")
    public void verificarAlimentosProximosAoVencimento() {
        LocalDate hoje = LocalDate.now();
        LocalDate limiteAlerta = hoje.plusDays(3); // Janela de 3 dias

        // Busca todos os alimentos de todos os usuários que estão no período crítico
        List<Alimento> urgentes = repository.findByDataValidadeBetween(hoje, limiteAlerta);

        for (Alimento alimento : urgentes) {
            String dono = (alimento.getUsuario() != null) ? alimento.getUsuario().getEmail() : "Desconhecido";
            System.out.println("🚨 ALERTA DO SISTEMA [Usuário: " + dono + "]: O item '" + alimento.getNome() +
                    "' está próximo do vencimento! Data: " + alimento.getDataValidade());
        }
    }

    private AlimentoResponseDTO toResponseDTO(Alimento alimento) {
        return new AlimentoResponseDTO(
                alimento.getId(),
                alimento.getNome(),
                alimento.getQuantidade(),
                alimento.getUnidadeMedida(),
                alimento.getDataValidade(),
                alimento.getCategoria() != null ? alimento.getCategoria() : "Outros",
                alimento.getLocalArmazenamento() != null ? alimento.getLocalArmazenamento() : br.com.tonibrito.salvarango.models.LocalArmazenamento.GELADEIRA,
                alimento.getDataCadastro(),
                alimento.getUsuario() != null ? alimento.getUsuario().getId() : null
        );
    }
}
