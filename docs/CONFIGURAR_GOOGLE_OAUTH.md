# 🔑 Configurar Login com Google (Google OAuth)

> O sistema funciona **sem** o Google (com e-mail e senha).
> Siga este guia apenas se quiser ativar o botão "Continuar com Google".
> **Tempo estimado: 5 minutos.**

---

## PASSO 1 — Criar projeto no Google Cloud

1. Acesse **https://console.cloud.google.com/**
2. Clique em **"Selecionar projeto"** → **"Novo projeto"**
3. Nome: `Zenyatlas` → clique em **Criar**

---

## PASSO 2 — Tela de consentimento OAuth

1. Menu lateral → **"APIs e serviços"** → **"Tela de consentimento OAuth"**
2. Selecione **"Externo"** → **"Criar"**
3. Preencha:
   - Nome do app: `Zenyatlas`
   - E-mail de suporte: seu e-mail
4. Clique em **"Salvar e continuar"** nas próximas telas até o fim
5. Clique em **"Voltar ao painel"**

---

## PASSO 3 — Criar as credenciais

1. Menu lateral → **"APIs e serviços"** → **"Credenciais"**
2. **"+ Criar credenciais"** → **"ID do cliente OAuth 2.0"**
3. Tipo: **"Aplicativo da Web"**
4. Nome: `Zenyatlas Local`
5. Em **"URIs de redirecionamento autorizados"** adicione:
   ```
   http://localhost:8001/api/auth/google/callback
   ```
6. Clique em **"Criar"**

Uma janela mostra o **Client ID** e **Client Secret** — copie os dois.

---

## PASSO 4 — Colar no projeto

Abra o arquivo:
```
api-java/src/main/resources/application.properties
```

Substitua:
```properties
google.client.id=COLE_SEU_CLIENT_ID_AQUI
google.client.secret=COLE_SEU_CLIENT_SECRET_AQUI
```

Pelo que você copiou:
```properties
google.client.id=123456789-abc.apps.googleusercontent.com
google.client.secret=GOCSPX-xxxxxxxxxxxxxxx
```

---

## PASSO 5 — Reiniciar e testar

```bash
# Na pasta api-java:
mvn spring-boot:run
```

Abra **http://localhost:3000/login** e clique em **"Continuar com Google"**.

---

## Como o fluxo funciona

```
Usuário clica "Continuar com Google"
         ↓
Frontend → API Java (:8001/api/auth/google/login)
         ↓
API Java → Google (contas.google.com)
         ↓
Usuário escolhe a conta Google
         ↓
Google → API Java (:8001/api/auth/google/callback?code=xxx)
         ↓
API Java troca o code pelos dados do usuário
API Java salva/atualiza usuário no SQL Server
API Java cria sessão de 7 dias
         ↓
API Java → Frontend (:3000/auth/callback?session_id=xxx)
         ↓
Frontend salva session_id → usuário logado ✅
```

---

## Erros comuns

| Erro | Causa | Solução |
|------|-------|---------|
| `redirect_uri_mismatch` | URI incorreto no Google Cloud | Adicione exatamente `http://localhost:8001/api/auth/google/callback` |
| `invalid_client` | Client ID ou Secret errado | Copie novamente do Google Cloud Console |
| `The OAuth client was deleted` | Projeto/credencial deletado | Crie novas credenciais |
| `google_not_configured` | Client ID ainda com valor padrão | Cole o Client ID no `application.properties` |

---

> 💡 **Sem o Google configurado:** o botão ainda aparece na tela,
> mas ao clicar mostrará uma mensagem pedindo para usar e-mail e senha.
> Nada quebra — o sistema continua funcionando normalmente.
