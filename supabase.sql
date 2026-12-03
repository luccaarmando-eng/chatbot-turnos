-- Esquema de base de datos del chatbot de turnos (Supabase / PostgreSQL)
create table if not exists usuarios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  email text unique not null,
  telefono text,
  created_at timestamptz not null default now()
);

create table if not exists turnos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid references usuarios(id) on delete set null,
  nombre text not null,
  email text,
  motivo text,
  fecha_hora timestamptz not null,
  duracion_min int not null default 30,
  estado text not null default 'confirmado' check (estado in ('confirmado','cancelado')),
  google_event_id text,
  created_at timestamptz not null default now()
);

-- Evita doble reserva del mismo horario
create unique index if not exists turnos_fecha_unica on turnos (fecha_hora) where estado = 'confirmado';

-- Seguridad: RLS activado y sin políticas públicas.
-- Solo Make (con la service_role key, guardada en Make) puede leer/escribir.
alter table usuarios enable row level security;
alter table turnos enable row level security;
