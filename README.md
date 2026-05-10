# effect-vercel-ai-demo

Minimal repro showing that passing an Effect `Schema.Class` directly to
`Schema.standardSchemaV1` **fails** when handed to the [Vercel AI SDK
v6](https://ai-sdk.dev) `generateObject` call, while the equivalent
`Schema.Struct(Class.fields)` form **works**.

## What this demonstrates

[src/index.ts](src/index.ts) defines a class-based schema:

```ts
class BettyReviewResult extends Schema.Class<BettyReviewResult>("BettyReviewResult")({
  rating: Schema.Number.pipe(Schema.between(1, 5)),
  summary: Schema.String,
  highlights: Schema.Array(Schema.String),
  recommended: Schema.Boolean,
}) {}
```

Two ways to feed it to `generateObject`:

```ts
// ✅ Works — wraps the class fields in a plain Struct first
schema: Schema.standardSchemaV1(Schema.Struct(BettyReviewResult.fields))

// ❌ Fails — passing the class directly
schema: Schema.standardSchemaV1(BettyReviewResult)
```

The file is currently set to the failing variant so you can reproduce the
error. Toggle the commented lines to see the working version.

### Symptom

With the class-direct variant, the OpenAI API rejects the request and the SDK
surfaces a **400 Bad Request**. The class-based schema produces a JSON Schema
shape that the API will not accept; wrapping the fields in `Schema.Struct`
emits a shape it does.

## Requirements

- [Nix](https://nixos.org/download) with flakes enabled
- [direnv](https://direnv.net) (optional but recommended)
- An OpenAI API key

Node, corepack and pnpm are all provided by the Nix devShell — no global
installs needed.

## Setup

1. Drop your key in a `.env` file at the project root:

   ```sh
   echo 'OPENAI_API_KEY=sk-...' > .env
   ```

   `.envrc` already contains `use dotenv_if_exists`, so direnv will load it
   automatically.

2. Activate the dev environment:

   ```sh
   direnv allow .
   ```

   Or, without direnv:

   ```sh
   nix develop
   ```

3. Install dependencies:

   ```sh
   pnpm install
   ```

## Reproduce

```sh
pnpm start
```

With the class-direct variant active, the call fails with a **400** from the
OpenAI API. Swap to the `Schema.Struct(BettyReviewResult.fields)` line and it
succeeds, printing a JSON object matching the schema.

## Scripts

- `pnpm start` — run `src/index.ts` with tsx
- `pnpm typecheck` — run `tsc --noEmit`
- `pnpm build` — emit JS to `dist/`
