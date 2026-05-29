package com.compass.biblioteca.service;

import com.compass.biblioteca.exception.*;
import com.compass.biblioteca.model.Livro;
import com.compass.biblioteca.model.Usuario;
import com.compass.biblioteca.repository.LivroRepository;
import com.compass.biblioteca.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class LivroService {

    @Autowired
    private LivroRepository livroRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    // Operações CRUD básicas
    public List<Livro> listarTodos() {
        return livroRepository.findAll();
    }

    public Livro buscarPorId(Long id) {
        return livroRepository.findById(id)
                .orElseThrow(() -> new LivroNaoEncontradoException(id));
    }

    public Livro cadastrar(Livro livro) {
        // Garantir que está disponível
        livro.setDisponivel(true);
        livro.setUsuarioEmprestimo(null);
        return livroRepository.save(livro);
    }

    public Livro atualizar(Long id, Livro livroAtualizado) {
        Livro livroExistente = buscarPorId(id);

        // Atualizar apenas campos permitidos (não alterar status de empréstimo)
        livroExistente.setTitulo(livroAtualizado.getTitulo());
        livroExistente.setAutor(livroAtualizado.getAutor());
        livroExistente.setAnoPublicacao(livroAtualizado.getAnoPublicacao());

        return livroRepository.save(livroExistente);
    }

    public void excluir(Long id) {
        Livro livro = buscarPorId(id);

        // Verificar se o livro está emprestado
        if (!livro.isDisponivel()) {
            throw new EmprestimoInvalidoException("Não é possível excluir um livro que está emprestado");
        }

        livroRepository.deleteById(id);
    }

    // Lógicas de negócio específicas
    public Livro emprestarLivro(Long livroId, Long usuarioId) {
        Livro livro = buscarPorId(livroId);
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new UsuarioNaoEncontradoException(usuarioId));

        // Verificar se o livro está disponível
        if (!livro.isDisponivel()) {
            throw new LivroIndisponivelException("Livro já está emprestado");
        }

        // Verificar se o usuário já possui este livro
        if (usuario.possuiLivro(livro)) {
            throw new EmprestimoInvalidoException("Usuário já possui este livro emprestado");
        }

        // Realizar o empréstimo
        boolean sucesso = usuario.emprestarLivro(livro);
        if (sucesso) {
            usuarioRepository.save(usuario);
            return livroRepository.save(livro);
        } else {
            throw new EmprestimoInvalidoException("Não foi possível realizar o empréstimo");
        }
    }

    public Livro devolverLivro(Long livroId) {
        Livro livro = buscarPorId(livroId);

        // Verificar se o livro está realmente emprestado
        if (livro.isDisponivel()) {
            throw new DevolucaoInvalidaException("Livro não está emprestado");
        }

        Usuario usuario = livro.getUsuarioEmprestimo();
        if (usuario == null) {
            throw new DevolucaoInvalidaException("Livro não possui usuário associado");
        }

        // Realizar a devolução
        boolean sucesso = usuario.devolverLivro(livro);
        if (sucesso) {
            usuarioRepository.save(usuario);
            livroRepository.save(livro);
            return livro; // Retorna o livro após devolução
        } else {
            throw new DevolucaoInvalidaException("Não foi possível realizar a devolução");
        }
    }

    // Métodos de busca e consulta
    public List<Livro> buscarPorTitulo(String titulo) {
        return livroRepository.findByTituloContainingIgnoreCase(titulo);
    }

    public List<Livro> listarDisponiveis() {
        return livroRepository.findByDisponivelTrue();
    }

    public List<Livro> listarEmprestados() {
        return livroRepository.findByDisponivelFalse();
    }

    public List<Livro> buscarPorAutor(String autor) {
        return livroRepository.findByAutorContainingIgnoreCase(autor);
    }

    public List<Livro> buscarPorAno(Integer ano) {
        return livroRepository.findByAnoPublicacao(ano);
    }

    // Métodos de estatísticas
    public long contarDisponiveis() {
        return livroRepository.countByDisponivelTrue();
    }

    public long contarEmprestados() {
        return livroRepository.countByDisponivelFalse();
    }
}