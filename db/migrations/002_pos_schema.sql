CREATE TABLE customers (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  phone       text        NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 30),
  document    text        NOT NULL UNIQUE CHECK (char_length(document) BETWEEN 4 AND 30),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id          integer        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  barcode     text           NOT NULL UNIQUE CHECK (char_length(barcode) BETWEEN 4 AND 64),
  name        text           NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  price       numeric(10, 2) NOT NULL CHECK (price > 0),
  stock       integer        NOT NULL DEFAULT 0 CHECK (stock >= 0),
  details     text           NOT NULL DEFAULT '' CHECK (char_length(details) <= 300),
  image_url   text           NOT NULL DEFAULT '',
  created_at  timestamptz    NOT NULL DEFAULT now()
);

CREATE TABLE sales (
  id          integer        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id integer        REFERENCES customers(id) ON DELETE SET NULL,
  total       numeric(10, 2) NOT NULL CHECK (total >= 0),
  created_at  timestamptz    NOT NULL DEFAULT now()
);

CREATE TABLE sale_items (
  id          integer        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sale_id     integer        NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id  integer        NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity    integer        NOT NULL CHECK (quantity > 0),
  unit_price  numeric(10, 2) NOT NULL CHECK (unit_price > 0),
  subtotal    numeric(10, 2) NOT NULL CHECK (subtotal >= 0),
  UNIQUE (sale_id, product_id)
);

CREATE TABLE inventory_logs (
  id            integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id    integer     NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  movement_type text        NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment')),
  quantity      integer     NOT NULL CHECK (quantity > 0),
  created_at    timestamptz NOT NULL DEFAULT now()
);
