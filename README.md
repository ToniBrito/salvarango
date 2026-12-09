# 🥗 SalvaRango — Desperdício Zero

O **SalvaRango** é uma solução completa (Full Stack) desenvolvida para combater o desperdício de alimentos doméstico e empresarial. O sistema permite catalogar alimentos, monitorar datas de validade com alertas visuais inteligentes, gerenciar estoques por local de armazenamento (Geladeira, Freezer, Despensa) e futuramente gerar sugestões de receitas com IA.

---

## 🛠️ Tecnologias Utilizadas

### Backend
* **Java 21** & **Spring Boot 3**
* **Spring Security & JWT (Auth0):** Autenticação e autorização stateless via Bearer Token.
* **Spring Data JPA & Hibernate:** Mapeamento objeto-relacional.
* **Flyway Migration:** Versionamento e evolução estruturada do banco de dados relacional.
* **MySQL:** Banco de dados relacional persistente.
* **Maven:** Gerenciamento de dependências e build.
* **Spring AI (Google GenAI / Gemini):** Integração com modelos generativos para receitas e combate a desperdício.

### Frontend
* **React 19** & **TypeScript**
* **Vite 8:** Ferramenta de build e servidor de desenvolvimento ultra-rápido.
* **Tailwind CSS v4:** Estilização utilitária de alto desempenho.
* **Lucide React:** Biblioteca de ícones modernos.

---

## 📁 Estrutura do Projeto

```text
salvarango/
├── backend/                  # API REST em Spring Boot
│   ├── src/main/java/        # Código-fonte Java (Controllers, Services, DTOs, Models)
│   ├── src/main/resources/   # application.properties e migrações Flyway
│   └── pom.xml               # Dependências Maven
├── frontend/                 # SPA em React + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/       # Componentes reutilizáveis (Navbar, AlimentoCard, AlimentoModal)
│   │   ├── pages/            # Páginas da aplicação (Dashboard, Auth)
│   │   ├── services/         # Configuração de API e requisições HTTP (Fetch/Axios)
│   │   ├── types/            # Definições de tipos TypeScript
│   │   └── globals.css       # Design tokens e diretivas Tailwind CSS
│   ├── package.json          # Dependências Node.js
│   └── vite.config.ts        # Configuração do Vite e Tailwind v4
└── README.md                 # Documentação principal
```

---

## ⚙️ Pré-requisitos

Antes de iniciar, certifique-se de ter instalado em sua máquina:
1. **Java JDK 21** ou superior configurado no `PATH` (`java -version`).
2. **Node.js** (versão 20 LTS ou superior) e **npm** (`node -v`, `npm -v`).
3. **MySQL Server** ativo (porta 3306 padrão).

---

## 🐳 Como Iniciar com Docker (Backend + MySQL)

Com o Docker, você não precisa ter **Java**, **Maven** ou **MySQL** instalados na máquina:

1. **Crie o arquivo `.env` na raiz** copiando o `.env.example`:
   ```env
   DB_USER=seu_usuario_aqui
   DB_PASSWORD=sua_senha_aqui
   JWT_SECRET=sua_chave_secreta_aqui
   ```
   *(Importante: não use `DB_USER=root`, pois a imagem do MySQL reserva o `root` para `MYSQL_ROOT_PASSWORD`.)*

2. **Suba os containers** na raiz do projeto:
   ```powershell
   docker compose up --build
   ```
   - O **MySQL** ficará acessível na porta `3307` (para evitar conflito com um MySQL local na `3306`).
   - O **Backend** subirá em `http://localhost:8080`.

3. **Inicie o Frontend** (requer Node.js 20+):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   - O **Frontend** ficará acessível em `http://localhost:5173`.

---

## 🚀 Como Iniciar Sem Docker (Manual)

### 1. Configurar o Banco de Dados (MySQL)
Crie o banco de dados no seu MySQL:
```sql
CREATE DATABASE salvarango_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> **Atenção:** Verifique suas credenciais de autenticação do MySQL (usuário e senha) no arquivo `backend/src/main/resources/application.properties` antes de iniciar:
> ```properties
> spring.datasource.url=jdbc:mysql://localhost:3306/salvarango_db
> spring.datasource.username=root
> spring.datasource.password=SUA_SENHA_AQUI
> ```
*(As tabelas de `usuarios` e `alimentos` serão criadas e atualizadas automaticamente pelo Flyway na inicialização do backend).*

---

### 2. Iniciar o Backend (Spring Boot)

Você pode iniciar o backend diretamente pelo **IntelliJ IDEA** (abrindo o projeto e executando a classe principal da aplicação) ou via terminal:

Abra um terminal na pasta do backend:

```bash
cd backend
```

Execute a aplicação com o wrapper do Maven:
* **No Windows (PowerShell/CMD):**
  ```powershell
  .\mvnw.cmd spring-boot:run
  ```
* **No Linux/macOS:**
  ```bash
  ./mvnw spring-boot:run
  ```

O backend subirá em: `http://localhost:8080`

---

### 3. Iniciar o Frontend (React + Vite)

Abra outro terminal na pasta do frontend:

```bash
cd frontend
```

Instale as dependências (caso seja a primeira vez):
```bash
npm install
```

Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

A aplicação estará acessível no navegador em: `http://localhost:5173`

---

## 🔐 Autenticação e Endpoints Principais

> **Dica para testes:** Caso queira testar apenas os endpoints do backend sem utilizar o frontend, utilize um cliente HTTP como **Postman** ou **Insomnia** (acessar rotas protegidas ou rotas `POST` diretamente pela barra do navegador resultará em erro `401 Não autorizado`).

A API é protegida por tokens JWT. Todos os endpoints exceto autenticação/registro exigem o cabeçalho:
`Authorization: Bearer <seu_token_jwt>`

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/auth/login` | Realiza autenticação e retorna o JWT token |
| `POST` | `/usuarios` | Cadastro de novo usuário |
| `GET` | `/alimentos` | Lista todos os alimentos do usuário autenticado |
| `POST` | `/alimentos` | Cadastra um novo alimento no estoque |
| `PUT` | `/alimentos/{id}` | Edita dados de um alimento existente |
| `DELETE`| `/alimentos/{id}` | Remove um alimento do estoque |
| `GET` | `/alimentos/alertas` | Lista alimentos prestes a vencer ou vencidos |

---

## 🎨 Arquitetura Frontend & Estilos

* O projeto está migrando para **Tailwind CSS v4** integrado nativamente via `@tailwindcss/vite`.
* Todos os tokens de cores institucionais do SalvaRango (`--color-primary`, `--color-secondary`, `--color-accent`) estão centralizados em [globals.css].
* Elimina a necessidade de arquivos `.css` locais duplicados nos componentes, garantindo consistência visual e manutenibilidade.

---

## 🗺️ Próximos Passos

* **Testes de Integração e CI/CD:** Implementação de testes automatizados de integração e configuração de pipeline de CI/CD (GitHub Actions) para validação contínua.
* **Receitas com IA:** Finalização da integração com o **Spring AI (Google GenAI / Gemini)** para sugerir receitas personalizadas com base nos alimentos próximos do vencimento.
* **Melhorias de Design e UI/UX:** Organizar um menu lateral com menu para futuras implementações como as receitas com IA e um gráfico com overview das atividades do usuário no sistema.

