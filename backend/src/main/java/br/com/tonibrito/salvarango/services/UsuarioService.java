package br.com.tonibrito.salvarango.services;

import br.com.tonibrito.salvarango.dto.LoginDTO;
import br.com.tonibrito.salvarango.dto.LoginResponseDTO;
import br.com.tonibrito.salvarango.dto.UsuarioRequestDTO;
import br.com.tonibrito.salvarango.dto.UsuarioResponseDTO;
import br.com.tonibrito.salvarango.models.Usuario;
import br.com.tonibrito.salvarango.repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository repository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private TokenService tokenService;

    public UsuarioResponseDTO cadastrar(UsuarioRequestDTO dto) {
        if (repository.findByEmail(dto.email()).isPresent()) {
            throw new IllegalArgumentException("Erro: Este e-mail já está cadastrado!");
        }

        Usuario usuario = new Usuario();
        usuario.setNome(dto.nome());
        usuario.setEmail(dto.email());
        usuario.setSenha(passwordEncoder.encode(dto.senha()));

        Usuario salvo = repository.save(usuario);
        return toResponseDTO(salvo);
    }

    public LoginResponseDTO autenticar(LoginDTO dto) {
        Usuario usuario = repository.findByEmail(dto.email())
                .orElseThrow(() -> new IllegalArgumentException("Usuário ou senha inválidos!"));

        if (!passwordEncoder.matches(dto.senha(), usuario.getSenha())) {
            throw new IllegalArgumentException("Usuário ou senha inválidos!");
        }

        String token = tokenService.gerarToken(usuario);
        return new LoginResponseDTO(token, usuario.getNome(), usuario.getEmail());
    }

    public List<UsuarioResponseDTO> listarTodos() {
        return repository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public UsuarioResponseDTO buscarPorId(Long id) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com ID: " + id));
        return toResponseDTO(usuario);
    }

    public UsuarioResponseDTO atualizar(Long id, UsuarioRequestDTO dto) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com ID: " + id));

        // Se alterou o email, verifica se o novo email já pertence a outro usuário
        if (!usuario.getEmail().equalsIgnoreCase(dto.email()) && repository.findByEmail(dto.email()).isPresent()) {
            throw new IllegalArgumentException("Erro: Este e-mail já está cadastrado para outro usuário!");
        }

        usuario.setNome(dto.nome());
        usuario.setEmail(dto.email());
        if (dto.senha() != null && !dto.senha().isBlank()) {
            usuario.setSenha(passwordEncoder.encode(dto.senha()));
        }

        Usuario atualizado = repository.save(usuario);
        return toResponseDTO(atualizado);
    }

    public void deletar(Long id) {
        if (!repository.existsById(id)) {
            throw new IllegalArgumentException("Usuário não encontrado com ID: " + id);
        }
        repository.deleteById(id);
    }

    private UsuarioResponseDTO toResponseDTO(Usuario usuario) {
        return new UsuarioResponseDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getDataCriacao()
        );
    }
}
