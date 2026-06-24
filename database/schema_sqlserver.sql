-- =============================================
-- ZENYATLAS - SQL SERVER DATABASE SCHEMA
-- Versão corrigida - compatível com SQL Server
-- =============================================

-- Criar banco de dados se não existir
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'zenyatlas_db')
BEGIN
    CREATE DATABASE zenyatlas_db;
END
GO

USE zenyatlas_db;
GO

-- =============================================
-- TABELA: users
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
BEGIN
    CREATE TABLE users (
        id              VARCHAR(50)     PRIMARY KEY,
        email           VARCHAR(255)    NOT NULL UNIQUE,
        name            VARCHAR(255)    NOT NULL,
        picture         VARCHAR(500)    NULL,
        password_hash   VARCHAR(255)    NULL,
        provider        VARCHAR(50)     DEFAULT 'local',
        is_admin        BIT             DEFAULT 0,
        created_at      DATETIME2       DEFAULT GETDATE()
    );
    PRINT 'Tabela users criada.';
END
GO

-- Índice em email (verifica antes de criar)
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_users_email' AND object_id = OBJECT_ID('users'))
BEGIN
    CREATE INDEX idx_users_email ON users(email);
END
GO

-- =============================================
-- TABELA: user_sessions
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='user_sessions' AND xtype='U')
BEGIN
    CREATE TABLE user_sessions (
        id              VARCHAR(50)     PRIMARY KEY,
        user_id         VARCHAR(50)     NOT NULL,
        expires_at      DATETIME2       NOT NULL,
        created_at      DATETIME2       DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    PRINT 'Tabela user_sessions criada.';
END
GO

-- =============================================
-- TABELA: destinations
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='destinations' AND xtype='U')
BEGIN
    CREATE TABLE destinations (
        id              VARCHAR(50)     PRIMARY KEY,
        name            VARCHAR(255)    NOT NULL,
        description     TEXT            NULL,
        city            VARCHAR(255)    NULL,
        country         VARCHAR(255)    NULL,
        latitude        DECIMAL(10,7)   NULL,
        longitude       DECIMAL(10,7)   NULL,
        category        VARCHAR(50)     NULL,
        price_range     VARCHAR(50)     NULL,
        rating          DECIMAL(3,2)    DEFAULT 0,
        created_at      DATETIME2       DEFAULT GETDATE(),
        updated_at      DATETIME2       DEFAULT GETDATE()
    );
    PRINT 'Tabela destinations criada.';
END
GO

-- =============================================
-- TABELA: destination_images
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='destination_images' AND xtype='U')
BEGIN
    CREATE TABLE destination_images (
        id              INT             IDENTITY(1,1) PRIMARY KEY,
        destination_id  VARCHAR(50)     NOT NULL,
        image_url       VARCHAR(500)    NOT NULL,
        display_order   INT             DEFAULT 0,
        FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
    );
    PRINT 'Tabela destination_images criada.';
END
GO

-- =============================================
-- TABELA: destination_amenities
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='destination_amenities' AND xtype='U')
BEGIN
    CREATE TABLE destination_amenities (
        id              INT             IDENTITY(1,1) PRIMARY KEY,
        destination_id  VARCHAR(50)     NOT NULL,
        amenity_name    VARCHAR(255)    NOT NULL,
        FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
    );
    PRINT 'Tabela destination_amenities criada.';
END
GO

-- =============================================
-- TABELA: packages
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='packages' AND xtype='U')
BEGIN
    CREATE TABLE packages (
        id               VARCHAR(50)    PRIMARY KEY,
        name             VARCHAR(255)   NOT NULL,
        description      TEXT           NULL,
        destination_id   VARCHAR(50)    NULL,
        destination_name VARCHAR(255)   NULL,
        duration_days    INT            NOT NULL,
        duration_nights  INT            NOT NULL,
        price            DECIMAL(10,2)  NOT NULL,
        category         VARCHAR(50)    DEFAULT 'standard',
        available        BIT            DEFAULT 1,
        created_at       DATETIME2      DEFAULT GETDATE(),
        updated_at       DATETIME2      DEFAULT GETDATE(),
        FOREIGN KEY (destination_id) REFERENCES destinations(id)
    );
    PRINT 'Tabela packages criada.';
END
GO

-- =============================================
-- TABELA: package_includes
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='package_includes' AND xtype='U')
BEGIN
    CREATE TABLE package_includes (
        id          INT             IDENTITY(1,1) PRIMARY KEY,
        package_id  VARCHAR(50)     NOT NULL,
        item_name   VARCHAR(255)    NOT NULL,
        FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
    );
    PRINT 'Tabela package_includes criada.';
END
GO

-- =============================================
-- TABELA: promotions
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='promotions' AND xtype='U')
BEGIN
    CREATE TABLE promotions (
        id                  VARCHAR(50)    PRIMARY KEY,
        title               VARCHAR(255)   NOT NULL,
        description         TEXT           NULL,
        discount_percentage DECIMAL(5,2)   NOT NULL,
        original_price      DECIMAL(10,2)  NULL,
        promotional_price   DECIMAL(10,2)  NULL,
        image_url           VARCHAR(500)   NULL,
        start_date          DATE           NOT NULL,
        end_date            DATE           NOT NULL,
        active              BIT            DEFAULT 1,
        created_at          DATETIME2      DEFAULT GETDATE()
    );
    PRINT 'Tabela promotions criada.';
END
GO

-- =============================================
-- TABELA: transports
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='transports' AND xtype='U')
BEGIN
    CREATE TABLE transports (
        id              VARCHAR(50)    PRIMARY KEY,
        origin          VARCHAR(255)   NOT NULL,
        destination     VARCHAR(255)   NOT NULL,
        transport_type  VARCHAR(50)    NOT NULL,
        price           DECIMAL(10,2)  NOT NULL,
        duration        VARCHAR(50)    NULL,
        available_seats INT            DEFAULT 0,
        created_at      DATETIME2      DEFAULT GETDATE()
    );
    PRINT 'Tabela transports criada.';
END
GO

-- =============================================
-- TABELA: bookings
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='bookings' AND xtype='U')
BEGIN
    CREATE TABLE bookings (
        id                VARCHAR(50)    PRIMARY KEY,
        user_id           VARCHAR(50)    NOT NULL,
        user_name         VARCHAR(255)   NOT NULL,
        user_email        VARCHAR(255)   NOT NULL,
        user_phone        VARCHAR(50)    NOT NULL,
        destination_id    VARCHAR(50)    NULL,
        destination_name  VARCHAR(255)   NULL,
        package_id        VARCHAR(50)    NULL,
        package_name      VARCHAR(255)   NULL,
        travel_date       DATE           NOT NULL,
        total_price       DECIMAL(10,2)  NOT NULL,
        status            VARCHAR(50)    DEFAULT 'pending',
        payment_status    VARCHAR(50)    DEFAULT 'pending',
        transport_method  VARCHAR(50)    NULL,
        payment_method    VARCHAR(50)    NULL,
        created_at        DATETIME2      DEFAULT GETDATE(),
        FOREIGN KEY (user_id)        REFERENCES users(id),
        FOREIGN KEY (destination_id) REFERENCES destinations(id),
        FOREIGN KEY (package_id)     REFERENCES packages(id)
    );
    PRINT 'Tabela bookings criada.';
END
GO

-- Índices de bookings (verificando antes)
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_bookings_user' AND object_id = OBJECT_ID('bookings'))
BEGIN
    CREATE INDEX idx_bookings_user ON bookings(user_id);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_bookings_status' AND object_id = OBJECT_ID('bookings'))
BEGIN
    CREATE INDEX idx_bookings_status ON bookings(status);
END
GO

-- =============================================
-- TABELA: booking_passengers
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='booking_passengers' AND xtype='U')
BEGIN
    CREATE TABLE booking_passengers (
        id          INT             IDENTITY(1,1) PRIMARY KEY,
        booking_id  VARCHAR(50)     NOT NULL,
        name        VARCHAR(255)    NOT NULL,
        email       VARCHAR(255)    NOT NULL,
        phone       VARCHAR(50)     NOT NULL,
        document    VARCHAR(50)     NULL,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
    );
    PRINT 'Tabela booking_passengers criada.';
END
GO

-- =============================================
-- TABELA: favorites
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='favorites' AND xtype='U')
BEGIN
    CREATE TABLE favorites (
        id              INT             IDENTITY(1,1) PRIMARY KEY,
        user_email      VARCHAR(255)    NOT NULL,
        destination_id  VARCHAR(50)     NOT NULL,
        created_at      DATETIME2       DEFAULT GETDATE(),
        CONSTRAINT uq_favorites UNIQUE (user_email, destination_id),
        FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
    );
    PRINT 'Tabela favorites criada.';
END
GO

-- =============================================
-- MIGRAÇÃO: password_hash (caso a tabela já exista)
-- =============================================
IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('users') AND name = 'password_hash'
)
BEGIN
    ALTER TABLE users ADD password_hash VARCHAR(255) NULL;
    PRINT 'Coluna password_hash adicionada.';
END
GO

-- =============================================
-- VIEW: estatísticas admin
-- =============================================
IF EXISTS (SELECT * FROM sys.views WHERE name = 'vw_admin_stats')
    DROP VIEW vw_admin_stats;
GO

CREATE VIEW vw_admin_stats AS
SELECT
    (SELECT COUNT(*) FROM users)                                                    AS total_users,
    (SELECT COUNT(*) FROM destinations)                                             AS total_destinations,
    (SELECT COUNT(*) FROM packages WHERE available = 1)                             AS total_packages,
    (SELECT COUNT(*) FROM bookings)                                                 AS total_bookings,
    (SELECT COUNT(*) FROM bookings WHERE status = 'pending')                        AS pending_bookings,
    (SELECT COUNT(*) FROM bookings WHERE status = 'confirmed')                      AS confirmed_bookings,
    (SELECT ISNULL(SUM(total_price), 0) FROM bookings WHERE status = 'confirmed')   AS total_revenue;
GO

-- =============================================
-- STORED PROCEDURE: criar reserva
-- =============================================
IF EXISTS (SELECT * FROM sys.procedures WHERE name = 'sp_create_booking')
    DROP PROCEDURE sp_create_booking;
GO

CREATE PROCEDURE sp_create_booking
    @id               VARCHAR(50),
    @user_id          VARCHAR(50),
    @user_name        VARCHAR(255),
    @user_email       VARCHAR(255),
    @user_phone       VARCHAR(50),
    @destination_id   VARCHAR(50)   = NULL,
    @destination_name VARCHAR(255)  = NULL,
    @package_id       VARCHAR(50)   = NULL,
    @package_name     VARCHAR(255)  = NULL,
    @travel_date      DATE,
    @total_price      DECIMAL(10,2),
    @transport_method VARCHAR(50)   = NULL,
    @payment_method   VARCHAR(50)   = NULL
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO bookings (
        id, user_id, user_name, user_email, user_phone,
        destination_id, destination_name, package_id, package_name,
        travel_date, total_price, transport_method, payment_method
    ) VALUES (
        @id, @user_id, @user_name, @user_email, @user_phone,
        @destination_id, @destination_name, @package_id, @package_name,
        @travel_date, @total_price, @transport_method, @payment_method
    );
    SELECT * FROM bookings WHERE id = @id;
END;
GO

-- =============================================
-- TRIGGERS
-- =============================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'trg_destinations_update')
    DROP TRIGGER trg_destinations_update;
GO

CREATE TRIGGER trg_destinations_update
ON destinations AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE destinations
    SET updated_at = GETDATE()
    FROM destinations d INNER JOIN inserted i ON d.id = i.id;
END;
GO

IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'trg_packages_update')
    DROP TRIGGER trg_packages_update;
GO

CREATE TRIGGER trg_packages_update
ON packages AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE packages
    SET updated_at = GETDATE()
    FROM packages p INNER JOIN inserted i ON p.id = i.id;
END;
GO

-- =============================================
PRINT '';
PRINT '========================================';
PRINT 'Schema criado/atualizado com sucesso!';
PRINT 'Tabelas: users, user_sessions,';
PRINT '         destinations, destination_images,';
PRINT '         destination_amenities, packages,';
PRINT '         package_includes, promotions,';
PRINT '         transports, bookings,';
PRINT '         booking_passengers, favorites';
PRINT '========================================';
GO
