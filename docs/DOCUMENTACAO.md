# 📖 DOCUMENTAÇÃO ZENYATLAS
## Sistema de Turismo e Reservas de Viagens — v3.0

---

## 🚀 Início Rápido (3 passos)

### 1. Banco de dados
No **SQL Server Management Studio**, execute nesta ordem:
```
database/schema_sqlserver.sql   ← cria as tabelas
database/seed_data.sql          ← insere dados iniciais
database/add_auth_columns.sql   ← adiciona suporte a senhas + usuários de teste
```

### 2. API Java
```bash
cd api-java
# Edite src/main/resources/application.properties → usuário/senha do banco
mvn spring-boot:run
# Teste: http://localhost:8001/health → deve retornar { "status": "ok" }
```

### 3. Frontend React
```bash
cd frontend
npm install
npm start
# Abre em: http://localhost:3000
```

---

## 🔐 Autenticação — Dois modos

### Modo 1: E-mail + Senha (funciona imediatamente)
Não precisa de configuração. Basta usar a tela de login.

**Contas de teste prontas** (após rodar `add_auth_columns.sql`):
| Tipo | E-mail | Senha |
|------|--------|-------|
| Admin | `admin@zenyatlas.com` | `admin123` |
| Usuário | `teste@zenyatlas.com` | `teste123` |

Ou clique em **"Cadastrar"** e crie uma conta nova na hora.

### Modo 2: Google OAuth (requer configuração)
Consulte: `docs/CONFIGURAR_GOOGLE_OAUTH.md`

Em resumo: crie credenciais no Google Cloud Console, cole o Client ID e Client Secret
no `application.properties` e reinicie a API.

> Se o Google **não** estiver configurado, o botão ainda aparece mas exibe
> uma mensagem orientando a usar e-mail e senha. Nada quebra.

---

## 🏗️ Estrutura do Projeto

```
zenyatlas-project/
├── frontend/              ← React 18 + Tailwind CSS
│   └── src/
│       ├── pages/         ← Telas (Home, Catálogo, Reservas...)
│       ├── components/    ← Navbar, Cards, Mapa...
│       ├── contexts/      ← AuthContext (estado de login)
│       └── services/      ← api.js (chamadas HTTP)
│
├── api-java/              ← Spring Boot 3 + Java 17
│   └── src/main/java/com/zenyatlas/
│       ├── controllers/   ← Auth, Destinations, Bookings...
│       ├── models/        ← User, Booking, Destination...
│       ├── repositories/  ← Acesso ao SQL Server via JPA
│       ├── security/      ← Filtro de sessão
│       └── config/        ← CORS, BCrypt, Security
│
├── database/
│   ├── schema_sqlserver.sql    ← Schema completo
│   ├── seed_data.sql           ← Dados iniciais
│   └── add_auth_columns.sql    ← Migração de autenticação
│
└── docs/
    ├── DOCUMENTACAO.md              ← Este arquivo
    └── CONFIGURAR_GOOGLE_OAUTH.md  ← Guia do Google OAuth
```

---

## 📡 Endpoints da API

### Autenticação (públicos)
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Cadastro com e-mail e senha |
| POST | `/api/auth/login` | Login com e-mail e senha |
| GET  | `/api/auth/google/login` | Inicia fluxo Google OAuth |
| GET  | `/api/auth/google/callback` | Callback do Google (automático) |
| GET  | `/api/auth/me` | Retorna usuário logado |
| POST | `/api/auth/logout` | Encerra sessão |

### Destinos (públicos)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/destinations` | Lista todos os destinos |
| GET | `/api/destinations?search=paris` | Busca por texto |
| GET | `/api/destinations?category=beach` | Filtra por categoria |
| GET | `/api/destinations/{id}` | Detalhe de um destino |

### Pacotes (públicos)
| GET | `/api/packages` | Lista pacotes disponíveis |
| GET | `/api/packages/{id}` | Detalhe de um pacote |

### Reservas (login obrigatório)
| POST | `/api/bookings` | Criar reserva |
| GET  | `/api/bookings` | Minhas reservas |
| DELETE | `/api/bookings/{id}` | Cancelar reserva |

### Favoritos (login obrigatório)
| GET    | `/api/favorites` | Meus favoritos |
| POST   | `/api/favorites` | Adicionar favorito |
| DELETE | `/api/favorites/by-destination/{id}` | Remover favorito |

### Admin (login obrigatório)
| GET | `/api/admin/stats` | Estatísticas gerais |
| GET | `/api/admin/bookings` | Todas as reservas |

---

## 🗄️ Banco de Dados

Tabelas principais:
- `users` — usuários (e-mail, senha hash, dados Google)
- `user_sessions` — sessões ativas (7 dias)
- `destinations` — destinos turísticos
- `destination_images` — fotos dos destinos
- `destination_amenities` — comodidades
- `packages` — pacotes de viagem
- `bookings` — reservas
- `favorites` — favoritos
- `promotions` — promoções ativas

---

## 🛠️ Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18, React Router v6, Tailwind CSS |
| Mapas | Leaflet.js |
| HTTP Client | Axios |
| Backend | Java 17, Spring Boot 3 |
| Banco | SQL Server + JPA/Hibernate |
| Segurança | Spring Security, BCrypt, Sessões |
| OAuth | Google OAuth2 (opcional) |

---

## ❓ Problemas Comuns

**API não conecta ao banco**
→ Verifique usuário/senha em `application.properties`
→ Confirme que o SQL Server está rodando

**CORS error no navegador**
→ Verifique se `cors.allowed-origins` inclui `http://localhost:3000`

**"E-mail ou senha incorretos"**
→ Rode o script `add_auth_columns.sql` para criar os usuários de teste

**Botão do Google redireciona mas volta com erro**
→ Siga o guia `docs/CONFIGURAR_GOOGLE_OAUTH.md`
→ Verifique se a URI de callback está exata no Google Cloud Console

**Frontend não abre**
→ Rode `npm install` na pasta `frontend` antes de `npm start`
