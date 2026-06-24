-- =============================================
-- ZENYATLAS - DADOS INICIAIS (SEED)
-- Execute APÓS o schema_sqlserver.sql
-- =============================================

USE zenyatlas_db;
GO

-- Limpar dados existentes (ordem correta por FK)
DELETE FROM booking_passengers;
DELETE FROM favorites;
DELETE FROM bookings;
DELETE FROM package_includes;
DELETE FROM packages;
DELETE FROM destination_amenities;
DELETE FROM destination_images;
DELETE FROM destinations;
DELETE FROM promotions;
DELETE FROM transports;
GO

-- =============================================
-- DESTINOS
-- =============================================
INSERT INTO destinations (id, name, description, city, country, latitude, longitude, category, price_range, rating)
VALUES
('dest-001', 'Paris', 'A Cidade Luz encanta com sua arquitetura deslumbrante, gastronomia refinada e arte incomparável. Da Torre Eiffel ao Louvre, cada esquina conta uma história.', 'Paris', 'França', 48.8566, 2.3522, 'city', 'luxury', 4.8),
('dest-002', 'Rio de Janeiro', 'A Cidade Maravilhosa com praias deslumbrantes, o Cristo Redentor e cultura vibrante. Rio é pura energia e alegria em cada momento.', 'Rio de Janeiro', 'Brasil', -22.9068, -43.1729, 'beach', 'moderate', 4.7),
('dest-003', 'Tokyo', 'Metrópole moderna que mescla tradição milenar com tecnologia de ponta. Templos, eletrônicos, gastronomia e uma cultura única.', 'Tokyo', 'Japão', 35.6762, 139.6503, 'city', 'luxury', 4.9),
('dest-004', 'Machu Picchu', 'A cidade perdida dos Incas, encravada nas montanhas dos Andes peruanos. Um dos sítios arqueológicos mais impressionantes do mundo.', 'Aguas Calientes', 'Peru', -13.1631, -72.5450, 'historic', 'moderate', 4.9),
('dest-005', 'Maldivas', 'Paraíso tropical com águas cristalinas, bangalôs sobre o mar e recifes de coral incríveis. O destino perfeito para relaxar.', 'Malé', 'Maldivas', 4.1755, 73.5093, 'beach', 'luxury', 5.0),
('dest-006', 'Patagônia', 'Paisagens selvagens de tirar o fôlego entre Argentina e Chile. Torres del Paine, glaciares e vida selvagem abundante.', 'El Calafate', 'Argentina', -50.3402, -72.2648, 'adventure', 'moderate', 4.8),
('dest-007', 'Barcelona', 'Ciudad de Gaudí, playas mediterrâneas e uma vida noturna vibrante. Arte, arquitetura e gastronomia se fundem nessa cidade única.', 'Barcelona', 'Espanha', 41.3851, 2.1734, 'city', 'moderate', 4.7),
('dest-008', 'Safari Kenya', 'O coração da África selvagem. Leões, elefantes, girafas em seu habitat natural no Masai Mara e Serengeti.', 'Nairobi', 'Quênia', -1.2921, 36.8219, 'adventure', 'luxury', 4.8);
GO

-- IMAGENS DOS DESTINOS
INSERT INTO destination_images (destination_id, image_url, display_order) VALUES
('dest-001', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800', 0),
('dest-001', 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800', 1),
('dest-002', 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800', 0),
('dest-002', 'https://images.unsplash.com/photo-1544989164-31f14d39b9f7?w=800', 1),
('dest-003', 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800', 0),
('dest-003', 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=800', 1),
('dest-004', 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800', 0),
('dest-005', 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800', 0),
('dest-006', 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800', 0),
('dest-007', 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800', 0),
('dest-008', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800', 0);
GO

-- AMENIDADES DOS DESTINOS
INSERT INTO destination_amenities (destination_id, amenity_name) VALUES
('dest-001', 'WiFi'), ('dest-001', 'Guia Turístico'), ('dest-001', 'Transporte'),
('dest-002', 'Praia'), ('dest-002', 'Aventura'), ('dest-002', 'Cultura'),
('dest-003', 'Cultura'), ('dest-003', 'Gastronomia'), ('dest-003', 'Tecnologia'),
('dest-004', 'Guia Turístico'), ('dest-004', 'Trilhas'), ('dest-004', 'Fotografia'),
('dest-005', 'Snorkeling'), ('dest-005', 'Spa'), ('dest-005', 'All-Inclusive'),
('dest-006', 'Trekking'), ('dest-006', 'Vida Selvagem'), ('dest-006', 'Camping'),
('dest-007', 'Cultura'), ('dest-007', 'Gastronomia'), ('dest-007', 'Praia'),
('dest-008', 'Safari'), ('dest-008', 'Fotografia'), ('dest-008', 'Natureza');
GO

-- =============================================
-- PACOTES
-- =============================================
INSERT INTO packages (id, name, description, destination_id, destination_name, duration_days, duration_nights, price, category, available)
VALUES
('pkg-001', 'Paris Romântico - 7 Dias', 'Explore a cidade do amor com passeios pela Torre Eiffel, Louvre, Montmartre e muito mais. Hotel boutique no coração de Paris.', 'dest-001', 'Paris', 7, 6, 4500.00, 'premium', 1),
('pkg-002', 'Rio Completo - 5 Dias', 'Cristo Redentor, Pão de Açúcar, praias de Copacabana e Ipanema, e muito samba! Um mergulho na cultura carioca.', 'dest-002', 'Rio de Janeiro', 5, 4, 2500.00, 'standard', 1),
('pkg-003', 'Tokyo & Kyoto - 10 Dias', 'O melhor do Japão moderno e tradicional. Tokyo, Kyoto, Nara, Osaka e gastronomia autêntica japonesa.', 'dest-003', 'Tokyo', 10, 9, 7800.00, 'premium', 1),
('pkg-004', 'Machu Picchu Aventura - 6 Dias', 'Trilha Inca, Machu Picchu ao nascer do sol, Cusco e o Vale Sagrado dos Incas. Uma experiência inesquecível.', 'dest-004', 'Machu Picchu', 6, 5, 3200.00, 'standard', 1),
('pkg-005', 'Maldivas Luxo - 7 Dias', 'Bangalô sobre a água, mergulho nos recifes de coral, spa de luxo e gastronomia internacional. O paraíso definitivo.', 'dest-005', 'Maldivas', 7, 6, 12000.00, 'luxury', 1),
('pkg-006', 'Safari Kenya - 8 Dias', 'Grande Migração no Masai Mara, Parque Nacional Amboseli com vista para o Kilimanjaro, e cultura Maasai autêntica.', 'dest-008', 'Safari Kenya', 8, 7, 9500.00, 'luxury', 1);
GO

-- INCLUSOS NOS PACOTES
INSERT INTO package_includes (package_id, item_name) VALUES
('pkg-001', 'Hotel 4 estrelas no centro'), ('pkg-001', 'Café da manhã incluído'), ('pkg-001', 'Passeios guiados em português'), ('pkg-001', 'Transfer aeroporto'),
('pkg-002', 'Hotel 3 estrelas'), ('pkg-002', 'Traslados'), ('pkg-002', 'City tour completo'), ('pkg-002', 'Passeio de bondinho'),
('pkg-003', 'Hotel 4 estrelas em Tokyo e Kyoto'), ('pkg-003', 'Passes de trem (JR Pass)'), ('pkg-003', 'Guia bilíngue'), ('pkg-003', 'Aula de culinária japonesa'),
('pkg-004', 'Hotel em Cusco'), ('pkg-004', 'Ingresso Machu Picchu'), ('pkg-004', 'Guia especializado'), ('pkg-004', 'Transporte local'),
('pkg-005', 'Bangalô sobre água'), ('pkg-005', 'All-inclusive'), ('pkg-005', 'Mergulho e snorkeling'), ('pkg-005', 'Transfer de hidro avião'),
('pkg-006', 'Lodge de safari'), ('pkg-006', 'Safaris diários'), ('pkg-006', 'Todas as refeições'), ('pkg-006', 'Guia naturalista');
GO

-- =============================================
-- PROMOÇÕES
-- =============================================
INSERT INTO promotions (id, title, description, discount_percentage, original_price, promotional_price, image_url, start_date, end_date, active)
VALUES
('promo-001', 'Super Promoção Rio de Janeiro', 'Pacote completo com hotel e passeios pelos pontos turísticos mais famosos', 40.0, 2500.00, 1500.00, 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800', '2026-01-01', '2026-12-31', 1),
('promo-002', 'Black Friday Paris', '7 dias em Paris com passagens aéreas inclusas e hotel boutique', 50.0, 8000.00, 4000.00, 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800', '2026-01-01', '2026-12-31', 1),
('promo-003', 'Promoção Relâmpago Caribe', 'Resort all-inclusive no Caribe com praia privativa e esportes aquáticos', 35.0, 6500.00, 4225.00, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', '2026-01-01', '2026-12-31', 1);
GO

-- =============================================
-- TRANSPORTES
-- =============================================
INSERT INTO transports (id, origin, destination, transport_type, price, duration, available_seats)
VALUES
('trans-001', 'São Paulo', 'Paris', 'flight', 3500.00, '12h', 50),
('trans-002', 'São Paulo', 'Rio de Janeiro', 'bus', 150.00, '6h', 40),
('trans-003', 'São Paulo', 'Rio de Janeiro', 'flight', 350.00, '1h', 120),
('trans-004', 'São Paulo', 'Tokyo', 'flight', 5200.00, '26h', 80),
('trans-005', 'Rio de Janeiro', 'Paris', 'flight', 3800.00, '11h', 60),
('trans-006', 'São Paulo', 'Buenos Aires', 'flight', 800.00, '3h', 90);
GO

PRINT 'Dados iniciais inseridos com sucesso!';
PRINT '8 destinos, 6 pacotes, 3 promoções, 6 transportes';
GO
