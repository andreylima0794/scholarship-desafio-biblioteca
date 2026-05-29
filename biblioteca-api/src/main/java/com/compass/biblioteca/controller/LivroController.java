package com.compass.biblioteca.controller;

import com.compass.biblioteca.dto.request.LivroRequestDTO;
import com.compass.biblioteca.dto.response.EmprestimoResponseDTO;
import com.compass.biblioteca.dto.response.LivroResponseDTO;
import com.compass.biblioteca.mapper.LivroMapper;
import com.compass.biblioteca.mapper.UsuarioMapper;
import com.compass.biblioteca.model.Livro;
import com.compass.biblioteca.service.LivroService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/livros")
public class LivroController {

    @Autowired
    private LivroService livroService;

    @Autowired
    private LivroMapper livroMapper;

    @Autowired
    private UsuarioMapper usuarioMapper;

    // GET /api/livros - Listar todos os livros
    @GetMapping
    public ResponseEntity<List<LivroResponseDTO>> listarTodos() {
        List<Livro> livros = livroService.listarTodos();
        List<LivroResponseDTO> responseDTOs = livroMapper.toResponseDTOList(livros);
        return ResponseEntity.ok(responseDTOs);
    }

    // GET /api/livros/{id} - Buscar livro por ID
    @GetMapping("/{id}")
    public ResponseEntity<LivroResponseDTO> buscarPorId(@PathVariable Long id) {
        Livro livro = livroService.buscarPorId(id);
        LivroResponseDTO responseDTO = livroMapper.toResponseDTO(livro);
        return ResponseEntity.ok(responseDTO);
    }

    // POST /api/livros - Cadastrar novo livro
    @PostMapping
    public ResponseEntity<LivroResponseDTO> cadastrar(@Valid @RequestBody LivroRequestDTO livroRequestDTO) {
        Livro livro = livroMapper.toEntity(livroRequestDTO);
        Livro livroSalvo = livroService.cadastrar(livro);
        LivroResponseDTO responseDTO = livroMapper.toResponseDTO(livroSalvo);
        return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
    }

    // PUT /api/livros/{id} - Atualizar livro existente
    @PutMapping("/{id}")
    public ResponseEntity<LivroResponseDTO> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody LivroRequestDTO livroRequestDTO) {

        Livro livroAtualizado = livroMapper.toEntity(livroRequestDTO);
        Livro livroSalvo = livroService.atualizar(id, livroAtualizado);
        LivroResponseDTO responseDTO = livroMapper.toResponseDTO(livroSalvo);
        return ResponseEntity.ok(responseDTO);
    }

    // DELETE /api/livros/{id} - Excluir livro por ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> excluir(@PathVariable Long id) {
        livroService.excluir(id);
        return ResponseEntity.ok(Map.of("message", "Livro excluído com sucesso"));
    }

    // POST /api/livros/{livroId}/emprestar/{usuarioId} - Realizar empréstimo
    @PostMapping("/{livroId}/emprestar/{usuarioId}")
    public ResponseEntity<EmprestimoResponseDTO> emprestarLivro(
            @PathVariable Long livroId,
            @PathVariable Long usuarioId) {

        Livro livro = livroService.emprestarLivro(livroId, usuarioId);

        EmprestimoResponseDTO response = new EmprestimoResponseDTO();
        response.setMessage("Livro emprestado com sucesso");
        response.setLivro(livroMapper.toResumoDTO(livro));
        response.setUsuario(usuarioMapper.toResumoDTO(livro.getUsuarioEmprestimo()));

        return ResponseEntity.ok(response);
    }

    // POST /api/livros/{livroId}/devolver - Realizar devolução
    @PostMapping("/{livroId}/devolver")
    public ResponseEntity<EmprestimoResponseDTO> devolverLivro(@PathVariable Long livroId) {
        Livro livro = livroService.devolverLivro(livroId);

        EmprestimoResponseDTO response = new EmprestimoResponseDTO();
        response.setMessage("Livro devolvido com sucesso");
        response.setLivro(livroMapper.toResumoDTO(livro));

        return ResponseEntity.ok(response);
    }

    // GET /api/livros/buscar?titulo=... - Buscar livros por título
    @GetMapping("/buscar")
    public ResponseEntity<List<LivroResponseDTO>> buscarPorTitulo(@RequestParam String titulo) {
        List<Livro> livros = livroService.buscarPorTitulo(titulo);
        List<LivroResponseDTO> responseDTOs = livroMapper.toResponseDTOList(livros);
        return ResponseEntity.ok(responseDTOs);
    }

    // GET /api/livros/disponiveis - Listar apenas livros disponíveis
    @GetMapping("/disponiveis")
    public ResponseEntity<List<LivroResponseDTO>> listarDisponiveis() {
        List<Livro> livros = livroService.listarDisponiveis();
        List<LivroResponseDTO> responseDTOs = livroMapper.toResponseDTOList(livros);
        return ResponseEntity.ok(responseDTOs);
    }

    // GET /api/livros/emprestados - Listar apenas livros emprestados
    @GetMapping("/emprestados")
    public ResponseEntity<List<LivroResponseDTO>> listarEmprestados() {
        List<Livro> livros = livroService.listarEmprestados();
        List<LivroResponseDTO> responseDTOs = livroMapper.toResponseDTOList(livros);
        return ResponseEntity.ok(responseDTOs);
    }

    // GET /api/livros/estatisticas - Estatísticas dos livros
    @GetMapping("/estatisticas")
    public ResponseEntity<Map<String, Object>> obterEstatisticas() {
        long totalLivros = livroService.listarTodos().size();
        long livrosDisponiveis = livroService.contarDisponiveis();
        long livrosEmprestados = livroService.contarEmprestados();

        Map<String, Object> stats = Map.of(
                "totalLivros", totalLivros,
                "livrosDisponiveis", livrosDisponiveis,
                "livrosEmprestados", livrosEmprestados);

        return ResponseEntity.ok(stats);
    }
}