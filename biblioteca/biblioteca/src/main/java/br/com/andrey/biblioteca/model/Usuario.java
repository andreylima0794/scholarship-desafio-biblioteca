package br.com.andrey.biblioteca.model;

import java.util.ArrayList;

public class Usuario {
    private String nome;
    private int id;
    private ArrayList<Livro> livrosEmprestados;

    // Construtor padrão (boa prática)
    public Usuario() {
        this.livrosEmprestados = new ArrayList<>();
    }

    // Construtor completo
    public Usuario(String nome, int id, ArrayList<Livro> livrosEmprestados) {
        this.nome = nome;
        this.id = id;
        this.livrosEmprestados = new ArrayList<>();
        if (livrosEmprestados != null) {
            this.livrosEmprestados.addAll(livrosEmprestados);
        }
    }

    // Getters
    public String getNome() {
        return nome;
    }

    public int getId() {
        return id;
    }

    public ArrayList<Livro> getLivrosEmprestados() {
        return livrosEmprestados;
    }

    // Setters

    public void setLivrosEmprestados(ArrayList<Livro> livrosEmprestados) {
        this.livrosEmprestados = new ArrayList<>();
        if (livrosEmprestados != null) {
            this.livrosEmprestados.addAll(livrosEmprestados);
        }
    }

    public void setNome(String nome) {
        if (nome == null || nome.trim().isEmpty()) {
            throw new IllegalArgumentException("Nome não pode ser nulo ou vazio.");
        }
        this.nome = nome;
    }

    public void setId(int id) {
        if (id <= 0) {
            throw new IllegalArgumentException("ID deve ser um número positivo.");
        }
        this.id = id;
    }

    // Métodos de negócio
    public boolean emprestarLivro(Livro livro) {
        if (livro == null) {
            System.out.println("Livro inválido!");
            return false;
        }
        if (!livro.isDisponivel()) {
            System.out.println("Livro não está disponível para empréstimo!");
            return false;
        }
        if (livrosEmprestados.contains(livro)) {
            System.out.println("Este livro já foi emprestado para este usuário!");
            return false;
        }
        if (livro.emprestar()) {
            adicionarLivroEmprestado(livro);
            return true;
        }
        return false;
    }
    public boolean devolverLivro(Livro livro) {
    if (livro == null) {
        System.out.println("Livro inválido!");
        return false;
    }
    if (!livrosEmprestados.contains(livro)) {
        System.out.println("Este livro não está emprestado para este usuário!");
        return false;
    }
    livro.devolver();
    removerLivroEmprestado(livro);
    return true;
}

    // Métodos auxiliares conforme solicitado no enunciado
    public void adicionarLivroEmprestado(Livro livro) {
        if (livro != null && !livrosEmprestados.contains(livro)) {
            livrosEmprestados.add(livro);
        }
    }

    public void removerLivroEmprestado(Livro livro) {
        livrosEmprestados.remove(livro);
    }

    // Método para verificar se usuário possui determinado livro
    public boolean possuiLivro(Livro livro) {
        return livrosEmprestados.contains(livro);
    }

    // Método para obter quantidade de livros emprestados
    public int getQuantidadeLivrosEmprestados() {
        return livrosEmprestados.size();
    }

    // Método para representação em string (útil para debug)
    @Override
    public String toString() {
        return String.format("Usuario{nome='%s', id=%d, livrosEmprestados=%d}",
                nome, id, livrosEmprestados.size());
    }

    // Método equals para comparação de usuários (baseado no ID)
    @Override
    public boolean equals(Object obj) {
        if (this == obj)
            return true;
        if (obj == null || getClass() != obj.getClass())
            return false;

        Usuario usuario = (Usuario) obj;
        return id == usuario.id;
    }

    @Override
    public int hashCode() {
        return Integer.hashCode(id);
    }
}