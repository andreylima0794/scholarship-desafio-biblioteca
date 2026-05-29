package com.compass.biblioteca.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LivroRequestDTO {

    @NotBlank(message = "Título não pode ser vazio")
    @Size(max = 200, message = "Título deve ter no máximo 200 caracteres")
    private String titulo;

    @NotBlank(message = "Autor não pode ser vazio")
    @Size(max = 150, message = "Autor deve ter no máximo 150 caracteres")
    private String autor;

    @NotNull(message = "Ano de publicação é obrigatório")
    @Min(value = 1, message = "Ano de publicação deve ser maior que 0")
    @Max(value = 2030, message = "Ano de publicação não pode ser futuro demais")
    private Integer anoPublicacao;
}