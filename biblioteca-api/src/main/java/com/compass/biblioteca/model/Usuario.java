package com.compass.biblioteca.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "usuarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = "livrosEmprestados") // Evita problemas com lazy loading
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Nome não pode ser vazio")
    @Size(max = 100, message = "Nome deve ter no máximo 100 caracteres")
    @Column(nullable = false)
    private String nome;

    @NotNull(message = "ID do usuário é obrigatório")
    @Positive(message = "ID do usuário deve ser positivo")
    @Column(name = "usuario_id", nullable = false, unique = true)
    private Integer usuarioId;

    @OneToMany(mappedBy = "usuarioEmprestimo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonManagedReference  // Esta anotação quebra o loop
    private List<Livro> livrosEmprestados = new ArrayList<>();

    // Construtor personalizado
    public Usuario(String nome, Integer usuarioId) {
        this.nome = nome;
        this.usuarioId = usuarioId;
        this.livrosEmprestados = new ArrayList<>();
    }

    // Métodos de negócio
    public boolean emprestarLivro(Livro livro) {
        if (livro == null || !livro.isDisponivel()) {
            return false;
        }
        
        if (this.livrosEmprestados.contains(livro)) {
            return false;
        }
        
        if (livro.emprestar(this)) {
            this.livrosEmprestados.add(livro);
            return true;
        }
        
        return false;
    }
    
    public boolean devolverLivro(Livro livro) {
        if (livro == null || !this.livrosEmprestados.contains(livro)) {
            return false;
        }
        
        livro.devolver();
        this.livrosEmprestados.remove(livro);
        return true;
    }

    public void adicionarLivroEmprestado(Livro livro) {
        if (livro != null && !this.livrosEmprestados.contains(livro)) {
            this.livrosEmprestados.add(livro);
            livro.setUsuarioEmprestimo(this);
        }
    }

    public void removerLivroEmprestado(Livro livro) {
        if (livro != null) {
            this.livrosEmprestados.remove(livro);
            livro.setUsuarioEmprestimo(null);
        }
    }

    public boolean possuiLivro(Livro livro) {
        return this.livrosEmprestados.contains(livro);
    }

    public int getQuantidadeLivrosEmprestados() {
        return this.livrosEmprestados.size();
    }
}