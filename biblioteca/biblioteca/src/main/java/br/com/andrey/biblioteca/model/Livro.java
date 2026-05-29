package br.com.andrey.biblioteca.model;

public class Livro {
    private String titulo;
    private String autor;
    private int anoPublicacao;
    private boolean disponivel;
    private int id; // Adicionando um ID para identificação única do livro
    private static int contadorId = 1; // Contador estático para gerar IDs únicos

    // Construtor padrão (boa prática)
    public Livro() {
        this.id = contadorId++; // Incrementa o contador de ID para cada novo livro
        this.disponivel = true; // Por padrão, livro está disponível
    }

    // Construtor completo
    public Livro(String titulo, String autor, int anoPublicacao, boolean disponivel) {
        this.titulo = titulo;
        this.id = contadorId++; // Incrementa o contador de ID para cada novo livro
        this.autor = autor;
        this.anoPublicacao = anoPublicacao;
        this.disponivel = disponivel;
    }

    // Getters

    public int getId() {
        return id;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getAutor() {
        return autor;
    }

    public int getAnoPublicacao() {
        return anoPublicacao;
    }

    public boolean isDisponivel() {
        return disponivel;
    }

    // Setters (apenas para atributos que podem ser alterados)
    public void setTitulo(String titulo) {
        if (titulo == null || titulo.trim().isEmpty()) {
            throw new IllegalArgumentException("Título não pode ser nulo ou vazio.");
        }
        this.titulo = titulo;
    }

    public void setAutor(String autor) {
        if (autor == null || autor.trim().isEmpty()) {
            throw new IllegalArgumentException("Autor não pode ser nulo ou vazio.");
        }
        this.autor = autor;
    }

    public void setAnoPublicacao(int anoPublicacao) {
        if (anoPublicacao < 0 || anoPublicacao > 2025) {
            throw new IllegalArgumentException("Ano de publicação inválido.");
        }
        this.anoPublicacao = anoPublicacao;
    }

    public void setDisponivel(boolean disponivel) {
        this.disponivel = disponivel;
    }

    public boolean emprestar() {
        if (disponivel) {
            disponivel = false;
            return true;
        } else {
            System.out.println("Livro não disponível para empréstimo.");
            return false;
        }
    }

    public void devolver() {
        disponivel = true;
    }

    @Override
    public String toString() {
        return String.format("Livro{id=%d, titulo='%s', autor='%s', ano=%d, disponivel=%b}",
                id, titulo, autor, anoPublicacao, disponivel);
    }

    // Método equals para comparação de livros (baseado no id)
    @Override
    public boolean equals(Object obj) {
        if (this == obj)
            return true;
        if (obj == null || getClass() != obj.getClass())
            return false;

        Livro livro = (Livro) obj;
        return id == livro.id;
    }

    @Override
    public int hashCode() {
        return Integer.hashCode(id);
    }

    public static void resetContador() {
        contadorId = 1;
    }

    public static int getProximoId() {
        return contadorId;
    }
}