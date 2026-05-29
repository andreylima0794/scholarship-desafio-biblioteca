package br.com.andrey.biblioteca;

import br.com.andrey.biblioteca.model.Livro;
import br.com.andrey.biblioteca.model.Usuario;
import java.util.ArrayList;
import java.util.InputMismatchException;
import java.util.Locale;
import java.util.Scanner;

public class BibliotecaApp {
    private static final ArrayList<Livro> livros = new ArrayList<>();
    private static final ArrayList<Usuario> usuarios = new ArrayList<>();
    private static final Scanner scanner = new Scanner(System.in);

    public static void main(String[] args) {
        Locale.setDefault(Locale.US);
        int opcao;

        do {
            exibirMenu();
            opcao = lerOpcaoMenu();

            switch (opcao) {
                case 1:
                    cadastrarLivro();
                    break;
                case 2:
                    cadastrarUsuario();
                    break;
                case 3:
                    listarLivros();
                    break;
                case 4:
                    listarUsuarios();
                    break;
                case 5:
                    emprestarLivro();
                    break;
                case 6:
                    devolverLivro();
                    break;
                case 7:
                    listarLivrosEmprestadosPorUsuario();
                    break;
                case 8:
                    System.out.println("Saindo do sistema. Até logo!");
                    break;
                default:
                    System.out.println("Opção inválida! Tente novamente.");
            }
        } while (opcao != 8);

        scanner.close();
    }

    private static void exibirMenu() {
        System.out.println("\n=== SISTEMA DE GERENCIAMENTO DE BIBLIOTECA ===");
        System.out.println("1. Cadastrar livro");
        System.out.println("2. Cadastrar usuário");
        System.out.println("3. Listar livros");
        System.out.println("4. Listar usuários");
        System.out.println("5. Emprestar livro");
        System.out.println("6. Devolver livro");
        System.out.println("7. Listar livros emprestados por usuário");
        System.out.println("8. Sair");
        System.out.print("Escolha uma opção: ");
    }

    private static int lerOpcaoMenu() {
        try {
            int opcao = scanner.nextInt();
            scanner.nextLine(); // limpar buffer
            return opcao;
        } catch (InputMismatchException e) {
            scanner.nextLine(); // limpar buffer
            System.out.println("Entrada inválida! Digite um número.");
            return -1; // retorna valor inválido
        }
    }

    private static void cadastrarLivro() {
        System.out.println("\n=== CADASTRAR LIVRO ===");
        System.out.print("Digite o título do livro: ");
        String titulo = scanner.nextLine();

        if (titulo.trim().isEmpty()) {
            System.out.println("Título não pode estar vazio!");
            return;
        }

        System.out.print("Digite o autor do livro: ");
        String autor = scanner.nextLine();

        if (autor.trim().isEmpty()) {
            System.out.println("Autor não pode estar vazio!");
            return;
        }

        System.out.print("Digite o ano de publicação do livro: ");
        try {
            int anoPublicacao = scanner.nextInt();
            scanner.nextLine(); // limpar buffer

            Livro livro = new Livro();
            livro.setTitulo(titulo);
            livro.setAutor(autor);
            livro.setAnoPublicacao(anoPublicacao);
            livro.setDisponivel(true);
            livros.add(livro);
            System.out.printf("Livro cadastrado com sucesso! ID gerado: %d%n", livro.getId());

        } catch (InputMismatchException e) {
            scanner.nextLine(); // limpar buffer
            System.out.println("Ano deve ser um número válido!");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }

    private static void cadastrarUsuario() {
        System.out.println("\n=== CADASTRAR USUÁRIO ===");
        System.out.print("Digite o nome do usuário: ");
        String nomeUsuario = scanner.nextLine();

        if (nomeUsuario.trim().isEmpty()) {
            System.out.println("Nome não pode estar vazio!");
            return;
        }

        System.out.print("Digite o ID do usuário: ");
        try {
            int idUsuario = scanner.nextInt();
            scanner.nextLine(); // limpar buffer

            if (buscarUsuarioPorId(idUsuario) != null) {
                System.out.println("Já existe um usuário com este ID!");
                return;
            }

            Usuario usuario = new Usuario();
            usuario.setNome(nomeUsuario);
            usuario.setId(idUsuario);
            usuarios.add(usuario);
            System.out.println("Usuário cadastrado com sucesso!");

        } catch (InputMismatchException e) {
            scanner.nextLine(); // limpar buffer
            System.out.println("ID deve ser um número válido!");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }

    private static void listarLivros() {
        System.out.println("\n=== LISTA DE LIVROS ===");
        if (livros.isEmpty()) {
            System.out.println("Nenhum livro cadastrado.");
        } else {
            for (Livro l : livros) {
                System.out.printf("ID: %d | Título: %s | Autor: %s | Ano: %d | Disponível: %s%n",
                        l.getId(), l.getTitulo(), l.getAutor(), l.getAnoPublicacao(),
                        l.isDisponivel() ? "Sim" : "Não");
            }
        }
    }

    private static void listarUsuarios() {
        System.out.println("\n=== LISTA DE USUÁRIOS ===");
        if (usuarios.isEmpty()) {
            System.out.println("Nenhum usuário cadastrado.");
        } else {
            for (Usuario u : usuarios) {
                System.out.printf("ID: %d | Nome: %s | Livros Emprestados: %d%n",
                        u.getId(), u.getNome(), u.getLivrosEmprestados().size());
            }
        }
    }

    private static void listarLivrosEmprestadosPorUsuario() {
        System.out.println("\n=== LIVROS EMPRESTADOS POR USUÁRIO ===");

        if (usuarios.isEmpty()) {
            System.out.println("Nenhum usuário cadastrado!");
            return;
        }

        System.out.print("Digite o ID do usuário: ");
        try {
            int idListarEmprestados = scanner.nextInt();
            scanner.nextLine(); // limpar buffer

            Usuario usuarioListarEmprestados = buscarUsuarioPorId(idListarEmprestados);
            if (usuarioListarEmprestados == null) {
                System.out.println("Usuário não encontrado!");
                return;
            }

            System.out.println("\n=== Livros Emprestados por " + usuarioListarEmprestados.getNome() + " ===");
            if (usuarioListarEmprestados.getLivrosEmprestados().isEmpty()) {
                System.out.println("Este usuário não possui livros emprestados.");
            } else {
                for (int i = 0; i < usuarioListarEmprestados.getLivrosEmprestados().size(); i++) {
                    Livro l = usuarioListarEmprestados.getLivrosEmprestados().get(i);
                    System.out.printf("%d. ID: %d | Título: %s | Autor: %s | Ano: %d%n",
                            (i + 1), l.getId(), l.getTitulo(), l.getAutor(), l.getAnoPublicacao());
                }
            }

        } catch (InputMismatchException e) {
            scanner.nextLine(); // limpar buffer
            System.out.println("ID deve ser um número válido!");
        }
    }

    private static void emprestarLivro() {
        System.out.println("\n=== EMPRESTAR LIVRO ===");

        if (usuarios.isEmpty()) {
            System.out.println("Nenhum usuário cadastrado!");
            return;
        }

        if (livros.isEmpty()) {
            System.out.println("Nenhum livro cadastrado!");
            return;
        }

        System.out.print("Digite o ID do usuário: ");
        try {
            int idEmprestimo = scanner.nextInt();
            scanner.nextLine(); // limpar buffer

            Usuario usuarioEmprestimo = buscarUsuarioPorId(idEmprestimo);
            if (usuarioEmprestimo == null) {
                System.out.println("Usuário não encontrado!");
                return;
            }

            System.out.println("Como deseja buscar o livro?");
            System.out.println("1. Por ID");
            System.out.println("2. Por Título");
            System.out.print("Escolha: ");

            int opcaoBusca = scanner.nextInt();
            scanner.nextLine(); // limpar buffer

            Livro livroEmprestimo = null;

            if (opcaoBusca == 1) {
                System.out.print("Digite o ID do livro: ");
                int idLivro = scanner.nextInt();
                scanner.nextLine(); // limpar buffer
                livroEmprestimo = buscarLivroPorId(idLivro);
            } else if (opcaoBusca == 2) {
                System.out.print("Digite o título do livro: ");
                String tituloEmprestimo = scanner.nextLine();
                livroEmprestimo = buscarLivroPorTitulo(tituloEmprestimo);
            } else {
                System.out.println("Opção inválida!");
                return;
            }

            if (livroEmprestimo == null) {
                System.out.println("Livro não encontrado!");
                return;
            }

            if (usuarioEmprestimo.emprestarLivro(livroEmprestimo)) {
                System.out.println("Livro emprestado com sucesso!");
            }

        } catch (InputMismatchException e) {
            scanner.nextLine(); // limpar buffer
            System.out.println("Entrada inválida!");
        }
    }

    private static void devolverLivro() {
        System.out.println("\n=== DEVOLVER LIVRO ===");

        System.out.print("Digite o ID do usuário: ");
        try {
            int idDevolucao = scanner.nextInt();
            scanner.nextLine(); // limpar buffer

            Usuario usuarioDevolucao = buscarUsuarioPorId(idDevolucao);
            if (usuarioDevolucao == null) {
                System.out.println("Usuário não encontrado!");
                return;
            }

            if (usuarioDevolucao.getLivrosEmprestados().isEmpty()) {
                System.out.println("Este usuário não possui livros emprestados!");
                return;
            }

            System.out.print("Digite o título do livro: ");
            String tituloDevolucao = scanner.nextLine();

            Livro livroDevolucao = buscarLivroPorTitulo(tituloDevolucao);
            if (livroDevolucao == null) {
                System.out.println("Livro não encontrado!");
                return;
            }

            if (usuarioDevolucao.devolverLivro(livroDevolucao)) {
                System.out.println("Livro devolvido com sucesso!");
            }

        } catch (InputMismatchException e) {
            scanner.nextLine(); // limpar buffer
            System.out.println("ID deve ser um número válido!");
        }
    }

    // Métodos auxiliares para busca
    private static Usuario buscarUsuarioPorId(int id) {
        for (Usuario u : usuarios) {
            if (u.getId() == id) {
                return u;
            }
        }
        return null;
    }

    private static Livro buscarLivroPorId(int id) {
        for (Livro l : livros) {
            if (l.getId() == id) {
                return l;
            }
        }
        return null;
    }

    private static Livro buscarLivroPorTitulo(String titulo) {
        for (Livro l : livros) {
            if (l.getTitulo().equalsIgnoreCase(titulo)) {
                return l;
            }
        }
        return null;
    }
}