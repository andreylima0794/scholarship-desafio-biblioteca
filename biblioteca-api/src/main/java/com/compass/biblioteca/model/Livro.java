package com.compass.biblioteca.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

@Entity
@Table(name = "livros")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Livro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Título não pode ser vazio")
    @Size(max = 200, message = "Título deve ter no máximo 200 caracteres")
    @Column(nullable = false)
    private String titulo;

    @NotBlank(message = "Autor não pode ser vazio")
    @Size(max = 150, message = "Autor deve ter no máximo 150 caracteres")
    @Column(nullable = false)
    private String autor;

    @NotNull(message = "Ano de publicação é obrigatório")
    @Min(value = 1, message = "Ano de publicação deve ser maior que 0")
    @Max(value = 2030, message = "Ano de publicação não pode ser futuro demais")
    @Column(name = "ano_publicacao", nullable = false)
    private Integer anoPublicacao;

    @Column(nullable = false)
    private boolean disponivel = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    @JsonBackReference  // Esta anotação quebra o loop
    private Usuario usuarioEmprestimo;

    // Métodos de negócio
    public boolean emprestar(Usuario usuario) {
        if (this.disponivel && this.usuarioEmprestimo == null) {
            this.disponivel = false;
            this.usuarioEmprestimo = usuario;
            return true;
        }
        return false;
    }

    public void devolver() {
        this.disponivel = true;
        this.usuarioEmprestimo = null;
    }

    public boolean isEmprestado() {
        return !this.disponivel && this.usuarioEmprestimo != null;
    }
}