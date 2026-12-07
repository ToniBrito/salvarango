package br.com.tonibrito.salvarango.repositories;

import br.com.tonibrito.salvarango.models.Alimento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface AlimentoRepository extends JpaRepository<Alimento, Long> {

    // Busca alimentos do usuário ordenados pela data de validade mais próxima (crescente)
    List<Alimento> findByUsuarioIdOrderByDataValidadeAsc(Long usuarioId);

    // Busca geral mantida para compatibilidade
    List<Alimento> findByUsuarioId(Long usuarioId);

    // Busca automática por período para alertas de expiração por usuário ordenado pela data mais próxima
    List<Alimento> findByUsuarioIdAndDataValidadeBetweenOrderByDataValidadeAsc(Long usuarioId, LocalDate inicio, LocalDate fim);

    // Busca automática por período para alertas de expiração por usuário
    List<Alimento> findByUsuarioIdAndDataValidadeBetween(Long usuarioId, LocalDate inicio, LocalDate fim);

    // Busca automática global por período para o alerta agendado (@Scheduled) do sistema
    List<Alimento> findByDataValidadeBetween(LocalDate inicio, LocalDate fim);
}