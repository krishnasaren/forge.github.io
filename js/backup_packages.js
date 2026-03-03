// ============================================================
// FORGE REGISTRY — Sample Package Database
// ============================================================

const REGISTRY = {

  // ─────────────────────────────────────────────
  // FORGE CONFIG
  // ─────────────────────────────────────────────
  config: {
    name: "Forge",
    tagline: "The modern package registry.",
    registry_url: "https://registry.forgepm.dev",
    cli_name: "forge",
    version: "3.1.0",
    total_packages: "184,291",
    total_downloads: "9.4B",
    total_maintainers: "41,880",
  },

  // ─────────────────────────────────────────────
  // CATEGORIES
  // ─────────────────────────────────────────────
  categories: [
    { id: "utilities",   label: "Utilities",     icon: "🔧", count: 42180 },
    { id: "networking",  label: "Networking",    icon: "🌐", count: 18432 },
    { id: "crypto",      label: "Cryptography",  icon: "🔐", count: 9210  },
    { id: "data",        label: "Data & Parsing",icon: "📊", count: 23751 },
    { id: "ui",          label: "UI / Frontend", icon: "🎨", count: 31860 },
    { id: "testing",     label: "Testing",       icon: "🧪", count: 12994 },
    { id: "devtools",    label: "Dev Tools",     icon: "⚙️", count: 15403 },
    { id: "ai",          label: "AI / ML",       icon: "🤖", count: 7610  },
  ],

  // ─────────────────────────────────────────────
  // PACKAGES
  // ─────────────────────────────────────────────
  packages: [

    // ══════════════════════════════════════════
    // 1. velox
    // ══════════════════════════════════════════
    {
      id: "velox",
      name: "velox",
      scope: null,
      version: "4.2.1",
      description: "Blazing-fast HTTP client with automatic retries, request deduplication, and built-in caching. Zero dependencies.",
      longDescription: `**velox** is a modern, lightweight HTTP client built for speed and reliability. It replaces bloated alternatives with a lean, composable API that handles the hard parts — retries, deduplication, cache invalidation — so your code doesn't have to.

## Why velox?

Most HTTP clients are either too simple (no retries, no cache) or too heavy (pulling in megabytes of dependencies). velox hits the sweet spot: a full-featured client that weighs under 4 KB gzipped with zero runtime dependencies.

## Key Concepts

### Request Deduplication
When multiple parts of your app request the same resource simultaneously, velox merges them into a single in-flight request and fans the response out to all callers.

### Smart Retries
Configure exponential backoff with jitter, custom retry predicates, and per-request retry budgets. velox respects \`Retry-After\` headers automatically.

### Response Caching
Built-in LRU cache with TTL, stale-while-revalidate, and cache key customization. Works seamlessly with HTTP cache semantics.`,

      category: "networking",
      keywords: ["http", "client", "fetch", "request", "networking", "cache", "retry"],
      license: "MIT",
      homepage: "https://velox.dev",
      repository: "https://github.com/velox-dev/velox",
      bugs: "https://github.com/velox-dev/velox/issues",
      funding: "https://opencollective.com/velox",

      maintainers: [
        { name: "Aria Chen",     username: "ariachen",   avatar: "AC", role: "owner",       joined: "2019" },
        { name: "Luis Morales",  username: "lmorales",   avatar: "LM", role: "maintainer",  joined: "2021" },
        { name: "Priya Nair",    username: "pnair_dev",  avatar: "PN", role: "contributor", joined: "2023" },
      ],

      stats: {
        weekly_downloads: 4_820_000,
        monthly_downloads: 19_200_000,
        total_downloads: 1_240_000_000,
        stars: 18_430,
        dependents: 84_210,
        open_issues: 12,
        last_publish: "3 days ago",
        created: "2019-03-14",
        unpacked_size: "48.2 kB",
        total_files: 18,
      },

      install: {
        forge:  "forge add velox",
        npm:    "npm install velox",
        yarn:   "yarn add velox",
        pnpm:   "pnpm add velox",
        bun:    "bun add velox",
      },

      versions: [
        { version: "4.2.1", date: "2025-06-12", tag: "latest" },
        { version: "4.2.0", date: "2025-05-28", tag: null },
        { version: "4.1.3", date: "2025-04-10", tag: null },
        { version: "4.0.0", date: "2025-01-05", tag: null },
        { version: "3.9.4", date: "2024-10-18", tag: null },
        { version: "3.8.0", date: "2024-07-02", tag: null },
        { version: "3.0.0", date: "2024-01-15", tag: null },
        { version: "2.5.2", date: "2023-08-21", tag: null },
      ],

      dependencies: {},
      devDependencies: {
        "vitest": "^1.6.0",
        "typescript": "^5.4.0",
      },
      peerDependencies: {},

      engines: { node: ">=18.0.0" },
      types: "./dist/index.d.ts",
      sideEffects: false,

      readme: `
## Installation

\`\`\`bash
forge add velox
\`\`\`

## Quick Start

\`\`\`javascript
import { velox } from 'velox';

const client = velox.create({
  baseURL: 'https://api.example.com',
  timeout: 5000,
  retry: { attempts: 3, delay: 300 },
  cache: { ttl: 60_000 },
});

// GET request
const data = await client.get('/users/42');

// POST with body
const user = await client.post('/users', {
  body: { name: 'Aria', email: 'aria@example.com' }
});

// Parallel with dedup (only 1 network call made)
const [a, b] = await Promise.all([
  client.get('/config'),
  client.get('/config'), // deduplicated!
]);
\`\`\`

## Configuration

\`\`\`javascript
velox.create({
  baseURL: string,
  headers: Record<string, string>,
  timeout: number,            // ms, default 10000
  retry: {
    attempts: number,         // default 2
    delay: number,            // ms, default 500
    backoff: 'fixed' | 'exponential' | 'jitter',
    retryOn: (res) => boolean,
  },
  cache: {
    ttl: number,              // ms, default 0 (disabled)
    maxSize: number,          // entries, default 256
    staleWhileRevalidate: boolean,
  },
  dedup: boolean,             // default true
});
\`\`\`

## Interceptors

\`\`\`javascript
client.interceptors.request.use(config => {
  config.headers['Authorization'] = \`Bearer \${getToken()}\`;
  return config;
});

client.interceptors.response.use(
  res => res,
  err => { if (err.status === 401) logout(); throw err; }
);
\`\`\``,

      changelog: [
        { version: "4.2.1", date: "2025-06-12", notes: "Fix race condition in dedup layer under high concurrency. Improve TypeScript generics for response types." },
        { version: "4.2.0", date: "2025-05-28", notes: "Add stale-while-revalidate cache strategy. New `client.prefetch()` API. 15% performance improvement in hot paths." },
        { version: "4.1.0", date: "2025-04-10", notes: "Streaming response support via `client.stream()`. Custom retry predicates now receive full response context." },
        { version: "4.0.0", date: "2025-01-05", notes: "Major rewrite. New composable middleware API. Breaking: removed deprecated `velox.get()` global shorthand." },
      ],

      badge: "popular",
      featured: true,
    },

    // ══════════════════════════════════════════
    // 2. nimblex
    // ══════════════════════════════════════════
    {
      id: "nimblex",
      name: "nimblex",
      scope: null,
      version: "2.0.4",
      description: "Type-safe schema validation with a delightful API. Infer TypeScript types directly from your schemas. 2 KB gzipped.",
      longDescription: `**nimblex** is a TypeScript-first schema validation library. Define your data shapes once and get both runtime validation and compile-time type safety for free — no code generation required.`,

      category: "utilities",
      keywords: ["validation", "schema", "typescript", "types", "zod-like", "parsing"],
      license: "MIT",
      homepage: "https://nimblex.io",
      repository: "https://github.com/nimblex/nimblex",
      bugs: "https://github.com/nimblex/nimblex/issues",

      maintainers: [
        { name: "Tariq Hassan",  username: "tariqh",    avatar: "TH", role: "owner",      joined: "2022" },
        { name: "Yuki Tanaka",   username: "ytanaka",   avatar: "YT", role: "maintainer", joined: "2023" },
      ],

      stats: {
        weekly_downloads: 2_100_000,
        monthly_downloads: 8_400_000,
        total_downloads: 210_000_000,
        stars: 9_820,
        dependents: 31_450,
        open_issues: 8,
        last_publish: "12 days ago",
        created: "2022-07-20",
        unpacked_size: "38.6 kB",
        total_files: 24,
      },

      install: {
        forge:  "forge add nimblex",
        npm:    "npm install nimblex",
        yarn:   "yarn add nimblex",
        pnpm:   "pnpm add nimblex",
        bun:    "bun add nimblex",
      },

      versions: [
        { version: "2.0.4", date: "2025-05-30", tag: "latest" },
        { version: "2.0.3", date: "2025-04-18", tag: null },
        { version: "2.0.0", date: "2025-02-01", tag: null },
        { version: "1.8.2", date: "2024-11-14", tag: null },
        { version: "1.7.0", date: "2024-08-03", tag: null },
      ],

      dependencies: {},
      devDependencies: { "typescript": "^5.4.0", "vitest": "^1.6.0" },
      peerDependencies: {},
      engines: { node: ">=16.0.0" },

      readme: `
## Installation

\`\`\`bash
forge add nimblex
\`\`\`

## Usage

\`\`\`typescript
import { n } from 'nimblex';

const UserSchema = n.object({
  id:    n.string().uuid(),
  name:  n.string().min(2).max(100),
  age:   n.number().int().min(0).max(150).optional(),
  email: n.string().email(),
  role:  n.enum(['admin', 'user', 'guest']),
  tags:  n.array(n.string()).max(10),
});

// Infer TypeScript type — no duplication!
type User = n.infer<typeof UserSchema>;

// Parse & validate
const user = UserSchema.parse(rawData); // throws on invalid
const result = UserSchema.safeParse(rawData); // { ok, data?, error? }

// Compose schemas
const AdminSchema = UserSchema.extend({
  permissions: n.array(n.string()),
  mfaEnabled: n.boolean().default(false),
});
\`\`\`

## Error Messages

\`\`\`typescript
const result = UserSchema.safeParse({ id: 'not-a-uuid', name: 'A' });
// result.error.issues → [
//   { path: ['id'], message: 'Invalid UUID' },
//   { path: ['name'], message: 'Must be at least 2 characters' },
// ]
\`\`\``,

      changelog: [
        { version: "2.0.4", date: "2025-05-30", notes: "Fix edge case in recursive schema detection. Add `.brand()` for nominal typing." },
        { version: "2.0.0", date: "2025-02-01", notes: "New fluent API. Add discriminated unions. 40% smaller bundle. Breaking: renamed `n.shape()` to `n.object()`." },
      ],

      badge: "new",
      featured: true,
    },

    // ══════════════════════════════════════════
    // 3. @forge/cli-kit
    // ══════════════════════════════════════════
    {
      id: "forge-cli-kit",
      name: "cli-kit",
      scope: "@forge",
      version: "1.4.0",
      description: "Build beautiful, type-safe CLI tools with argument parsing, interactive prompts, spinners, and rich terminal output.",
      longDescription: `**@forge/cli-kit** is the definitive toolkit for building professional command-line applications. Everything from argument parsing to beautiful output formatting is included, with a focus on developer experience and zero config.`,

      category: "devtools",
      keywords: ["cli", "terminal", "prompt", "interactive", "commander", "args", "spinner", "colors"],
      license: "Apache-2.0",
      homepage: "https://forgepm.dev/packages/cli-kit",
      repository: "https://github.com/forgepm/cli-kit",

      maintainers: [
        { name: "Forge Team",    username: "forge-bot",  avatar: "FG", role: "owner",      joined: "2020" },
        { name: "Beatriz Lima",  username: "blima_dev",  avatar: "BL", role: "maintainer", joined: "2022" },
      ],

      stats: {
        weekly_downloads: 980_000,
        monthly_downloads: 3_900_000,
        total_downloads: 88_000_000,
        stars: 5_230,
        dependents: 12_880,
        open_issues: 23,
        last_publish: "1 month ago",
        created: "2020-11-03",
        unpacked_size: "156 kB",
        total_files: 42,
      },

      install: {
        forge:  "forge add @forge/cli-kit",
        npm:    "npm install @forge/cli-kit",
        yarn:   "yarn add @forge/cli-kit",
        pnpm:   "pnpm add @forge/cli-kit",
        bun:    "bun add @forge/cli-kit",
      },

      versions: [
        { version: "1.4.0", date: "2025-05-10", tag: "latest" },
        { version: "1.3.2", date: "2025-03-22", tag: null },
        { version: "1.3.0", date: "2025-02-14", tag: null },
        { version: "1.2.0", date: "2024-12-01", tag: null },
        { version: "1.0.0", date: "2024-06-15", tag: null },
      ],

      dependencies: { "ansis": "^3.2.0" },
      devDependencies: { "typescript": "^5.4.0" },
      peerDependencies: { "node": ">=18" },

      readme: `
## Installation

\`\`\`bash
forge add @forge/cli-kit
\`\`\`

## Define a CLI

\`\`\`typescript
import { cli, command, arg, flag, prompt, spinner } from '@forge/cli-kit';

const app = cli({
  name: 'mytool',
  version: '1.0.0',
  description: 'My awesome CLI tool',
});

app.command(
  command('deploy')
    .description('Deploy your application')
    .arg(arg('environment').choices(['staging', 'production']))
    .flag(flag('--dry-run', 'Preview without deploying'))
    .action(async ({ args, flags, log }) => {
      const { environment } = args;

      if (!environment) {
        const env = await prompt.select('Choose environment:', [
          'staging', 'production'
        ]);
      }

      const spin = spinner('Deploying...').start();

      try {
        await deploy(environment, flags['dry-run']);
        spin.succeed(log.green('Deployed successfully!'));
      } catch (e) {
        spin.fail(log.red('Deploy failed: ' + e.message));
        process.exit(1);
      }
    })
);

app.run();
\`\`\`

## Output Formatting

\`\`\`typescript
import { table, tree, box, log } from '@forge/cli-kit';

// Rich tables
table([
  ['Name', 'Version', 'Status'],
  ['velox',   '4.2.1', log.green('✓ up to date')],
  ['nimblex', '2.0.4', log.yellow('↑ update available')],
]);

// Tree views
tree('node_modules', {
  velox: { 'package.json': null, 'dist/': null },
  nimblex: { 'package.json': null },
});

// Boxed output
box.info('Deployment complete. 3 instances running.');
box.warn('Memory usage above 80%.');
box.error('Connection timeout after 5s.');
\`\`\``,

      changelog: [
        { version: "1.4.0", date: "2025-05-10", notes: "Add `box.success()` and `box.error()`. Improve Windows terminal compatibility. Fix Unicode width calculation." },
        { version: "1.3.0", date: "2025-02-14", notes: "New `tree()` output helper. `prompt.multiselect()` added. Better handling of non-TTY environments." },
      ],

      badge: "official",
      featured: true,
    },

    // ══════════════════════════════════════════
    // 4. cryptex
    // ══════════════════════════════════════════
    {
      id: "cryptex",
      name: "cryptex",
      scope: null,
      version: "3.1.2",
      description: "High-level cryptographic primitives with a safe, ergonomic API. AES-GCM, ChaCha20, Ed25519, X25519, HKDF, and more.",
      longDescription: `**cryptex** wraps the WebCrypto API (and Node's crypto module) in a clean, high-level interface that prevents common mistakes. No more mode confusion, IV reuse, or insecure defaults.`,

      category: "crypto",
      keywords: ["crypto", "encryption", "aes", "ed25519", "x25519", "hashing", "security"],
      license: "MIT",
      homepage: "https://cryptex.security",
      repository: "https://github.com/cryptex-lib/cryptex",

      maintainers: [
        { name: "Nadia Osei",    username: "nadosei",   avatar: "NO", role: "owner",      joined: "2021" },
        { name: "Kai Bergmann",  username: "kberg",     avatar: "KB", role: "maintainer", joined: "2022" },
      ],

      stats: {
        weekly_downloads: 720_000,
        monthly_downloads: 2_900_000,
        total_downloads: 54_000_000,
        stars: 4_810,
        dependents: 8_420,
        open_issues: 5,
        last_publish: "2 months ago",
        created: "2021-04-22",
        unpacked_size: "92.4 kB",
        total_files: 31,
      },

      install: {
        forge:  "forge add cryptex",
        npm:    "npm install cryptex",
        yarn:   "yarn add cryptex",
        pnpm:   "pnpm add cryptex",
        bun:    "bun add cryptex",
      },

      versions: [
        { version: "3.1.2", date: "2025-04-08", tag: "latest" },
        { version: "3.1.0", date: "2025-02-20", tag: null },
        { version: "3.0.0", date: "2024-10-11", tag: null },
        { version: "2.4.1", date: "2024-05-30", tag: null },
      ],

      dependencies: {},
      devDependencies: { "typescript": "^5.4.0" },
      peerDependencies: {},
      engines: { node: ">=18.0.0" },

      readme: `
## Installation

\`\`\`bash
forge add cryptex
\`\`\`

## Symmetric Encryption

\`\`\`typescript
import { aes, chacha } from 'cryptex';

// AES-256-GCM (authenticated encryption)
const key = await aes.generateKey();
const encrypted = await aes.encrypt(key, 'Hello, world!');
const decrypted = await aes.decrypt(key, encrypted); // 'Hello, world!'

// Export / import keys
const raw = await aes.exportKey(key);          // Uint8Array
const imported = await aes.importKey(raw);

// ChaCha20-Poly1305 (faster on mobile)
const cKey = await chacha.generateKey();
const enc = await chacha.encrypt(cKey, data);
\`\`\`

## Asymmetric & Key Exchange

\`\`\`typescript
import { ed25519, x25519 } from 'cryptex';

// Ed25519 signatures
const keypair = await ed25519.generateKeypair();
const sig = await ed25519.sign(keypair.privateKey, message);
const valid = await ed25519.verify(keypair.publicKey, message, sig);

// X25519 key exchange (ECDH)
const alice = await x25519.generateKeypair();
const bob   = await x25519.generateKeypair();
const sharedA = await x25519.sharedSecret(alice.privateKey, bob.publicKey);
const sharedB = await x25519.sharedSecret(bob.privateKey, alice.publicKey);
// sharedA === sharedB ✓
\`\`\`

## Hashing & KDFs

\`\`\`typescript
import { hash, hkdf, argon2 } from 'cryptex';

const sha256 = await hash.sha256('data');
const sha512 = await hash.sha512(buffer);

// HKDF key derivation
const derived = await hkdf.derive({
  inputKey: masterKey,
  salt: randomSalt,
  info: 'app-subkey-v1',
  length: 32,
});
\`\`\``,

      changelog: [
        { version: "3.1.2", date: "2025-04-08", notes: "Fix subtle timing issue in constant-time comparison. Add `hash.blake3()` via WASM fallback." },
        { version: "3.0.0", date: "2024-10-11", notes: "Add Argon2id password hashing. New `hkdf` module. Breaking: removed deprecated `cryptex.md5()` and `cryptex.sha1()`." },
      ],

      badge: null,
      featured: false,
    },

    // ══════════════════════════════════════════
    // 5. pulseq
    // ══════════════════════════════════════════
    {
      id: "pulseq",
      name: "pulseq",
      scope: null,
      version: "1.2.0",
      description: "Reactive state management for any framework. Signals, computed values, and effects with automatic dependency tracking.",
      longDescription: `**pulseq** brings fine-grained reactivity to any JavaScript environment. Inspired by SolidJS signals and Vue's reactivity system, but framework-agnostic and zero-overhead in bundles.`,

      category: "ui",
      keywords: ["state", "reactive", "signals", "computed", "effects", "store", "framework-agnostic"],
      license: "MIT",
      homepage: "https://pulseq.dev",
      repository: "https://github.com/pulseq/pulseq",

      maintainers: [
        { name: "Søren Dahl",   username: "sdahl",     avatar: "SD", role: "owner",      joined: "2023" },
      ],

      stats: {
        weekly_downloads: 430_000,
        monthly_downloads: 1_700_000,
        total_downloads: 18_000_000,
        stars: 7_190,
        dependents: 4_300,
        open_issues: 19,
        last_publish: "3 weeks ago",
        created: "2023-09-01",
        unpacked_size: "28.1 kB",
        total_files: 14,
      },

      install: {
        forge:  "forge add pulseq",
        npm:    "npm install pulseq",
        yarn:   "yarn add pulseq",
        pnpm:   "pnpm add pulseq",
        bun:    "bun add pulseq",
      },

      versions: [
        { version: "1.2.0", date: "2025-06-01", tag: "latest" },
        { version: "1.1.3", date: "2025-04-20", tag: null },
        { version: "1.0.0", date: "2024-12-10", tag: null },
        { version: "0.9.0", date: "2024-09-14", tag: "legacy" },
      ],

      dependencies: {},
      devDependencies: { "typescript": "^5.4.0", "vitest": "^1.6.0" },
      peerDependencies: {},
      engines: { node: ">=16.0.0" },

      readme: `
## Installation

\`\`\`bash
forge add pulseq
\`\`\`

## Signals & Computed

\`\`\`typescript
import { signal, computed, effect, batch } from 'pulseq';

// Create a signal
const count  = signal(0);
const name   = signal('world');

// Derived computed (auto-updates)
const doubled = computed(() => count.get() * 2);
const greeting = computed(() => \`Hello, \${name.get()}!\`);

// Effects run when dependencies change
effect(() => {
  console.log(\`Count: \${count.get()}, doubled: \${doubled.get()}\`);
});

count.set(5);   // logs: "Count: 5, doubled: 10"
count.update(n => n + 1); // logs: "Count: 6, doubled: 12"

// Batch multiple updates (single effect run)
batch(() => {
  count.set(0);
  name.set('Pulseq');
});
\`\`\`

## Stores

\`\`\`typescript
import { store } from 'pulseq';

const cart = store({
  items: [] as CartItem[],
  total: 0,

  addItem(item: CartItem) {
    this.items.push(item);
    this.total += item.price;
  },

  clear() {
    this.items = [];
    this.total = 0;
  }
});

// Reactive access
effect(() => console.log('Cart total:', cart.total));
cart.addItem({ id: 1, name: 'Widget', price: 9.99 });
\`\`\``,

      changelog: [
        { version: "1.2.0", date: "2025-06-01", notes: "Add `store()` API for object-level reactivity. New `peek()` to read without tracking. SSR compatibility improvements." },
        { version: "1.0.0", date: "2024-12-10", notes: "Stable release. Full TypeScript generics. Add `batch()` API. Benchmark: 2× faster than v0.9 in large graphs." },
      ],

      badge: "trending",
      featured: true,
    },

    // ══════════════════════════════════════════
    // 6. parca
    // ══════════════════════════════════════════
    {
      id: "parca",
      name: "parca",
      scope: null,
      version: "2.3.1",
      description: "Universal data parser for CSV, TSV, NDJSON, Excel, Parquet, and fixed-width files with streaming support and rich type inference.",
      longDescription: `**parca** makes reading structured data files trivial. It auto-detects formats, infers column types, handles messy real-world data, and streams huge files without blowing memory.`,

      category: "data",
      keywords: ["csv", "tsv", "excel", "parquet", "json", "parser", "streaming", "data"],
      license: "Apache-2.0",
      homepage: "https://parca.dev",
      repository: "https://github.com/parca-io/parca",

      maintainers: [
        { name: "Ines Oliveira", username: "inesoliv",  avatar: "IO", role: "owner",      joined: "2020" },
        { name: "Dev Patel",     username: "devp",      avatar: "DP", role: "maintainer", joined: "2022" },
        { name: "Soo-Jin Park",  username: "soojin",    avatar: "SP", role: "contributor",joined: "2024" },
      ],

      stats: {
        weekly_downloads: 1_580_000,
        monthly_downloads: 6_300_000,
        total_downloads: 380_000_000,
        stars: 3_420,
        dependents: 11_200,
        open_issues: 31,
        last_publish: "5 days ago",
        created: "2020-06-18",
        unpacked_size: "284 kB",
        total_files: 67,
      },

      install: {
        forge:  "forge add parca",
        npm:    "npm install parca",
        yarn:   "yarn add parca",
        pnpm:   "pnpm add parca",
        bun:    "bun add parca",
      },

      versions: [
        { version: "2.3.1", date: "2025-06-08", tag: "latest" },
        { version: "2.3.0", date: "2025-05-15", tag: null },
        { version: "2.2.0", date: "2025-03-02", tag: null },
        { version: "2.0.0", date: "2024-09-12", tag: null },
        { version: "1.9.5", date: "2024-04-21", tag: null },
      ],

      dependencies: { "xlsx-stream": "^2.1.0" },
      devDependencies: { "typescript": "^5.4.0" },
      peerDependencies: {},
      engines: { node: ">=18.0.0" },

      readme: `
## Installation

\`\`\`bash
forge add parca
\`\`\`

## Parse Files

\`\`\`typescript
import { parse, stream } from 'parca';

// Auto-detect format
const data = await parse('data.csv');
const rows = await parse('report.xlsx', { sheet: 'Sales Q1' });

// Explicit format
const tsv = await parse(buffer, { format: 'tsv' });
const ndj = await parse(file, { format: 'ndjson' });

// Type inference (auto-casts numbers, dates, booleans)
const typed = await parse('users.csv', { inferTypes: true });
// typed[0].age → 42 (number, not string)
// typed[0].joined → Date('2024-01-15')

// Custom column mapping
const mapped = await parse('sales.csv', {
  columns: {
    'Sale Date': { name: 'date', type: 'date' },
    'Amount $':  { name: 'amount', type: 'number' },
  }
});
\`\`\`

## Streaming Large Files

\`\`\`typescript
import { stream } from 'parca';

// 10 GB CSV — handled row by row, no memory spike
for await (const row of stream('huge.csv')) {
  await db.insert(row);
}

// With transform
await stream('sales.csv')
  .filter(row => row.region === 'EMEA')
  .map(row => ({ ...row, amount: row.amount * 1.1 }))
  .pipe(csvWriter('sales-emea-adjusted.csv'));
\`\`\``,

      changelog: [
        { version: "2.3.1", date: "2025-06-08", notes: "Fix Parquet decimal type parsing. Improve date detection for ISO 8601 with timezone offsets." },
        { version: "2.3.0", date: "2025-05-15", notes: "Add Parquet read support (via WASM). Stream API overhauled with fluent chaining. 3× throughput on CSV." },
      ],

      badge: null,
      featured: false,
    },

    // ══════════════════════════════════════════
    // 7. telos
    // ══════════════════════════════════════════
    {
      id: "telos",
      name: "telos",
      scope: null,
      version: "5.0.1",
      description: "Next-gen testing framework. Parallel execution, snapshot testing, coverage, mocking, and a beautiful reporter. 10× faster than alternatives.",
      longDescription: `**telos** is a batteries-included testing framework designed for speed. It runs tests in isolated worker threads, auto-discovers test files, and produces rich, readable output — all with zero configuration.`,

      category: "testing",
      keywords: ["test", "testing", "jest", "vitest", "assertion", "mock", "coverage", "snapshot"],
      license: "MIT",
      homepage: "https://telos.run",
      repository: "https://github.com/telos-dev/telos",

      maintainers: [
        { name: "Olamide Adeyemi", username: "olamidea", avatar: "OA", role: "owner",      joined: "2021" },
        { name: "Frida Lund",      username: "fridl",    avatar: "FL", role: "maintainer", joined: "2022" },
      ],

      stats: {
        weekly_downloads: 2_800_000,
        monthly_downloads: 11_200_000,
        total_downloads: 490_000_000,
        stars: 14_670,
        dependents: 28_900,
        open_issues: 44,
        last_publish: "1 week ago",
        created: "2021-02-10",
        unpacked_size: "1.2 MB",
        total_files: 128,
      },

      install: {
        forge:  "forge add -D telos",
        npm:    "npm install -D telos",
        yarn:   "yarn add -D telos",
        pnpm:   "pnpm add -D telos",
        bun:    "bun add -D telos",
      },

      versions: [
        { version: "5.0.1", date: "2025-06-10", tag: "latest" },
        { version: "5.0.0", date: "2025-06-01", tag: null },
        { version: "4.8.3", date: "2025-04-22", tag: null },
        { version: "4.7.0", date: "2025-02-18", tag: null },
        { version: "4.0.0", date: "2024-08-01", tag: null },
      ],

      dependencies: { "c8": "^10.1.0", "esbuild": "^0.21.0" },
      devDependencies: {},
      peerDependencies: {},
      engines: { node: ">=18.0.0" },

      readme: `
## Installation

\`\`\`bash
forge add -D telos
\`\`\`

## Writing Tests

\`\`\`typescript
import { test, expect, describe, beforeEach } from 'telos';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    service = new UserService(mockDb());
  });

  test('creates a user with hashed password', async () => {
    const user = await service.create({ name: 'Aria', password: 'secret' });
    expect(user.id).toBeString().uuid();
    expect(user.passwordHash).not.toEqual('secret');
    expect(user.passwordHash).toMatch(/^\\$argon2/);
  });

  test('throws on duplicate email', async () => {
    await service.create({ email: 'a@b.com', password: '...' });
    await expect(service.create({ email: 'a@b.com', password: '...' }))
      .rejects.toThrow('Email already exists');
  });
});
\`\`\`

## Mocking

\`\`\`typescript
import { mock, spy } from 'telos';

const fetchUser = mock().resolves({ id: 1, name: 'Aria' });
const logSpy = spy(console, 'log');

await myFn();

expect(fetchUser).toHaveBeenCalledOnce();
expect(logSpy).toHaveBeenCalledWith('User loaded: Aria');
\`\`\`

## Snapshot Testing

\`\`\`typescript
test('renders correctly', async () => {
  const html = renderComponent(<Button label="Click me" />);
  expect(html).toMatchSnapshot();
});
\`\`\`

## Config (telos.config.ts)

\`\`\`typescript
export default {
  include: ['src/**/*.test.ts'],
  coverage: { reporter: ['text', 'lcov'], threshold: 80 },
  parallel: true,
  timeout: 5000,
  globals: true,
};
\`\`\``,

      changelog: [
        { version: "5.0.0", date: "2025-06-01", notes: "Complete rewrite of parallel executor. Add `test.concurrent()`. HTML coverage report revamped. Drop Node <18." },
        { version: "4.8.0", date: "2025-04-22", notes: "New `spy()` API. Fix snapshot serializer for circular refs. Add `expect.extend()` for custom matchers." },
      ],

      badge: "popular",
      featured: true,
    },

    // ══════════════════════════════════════════
    // 8. inferno-ml
    // ══════════════════════════════════════════
    {
      id: "inferno-ml",
      name: "inferno-ml",
      scope: null,
      version: "0.8.3",
      description: "Lightweight ML inference for Node.js and browsers. Run ONNX, TensorFlow Lite, and custom models with GPU acceleration.",
      longDescription: `**inferno-ml** makes on-device ML inference accessible to every JavaScript developer. Load pre-trained models and run predictions without servers, API keys, or privacy trade-offs.`,

      category: "ai",
      keywords: ["ml", "inference", "onnx", "tensorflow", "ai", "machine-learning", "gpu", "wasm"],
      license: "Apache-2.0",
      homepage: "https://inferno-ml.dev",
      repository: "https://github.com/inferno-ml/inferno-ml",

      maintainers: [
        { name: "Zara Ahmed",  username: "zarahmed",  avatar: "ZA", role: "owner",      joined: "2023" },
        { name: "Emil Torres", username: "etorres",   avatar: "ET", role: "maintainer", joined: "2024" },
      ],

      stats: {
        weekly_downloads: 180_000,
        monthly_downloads: 720_000,
        total_downloads: 4_200_000,
        stars: 3_810,
        dependents: 980,
        open_issues: 28,
        last_publish: "2 weeks ago",
        created: "2023-11-15",
        unpacked_size: "8.4 MB",
        total_files: 89,
      },

      install: {
        forge:  "forge add inferno-ml",
        npm:    "npm install inferno-ml",
        yarn:   "yarn add inferno-ml",
        pnpm:   "pnpm add inferno-ml",
        bun:    "bun add inferno-ml",
      },

      versions: [
        { version: "0.8.3", date: "2025-05-28", tag: "latest" },
        { version: "0.8.0", date: "2025-04-10", tag: null },
        { version: "0.7.2", date: "2025-02-20", tag: null },
        { version: "0.6.0", date: "2024-12-01", tag: "legacy" },
      ],

      dependencies: { "onnxruntime-node": "^1.17.0" },
      devDependencies: { "typescript": "^5.4.0" },
      peerDependencies: {},
      engines: { node: ">=18.0.0" },

      readme: `
## Installation

\`\`\`bash
forge add inferno-ml
\`\`\`

## Load and Run a Model

\`\`\`typescript
import { Model } from 'inferno-ml';

// Load ONNX model
const model = await Model.load('./sentiment.onnx');

// Run inference
const result = await model.run({ input_ids: tokenize('I love this!') });
console.log(result.logits); // Float32Array

// With pre/post processing
const sentiment = await model
  .pipe(tokenizer('bert-base'))
  .run('This movie is fantastic!');
// → { label: 'POSITIVE', score: 0.997 }
\`\`\`

## Model Hub

\`\`\`typescript
import { hub } from 'inferno-ml';

// Download from Inferno Model Hub
const model = await hub.load('inferno/bert-sentiment-v2');
const embedder = await hub.load('inferno/text-embeddings-small');

// Generate embeddings
const embedding = await embedder.embed('Hello, world!');
// → Float32Array[384]
\`\`\``,

      changelog: [
        { version: "0.8.3", date: "2025-05-28", notes: "Fix WebGPU backend on Safari 18. Add `model.quantize()` for 4-bit compression. New `hub.search()` API." },
        { version: "0.8.0", date: "2025-04-10", notes: "WebGPU acceleration (experimental). Model streaming for huge models. Add TFLite runtime." },
      ],

      badge: "new",
      featured: false,
    },

  ],

};

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function formatDownloads(n) {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (n >= 1_000_000)     return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)         return (n / 1_000).toFixed(0) + 'K';
  return String(n);
}

function getPackage(id) {
  return REGISTRY.packages.find(p => p.id === id);
}

function searchPackages(query) {
  const q = query.toLowerCase().trim();
  if (!q) return REGISTRY.packages;
  return REGISTRY.packages.filter(p =>
    p.name.includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.keywords.some(k => k.includes(q)) ||
    p.category.includes(q) ||
    (p.scope && p.scope.includes(q))
  );
}

function getByCategory(cat) {
  if (!cat) return REGISTRY.packages;
  return REGISTRY.packages.filter(p => p.category === cat);
}

function getFeatured() {
  return REGISTRY.packages.filter(p => p.featured);
}
