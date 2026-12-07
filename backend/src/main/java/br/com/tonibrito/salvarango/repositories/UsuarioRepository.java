package br.com.tonibrito.salvarango.repositories;

import br.com.tonibrito.salvarango.models.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    // Herdando o JpaRepository, você já ganha métodos como save(), findById(), delete() etc.
    Optional<Usuario> findByEmail(String email);
}
