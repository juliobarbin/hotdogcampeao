# Hot Dog Campeão — Cardápio Digital

Site público de cardápio + painel admin (Next.js 15 + Supabase). Pedidos fecham no WhatsApp; o Supabase só gerencia o conteúdo do cardápio.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS + Framer Motion
- Supabase: Postgres, Auth (e-mail/senha), Storage (`product-images`), RLS
- Deploy: GitHub → Vercel

## Estrutura

```
supabase/schema.sql          # tabelas, RLS, storage, seed
src/app/page.tsx             # área pública (force-dynamic)
src/app/admin/               # login + CRUD (noindex)
src/components/public/       # UI do site
src/components/admin/        # UI do painel
src/lib/supabase/            # clients SSR / browser / middleware
public/placeholders/         # SVGs livres — trocar pelas fotos reais
```

## Variáveis de ambiente

Copie `.env.example` → `.env.local` (local) e configure o mesmo no Vercel:

| Variável | Onde pegar |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL do site (ex: `https://hotdogcampeao.vercel.app`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → `anon` `public` |
| `NEXT_PUBLIC_WHATSAPP_PRIMARY` | `5583991120532` (Suelio) |
| `NEXT_PUBLIC_WHATSAPP_SECONDARY` | `5583991596905` (Helio) |

**Não use `service_role` neste projeto.** Escrita do admin = sessão autenticada + RLS.

## Passo a passo — Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Abra **SQL Editor** → New query → cole e rode `supabase/schema.sql` (cria tabelas, policies, bucket e seed).
3. Confirme em **Table Editor** as categorias/produtos e em **Storage** o bucket `product-images` (público).
4. **Authentication → Users → Add user** — crie o primeiro admin (e-mail + senha). Marque “Auto Confirm User” se disponível.
5. Em **Authentication → URL Configuration**, adicione a URL do site (local e produção) em Redirect URLs, ex:
   - `http://localhost:3000/auth/callback`
   - `https://SEU_DOMINIO/auth/callback`

### Teste rápido de RLS (anônimo)

No SQL Editor (ou via REST com só a `anon` key):

- `select` em `products` deve retornar **somente** `active = true`.
- `insert`/`update`/`delete` sem login deve **falhar**.

## Passo a passo — local

```bash
cp .env.example .env.local
# preencha as vars
npm install
npm run dev
```

- Site: http://localhost:3000  
- Admin: http://localhost:3000/admin/login  

## Passo a passo — GitHub + Vercel

1. Crie um repositório no GitHub e faça push deste projeto (não versionar `.env.local` nem a `service_role`).
2. Em [vercel.com](https://vercel.com) → Add New Project → importe o repo.
3. Em **Environment Variables**, cadastre as mesmas do `.env.example`.
4. Deploy. Depois do primeiro deploy, atualize `NEXT_PUBLIC_SITE_URL` para a URL real (ou domínio custom) e faça redeploy.
5. No Supabase, liberar a URL de produção nas Redirect URLs.

## Uso do admin (celular ok)

1. Login em `/admin/login`
2. **Categorias** — criar / renomear / reordenar / excluir
3. **Produtos** — criar / editar preço / upload de foto / ocultar (soft delete) / excluir
4. Alterações aparecem na home **sem rebuild** (`force-dynamic` + `revalidatePath`)

## Contatos do negócio

- WhatsApp Suelio: (83) 99112-0532  
- WhatsApp Helio: (83) 99159-6905  
- Instagram: [@hot_dog_campeao](https://www.instagram.com/hot_dog_campeao/)  
- Endereço: Av. Assis Chateaubriand, 2550 — Campina Grande, PB  

## Observações

- **Refrigerante 500ml** veio no seed como `active = false` (preço a confirmar).
- Placeholders em `/public/placeholders/` são livres; substitua pelas fotos reais via admin.
- `/admin` está em `robots.txt` + `noindex`.
