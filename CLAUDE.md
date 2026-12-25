# CLAUDE.md

React form library (`@abw/badger-form`) styled with Badger CSS. README.md is
the user-facing intro; the website under `website/` is the real documentation.

## State of the project

- Branch `ts` is the TypeScript port and is the 2.0.0 line. `master` is the old
  JavaScript 1.1.x line and has not had `ts` merged back into it.
- Published prereleases: `2.0.0-alpha-1`, `2.0.0-alpha-2` (npm tag `alpha`;
  `latest` is still 1.1.5). A prerelease needs `pnpm publish --tag alpha`.
- Breaking changes are acceptable before 2.0.0. Andy is the main user, and
  `badger-react-ui` (`~/badger/badger-react-ui`) is the main consumer.

## Release rules

- **Andy publishes. Never run `npm publish` or `pnpm publish`.** Commit or push
  only when asked.
- Pattern: commit the work, bump the version in `package.json`, run the full
  build (`pnpm run build`; plain `npm run` fails on `$npm_execpath`), commit
  "Version X.Y.Z", then commit the rebuilt `docs/` separately as "Docs build".
- Commits end with the `Co-Authored-By` line from the session's attribution
  reminder.
- `dist/` is git-ignored package output. `docs/` is committed build output for
  GitHub Pages: never edit it by hand, and expect `pnpm build:docs` to change
  it every time.

## Commands

    pnpm install
    pnpm dev             # docs site (vite --config vite.docs.js)
    pnpm exec vitest run # one-off test run; `pnpm test` is watch + UI + coverage
    pnpm typecheck       # tsc over lib, test and website (also checks the type tests)
    pnpm lint
    pnpm build           # build:css, build:lib, build:docs
    pnpm build:lib       # tsc, vite build, then vite build --config vite.zod.js

Run `pnpm typecheck`, `pnpm lint` and `pnpm exec vitest run` before committing.
All three are clean at the time of writing (202 tests, 5 skipped).

## Layout

- `lib/` the library. `index.ts` re-exports everything.
  - `Form.tsx`, `Field.tsx`, `Fields.tsx`, `Fieldset.tsx` public components.
  - `Form/Context.ts`, `Field/Context.ts` the models (see below), with
    `types.ts`, `defaults.ts` and the small UI pieces beside them.
  - `Input/` input types, registered by name in `Input/index.ts`
    (`addInputType()`).
  - `Control/` Submit, Reset, Cancel and combinations.
  - `Errors/` error adapters. `Submit/Response.ts` classifies a response.
  - `Typed.ts` `createForm()` and `defineFields()`.
  - `Zod.ts` the `@abw/badger-form/zod` entry point.
  - `Model.ts` `useModelState()` and `useStableFunctions()`. `Status.ts`,
    `Constants.ts`, `Utils.ts`, `types.ts` shared pieces.
- `test/` mirrors `lib/` by area, not co-located. `test/types/*.tsx` are
  type-level tests: they are never run, only checked by `tsc`
  (`@ts-expect-error` lines must stay errors). `test/lib/` is excluded from
  vitest and is leftover.
- `website/` the docs site. `pages/<section>/<name>/index.mdx` with examples
  in `_examples/`. Navigation is `website/config/sidebar.jsx`. Shared links are
  in `website/site/Links.jsx`.
- `lib-OLD/`, `test-OLD/`, `website/OLD-*`, `tmp/` are ignored leftovers.
- `vite.config.js` builds the library and configures tests. `vite.zod.js`
  builds the `./zod` entry separately because the main build is also UMD, which
  cannot have more than one entry.

## How the models work

`Form` and `Field` are built with `Model()` from `@abw/react-model`. Each
`useFormModel`/`useFieldModel` keeps props in a ref (`propsRef`), state in
`useModelState()` (a ref, so a change is readable immediately, plus a callback
run after render) and its functions in `useStableFunctions()` (stable
identities that always call the latest closure, so `onLoad` can keep them).

Form fields attach to the form (`attachField`/`detachField`) and the form calls
their `validate()`, `reset()`, `setValue()` and so on through a `FieldHandle`.
The form context is also a stable `handle` object that always reflects the
current state; it is what `onLoad` and `onSuccess` receive.

Read props from `propsRef.current`, not from the closure, inside handlers.
Defaults (`formDefaults`) are merged into `getContext()` but are NOT applied
when you read `propsRef.current` directly: apply them yourself (this was the
`resetOnSuccess` bug).

## Submission flow (lib/Form/Context.ts)

1. `submit()` runs each field's `validate()`, then the form `validate` prop.
   `validate` may return the values (sync or async) or throw/reject. Anything
   thrown goes through the error adapters, so a `ZodError` works directly.
2. `handleSubmit` calls `onSubmit(values, form)` and passes the result to
   `classifyResponse()` (`lib/Submit/Response.ts`):
   - `ok === true`, or a 2xx `status`: success, `onSuccess` is called and the
     form resets (`resetOnSuccess` defaults to true).
   - `400`, `409`, `422` (or `ok: false` with no status): invalid. The `data`
     is converted to errors and shown against fields.
   - anything else: an error for the form as a whole.
   - Returning nothing or a non-object is an error ("Unknown response"). This
     is deliberate, to catch a forgotten `return`. Do not loosen it.
   - A `fetch` `Response` is accepted; a JSON body is read as `data`.
3. `handleError(payload, status?)` runs `adaptErrors()` (`lib/Errors/`), marks
   the matching fields invalid and focuses the first, and sets the form's
   `error` (one message for the whole form) and `errors` (list for fields).
   It never mutates the payload it is given.

Error adapters (`lib/Errors/`): one module per format, each
`(payload) => FormSubmitError | undefined`, tried in order Zod, Problem
(RFC 9457), FieldMap (Laravel/Rails/DRF), Native. A custom `errorAdapter` prop
is tried first. To add a format, add a module and one line in
`Errors/index.ts`. Shared helpers are in `Errors/Utils.ts`.

The native format is `{ error?, errors?: [{ name, message }] }` (or `errors` as
`{ field: message }`). `name`/`param`/`field` and `message`/`error` are all
accepted. wp-backend (`~/projects/wp-backend`, `api/schema/define.ts`) already
sends `{ message, errors: [{ name, field, message }] }`, which works unchanged.

## Typing design

- `FormProps<Values, Response>`: `values`, `hidden` and `fields` are checked
  against `Values` but wrapped in `NoInfer`, so an untyped `<Form values={...}>`
  does not infer `Values` from them. Keep that, or JavaScript-style use breaks.
- `TypedFieldSpecs<Values>` = known keys checked against `Values[K]`
  intersected with `Record<string, FieldSpec>`, so a form accepts a superset of
  fields (one entity-wide set shared by login/register/profile forms).
  `hidden` also accepts extra keys.
- `createForm<Values>()` (`Typed.ts`) returns `{ Form, Field, Fields, useForm }`
  with narrower prop types. They are the same components cast once with
  `as unknown as`. `Fields` `names` is checked as an array or a
  space/comma-separated string via template literal types.
- `defineFields<Entity>(fields)` is an identity function that only type-checks.
- `FieldValue` is still `string|number|boolean|object|undefined|null`. Making
  it `unknown` was deliberately not done: `badger-react-ui` imports it and it
  would not help typed forms, which use `Values[K]`.
- `FormValidateFunction` returns `Values | Promise<Values>`. A "return errors"
  union was rejected because a values object could itself have an `errors` key.
  Report problems by throwing or rejecting.
- `tsconfig.json` has `strict` and `noUncheckedIndexedAccess`.
  `exactOptionalPropertyTypes` was considered and left off (noisy with React
  props).
- Method-syntax (`{ validate(...) {} }['validate']`) is used in
  `FieldValidateFunction` for bivariance. That is intentional.

## Zod entry point

`@abw/badger-form/zod` (`lib/Zod.ts`) exports `formatZodError(error, message?)`
for back ends and `zodValidate(schema)` for forms. It uses structural types and
does not import `zod` or React, so there is no peer dependency. `zod` is only a
devDependency for the tests. Its types come from the main build's `dist/Zod.d.ts`
and its JavaScript from `vite.zod.js` (`dist/zod.js`, `dist/zod.cjs`).

## Documentation conventions

- Examples are `.tsx` files in `_examples/`. Everything above `{/* START */}` is
  hidden from the displayed source; below it, `// PRETEND:` lines show the
  public import path while the real import uses `@/lib/...`. Pages show them
  with `<Example>` (live) or `<Source>`.
- **Never use Markdown links to internal pages** (`[x](/path)`): the site is
  served under `/badger-form/` and they break. Use the `Link` component, or add
  an entry to `website/site/Links.jsx` with `ToCode(path, text)` or
  `ToText(path, text)` and use that. External links are fine as Markdown.
- Typescript content uses `<TSNotes>` (`website/ui/TSNotes.jsx`). Stress that
  JavaScript works the same way.
- Typescript reference pages are under `website/pages/typescript/`
  (`createForm`, `defineFields`, `zodValidate`, `formatZodError`), and the
  walk-through is `tutorial/typing-your-form.mdx`.
- Adding a page: add the `.mdx`, add it to `website/config/sidebar.jsx`.
  Pages are discovered by `import.meta.glob`, so a build succeeding does not
  prove a route renders: check in the browser.

## Code style

- No semicolons, single quotes, 2-space indent, LF, no final newline.
- Relative imports in `lib/` use the `.js` extension (`'./Form.js'`).
- `@/lib/*` etc. are path aliases in `tsconfig.json` (mirrored by
  `jsconfig.json` for Vite), used by tests and the website, not by `lib/`.
- Tests: vitest and Testing Library, `test('should ...')`, importing from
  `@/lib/index`.
- Andy's architectural preferences (one responsibility per module, base class
  then specialisations then data-specific modules, new type = new file, helpers
  in `Utils`) are in `~/.claude/CLAUDE.md`. The adapter modules and
  `Submit/Response.ts` follow them.

## Gotchas

- macOS: `sed -i` needs a suffix argument (use `perl -pi -e` or Python), and
  `\b` does not work in `sed -E`.
- zsh errors on `rg`/`grep` with several `--include` globs ("no matches
  found"); use `rg -g`.
- `vi.fn(() => ...)` has no parameters, so `mock.calls[0][0]` does not
  type-check; declare `(..._args: unknown[])`.
- A TLS private key is committed under `etc/certs`, and the dev server uses it.

## Known open items

As noted when the port was published (2026-12-17); re-check before acting.

- `Errors` no longer accepts a `form` prop to override the context (it did on
  `master`).
- Hidden boolean fields submit `1`/`0`.
- `@abw/react-model` is bundled into `dist` although it is also a dependency.
- Leftover `tmp/`, `test/lib/` and commented-out code.
- Not done from the type audit: an `errorMessage` prop to replace raw
  `Error.message` text shown for a thrown error; removing the callback-style
  `FormValidator`/`FieldValidator`/`FormValidatorResults` types (internal but
  exported); `FieldValue` narrowing.
- The audit report that drove this work is `tmp/prompts/type-audit-report.md`
  (ignored by git, so it may not exist on another machine).

## Working with badger-react-ui

`badger-react-ui` wraps badger-form components with `Themed()` and re-exports
them (`src/components/Form/index.tsx`). It imports only the types `FieldValue`
and `FormButtonsProps`, plus `UseField`, `UseForm`, `useField`, `useForm`,
`inputClasses`, `statusClasses`, `fieldClass`, `addInputType`. Keep those
exports stable. `Themed()` may erase generics, so `createForm()` types may not
flow through the react-ui `Form`/`Field` without extra work.
