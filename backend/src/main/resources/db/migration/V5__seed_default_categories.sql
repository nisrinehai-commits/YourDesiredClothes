INSERT INTO category (name, required_measurements) VALUES
    ('Hauts', '["longueur","épaules","poitrine","manches"]'::jsonb),
    ('Bas', '["longueur","taille","hanches","entrejambe"]'::jsonb),
    ('Robes', '["longueur","épaules","poitrine","taille","hanches"]'::jsonb),
    ('Vestes', '["longueur","épaules","poitrine","manches"]'::jsonb),
    ('Chaussures', '["longueur_pied"]'::jsonb),
    ('Accessoires', '[]'::jsonb);
