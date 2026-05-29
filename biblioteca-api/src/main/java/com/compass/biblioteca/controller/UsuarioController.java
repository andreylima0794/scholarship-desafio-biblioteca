package com.compass.biblioteca.controller;

import com.compass.biblioteca.dto.request.UsuarioRequestDTO;
import com.compass.biblioteca.dto.response.LivroResumoDTO;
import com.compass.biblioteca.dto.response.UsuarioResponseDTO;
import com.compass.biblioteca.mapper.LivroMapper;
import com.compass.biblioteca.mapper.UsuarioMapper;
import com.compass.biblioteca.model.Livro;
import com.compass.biblioteca.model.Usuario;
import com.compass.biblioteca.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private UsuarioMapper usuarioMapper;

    @Autowired
    private LivroMapper livroMapper;

    // GET /api/usuarios - Listar todos os usuários
    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> listarTodos() {
        List<Usuario> usuarios = usuarioService.listarTodos();
        List<UsuarioResponseDTO> responseDTOs = usuarioMapper.toResponseDTOList(usuarios);
        return ResponseEntity.ok(responseDTOs);
    }

    // GET /api/usuarios/{id} - Buscar usuário por ID
    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> buscarPorId(@PathVariable Long id) {
        Usuario usuario = usuarioService.buscarPorId(id);
        UsuarioResponseDTO responseDTO = usuarioMapper.toResponseDTO(usuario);
        return ResponseEntity.ok(responseDTO);
    }

    // POST /api/usuarios - Cadastrar novo usuário
    @PostMapping
    public ResponseEntity<UsuarioResponseDTO> cadastrar(@Valid @RequestBody UsuarioRequestDTO usuarioRequestDTO) {
        Usuario usuario = usuarioMapper.toEntity(usuarioRequestDTO);
        Usuario usuarioSalvo = usuarioService.cadastrar(usuario);
        UsuarioResponseDTO responseDTO = usuarioMapper.toResponseDTO(usuarioSalvo);
        return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
    }

    // PUT /api/usuarios/{id} - Atualizar usuário existente
    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioRequestDTO usuarioRequestDTO) {

        Usuario usuarioAtualizado = usuarioMapper.toEntity(usuarioRequestDTO);
        Usuario usuarioSalvo = usuarioService.atualizar(id, usuarioAtualizado);
        UsuarioResponseDTO responseDTO = usuarioMapper.toResponseDTO(usuarioSalvo);
        return ResponseEntity.ok(responseDTO);
    }

    // DELETE /api/usuarios/{id} - Excluir usuário por ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> excluir(@PathVariable Long id) {
        usuarioService.excluir(id);
        return ResponseEntity.ok(Map.of("message", "Usuário excluído com sucesso"));
    }

    // GET /api/usuarios/{usuarioId}/livros-emprestados - Listar livros emprestados
    // por usuário
    @GetMapping("/{usuarioId}/livros-emprestados")
    public ResponseEntity<List<LivroResumoDTO>> listarLivrosEmprestados(@PathVariable Long usuarioId) {
        List<Livro> livrosEmprestados = usuarioService.listarLivrosEmprestados(usuarioId);
        List<LivroResumoDTO> livrosDTO = livroMapper.toResumoDTOList(livrosEmprestados);
        return ResponseEntity.ok(livrosDTO);
    }

    // GET /api/usuarios/buscar-por-usuario-id/{usuarioId} - Buscar por usuarioId
    @GetMapping("/buscar-por-usuario-id/{usuarioId}")
    public ResponseEntity<UsuarioResponseDTO> buscarPorUsuarioId(@PathVariable Integer usuarioId) {
        Usuario usuario = usuarioService.buscarPorUsuarioId(usuarioId);
        UsuarioResponseDTO responseDTO = usuarioMapper.toResponseDTO(usuario);
        return ResponseEntity.ok(responseDTO);
    }

    // GET /api/usuarios/estatisticas - Estatísticas dos usuários
    @GetMapping("/estatisticas")
    public ResponseEntity<Map<String, Object>> obterEstatisticas() {
        long totalUsuarios = usuarioService.contarTotalUsuarios();
        List<Usuario> usuariosComLivros = usuarioService.listarUsuariosComLivrosEmprestados();
        List<Usuario> usuariosSemLivros = usuarioService.listarUsuariosSemLivrosEmprestados();

        Map<String, Object> stats = Map.of(
                "totalUsuarios", totalUsuarios,
                "usuariosComLivrosEmprestados", usuariosComLivros.size(),
                "usuariosSemLivrosEmprestados", usuariosSemLivros.size());

        return ResponseEntity.ok(stats);
    }

    // GET /api/usuarios/buscar?nome=... - Buscar usuários por nome
    @GetMapping("/buscar")
    public ResponseEntity<List<UsuarioResponseDTO>> buscarPorNome(@RequestParam String nome) {
        List<Usuario> usuarios = usuarioService.buscarPorNome(nome);
        List<UsuarioResponseDTO> responseDTOs = usuarioMapper.toResponseDTOList(usuarios);
        return ResponseEntity.ok(responseDTOs);
    }

    // GET /api/usuarios/com-livros - Listar usuários que possuem livros emprestados
    @GetMapping("/com-livros")
    public ResponseEntity<List<UsuarioResponseDTO>> listarUsuariosComLivros() {
        List<Usuario> usuarios = usuarioService.listarUsuariosComLivrosEmprestados();
        List<UsuarioResponseDTO> responseDTOs = usuarioMapper.toResponseDTOList(usuarios);
        return ResponseEntity.ok(responseDTOs);
    }

    // GET /api/usuarios/sem-livros - Listar usuários que não possuem livros
    // emprestados
    @GetMapping("/sem-livros")
    public ResponseEntity<List<UsuarioResponseDTO>> listarUsuariosSemLivros() {
        List<Usuario> usuarios = usuarioService.listarUsuariosSemLivrosEmprestados();
        List<UsuarioResponseDTO> responseDTOs = usuarioMapper.toResponseDTOList(usuarios);
        return ResponseEntity.ok(responseDTOs);
    }
}