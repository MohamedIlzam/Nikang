-- Development-only fictional seed data (loaded ONLY under spring.profiles.active=local)

INSERT INTO users (id, oidc_subject, display_name, home_town_code, role_label, is_verified) VALUES
    ('11111111-1111-1111-1111-111111111101', 'dev-sub-tharindu', 'Tharindu M.', 'kandy', 'University student', TRUE),
    ('11111111-1111-1111-1111-111111111102', 'dev-sub-dilani',   'Dilani W.',   'peradeniya', 'Local family member', TRUE),
    ('11111111-1111-1111-1111-111111111103', 'dev-sub-achini',   'Achini P.',   'colombo', 'Software engineer', TRUE)
ON CONFLICT (oidc_subject) DO NOTHING;

INSERT INTO listings (
    id, giver_id, title, summary, description, category_code, condition, status,
    is_urgent, deadline_at, town_code, public_point, handover_spot, pickup_notes
) VALUES
    (
        '22222222-2222-2222-2222-222222222201',
        '11111111-1111-1111-1111-111111111101',
        '12" Electric Table Fan (3-Speed)',
        'Good condition · Moving out tomorrow',
        'Reliable 12-inch table fan with three speed settings and working oscillation. Cleaned and tested before listing.',
        'electronics', 'GOOD', 'AVAILABLE', TRUE, NOW() + INTERVAL '8 hours',
        'kandy',
        ST_SetSRID(ST_MakePoint(80.6337, 7.2906), 4326)::geography,
        'Katugastota bus stand junction',
        'Available today between 4:00 PM and 8:00 PM.'
    ),
    (
        '22222222-2222-2222-2222-222222222202',
        '11111111-1111-1111-1111-111111111102',
        'Wooden Study Table with Drawer',
        'Sturdy teak · Minor surface scratches',
        'Solid teak study desk with one smooth-sliding drawer. Best collected by tuk-tuk or small van.',
        'furniture', 'GOOD', 'AVAILABLE', TRUE, NOW() + INTERVAL '36 hours',
        'peradeniya',
        ST_SetSRID(ST_MakePoint(80.5938, 7.2699), 4326)::geography,
        'Peradeniya Galaha Road lane entrance',
        'Ground-floor pickup; please bring someone to help load.'
    ),
    (
        '22222222-2222-2222-2222-222222222203',
        '11111111-1111-1111-1111-111111111103',
        'Used Dell 22" IPS Monitor',
        'Good · VGA & HDMI included',
        'Clean 22-inch Dell IPS monitor with crisp colours, no dead pixels, and adjustable stand.',
        'computers', 'GOOD', 'AVAILABLE', FALSE, NULL,
        'colombo',
        ST_SetSRID(ST_MakePoint(79.8612, 6.9271), 4326)::geography,
        'Havelock Town public parking entrance',
        'Available weekday evenings.'
    )
ON CONFLICT (id) DO NOTHING;
