-- Tables exactly as the requirements describe them (docs/spec/requirements.docx).
CREATE TABLE IF NOT EXISTS public.r1022 (
  p00 VARCHAR(11) NOT NULL,
  p01 VARCHAR(500),
  utv VARCHAR(1) DEFAULT '0' NOT NULL,
  p02 VARCHAR(500),
  sp  VARCHAR(1) DEFAULT '0',
  CONSTRAINT r1022_pkey PRIMARY KEY (p00)
);

CREATE SCHEMA IF NOT EXISTS minzdrav;

CREATE TABLE IF NOT EXISTS minzdrav.mpe1gem (
  id          SERIAL PRIMARY KEY,
  npp         INTEGER,
  r1022       VARCHAR(11) NOT NULL REFERENCES public.r1022 (p00) ON UPDATE CASCADE ON DELETE CASCADE,
  naim_org    VARCHAR(1000) NOT NULL,
  adr_fact    VARCHAR(1000),
  inn         VARCHAR(10),
  plazma_max  NUMERIC(17, 6),
  plazma_cena NUMERIC(17, 6),
  erm_max     NUMERIC(17, 6),
  erm_cena    NUMERIC(17, 6),
  immg_max    NUMERIC(17, 6),
  immg_cena   NUMERIC(17, 6),
  alb_max     NUMERIC(17, 6),
  alb_cena    NUMERIC(17, 6)
);

CREATE INDEX IF NOT EXISTS mpe1gem_r1022_idx ON minzdrav.mpe1gem (r1022, npp);
