-- Reference seed data: Nikang categories & Sri Lankan towns (WGS84 lon, lat)

INSERT INTO categories (code, icon, featured, sort_order) VALUES
    ('electronics', 'devices', TRUE, 1),
    ('computers',   'computer', TRUE, 2),
    ('furniture',   'chair', TRUE, 3),
    ('books',       'menu_book', TRUE, 4),
    ('kitchen',     'kitchen', TRUE, 5),
    ('sports',      'pedal_bike', TRUE, 6),
    ('repairable',  'build', TRUE, 7),
    ('baby',        'child_care', FALSE, 8),
    ('clothing',    'checkroom', FALSE, 9),
    ('garden',      'potted_plant', FALSE, 10),
    ('tools',       'handyman', FALSE, 11),
    ('medical',     'medical_services', FALSE, 12),
    ('stationery',  'edit', FALSE, 13)
ON CONFLICT (code) DO NOTHING;

INSERT INTO towns (code, name, district, location) VALUES
    ('kandy',      'Kandy',      'Kandy',      ST_SetSRID(ST_MakePoint(80.6337, 7.2906), 4326)::geography),
    ('colombo',    'Colombo',    'Colombo',    ST_SetSRID(ST_MakePoint(79.8612, 6.9271), 4326)::geography),
    ('peradeniya', 'Peradeniya', 'Kandy',      ST_SetSRID(ST_MakePoint(80.5938, 7.2699), 4326)::geography),
    ('malabe',     'Malabe',     'Colombo',    ST_SetSRID(ST_MakePoint(79.9696, 6.9061), 4326)::geography),
    ('wattegama',  'Wattegama',  'Kandy',      ST_SetSRID(ST_MakePoint(80.6833, 7.3500), 4326)::geography),
    ('gampaha',    'Gampaha',    'Gampaha',    ST_SetSRID(ST_MakePoint(80.0144, 7.0873), 4326)::geography),
    ('galle',      'Galle',      'Galle',      ST_SetSRID(ST_MakePoint(80.2210, 6.0535), 4326)::geography),
    ('jaffna',     'Jaffna',     'Jaffna',     ST_SetSRID(ST_MakePoint(80.0255, 9.6615), 4326)::geography),
    ('kurunegala', 'Kurunegala', 'Kurunegala', ST_SetSRID(ST_MakePoint(80.3623, 7.4863), 4326)::geography)
ON CONFLICT (code) DO NOTHING;
