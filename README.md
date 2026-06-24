# ✈️ Zenyatlas — Sistema de Turismo

Plataforma completa de turismo com React.jsx, API Java (Spring Boot) e banco SQL Server.

## 🚀 Início Rápido

```bash
# 1. Banco de dados
# Execute database/schema_sqlserver.sql no SQL Server Management Studio
# Execute database/seed_data.sql

# 2. API Java
cd api-java
# Edite src/main/resources/application.properties (usuário/senha do banco)
mvn spring-boot:run
# Acesse: http://localhost:8001/health

# 3. Frontend React
cd frontend
cp .env.example .env
npm install
npm start
# Acesse: http://localhost:3000
```

## 📖 Documentação Completa
Consulte: [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md)

## 🏗️ Estrutura
- **`frontend/`** → React.jsx + Tailwind CSS
- **`api-java/`** → Spring Boot 3 + Java 17
- **`database/`** → SQL Server Schema + Seeds
- **`docs/`** → Documentação

## ⚙️ Tecnologias
- React 18 + React Router v6 + Axios
- Spring Boot 3 + Spring Security + Spring Data JPA
- SQL Server + Microsoft JDBC Driver
- Tailwind CSS + Lucide React + Leaflet (mapas)
- Google OAuth para autenticação
