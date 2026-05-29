package com.compass.biblioteca.mapper;

import com.compass.biblioteca.dto.request.LivroRequestDTO;
import com.compass.biblioteca.dto.response.LivroResponseDTO;
import com.compass.biblioteca.dto.response.LivroResumoDTO;
import com.compass.biblioteca.dto.response.UsuarioResumoDTO;
import com.compass.biblioteca.model.Livro;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class LivroMapper {

    public Livro toEntity(LivroRequestDTO dto) {
        if (dto == null)
            return null;

        Livro livro = new Livro();
        livro.setTitulo(dto.getTitulo());
        livro.setAutor(dto.getAutor());
        livro.setAnoPublicacao(dto.getAnoPublicacao());
        livro.setDisponivel(true); // Sempre disponível ao criar

        return livro;
    }

    public LivroResponseDTO toResponseDTO(Livro livro) {
        if (livro == null)
            return null;

        LivroResponseDTO dto = new LivroResponseDTO();
        dto.setId(livro.getId());
        dto.setTitulo(livro.getTitulo());
        dto.setAutor(livro.getAutor());
        dto.setAnoPublicacao(livro.getAnoPublicacao());
        dto.setDisponivel(livro.isDisponivel());

        // Mapear usuário apenas se existir (evitar lazy loading issues)
        if (livro.getUsuarioEmprestimo() != null) {
            UsuarioResumoDTO usuarioDTO = new UsuarioResumoDTO();
            usuarioDTO.setId(livro.getUsuarioEmprestimo().getId());
            usuarioDTO.setNome(livro.getUsuarioEmprestimo().getNome());
            usuarioDTO.setUsuarioId(livro.getUsuarioEmprestimo().getUsuarioId());
            dto.setUsuarioEmprestimo(usuarioDTO);
        }

        return dto;
    }

    public LivroResumoDTO toResumoDTO(Livro livro) {
        if (livro == null)
            return null;

        return new LivroResumoDTO(
                livro.getId(),
                livro.getTitulo(),
                livro.getAutor(),
                livro.getAnoPublicacao());
    }

    public List<LivroResponseDTO> toResponseDTOList(List<Livro> livros) {
        return livros.stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    public List<LivroResumoDTO> toResumoDTOList(List<Livro> livros) {
        return livros.stream()
                .map(this::toResumoDTO)
                .collect(Collectors.toList());
    }
}