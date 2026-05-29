# Sistema de Gerenciamento de Biblioteca - API REST

Este é meu projeto do Desafio 2 do programa FullCycle da Compass UOL. Peguei o sistema de biblioteca que fiz no primeiro desafio (que era no console) e transformei numa API REST completa usando Spring Boot.

## Tecnologias que usei

- **Java 17**
- **Spring Boot 3.5.3**
- **Spring Data JPA** (para o banco de dados)
- **H2 Database** (banco em memória pra desenvolvimento)
- **Lombok** (pra diminuir código repetitivo)
- **Maven** (gerenciamento de dependências)

## O que o sistema faz

Migrei todas as funcionalidades do Desafio 1 e ainda adicionei várias outras:

### Livros

- Cadastrar, listar, atualizar e excluir livros
- Buscar livros por título
- Ver apenas livros disponíveis ou emprestados
- Emprestar e devolver livros

### Usuários

- Cadastrar, listar, atualizar e excluir usuários
- Cada usuário tem um ID único
- Ver quantos livros cada usuário pegou emprestado
- Estatísticas gerais dos usuários

### Sistema de Empréstimo

- Emprestar livros para usuários (com todas as validações)
- Devolver livros
- Listar quais livros cada usuário tem
- Não deixa emprestar livro já emprestado ou pra usuário que já tem aquele livro

## Como rodar

### O que você precisa ter instalado

- Java 17
- Maven

### Rodando o projeto

1. Clone o repositório:

```bash
git clone https://github.com/AndreyLima07a/sistema-biblioteca-java.git
cd sistema-biblioteca-java
```

2. Execute:

```bash
mvn spring-boot:run
```

3. A API vai estar rodando em: `http://localhost:8080`

4. Pra ver o banco de dados, acesse: `http://localhost:8080/h2-console`
   - URL: `jdbc:h2:mem:biblioteca`
   - Usuário: `sa`
   - Senha: (deixa vazio)

## Como usar a API

### Exemplos básicos

**Listar todos os livros:**

```
GET http://localhost:8080/api/livros
```

**Cadastrar um livro:**

```bash
POST http://localhost:8080/api/livros
Content-Type: application/json

{
  "titulo": "Clean Code",
  "autor": "Robert C. Martin",
  "anoPublicacao": 2008
}
```

**Cadastrar um usuário:**

```bash
POST http://localhost:8080/api/usuarios
Content-Type: application/json

{
  "nome": "João Silva",
  "usuarioId": 123
}
```

**Emprestar um livro:**

```
POST http://localhost:8080/api/livros/1/emprestar/1
```

### Todos os endpoints

#### Livros

- `GET /api/livros` - Lista todos
- `GET /api/livros/{id}` - Busca por ID
- `POST /api/livros` - Cadastra novo
- `PUT /api/livros/{id}` - Atualiza
- `DELETE /api/livros/{id}` - Exclui
- `GET /api/livros/buscar?titulo=termo` - Busca por título
- `GET /api/livros/disponiveis` - Só os disponíveis
- `GET /api/livros/emprestados` - Só os emprestados
- `POST /api/livros/{livroId}/emprestar/{usuarioId}` - Empresta
- `POST /api/livros/{livroId}/devolver` - Devolve

#### Usuários

- `GET /api/usuarios` - Lista todos
- `GET /api/usuarios/{id}` - Busca por ID
- `POST /api/usuarios` - Cadastra novo
- `PUT /api/usuarios/{id}` - Atualiza
- `DELETE /api/usuarios/{id}` - Exclui
- `GET /api/usuarios/{id}/livros-emprestados` - Livros do usuário
- `GET /api/usuarios/buscar-por-usuario-id/{usuarioId}` - Busca por usuário ID
- `GET /api/usuarios/estatisticas` - Estatísticas gerais

## Estrutura do projeto

Organizei tudo seguindo as boas práticas do Spring:

```
src/main/java/com/compass/biblioteca/
├── BibliotecaApiApplication.java     # Classe principal
├── controller/                       # Controllers da API
│   ├── LivroController.java
│   └── UsuarioController.java
├── model/                           # Entidades do banco
│   ├── Livro.java
│   └── Usuario.java
├── repository/                      # Acesso ao banco
│   ├── LivroRepository.java
│   └── UsuarioRepository.java
└── exception/                       # Tratamento de erros
    ├── (várias exceções customizadas)
    └── GlobalExceptionHandler.java
```

## Validações e tratamento de erros

Implementei várias validações:

- Título e autor de livro são obrigatórios
- Ano de publicação tem que ser válido (entre 1 e 2030)
- Nome de usuário é obrigatório
- UsuarioId tem que ser único e positivo
- Não dá pra emprestar livro que já tá emprestado
- Não dá pra excluir usuário que tem livro emprestado

Quando algo dá errado, a API retorna um JSON explicando o problema, por exemplo:

```json
{
  "timestamp": "2025-06-30T15:30:00Z",
  "status": 400,
  "error": "Erro de Validação",
  "message": "Dados inválidos fornecidos",
  "errors": {
    "titulo": "Título não pode ser vazio"
  }
}
```

## O que melhorei do Desafio 1

Principais mudanças que fiz:

- **Banco de dados:** Antes os dados só ficavam na memória, agora uso H2 com JPA
- **API REST:** Agora qualquer sistema pode se integrar com minha biblioteca
- **Validações:** Muito mais robustas, tanto de entrada quanto de regras de negócio
- **Tratamento de erros:** Sistema profissional de gerenciamento de exceções
- **Relacionamentos:** Agora livro e usuário estão corretamente relacionados no banco
- **Busca:** Posso buscar livros por título, filtrar por status, etc.
- **Arquitetura:** Código muito mais organizado e profissional

## Testando

Recomendo usar o Postman pra testar. É só importar os endpoints que listei acima e ir testando um por um.

Uma sequência boa de teste:

1. Listar livros (vai estar vazio)
2. Cadastrar alguns livros
3. Cadastrar alguns usuários
4. Fazer empréstimos
5. Testar as validações (tentar cadastrar dados inválidos)
6. Ver no console do H2 que os dados estão salvos

## Problemas que resolvi

Durante o desenvolvimento enfrentei alguns desafios:

- **Loop infinito na serialização JSON:** Livro referenciava Usuario que referenciava Livros... resolvi com anotações `@JsonBackReference` e `@JsonManagedReference`
- **Validações de empréstimo:** Tive que pensar em vários cenários (livro já emprestado, usuário já tem o livro, etc.)
- **Organização do código:** Aprendi bastante sobre como estruturar um projeto Spring Boot

## Próximos passos

Algumas coisas que gostaria de implementar no futuro:

- Adicionar data de empréstimo e devolução
- Sistema de multas por atraso
- Mais tipos de busca (por autor, ano, etc.)
- Interface web
- Autenticação de usuários

## Contato

Andrey Felipe de Lima  
GitHub: [@AndreyLima07a](https://github.com/AndreyLima07a)

---

_Projeto desenvolvido para o programa FullCycle da Compass UOL - 2025_
