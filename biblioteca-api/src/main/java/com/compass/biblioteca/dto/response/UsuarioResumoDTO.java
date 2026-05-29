package com.compass.biblioteca.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioResumoDTO {
    private Long id;
    private String nome;
    private Integer usuarioId;
}