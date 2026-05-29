package com.compass.biblioteca.repository;

import com.compass.biblioteca.model.Livro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LivroRepository extends JpaRepository<Livro, Long> {
    
    // Buscar livros por título (ignorando case)
    List<Livro> findByTituloContainingIgnoreCase(String titulo);
    
    // Buscar livros por autor (ignorando case)
    List<Livro> findByAutorContainingIgnoreCase(String autor);
    
    // Buscar livros disponíveis
    List<Livro> findByDisponivelTrue();
    
    // Buscar livros emprestados
    List<Livro> findByDisponivelFalse();
    
    // Buscar livros por ano de publicação
    List<Livro> findByAnoPublicacao(Integer anoPublicacao);
    
    // Buscar livros emprestados por um usuário específico
    @Query("SELECT l FROM Livro l WHERE l.usuarioEmprestimo.id = :usuarioId")
    List<Livro> findByUsuarioEmprestimoId(@Param("usuarioId") Long usuarioId);
    
    // Contar livros disponíveis
    long countByDisponivelTrue();
    
    // Contar livros emprestados
    long countByDisponivelFalse();
}