# caisUp — Backend & Banco de Dados

API REST, WebSockets, governança de dados (LGPD) e modelagem relacional da plataforma de matchmaking corporativo que conecta Startups em busca de captação a Investidores.

---

## 👨‍💻 Desenvolvedor

**Nome do Projeto:** CAISUP

---

## 🔗 Links do Projeto

| Recurso | Link |
|---------|------|
| 🌐 Aplicação em Produção (Front-End) | [plataforma-matchmaking-frontend-dep.vercel.app](https://plataforma-matchmaking-frontend-dep.vercel.app/) |
| 🚀 API em Produção (Back-End) | [plataforma-matchmaking-backend-banco.onrender.com](https://plataforma-matchmaking-backend-banco.onrender.com) |
| 📖 Documentação Interativa (Swagger) | [plataforma-matchmaking-backend-banco.onrender.com/api-docs](https://plataforma-matchmaking-backend-banco.onrender.com/api-docs) |
| ⚙️ Repositório Back-End | [Plataforma_matchmaking_backend-banco_deploy](https://github.com/AllanLemosFalcao/Plataforma_matchmaking_backend-banco_deploy) |
| 🎨 Repositório Front-End | [Plataforma_matchmaking_frontend_deploy](https://github.com/AllanLemosFalcao/Plataforma_matchmaking_frontend_deploy) |

---

## 🦖 Sobre o Projeto (Back-End)

O backend do **caisUp** é uma API construída em Node.js com TypeScript e Express. Ele fornece as regras de negócio da plataforma, algoritmo de cálculo de compatibilidade (*score*) entre startups e investidores, autenticação via JWT (REST e WebSockets), persistência relacional com Prisma ORM, documentação técnica interativa no padrão OpenAPI 3.0 (Swagger) e endpoints dedicados ao exercício dos direitos dos titulares previstos na **Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018)**.

---

## ✅ Funcionalidades

- 🔐 **Autenticação Segura**: Registro e login com hash de senha via `bcryptjs` e emissão de token JWT.
- 🎯 **Algoritmo de Matchmaking**: Cruzamento de segmentos, estágios, faixa de investimento e localização para cálculo de *score* de aderência.
- 💎 **Regras de Planos (Gratuito e Premium)**: Controle de limites de matches ativos e restrição de visualização de perfis com alta aderência conforme o plano do usuário.
- 🤝 **Interesses e Matches**: Fluxo completo de envio, aceitação, recusa e listagem de conexões mútuas.
- 💬 **WebSockets (Real-time)**: Salas exclusivas de chat autenticadas via token JWT no *handshake* e validação de participação no match antes do ingresso na sala.
- 🛡️ **Conformidade com a LGPD (Art. 18)**: Registro versionado de consentimento (`v1.0`) no cadastro, trilha de auditoria, portabilidade de dados em JSON, revogação de consentimento e exclusão definitiva de conta.
- 📖 **Documentação Interativa (Swagger)**: Especificação OpenAPI 3.0 gerada automaticamente no build e servida em `/api-docs`.
- 📊 **Estatísticas (Dashboard)**: Contagem em tempo real de interesses enviados, recebidos e matches ativos.
- 🛠️ **Self-Healing**: Criação automática de instâncias de conversa faltantes no banco ao iniciar interações no chat.

---

## 🛠️ Tecnologias

- **Node.js** (v18+ / v22+)
- **TypeScript** (Tipagem estática)
- **Express (v5)** (Framework Web)
- **Prisma ORM (v5)** (Mapeamento objeto-relacional)
- **MySQL via TiDB Cloud** (Banco de dados relacional em nuvem)
- **Socket.io (v4)** (Comunicação bidirecional em tempo real)
- **Swagger (`swagger-ui-express` & `swagger-autogen`)** (Documentação OpenAPI 3.0)
- **Bcryptjs & JSON Web Token (JWT)** (Segurança e Autenticação)
- **Render** (Hospedagem e deploy contínuo da API)

---

## 📖 Documentação da API (Swagger / OpenAPI 3.0)

A documentação interativa dos endpoints está disponível em produção e em ambiente local:

- **Produção:** `https://plataforma-matchmaking-backend-banco.onrender.com/api-docs`
- **Local:** `http://localhost:3000/api-docs`

> **Nota sobre ambiente gratuito (Render):** Caso a API esteja em modo de suspensão por inatividade, o primeiro acesso à página `/api-docs` pode levar entre 30 e 50 segundos enquanto o servidor reinicia.

### Como testar rotas autenticadas no Swagger

1. Expanda a rota **`POST /auth/login`**, clique em **Try it out**, informe credenciais válidas e execute para obter o campo `token` na resposta.
2. Clique no botão **Authorize** (no canto superior direito da interface do Swagger), cole o token JWT obtido e confirme.
3. Execute qualquer rota protegida diretamente pela interface usando **Try it out > Execute**.

---

## 📋 Endpoints Principais

### Autenticação & Perfil
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/auth/register` | Cadastro de Usuário (Startup/Investidor) com transação e registro de consentimento LGPD |
| POST | `/api/auth/login` | Login e geração de token JWT |
| PUT | `/api/perfil` | Atualiza dados cadastrais do perfil (segmentos, teses, estágio, etc.) |
| PATCH | `/api/perfil/plano` | Altera o plano de assinatura do usuário (`basico` / `premium`) |
| GET | `/api/perfil/:id` | Busca detalhes públicos de um perfil pelo ID |

### Matchmaking (Busca e Recomendação)
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/buscar` | Busca perfis com filtros e calcula o score de aderência |
| GET | `/api/locais` | Lista as localizações disponíveis para filtro |
| GET | `/api/recomendacoes` | Sugere os perfis mais compatíveis cruzando teses e segmentos |
| POST | `/api/match/interesse` | Registra intenção de conexão (ou efetiva match imediato se mútuo) |
| GET | `/api/match/enviados` | Lista os IDs dos perfis para os quais o usuário já enviou interesse |
| GET | `/api/match/pendentes` | Lista os perfis que demonstraram interesse no usuário logado |
| POST | `/api/match/aceitar` | Confirma o match e garante a criação da sala de conversa |
| POST | `/api/match/recusar` | Recusa e descarta uma intenção de conexão pendente |
| GET | `/api/match/listar` | Lista os matches ativos do usuário para o chat |

### Mensageria (WebSocket / REST)
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/mensagens/:matchId` | Carrega o histórico de mensagens de um match autorizado |
| POST | `/api/mensagens` | Persiste a mensagem no banco e emite o evento Socket.io (`nova_mensagem`) |

### Dashboard
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/dashboard` | Retorna o resumo numérico de interações e matches |
| GET | `/api/dashboard/detalhes` | Retorna o histórico detalhado de interações ativas e inativas |

### Privacidade e Governança de Dados (LGPD — Art. 18)
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/lgpd/consentimentos` | Consulta a trilha de auditoria de aceites e revogações de termos do titular |
| GET | `/api/lgpd/exportar` | Exporta todos os dados pessoais e interações do titular em JSON (Portabilidade) |
| POST | `/api/lgpd/revogar` | Registra a revogação do consentimento e inativa a conta do titular |
| DELETE | `/api/lgpd/conta` | Exclui definitivamente a conta e todos os registros vinculados no banco |

---

## 📦 Como Rodar Localmente

### 1. Pré-requisitos

- [Node.js](https://nodejs.org/) (v18+ ou v22+)
- NPM
- Instância MySQL local ou banco compatível em nuvem (TiDB Cloud).

### 2. Clonar o Repositório

git clone https://github.com/AllanLemosFalcao/Plataforma_matchmaking_backend-banco_deploy.git
cd Plataforma_matchmaking_backend-banco_deploy

### 3. Configurar as Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto contendo:

```env
PORT=3000
JWT_SECRET=sua_chave_secreta_super_segura
DATABASE_URL="mysql://USUARIO:SENHA@HOST:PORTA/plataforma_matchmaking"
FRONTEND_URL="http://localhost:5173"
```

### 4. Instalar Dependências, Gerar Prisma Client e Swagger

```bash
npm install
npm run db:generate
npm run swagger
```

*(Opcional: Execute o arquivo `modelo_er_matchmaking.sql` diretamente no seu SGBD caso queira criar a estrutura das tabelas do zero.)*

### 5. Executar o Projeto

```bash
npm run dev
```

- **API REST & WebSocket:** `http://localhost:3000`
- **Documentação Swagger:** `http://localhost:3000/api-docs`

---

## 📁 Estrutura do Projeto

```text
backend/
├── src/
│   ├── controllers/
│   │   ├── authController.ts         # Cadastro (com consentimento LGPD) e Login
│   │   ├── buscaController.ts        # Filtros e algoritmo de Scoring
│   │   ├── dashboardController.ts    # Métricas e contadores
│   │   ├── lgpdController.ts         # Auditoria, portabilidade, revogação e exclusão (LGPD)
│   │   ├── matchController.ts        # Fluxo de interesse, aceite, recusa e planos
│   │   ├── mensagemController.ts     # Chat REST + validação de sala e disparo Socket.io
│   │   ├── perfilController.ts       # Edição de perfil e alteração de plano
│   │   └── recomendacaoController.ts # Motor de recomendação
│   ├── middlewares/
│   │   └── authMiddleware.ts         # Validação do Token Bearer JWT
│   ├── routes/
│   │   └── index.ts                  # Definição dos Endpoints da API
│   ├── utils/
│   │   └── compatibilidade.ts        # Regras de aderência e limites por plano
│   ├── swagger.cjs                   # Gerador da especificação OpenAPI 3.0
│   ├── swagger-output.json           # Contrato OpenAPI gerado automaticamente
│   └── server.ts                   # Boot do Express, Swagger UI e Socket.io autenticado
├── prisma/
│   └── schema.prisma                 # Modelagem e relacionamentos ORM
├── modelo_er_matchmaking.sql         # Script SQL relacional
├── package.json
└── tsconfig.json
```

---

## 🚀 Deploy e Variáveis (Render)

A API está configurada para deploy contínuo no **Render** utilizando o comando de build `npm install --include=dev && npm run build` (que executa `prisma generate`, gera o `swagger-output.json` e compila o TypeScript para `dist/`).

Variáveis de ambiente necessárias em produção:

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | String de conexão do banco MySQL / TiDB Cloud |
| `JWT_SECRET` | Chave secreta para assinatura e validação de tokens JWT |
| `FRONTEND_URL` | URL do front-end em produção (Vercel) para política de CORS do Socket.io |

---

## 🔒 Segurança e Governança de Dados

- **Criptografia de Credenciais:** Senhas armazenadas exclusivamente via hash com `bcryptjs`.
- **Autenticação REST e WebSocket:** Rotas privadas protegidas pelo `authMiddleware` e conexões Socket.io validadas no *handshake* via JWT, com verificação de titularidade antes de ingressar nas salas de chat.

```http
Authorization: Bearer <seu_token_aqui>
```

- **Proteção contra SQL Injection:** Queries parametrizadas nativamente pelo Prisma ORM.
- **Conformidade com a LGPD:** Coleta de consentimento granular com versionamento de termos, trilha de auditoria imutável, exportação estruturada de dados (portabilidade), revogação de consentimento e direito ao esquecimento (exclusão definitiva).

---

## 🗄️ Banco de Dados (Estrutura Principal)

| Tabela/Entidade | Descrição |
|-----------------|-----------|
| `usuario` | Base de autenticação, plano de assinatura e dados comuns (UUID, email, senha hash, tipo). |
| `startup` | Dados específicos do perfil Startup (estágio, investimento pretendido, participação). |
| `investidor` | Dados específicos do perfil Investidor (faixas de aporte, tese de investimento). |
| `segmento` / `*_segmento` | Tabelas associativas (N:M) de setores e segmentos de atuação. |
| `interesse` | Registro de intenções de conexão (`pendente`, `aceito`, `recusado`) entre startup e investidor. |
| `match_conexao` | Conexões mútuas efetivadas e score de compatibilidade calculado. |
| `conversa` & `mensagem` | Salas de chat e histórico de mensagens vinculadas aos matches ativos. |
| `consentimento_lgpd` | Trilha auditável de aceite e revogação dos Termos de Uso e Política de Privacidade com versão. |

---

## 📝 Licença

Projeto de código aberto desenvolvido para fins educacionais e de portfólio.
