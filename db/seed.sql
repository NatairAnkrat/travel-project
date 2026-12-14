-- Reference / system seed data that the services expect at runtime but that
-- schema.sql does not populate. Postgres runs every *.sql in
-- /docker-entrypoint-initdb.d once, in alphabetical order, on first init — so
-- this file is mounted as 02-seed.sql (after 01-schema.sql). Guards make it
-- safe to re-run manually against an existing DB too.

-- Languages (auth-service reference dropdown on the registration form)
INSERT INTO languages (id, code, name) VALUES
  (gen_random_uuid(), 'en', 'English'),
  (gen_random_uuid(), 'ru', 'Russian'),
  (gen_random_uuid(), 'de', 'German'),
  (gen_random_uuid(), 'fr', 'French'),
  (gen_random_uuid(), 'es', 'Spanish')
ON CONFLICT (code) DO NOTHING;

-- Currencies (auth-service reference dropdown on the registration form)
INSERT INTO currencies (id, code, name, symbol) VALUES
  (gen_random_uuid(), 'EUR', 'Euro', '€'),
  (gen_random_uuid(), 'USD', 'US Dollar', '$'),
  (gen_random_uuid(), 'RUB', 'Russian Ruble', '₽'),
  (gen_random_uuid(), 'GBP', 'Pound Sterling', '£')
ON CONFLICT (code) DO NOTHING;

-- Group roles (group-service needs 'owner' + 'member' to create a group)
INSERT INTO group_roles (id, code, name, description) VALUES
  (gen_random_uuid(), 'owner',  'Owner',  'Group creator with full control'),
  (gen_random_uuid(), 'member', 'Member', 'Regular group member')
ON CONFLICT (code) DO NOTHING;

-- Countries (parents for cities)
INSERT INTO countries (id, name, iso2, iso3) VALUES
  (gen_random_uuid(), 'Germany',        'DE', 'DEU'),
  (gen_random_uuid(), 'France',         'FR', 'FRA'),
  (gen_random_uuid(), 'United Kingdom', 'GB', 'GBR'),
  (gen_random_uuid(), 'Spain',          'ES', 'ESP'),
  (gen_random_uuid(), 'United States',  'US', 'USA')
ON CONFLICT (iso2) DO NOTHING;

-- Cities: destination Berlin + a few common origins for the city autocomplete
-- (travel-service /api/v1/cities). No unique key on cities, so guard by NOT EXISTS.
INSERT INTO cities (id, country_id, name, latitude, longitude, timezone)
SELECT gen_random_uuid(), c.id, v.name, v.lat, v.lon, v.tz
FROM (VALUES
  ('Berlin', 'DE', 52.5200000::numeric, 13.4050000::numeric, 'Europe/Berlin'),
  ('Munich', 'DE', 48.1351000::numeric, 11.5820000::numeric, 'Europe/Berlin'),
  ('Paris',  'FR', 48.8566000::numeric,  2.3522000::numeric, 'Europe/Paris'),
  ('London', 'GB', 51.5074000::numeric, -0.1278000::numeric, 'Europe/London'),
  ('Madrid', 'ES', 40.4168000::numeric, -3.7038000::numeric, 'Europe/Madrid')
) AS v(name, iso2, lat, lon, tz)
JOIN countries c ON c.iso2 = v.iso2
WHERE NOT EXISTS (
  SELECT 1 FROM cities x WHERE x.name = v.name AND x.country_id = c.id
);

-- Airports (needed for flight search; IATA code is unique)
INSERT INTO airports (id, city_id, iata_code, icao_code, name, latitude, longitude)
SELECT gen_random_uuid(), ci.id, v.iata, v.icao, v.aname, v.lat, v.lon
FROM (VALUES
  ('BER', 'EDDB', 'Berlin Brandenburg Airport',     'Berlin', 52.3667000::numeric, 13.5033000::numeric),
  ('MUC', 'EDDM', 'Munich Airport',                  'Munich', 48.3538000::numeric, 11.7861000::numeric),
  ('CDG', 'LFPG', 'Paris Charles de Gaulle Airport', 'Paris',  49.0097000::numeric,  2.5479000::numeric),
  ('LHR', 'EGLL', 'London Heathrow Airport',         'London', 51.4700000::numeric, -0.4543000::numeric),
  ('MAD', 'LEMD', 'Adolfo Suarez Madrid-Barajas',    'Madrid', 40.4936000::numeric, -3.5668000::numeric)
) AS v(iata, icao, aname, cityname, lat, lon)
JOIN cities ci ON ci.name = v.cityname
ON CONFLICT (iata_code) DO NOTHING;
