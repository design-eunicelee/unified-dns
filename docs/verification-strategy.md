# Verification strategy

Run `npm run verify:foundation`, `npm run build`, `npm run lint`, and `npm run design:check` after a Foundation change. The boundary check validates neutral configuration, required dependencies, the schema declaration, absence of prototype implementations, and common product-identity leakage.

The default `npm run dev` behavior is also a runtime check: it should render a neutral zero-project shell with an Add project affordance and no database traffic. A product compatibility check requires explicit local, browser-safe Supabase environment values and performs reads only.
