-- =============================================
-- ZENYATLAS — Autenticação: colunas + usuários
-- Execute APÓS o schema_sqlserver.sql
-- Pode rodar múltiplas vezes sem erro
-- =============================================
USE zenyatlas_db;
GO

-- Adicionar password_hash se não existir
IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('users') AND name = 'password_hash'
)
BEGIN
    ALTER TABLE users ADD password_hash VARCHAR(255) NULL;
    PRINT 'Coluna password_hash adicionada.';
END
ELSE
BEGIN
    PRINT 'Coluna password_hash já existe (ok).';
END
GO

-- =============================================
-- Usuário ADMIN de teste
-- E-mail: admin@zenyatlas.com  |  Senha: admin123
-- =============================================
IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@zenyatlas.com')
BEGIN
    INSERT INTO users (id, email, name, picture, password_hash, provider, is_admin, created_at)
    VALUES (
        NEWID(),
        'admin@zenyatlas.com',
        'Admin Zenyatlas',
        '',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        'local',
        1,
        GETDATE()
    );
    PRINT 'Usuário admin criado.';
END
ELSE
BEGIN
    PRINT 'Usuário admin já existe (ok).';
END
GO

-- =============================================
-- Usuário TESTE comum
-- E-mail: teste@zenyatlas.com  |  Senha: teste123
-- =============================================
IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'teste@zenyatlas.com')
BEGIN
    INSERT INTO users (id, email, name, picture, password_hash, provider, is_admin, created_at)
    VALUES (
        NEWID(),
        'teste@zenyatlas.com',
        'Usuário Teste',
        '',
        '$2a$10$TbdP0xzNe2zUhCVTPNjIuO8CXDM/e7DqKnBqt5.FMp.8h7S/xWIi',
        'local',
        0,
        GETDATE()
    );
    PRINT 'Usuário teste criado.';
END
ELSE
BEGIN
    PRINT 'Usuário teste já existe (ok).';
END
GO

PRINT '';
PRINT '================================';
PRINT 'Contas prontas para usar:';
PRINT '  admin@zenyatlas.com / admin123';
PRINT '  teste@zenyatlas.com / teste123';
PRINT '================================';
GO
