-- Dedicated shop database. Only the Worker has write access.
CREATE TABLE IF NOT EXISTS ry_import (id INTEGER PRIMARY KEY CHECK (id=1), state TEXT NOT NULL, source TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS user_roles (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','user')), UNIQUE(user_id,role)
);
CREATE TABLE IF NOT EXISTS categories (
 id TEXT PRIMARY KEY, label TEXT NOT NULL, blurb TEXT NOT NULL, image TEXT NOT NULL,
 subs TEXT NOT NULL CHECK(json_valid(subs)), position INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS products (
 slug TEXT PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL CHECK(price>=0),
 category TEXT NOT NULL REFERENCES categories(id), subcategory TEXT NOT NULL,
 material TEXT NOT NULL, image_url TEXT NOT NULL, description TEXT NOT NULL,
 is_new INTEGER NOT NULL CHECK(is_new IN (0,1)), active INTEGER NOT NULL CHECK(active IN (0,1)),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS products_date ON products(active,created_at DESC,slug);
CREATE TABLE IF NOT EXISTS wishlists (
 user_id TEXT NOT NULL, product_slug TEXT NOT NULL REFERENCES products(slug) ON DELETE CASCADE,
 created_at TEXT NOT NULL, PRIMARY KEY(user_id,product_slug)
);
CREATE INDEX IF NOT EXISTS wishlist_slug ON wishlists(product_slug);
CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, user_id TEXT, name TEXT NOT NULL, phone TEXT NOT NULL,
 city TEXT NOT NULL, address TEXT NOT NULL, notes TEXT NOT NULL,
 items TEXT NOT NULL CHECK(json_valid(items)), total REAL NOT NULL,
 payment TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_date ON orders(created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS orders_by_customer ON orders(user_id,created_at DESC,id DESC);
CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
-- One cursor per authorized import. Completed scopes are never replayed.
CREATE TABLE IF NOT EXISTS ry_backfill (
 scope TEXT PRIMARY KEY, position INTEGER NOT NULL DEFAULT 0,
 done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0,1)),
 started TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ry_sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS ry_attempts (bucket TEXT PRIMARY KEY, window_id INTEGER NOT NULL, attempts INTEGER NOT NULL);
