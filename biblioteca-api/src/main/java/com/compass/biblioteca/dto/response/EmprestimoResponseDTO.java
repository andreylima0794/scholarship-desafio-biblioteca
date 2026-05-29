package com.compass.biblioteca.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmprestimoResponseDTO {
    private String message;
    private LivroResumoDTO livro;
    private UsuarioResumoDTO usuario;
}