# Vu?ko ? Apartment Manager

Aplikacija za prijavu, unos i pregled rezervacija apartmana. Supabase Auth i Row Level Security ograni?avaju pristup rezervacijama na njihovog vlasnika.

## Lokalno pokretanje

Potrebni su Node.js 22.12 ili noviji i Bun. Instalirajte zavisnosti i kopirajte ?.env.example? u ?.env.local?.

~~~sh
bun install --frozen-lockfile
~~~

Za prijavu i rezervacije koristite vlastiti Supabase projekat. Za lokalnu bazu pokrenite Docker i [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started), pa iz korijena projekta pokrenite ?supabase start?. CLI primjenjuje migracije iz ?supabase/migrations/?. Za postoje?i Supabase projekat primijenite iste migracije redoslijedom iz foldera.

U ?.env.local? unesite ?VITE_SUPABASE_URL? i ?VITE_SUPABASE_PUBLISHABLE_KEY? iz vlastitog projekta. Za lokalnu bazu vrijednosti prikazuje ?supabase status?. Koristite samo javni klju? jer Vite ugra?uje ?VITE_? varijable u klijentski kod. U Supabase Auth postavite Site URL i dozvoljeni URL za preusmjeravanje na adresu koju prika?e Vite.

~~~sh
bun run dev --port 3000
~~~

Bez Supabase konfiguracije mo?ete otvoriti stranicu za prijavu. Prijava i rezervacije zahtijevaju pode?en Supabase.

## Provjere

~~~sh
bun run test
bun run build
~~~
