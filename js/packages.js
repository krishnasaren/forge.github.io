// ============================================================
// FORGE — Unified Package Registry
// Static sample packages + PHP-published packages merged
// ============================================================

// ─────────────────────────────────────────────
// REGISTRY CONFIG
// ─────────────────────────────────────────────
const REGISTRY = {
  config: {
    name:              'Forge',
    tagline:           'The modern package registry.',
    cli_name:          'forge',
    version:           '3.1.0',
    total_packages:    '184,291',
    total_downloads:   '9.4B',
    total_maintainers: '41,880',
  },

  categories: [
    { id: 'utilities',  label: 'Utilities',     icon: '🔧', count: 42180 },
    { id: 'networking', label: 'Networking',     icon: '🌐', count: 18432 },
    { id: 'crypto',     label: 'Cryptography',   icon: '🔐', count: 9210  },
    { id: 'data',       label: 'Data & Parsing', icon: '📊', count: 23751 },
    { id: 'ui',         label: 'UI / Frontend',  icon: '🎨', count: 31860 },
    { id: 'testing',    label: 'Testing',        icon: '🧪', count: 12994 },
    { id: 'devtools',   label: 'Dev Tools',      icon: '⚙️', count: 15403 },
    { id: 'ai',         label: 'AI / ML',        icon: '🤖', count: 7610  },
  ],

  // Static showcase packages
  packages: [
    {
      id: 'velox',
      name: 'velox', scope: null, version: '4.2.1',
      description: 'Blazing-fast HTTP client with automatic retries, request deduplication, and built-in caching. Zero dependencies.',
      category: 'networking',
      keywords: ['http','client','fetch','request','networking','cache','retry'],
      license: 'MIT', homepage: 'https://velox.dev', repository: 'https://github.com/velox-dev/velox',
      bugs: 'https://github.com/velox-dev/velox/issues', funding: 'https://opencollective.com/velox',
      maintainers: [
        { name: 'Aria Chen',    username: 'ariachen',  avatar: 'AC', role: 'owner',       joined: '2019' },
        { name: 'Luis Morales', username: 'lmorales',  avatar: 'LM', role: 'maintainer',  joined: '2021' },
        { name: 'Priya Nair',   username: 'pnair_dev', avatar: 'PN', role: 'contributor', joined: '2023' },
      ],
      stats: { weekly_downloads:4820000,monthly_downloads:19200000,total_downloads:1240000000,stars:18430,dependents:84210,open_issues:12,last_publish:'3 days ago',created:'2019-03-14',unpacked_size:'48.2 kB',total_files:18 },
      install: { forge:'forge add velox',npm:'npm install velox',yarn:'yarn add velox',pnpm:'pnpm add velox',bun:'bun add velox' },
      versions: [
        { version:'4.2.1',date:'2025-06-12',tag:'latest',published_by:'ariachen' },
        { version:'4.2.0',date:'2025-05-28',tag:null,published_by:'ariachen' },
        { version:'4.1.3',date:'2025-04-10',tag:null,published_by:'ariachen' },
        { version:'4.0.0',date:'2025-01-05',tag:null,published_by:'ariachen' },
        { version:'3.9.4',date:'2024-10-18',tag:null,published_by:'lmorales' },
      ],
      dependencies:{},devDependencies:{'vitest':'^1.6.0','typescript':'^5.4.0'},peerDependencies:{},
      engines:{ node:'>=18.0.0' },types:'./dist/index.d.ts',sideEffects:false,
      readme:`## Installation\n\`\`\`bash\nforge add velox\n\`\`\`\n\n## Quick Start\n\`\`\`javascript\nimport { velox } from 'velox';\n\nconst client = velox.create({\n  baseURL: 'https://api.example.com',\n  timeout: 5000,\n  retry: { attempts: 3, delay: 300 },\n  cache: { ttl: 60_000 },\n});\n\nconst data = await client.get('/users/42');\nconst user = await client.post('/users', {\n  body: { name: 'Aria', email: 'aria@example.com' }\n});\n\`\`\`\n\n## Retries\n\`\`\`javascript\nconst client = velox.create({\n  retry: {\n    attempts: 3,\n    delay: 500,\n    backoff: 'exponential', // 500ms, 1s, 2s\n    retryOn: (res) => res.status >= 500,\n  }\n});\n\`\`\`\n\n## Interceptors\n\`\`\`javascript\nclient.interceptors.request.use(config => {\n  config.headers['Authorization'] = \`Bearer \${getToken()}\`;\n  return config;\n});\n\`\`\``,
      changelog:[
        { version:'4.2.1',date:'2025-06-12',notes:'Fix race condition in dedup layer under high concurrency. Improve TypeScript generics for response types.' },
        { version:'4.2.0',date:'2025-05-28',notes:'Add stale-while-revalidate cache strategy. New client.prefetch() API. 15% performance improvement in hot paths.' },
        { version:'4.0.0',date:'2025-01-05',notes:'Major rewrite. New composable middleware API. Breaking: removed deprecated velox.get() global shorthand.' },
      ],
      badge:'popular', featured:true, source:'static',
    },
    {
      id: 'nimblex',
      name: 'nimblex', scope: null, version: '2.0.4',
      description: 'Type-safe schema validation. Infer TypeScript types directly from schemas. 2 KB gzipped, zero dependencies.',
      category: 'utilities',
      keywords: ['validation','schema','typescript','types','zod-like','parsing'],
      license: 'MIT', homepage: 'https://nimblex.io', repository: 'https://github.com/nimblex/nimblex',
      bugs: 'https://github.com/nimblex/nimblex/issues', funding: null,
      maintainers: [
        { name: 'Tariq Hassan', username: 'tariqh',  avatar: 'TH', role: 'owner',      joined: '2022' },
        { name: 'Yuki Tanaka',  username: 'ytanaka', avatar: 'YT', role: 'maintainer', joined: '2023' },
      ],
      stats: { weekly_downloads:2100000,monthly_downloads:8400000,total_downloads:210000000,stars:9820,dependents:31450,open_issues:8,last_publish:'12 days ago',created:'2022-07-20',unpacked_size:'38.6 kB',total_files:24 },
      install: { forge:'forge add nimblex',npm:'npm install nimblex',yarn:'yarn add nimblex',pnpm:'pnpm add nimblex',bun:'bun add nimblex' },
      versions: [
        { version:'2.0.4',date:'2025-05-30',tag:'latest',published_by:'tariqh' },
        { version:'2.0.3',date:'2025-04-18',tag:null,published_by:'tariqh' },
        { version:'2.0.0',date:'2025-02-01',tag:null,published_by:'tariqh' },
        { version:'1.8.2',date:'2024-11-14',tag:null,published_by:'ytanaka' },
      ],
      dependencies:{},devDependencies:{'typescript':'^5.4.0'},peerDependencies:{},
      engines:{ node:'>=16.0.0' },types:'./dist/index.d.ts',sideEffects:false,
      readme:`## Installation\n\`\`\`bash\nforge add nimblex\n\`\`\`\n\n## Usage\n\`\`\`typescript\nimport { n } from 'nimblex';\n\nconst UserSchema = n.object({\n  id:    n.string().uuid(),\n  name:  n.string().min(2).max(100),\n  age:   n.number().int().min(0).optional(),\n  email: n.string().email(),\n  role:  n.enum(['admin', 'user', 'guest']),\n  tags:  n.array(n.string()).max(10),\n});\n\ntype User = n.infer<typeof UserSchema>;\n\nconst user = UserSchema.parse(rawData);\nconst result = UserSchema.safeParse(rawData);\n// result.error.issues → [{ path: ['id'], message: 'Invalid UUID' }]\n\`\`\`\n\n## Composing Schemas\n\`\`\`typescript\nconst AdminSchema = UserSchema.extend({\n  permissions: n.array(n.string()),\n  mfaEnabled: n.boolean().default(false),\n});\n\`\`\``,
      changelog:[
        { version:'2.0.4',date:'2025-05-30',notes:'Fix edge case in recursive schema detection. Add .brand() for nominal typing.' },
        { version:'2.0.0',date:'2025-02-01',notes:'New fluent API. Discriminated unions. 40% smaller bundle. Breaking: renamed n.shape() to n.object().' },
      ],
      badge:'new', featured:true, source:'static',
    },
    {
      id: 'forge-cli-kit',
      name: 'cli-kit', scope: '@forge', version: '1.4.0',
      description: 'Build beautiful, type-safe CLI tools with argument parsing, interactive prompts, spinners, and rich terminal output.',
      category: 'devtools',
      keywords: ['cli','terminal','prompt','interactive','commander','args','spinner','colors'],
      license: 'Apache-2.0', homepage: 'https://forgepm.dev/packages/cli-kit', repository: 'https://github.com/forgepm/cli-kit',
      bugs: null, funding: null,
      maintainers: [
        { name: 'Forge Team',   username: 'forge-bot', avatar: 'FG', role: 'owner',      joined: '2020' },
        { name: 'Beatriz Lima', username: 'blima_dev', avatar: 'BL', role: 'maintainer', joined: '2022' },
      ],
      stats: { weekly_downloads:980000,monthly_downloads:3900000,total_downloads:88000000,stars:5230,dependents:12880,open_issues:23,last_publish:'1 month ago',created:'2020-11-03',unpacked_size:'156 kB',total_files:42 },
      install: { forge:'forge add @forge/cli-kit',npm:'npm install @forge/cli-kit',yarn:'yarn add @forge/cli-kit',pnpm:'pnpm add @forge/cli-kit',bun:'bun add @forge/cli-kit' },
      versions: [
        { version:'1.4.0',date:'2025-05-10',tag:'latest',published_by:'forge-bot' },
        { version:'1.3.2',date:'2025-03-22',tag:null,published_by:'forge-bot' },
        { version:'1.3.0',date:'2025-02-14',tag:null,published_by:'blima_dev' },
        { version:'1.0.0',date:'2024-06-15',tag:null,published_by:'forge-bot' },
      ],
      dependencies:{'ansis':'^3.2.0'},devDependencies:{'typescript':'^5.4.0'},peerDependencies:{},
      engines:{ node:'>=18' },types:'./dist/index.d.ts',
      readme:`## Installation\n\`\`\`bash\nforge add @forge/cli-kit\n\`\`\`\n\n## Define a CLI\n\`\`\`typescript\nimport { cli, command, arg, flag, prompt, spinner } from '@forge/cli-kit';\n\nconst app = cli({ name: 'mytool', version: '1.0.0' });\n\napp.command(\n  command('deploy')\n    .description('Deploy your application')\n    .arg(arg('environment').choices(['staging', 'production']))\n    .flag(flag('--dry-run', 'Preview without deploying'))\n    .action(async ({ args, flags }) => {\n      const spin = spinner('Deploying...').start();\n      await deploy(args.environment, flags['dry-run']);\n      spin.succeed('Deployed successfully!');\n    })\n);\n\napp.run();\n\`\`\`\n\n## Rich Output\n\`\`\`typescript\nimport { table, tree, box } from '@forge/cli-kit';\n\ntable([['Name','Version','Status'],['velox','4.2.1','✓ ok']]);\nbox.info('Deployment complete.');\nbox.warn('Memory usage high.');\n\`\`\``,
      changelog:[
        { version:'1.4.0',date:'2025-05-10',notes:'Add box.success() and box.error(). Fix Windows terminal compatibility.' },
        { version:'1.3.0',date:'2025-02-14',notes:'New tree() output helper. prompt.multiselect() added.' },
      ],
      badge:'official', featured:true, source:'static',
    },
    {
      id: 'telos',
      name: 'telos', scope: null, version: '5.0.1',
      description: 'Next-gen testing framework with parallel execution, snapshots, coverage, mocking, and a beautiful reporter. 10× faster.',
      category: 'testing',
      keywords: ['test','testing','jest','vitest','assertion','mock','coverage','snapshot'],
      license: 'MIT', homepage: 'https://telos.run', repository: 'https://github.com/telos-dev/telos',
      bugs: 'https://github.com/telos-dev/telos/issues', funding: null,
      maintainers: [
        { name: 'Olamide Adeyemi', username: 'olamidea', avatar: 'OA', role: 'owner',      joined: '2021' },
        { name: 'Frida Lund',      username: 'fridl',    avatar: 'FL', role: 'maintainer', joined: '2022' },
      ],
      stats: { weekly_downloads:2800000,monthly_downloads:11200000,total_downloads:490000000,stars:14670,dependents:28900,open_issues:44,last_publish:'1 week ago',created:'2021-02-10',unpacked_size:'1.2 MB',total_files:128 },
      install: { forge:'forge add -D telos',npm:'npm install -D telos',yarn:'yarn add -D telos',pnpm:'pnpm add -D telos',bun:'bun add -D telos' },
      versions: [
        { version:'5.0.1',date:'2025-06-10',tag:'latest',published_by:'olamidea' },
        { version:'5.0.0',date:'2025-06-01',tag:null,published_by:'olamidea' },
        { version:'4.8.3',date:'2025-04-22',tag:null,published_by:'fridl' },
        { version:'4.0.0',date:'2024-08-01',tag:null,published_by:'olamidea' },
      ],
      dependencies:{'c8':'^10.1.0','esbuild':'^0.21.0'},devDependencies:{},peerDependencies:{},
      engines:{ node:'>=18.0.0' },
      readme:`## Installation\n\`\`\`bash\nforge add -D telos\n\`\`\`\n\n## Writing Tests\n\`\`\`typescript\nimport { test, expect, describe, beforeEach } from 'telos';\n\ndescribe('UserService', () => {\n  test('creates a user with hashed password', async () => {\n    const user = await service.create({ name: 'Aria', password: 'secret' });\n    expect(user.id).toBeString().uuid();\n    expect(user.passwordHash).toMatch(/^\\$argon2/);\n  });\n});\n\`\`\`\n\n## Mocking\n\`\`\`typescript\nimport { mock, spy } from 'telos';\n\nconst fetchUser = mock().resolves({ id: 1, name: 'Aria' });\nawait myFn();\nexpect(fetchUser).toHaveBeenCalledOnce();\n\`\`\`\n\n## Config (telos.config.ts)\n\`\`\`typescript\nexport default {\n  include: ['src/**/*.test.ts'],\n  coverage: { reporter: ['text','lcov'], threshold: 80 },\n  parallel: true,\n  timeout: 5000,\n};\n\`\`\``,
      changelog:[
        { version:'5.0.1',date:'2025-06-10',notes:'Hot fix: resolve config path on Windows. Fix snapshot serializer edge case.' },
        { version:'5.0.0',date:'2025-06-01',notes:'Complete rewrite of parallel executor. HTML coverage report revamped. Drop Node <18.' },
      ],
      badge:'popular', featured:true, source:'static',
    },
    {
      id: 'pulseq',
      name: 'pulseq', scope: null, version: '1.2.0',
      description: 'Reactive state management for any framework. Signals, computed values, and effects with automatic dependency tracking.',
      category: 'ui',
      keywords: ['state','reactive','signals','computed','effects','store','framework-agnostic'],
      license: 'MIT', homepage: 'https://pulseq.dev', repository: 'https://github.com/pulseq/pulseq',
      bugs: null, funding: null,
      maintainers: [
        { name: 'Søren Dahl', username: 'sdahl', avatar: 'SD', role: 'owner', joined: '2023' },
      ],
      stats: { weekly_downloads:430000,monthly_downloads:1700000,total_downloads:18000000,stars:7190,dependents:4300,open_issues:19,last_publish:'3 weeks ago',created:'2023-09-01',unpacked_size:'28.1 kB',total_files:14 },
      install: { forge:'forge add pulseq',npm:'npm install pulseq',yarn:'yarn add pulseq',pnpm:'pnpm add pulseq',bun:'bun add pulseq' },
      versions: [
        { version:'1.2.0',date:'2025-06-01',tag:'latest',published_by:'sdahl' },
        { version:'1.1.3',date:'2025-04-20',tag:null,published_by:'sdahl' },
        { version:'1.0.0',date:'2024-12-10',tag:null,published_by:'sdahl' },
        { version:'0.9.0',date:'2024-09-14',tag:'legacy',published_by:'sdahl' },
      ],
      dependencies:{},devDependencies:{'typescript':'^5.4.0'},peerDependencies:{},
      engines:{ node:'>=16.0.0' },types:'./dist/index.d.ts',sideEffects:false,
      readme:`## Installation\n\`\`\`bash\nforge add pulseq\n\`\`\`\n\n## Signals & Computed\n\`\`\`typescript\nimport { signal, computed, effect, batch } from 'pulseq';\n\nconst count   = signal(0);\nconst doubled = computed(() => count.get() * 2);\n\neffect(() => console.log(\`Count: \${count.get()}, doubled: \${doubled.get()}\`));\n\ncount.set(5);   // logs: Count: 5, doubled: 10\nbatch(() => { count.set(0); });\n\`\`\`\n\n## Stores\n\`\`\`typescript\nimport { store } from 'pulseq';\n\nconst cart = store({\n  items: [],\n  total: 0,\n  addItem(item) {\n    this.items.push(item);\n    this.total += item.price;\n  }\n});\n\`\`\``,
      changelog:[
        { version:'1.2.0',date:'2025-06-01',notes:'Add store() API for object-level reactivity. New peek() to read without tracking. SSR improvements.' },
        { version:'1.0.0',date:'2024-12-10',notes:'Stable release. Full TypeScript generics. Add batch() API. 2× faster than v0.9.' },
      ],
      badge:'trending', featured:true, source:'static',
    },
    {
      id: 'parca',
      name: 'parca', scope: null, version: '2.3.1',
      description: 'Universal data parser for CSV, TSV, NDJSON, Excel, Parquet, and fixed-width files with streaming and type inference.',
      category: 'data',
      keywords: ['csv','tsv','excel','parquet','json','parser','streaming','data'],
      license: 'Apache-2.0', homepage: 'https://parca.dev', repository: 'https://github.com/parca-io/parca',
      bugs: 'https://github.com/parca-io/parca/issues', funding: null,
      maintainers: [
        { name: 'Ines Oliveira', username: 'inesoliv', avatar: 'IO', role: 'owner',       joined: '2020' },
        { name: 'Dev Patel',     username: 'devp',     avatar: 'DP', role: 'maintainer',  joined: '2022' },
        { name: 'Soo-Jin Park',  username: 'soojin',   avatar: 'SP', role: 'contributor', joined: '2024' },
      ],
      stats: { weekly_downloads:1580000,monthly_downloads:6300000,total_downloads:380000000,stars:3420,dependents:11200,open_issues:31,last_publish:'5 days ago',created:'2020-06-18',unpacked_size:'284 kB',total_files:67 },
      install: { forge:'forge add parca',npm:'npm install parca',yarn:'yarn add parca',pnpm:'pnpm add parca',bun:'bun add parca' },
      versions: [
        { version:'2.3.1',date:'2025-06-08',tag:'latest',published_by:'inesoliv' },
        { version:'2.3.0',date:'2025-05-15',tag:null,published_by:'inesoliv' },
        { version:'2.0.0',date:'2024-09-12',tag:null,published_by:'devp' },
        { version:'1.9.5',date:'2024-04-21',tag:null,published_by:'devp' },
      ],
      dependencies:{'xlsx-stream':'^2.1.0'},devDependencies:{'typescript':'^5.4.0'},peerDependencies:{},
      engines:{ node:'>=18.0.0' },
      readme:`## Installation\n\`\`\`bash\nforge add parca\n\`\`\`\n\n## Parse Files\n\`\`\`typescript\nimport { parse, stream } from 'parca';\n\n// Auto-detect format, infer types\nconst data = await parse('data.csv', { inferTypes: true });\nconst rows = await parse('report.xlsx', { sheet: 'Sales Q1' });\n\n// Stream huge files without memory spike\nfor await (const row of stream('huge.csv')) {\n  await db.insert(row);\n}\n\`\`\`\n\n## Fluent Stream Pipeline\n\`\`\`typescript\nawait stream('sales.csv')\n  .filter(row => row.region === 'EMEA')\n  .map(row => ({ ...row, amount: row.amount * 1.1 }))\n  .pipe(csvWriter('adjusted.csv'));\n\`\`\``,
      changelog:[
        { version:'2.3.1',date:'2025-06-08',notes:'Fix Parquet decimal type parsing. Improve date detection for ISO 8601 with timezone offsets.' },
        { version:'2.3.0',date:'2025-05-15',notes:'Add Parquet read support. Stream API overhauled with fluent chaining. 3× CSV throughput.' },
      ],
      badge:null, featured:false, source:'static',
    },
    {
      id: 'cryptex',
      name: 'cryptex', scope: null, version: '3.1.2',
      description: 'High-level cryptographic primitives. AES-GCM, ChaCha20, Ed25519, X25519, HKDF with a safe, ergonomic API.',
      category: 'crypto',
      keywords: ['crypto','encryption','aes','ed25519','x25519','hashing','security'],
      license: 'MIT', homepage: 'https://cryptex.security', repository: 'https://github.com/cryptex-lib/cryptex',
      bugs: null, funding: null,
      maintainers: [
        { name: 'Nadia Osei',   username: 'nadosei', avatar: 'NO', role: 'owner',      joined: '2021' },
        { name: 'Kai Bergmann', username: 'kberg',   avatar: 'KB', role: 'maintainer', joined: '2022' },
      ],
      stats: { weekly_downloads:720000,monthly_downloads:2900000,total_downloads:54000000,stars:4810,dependents:8420,open_issues:5,last_publish:'2 months ago',created:'2021-04-22',unpacked_size:'92.4 kB',total_files:31 },
      install: { forge:'forge add cryptex',npm:'npm install cryptex',yarn:'yarn add cryptex',pnpm:'pnpm add cryptex',bun:'bun add cryptex' },
      versions: [
        { version:'3.1.2',date:'2025-04-08',tag:'latest',published_by:'nadosei' },
        { version:'3.1.0',date:'2025-02-20',tag:null,published_by:'nadosei' },
        { version:'3.0.0',date:'2024-10-11',tag:null,published_by:'kberg' },
        { version:'2.4.1',date:'2024-05-30',tag:null,published_by:'kberg' },
      ],
      dependencies:{},devDependencies:{'typescript':'^5.4.0'},peerDependencies:{},
      engines:{ node:'>=18.0.0' },types:'./dist/index.d.ts',
      readme:`## Installation\n\`\`\`bash\nforge add cryptex\n\`\`\`\n\n## Symmetric Encryption\n\`\`\`typescript\nimport { aes, chacha } from 'cryptex';\n\n// AES-256-GCM\nconst key = await aes.generateKey();\nconst encrypted = await aes.encrypt(key, 'Hello, world!');\nconst decrypted = await aes.decrypt(key, encrypted);\n\n// Export / import keys\nconst raw = await aes.exportKey(key);\nconst imported = await aes.importKey(raw);\n\`\`\`\n\n## Signatures & Key Exchange\n\`\`\`typescript\nimport { ed25519, x25519 } from 'cryptex';\n\nconst keypair = await ed25519.generateKeypair();\nconst sig     = await ed25519.sign(keypair.privateKey, message);\nconst valid   = await ed25519.verify(keypair.publicKey, message, sig);\n\nconst alice = await x25519.generateKeypair();\nconst bob   = await x25519.generateKeypair();\nconst shared = await x25519.sharedSecret(alice.privateKey, bob.publicKey);\n\`\`\``,
      changelog:[
        { version:'3.1.2',date:'2025-04-08',notes:'Fix timing issue in constant-time comparison. Add hash.blake3() via WASM fallback.' },
        { version:'3.0.0',date:'2024-10-11',notes:'Add Argon2id. New hkdf module. Breaking: removed deprecated md5() and sha1().' },
      ],
      badge:null, featured:false, source:'static',
    },
    {
      id: 'inferno-ml',
      name: 'inferno-ml', scope: null, version: '0.8.3',
      description: 'Lightweight ML inference for Node.js and browsers. Run ONNX, TensorFlow Lite models with GPU acceleration.',
      category: 'ai',
      keywords: ['ml','inference','onnx','tensorflow','ai','machine-learning','gpu','wasm'],
      license: 'Apache-2.0', homepage: 'https://inferno-ml.dev', repository: 'https://github.com/inferno-ml/inferno-ml',
      bugs: null, funding: null,
      maintainers: [
        { name: 'Zara Ahmed',  username: 'zarahmed', avatar: 'ZA', role: 'owner',      joined: '2023' },
        { name: 'Emil Torres', username: 'etorres',  avatar: 'ET', role: 'maintainer', joined: '2024' },
      ],
      stats: { weekly_downloads:180000,monthly_downloads:720000,total_downloads:4200000,stars:3810,dependents:980,open_issues:28,last_publish:'2 weeks ago',created:'2023-11-15',unpacked_size:'8.4 MB',total_files:89 },
      install: { forge:'forge add inferno-ml',npm:'npm install inferno-ml',yarn:'yarn add inferno-ml',pnpm:'pnpm add inferno-ml',bun:'bun add inferno-ml' },
      versions: [
        { version:'0.8.3',date:'2025-05-28',tag:'latest',published_by:'zarahmed' },
        { version:'0.8.0',date:'2025-04-10',tag:null,published_by:'zarahmed' },
        { version:'0.7.2',date:'2025-02-20',tag:null,published_by:'etorres' },
        { version:'0.6.0',date:'2024-12-01',tag:'legacy',published_by:'etorres' },
      ],
      dependencies:{'onnxruntime-node':'^1.17.0'},devDependencies:{'typescript':'^5.4.0'},peerDependencies:{},
      engines:{ node:'>=18.0.0' },
      readme:`## Installation\n\`\`\`bash\nforge add inferno-ml\n\`\`\`\n\n## Load and Run a Model\n\`\`\`typescript\nimport { Model, hub } from 'inferno-ml';\n\nconst model = await Model.load('./sentiment.onnx');\nconst result = await model.run({ input_ids: tokenize('I love this!') });\n\n// From Model Hub\nconst bert = await hub.load('inferno/bert-sentiment-v2');\nconst sentiment = await bert\n  .pipe(tokenizer('bert-base'))\n  .run('This movie is fantastic!');\n// → { label: 'POSITIVE', score: 0.997 }\n\`\`\``,
      changelog:[
        { version:'0.8.3',date:'2025-05-28',notes:'Fix WebGPU backend on Safari 18. Add model.quantize() for 4-bit compression.' },
        { version:'0.8.0',date:'2025-04-10',notes:'WebGPU acceleration (experimental). Model streaming. Add TFLite runtime.' },
      ],
      badge:'new', featured:false, source:'static',
    },
  ],
};

// ─────────────────────────────────────────────
// PUBLISHED PACKAGE STORE (runtime, from PHP)
// ─────────────────────────────────────────────
const PublishedStore = {
  _map: new Map(),  // id → full package object
  loaded: false,
  loading: false,

  get list() { return [...this._map.values()]; },

  async load(force = false) {
    if ((this.loaded && !force) || this.loading) return;
    this.loading = true;
    try {
      const res  = await fetch('api/auth.php?action=list_packages&limit=200');
      const data = await res.json();
      if (data.ok && Array.isArray(data.packages)) {
        this._map.clear();
        data.packages.forEach(p => {
          const norm = normalizePublished(p, false);
          this._map.set(norm.id, norm);
        });
      }
    } catch(e) { /* API not available in static preview */ }
    finally { this.loaded = true; this.loading = false; }
  },

  async loadFull(pkgName) {
    try {
      const res  = await fetch(`api/auth.php?action=get_package&name=${encodeURIComponent(pkgName)}`);
      const data = await res.json();
      if (data.ok && data.package) {
        const norm = normalizePublished(data.package, true);
        this._map.set(norm.id, norm);
        return norm;
      }
    } catch(e) {}
    return null;
  },

  upsertFromPublish(raw) {
    const norm = normalizePublished(raw, true);
    this._map.set(norm.id, norm);
    return norm;
  },
};

// ─────────────────────────────────────────────
// NORMALIZE PHP → unified package shape
// ─────────────────────────────────────────────
function normalizePublished(p, full = false) {
  const pkgName  = p.name || '';
  const isScoped = pkgName.startsWith('@');
  const scope    = isScoped ? pkgName.split('/')[0] : null;
  const bareName = isScoped ? pkgName.split('/').slice(1).join('/') : pkgName;
  const latest   = (p.dist_tags && p.dist_tags.latest) ? p.dist_tags.latest
                   : (p.versions && p.versions.length) ? p.versions[p.versions.length - 1].version
                   : p.version || '0.1.0';

  // Versions — keep original order (oldest first), mark latest
  const rawVersions = Array.isArray(p.versions) ? p.versions : [];
  const versions = rawVersions.map(v => ({
    version:      v.version,
    date:         v.date || p.updated || p.created || '',
    tag:          v.version === latest ? 'latest' : (v.tag && v.tag !== 'latest' ? v.tag : null),
    published_by: v.published_by || p.owner || '',
    notes:        v.changelog || '',
  })).reverse(); // newest first for display

  // Install commands — support versioned installs too
  const install = {
    forge: `forge add ${pkgName}`,
    npm:   `npm install ${pkgName}`,
    yarn:  `yarn add ${pkgName}`,
    pnpm:  `pnpm add ${pkgName}`,
    bun:   `bun add ${pkgName}`,
  };

  // Maintainer card
  const ownerInitials = (p.owner || 'UN').slice(0, 2).toUpperCase();
  const maintainers = [{
    name:     p.owner || 'Unknown',
    username: p.owner || 'unknown',
    avatar:   ownerInitials,
    role:     'owner',
    joined:   (p.created || '').slice(0, 4) || '—',
  }];

  // Changelog from versions
  const changelog = rawVersions
    .filter(v => v.changelog)
    .map(v => ({ version: v.version, date: v.date || '', notes: v.changelog }))
    .reverse();

  // Compute last_publish label
  const lastPub = relativeDate(p.updated || p.created);

  const stats = {
    weekly_downloads:  p.downloads || 0,
    monthly_downloads: 0,
    total_downloads:   p.downloads || 0,
    stars:             p.stars || 0,
    dependents:        0,
    open_issues:       0,
    last_publish:      lastPub,
    created:           p.created || '',
    unpacked_size:     '—',
    total_files:       versions.length,
  };

  return {
    id:          pkgName,        // full name (with scope) as unique id
    name:        bareName,
    scope,
    version:     latest,
    description: p.description  || '—',
    category:    p.category     || 'utilities',
    keywords:    Array.isArray(p.keywords) ? p.keywords : [],
    license:     p.license      || 'MIT',
    homepage:    p.homepage     || '',
    repository:  p.repository   || '',
    bugs: null, funding: null,
    maintainers,
    stats,
    install,
    versions,
    dependencies: {}, devDependencies: {}, peerDependencies: {},
    engines: {},
    readme:    full ? (p.readme || `# ${pkgName}\n\nNo readme provided.`) : '',
    changelog,
    badge:     null,
    featured:  false,
    source:    'published',
    private:   p.private || false,
    owner:     p.owner   || '',
  };
}

// ─────────────────────────────────────────────
// UNIFIED QUERY API
// Static packages + published packages merged.
// Published package with same name shadows static.
// ─────────────────────────────────────────────
function getAllPackages() {
  const map = new Map();
  REGISTRY.packages.forEach(p => map.set(p.id, p));
  PublishedStore.list.filter(p => !p.private).forEach(p => map.set(p.id, p));
  return [...map.values()];
}

function getPackage(id) {
  // 1. Check published store first (has full readme)
  if (PublishedStore._map.has(id)) return PublishedStore._map.get(id);
  // 2. Fall back to static
  return REGISTRY.packages.find(p => p.id === id) || null;
}

function getFeatured() {
  const featured = REGISTRY.packages.filter(p => p.featured);
  // Append newest published packages up to 2
  const pub = PublishedStore.list.filter(p => !p.private).slice(0, 2);
  const ids  = new Set(featured.map(p => p.id));
  pub.forEach(p => { if (!ids.has(p.id)) featured.push(p); });
  return featured;
}

function searchPackages(query) {
  if (!query || !query.trim()) return getAllPackages();
  const q = query.toLowerCase().trim();
  return getAllPackages().filter(p =>
    p.name.toLowerCase().includes(q) ||
    (p.scope && p.scope.toLowerCase().includes(q)) ||
    p.description.toLowerCase().includes(q) ||
    (p.keywords || []).some(k => k.toLowerCase().includes(q)) ||
    p.category.toLowerCase().includes(q) ||
    (p.owner && p.owner.toLowerCase().includes(q)) ||
    p.license.toLowerCase().includes(q)
  );
}

function getByCategory(cat) {
  return getAllPackages().filter(p => p.category === cat);
}

function sortPackages(pkgs, by) {
  const copy = [...pkgs];
  if (by === 'popular')   return copy.sort((a, b) => (b.stats.weekly_downloads||0) - (a.stats.weekly_downloads||0));
  if (by === 'stars')     return copy.sort((a, b) => (b.stats.stars||0) - (a.stats.stars||0));
  if (by === 'newest')    return copy.sort((a, b) => new Date(b.stats.created||0) - new Date(a.stats.created||0));
  if (by === 'updated')   return copy.sort((a, b) => new Date(b.stats.last_publish||0) - new Date(a.stats.last_publish||0));
  if (by === 'az')        return copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy; // relevance — keep natural order
}

// ─────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────
function formatDownloads(n) {
  n = Number(n) || 0;
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K';
  return n === 0 ? '0' : String(n);
}

function relativeDate(dateStr) {
  if (!dateStr || dateStr === '—') return '—';
  const then = new Date(dateStr);
  const now  = new Date();
  const d    = Math.floor((now - then) / 86400000);
  if (isNaN(d)) return dateStr;
  if (d <  1)   return 'Today';
  if (d <  7)   return `${d}d ago`;
  if (d < 30)   return `${Math.floor(d / 7)}w ago`;
  if (d < 365)  return `${Math.floor(d / 30)}mo ago`;
  return `${Math.floor(d / 365)}y ago`;
}
