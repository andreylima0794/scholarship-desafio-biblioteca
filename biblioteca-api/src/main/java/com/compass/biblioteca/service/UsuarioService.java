package com.compass.biblioteca.service;

import com.compass.biblioteca.exception.*;
import com.compass.biblioteca.model.Livro;
import com.compass.biblioteca.model.Usuario;
import com.compass.biblioteca.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    // REMOVIDO: private LivroRepository livroRepository; ← Não era usado mesmo

    // Operações CRUD básicas
    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Usuario buscarPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new UsuarioNaoEncontradoException(id));
    }

    public Usuario buscarPorUsuarioId(Integer usuarioId) {
        return usuarioRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new UsuarioNaoEncontradoException(usuarioId));
    }

    public Usuario cadastrar(Usuario usuario) {
        // Verificar se já existe usuário com mesmo usuarioId
        Optional<Usuario> usuarioExistente = usuarioRepository.findByUsuarioId(usuario.getUsuarioId());
        if (usuarioExistente.isPresent()) {
            throw new DadosDuplicadosException("Já existe um usuário com o ID: " + usuario.getUsuarioId());
        }

        return usuarioRepository.save(usuario);
    }

    public Usuario atualizar(Long id, Usuario usuarioAtualizado) {
        Usuario usuarioExistente = buscarPorId(id);

        // Verificar se o novo usuarioId já existe em outro usuário
        if (!usuarioExistente.getUsuarioId().equals(usuarioAtualizado.getUsuarioId())) {
            Optional<Usuario> outroUsuario = usuarioRepository.findByUsuarioId(usuarioAtualizado.getUsuarioId());
            if (outroUsuario.isPresent()) {
                throw new DadosDuplicadosException(
                        "Já existe um usuário com o ID: " + usuarioAtualizado.getUsuarioId());
            }
        }

        // Atualizar campos
        usuarioExistente.setNome(usuarioAtualizado.getNome());
        usuarioExistente.setUsuarioId(usuarioAtualizado.getUsuarioId());

        return usuarioRepository.save(usuarioExistente);
    }

    public void excluir(Long id) {
        Usuario usuario = buscarPorId(id);

        // Verificar se o usuário possui livros emprestados
        if (!usuario.getLivrosEmprestados().isEmpty()) {
            throw new EmprestimoInvalidoException("Não é possível excluir usuário que possui livros emprestados");
        }

        usuarioRepository.deleteById(id);
    }

    // Métodos de consulta e busca
    public List<Livro> listarLivrosEmprestados(Long usuarioId) {
        Usuario usuario = buscarPorId(usuarioId);
        return usuario.getLivrosEmprestados();
    }

    public List<Usuario> buscarPorNome(String nome) {
        return usuarioRepository.findByNomeContainingIgnoreCase(nome);
    }

    public List<Usuario> listarUsuariosComLivrosEmprestados() {
        return usuarioRepository.findUsuariosComLivrosEmprestados();
    }

    public List<Usuario> listarUsuariosSemLivrosEmprestados() {
        return usuarioRepository.findUsuariosSemLivrosEmprestados();
    }

    // Métodos de estatísticas
    public long contarTotalUsuarios() {
        return usuarioRepository.count();
    }

    public long contarLivrosEmprestadosPorUsuario(Long usuarioId) {
        return usuarioRepository.countLivrosEmprestadosPorUsuario(usuarioId);
    }

    public boolean existePorUsuarioId(Integer usuarioId) {
        return usuarioRepository.existsByUsuarioId(usuarioId);
    }
}