create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- First account to sign up becomes the shop admin.
create or replace function public.handle_new_user_role()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created_role after insert on auth.users for each row execute function public.handle_new_user_role();

create table public.products (
  slug text primary key,
  name text not null,
  price numeric not null default 0,
  category text not null,
  subcategory text not null default '',
  material text not null default '',
  image_url text not null default '',
  description text not null default '',
  is_new boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Public reads active products" on public.products for select to anon using (active);
create policy "Users read products" on public.products for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert products" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update products" on public.products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.wishlists (
  user_id uuid not null,
  product_slug text not null references public.products(slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_slug)
);
create index wishlists_product_idx on public.wishlists(product_slug);
grant select, insert, delete on public.wishlists to authenticated;
grant all on public.wishlists to service_role;
alter table public.wishlists enable row level security;
create policy "Own wishlist read" on public.wishlists for select to authenticated using (user_id = (select auth.uid()));
create policy "Own wishlist add" on public.wishlists for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Own wishlist remove" on public.wishlists for delete to authenticated using (user_id = (select auth.uid()));

create table public.orders (
  id text primary key,
  user_id uuid,
  name text not null,
  phone text not null,
  city text not null,
  address text not null,
  notes text not null default '',
  items jsonb not null,
  total numeric not null,
  payment text not null default 'cash_on_delivery',
  status text not null default 'new',
  created_at timestamptz not null default now()
);
create index orders_user_idx on public.orders(user_id, created_at desc);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Own or admin read orders" on public.orders for select to authenticated using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin update orders" on public.orders for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.site_settings (
  key text primary key,
  value text not null default ''
);
grant select on public.site_settings to anon;
grant select, update, insert on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public read settings" on public.site_settings for select to anon using (true);
create policy "Auth read settings" on public.site_settings for select to authenticated using (true);
create policy "Admin update settings" on public.site_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin insert settings" on public.site_settings for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));

insert into public.site_settings (key, value) values ('announcement', 'New Collection Now Available · Cash on Delivery Nationwide');

insert into public.products (slug, name, price, category, subcategory, material, image_url, description, is_new) values
('lumiere-solitaire','Lumière Solitaire Ring',2450,'bridal','Engagement Rings','18K Yellow Gold · Diamond','/__l5e/assets-v1/11d2cd88-d882-4bac-a64c-fdfbe3754a36/ring.jpg','A single brilliant diamond held aloft in a slender band of 18K gold — the purest expression of a promise.',true),
('aurore-pendant','Aurore Diamond Pendant',890,'women','Necklaces','18K Yellow Gold · Diamond','/__l5e/assets-v1/01bd2971-fad7-4f2b-8de6-987cd2cded58/necklace.jpg','A whisper-fine chain carrying a luminous diamond, designed to be worn every day and treasured for a lifetime.',true),
('eternelle-bangle','Éternelle Bangle',1650,'women','Bangles','18K Yellow Gold · Diamonds','/__l5e/assets-v1/1f784d9f-161f-4bbd-85c5-864db20dd2ec/bracelet.jpg','A sculpted bangle set with a constellation of diamonds, catching light with every movement.',false),
('celeste-drops','Céleste Drop Earrings',1180,'women','Earrings','18K Yellow Gold · Diamonds','/__l5e/assets-v1/c12093bf-11b0-4915-a924-d7331918d482/earrings.jpg','Graceful drops of gold and diamond that frame the face with quiet radiance.',true),
('petit-ange-bracelet','Petit Ange Name Bracelet',320,'kids','Name Bracelets','18K Yellow Gold','/__l5e/assets-v1/b1e92234-200b-4c39-a86d-88a348899fbc/baby.jpg','A delicate name bracelet for the littlest ones, personalised by hand — a first heirloom.',false),
('heritage-signet','Héritage Signet Ring',1350,'men','Signet Rings','21K Yellow Gold','/__l5e/assets-v1/b2698ed5-21fc-4f47-a7ea-28b2b7027994/men.jpg','A bold signet in solid gold, ready to carry your initials or family crest.',false),
('union-bands','Union Wedding Bands',1900,'bridal','Wedding Bands','18K Yellow Gold · Pair','/__l5e/assets-v1/71fb8b05-178e-49fa-b5a8-49f08f3a6606/bridal.jpg','A matching pair of polished wedding bands, crafted to be worn side by side forever.',false);