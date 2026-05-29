package com.compass.biblioteca.repository;

import com.compass.biblioteca.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    
    // Buscar usuário por usuarioId (campo único)
    Optional<Usuario> findByUsuarioId(Integer usuarioId);
    
    // Buscar usuários por nome (ignorando case)
    List<Usuario> findByNomeContainingIgnoreCase(String nome);
    
    // Verificar se existe usuário com determinado usuarioId
    boolean existsByUsuarioId(Integer usuarioId);
    
    // Buscar usuários que possuem livros emprestados
    @Query("SELECT DISTINCT u FROM Usuario u WHERE SIZE(u.livrosEmprestados) > 0")
    List<Usuario> findUsuariosComLivrosEmprestados();
    
    // Buscar usuários sem livros emprestados
    @Query("SELECT u FROM Usuario u WHERE SIZE(u.livrosEmprestados) = 0")
    List<Usuario> findUsuariosSemLivrosEmprestados();
    
    // Contar quantos livros um usuário tem emprestado
    @Query("SELECT COUNT(l) FROM Livro l WHERE l.usuarioEmprestimo.id = :usuarioId")
    long countLivrosEmprestadosPorUsuario(@Param("usuarioId") Long usuarioId);
}