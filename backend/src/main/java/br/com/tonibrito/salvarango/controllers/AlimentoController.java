package br.com.tonibrito.salvarango.controllers;

import br.com.tonibrito.salvarango.dto.AlimentoRequestDTO;
import br.com.tonibrito.salvarango.dto.AlimentoResponseDTO;
import br.com.tonibrito.salvarango.models.Usuario;
import br.com.tonibrito.salvarango.services.AlimentoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alimentos")
public class AlimentoController {

    @Autowired
    private AlimentoService service;

    // Listar todos os alimentos do sistema
    @GetMapping
    public ResponseEntity<List<AlimentoResponseDTO>> listarTodos() {
        return ResponseEntity.ok(service.listarTodos());
    }

    // Listar apenas alimentos do usuário autenticado no token (Rota estática antes da rota dinâmica /{id})
    @GetMapping("/meus-alimentos")
    public ResponseEntity<List<AlimentoResponseDTO>> listarMeusAlimentos(@AuthenticationPrincipal Usuario usuarioLogado) {
        return ResponseEntity.ok(service.listarPorUsuario(usuarioLogado.getId()));
    }

    // Retorna a lista de alimentos em alerta do usuário (vencendo em até 3 dias ou vencidos recentemente)
    @GetMapping("/alertas")
    public ResponseEntity<List<AlimentoResponseDTO>> listarAlertas(@AuthenticationPrincipal Usuario usuarioLogado) {
        return ResponseEntity.ok(service.listarAlertasPorUsuario(usuarioLogado.getId()));
    }

    // Rota para buscar todos os alimentos de um usuário específico por ID
    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<AlimentoResponseDTO>> listarPorUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(service.listarPorUsuario(usuarioId));
    }

    // Buscar alimento por ID
    @GetMapping("/{id}")
    public ResponseEntity<AlimentoResponseDTO> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscarPorId(id));
    }

    // Criar alimento vinculado ao usuário autenticado
    @PostMapping
    public ResponseEntity<AlimentoResponseDTO> criar(@Valid @RequestBody AlimentoRequestDTO dto,
                                                     @AuthenticationPrincipal Usuario usuarioLogado) {
        AlimentoResponseDTO novoAlimento = service.salvar(dto, usuarioLogado);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoAlimento);
    }

    // Atualizar alimento por ID
    @PutMapping("/{id}")
    public ResponseEntity<AlimentoResponseDTO> atualizar(@PathVariable Long id,
                                                         @Valid @RequestBody AlimentoRequestDTO dto,
                                                         @AuthenticationPrincipal Usuario usuarioLogado) {
        AlimentoResponseDTO alimentoAtualizado = service.atualizar(id, dto, usuarioLogado);
        return ResponseEntity.ok(alimentoAtualizado);
    }

    // Deletar alimento por ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id,
                                        @AuthenticationPrincipal Usuario usuarioLogado) {
        service.deletar(id, usuarioLogado);
        return ResponseEntity.noContent().build();
    }
}
