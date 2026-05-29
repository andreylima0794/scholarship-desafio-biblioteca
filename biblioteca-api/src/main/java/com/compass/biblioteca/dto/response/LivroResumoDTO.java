package com.compass.biblioteca.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LivroResumoDTO {
    private Long id;
    private String titulo;
    private String autor;
    private Integer anoPublicacao;
}