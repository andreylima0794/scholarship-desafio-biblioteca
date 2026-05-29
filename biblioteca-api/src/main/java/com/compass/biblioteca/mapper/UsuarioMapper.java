package com.compass.biblioteca.mapper;

import com.compass.biblioteca.dto.request.UsuarioRequestDTO;
import com.compass.biblioteca.dto.response.UsuarioResponseDTO;
import com.compass.biblioteca.dto.response.UsuarioResumoDTO;
import com.compass.biblioteca.model.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class UsuarioMapper {

    @Autowired
    private LivroMapper livroMapper;

    public Usuario toEntity(UsuarioRequestDTO dto) {
        if (dto == null)
            return null;

        Usuario usuario = new Usuario();
        usuario.setNome(dto.getNome());
        usuario.setUsuarioId(dto.getUsuarioId());

        return usuario;
    }

    public UsuarioResponseDTO toResponseDTO(Usuario usuario) {
        if (usuario == null)
            return null;

        UsuarioResponseDTO dto = new UsuarioResponseDTO();
        dto.setId(usuario.getId());
        dto.setNome(usuario.getNome());
        dto.setUsuarioId(usuario.getUsuarioId());

        // Mapear livros emprestados
        if (usuario.getLivrosEmprestados() != null) {
            dto.setLivrosEmprestados(
                    livroMapper.toResumoDTOList(usuario.getLivrosEmprestados()));
        }

        return dto;
    }

    public UsuarioResumoDTO toResumoDTO(Usuario usuario) {
        if (usuario == null)
            return null;

        return new UsuarioResumoDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getUsuarioId());
    }

    public List<UsuarioResponseDTO> toResponseDTOList(List<Usuario> usuarios) {
        return usuarios.stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }
}