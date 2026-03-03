<?php
/**
 * FORGE — Auth + Publish API
 * File-based storage (no DB required)
 * Sessions stored as JSON files
 */

// ─────────────────────────────────────────────
// CORS + Headers
// ─────────────────────────────────────────────
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Session-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ─────────────────────────────────────────────
// PATHS
// ─────────────────────────────────────────────
define('DATA_DIR',     __DIR__ . '/../data');
define('USERS_FILE',   DATA_DIR . '/users.json');
define('PKGS_DIR',     DATA_DIR . '/packages');
define('SESSIONS_DIR', DATA_DIR . '/sessions');

// Ensure directories exist
foreach ([DATA_DIR, PKGS_DIR, SESSIONS_DIR] as $dir) {
    if (!is_dir($dir)) mkdir($dir, 0755, true);
}

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function readJson($path, $default = []) {
    if (!file_exists($path)) return $default;
    $raw = file_get_contents($path);
    $data = json_decode($raw, true);
    return is_array($data) ? $data : $default;
}

function writeJson($path, $data) {
    $dir = dirname($path);
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    return file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function error($msg, $code = 400) {
    respond(['ok' => false, 'error' => $msg], $code);
}

function success($data = []) {
    respond(array_merge(['ok' => true], $data));
}

function generateToken() {
    return bin2hex(random_bytes(32));
}

// ─────────────────────────────────────────────
// SESSION MANAGEMENT
// ─────────────────────────────────────────────
function createSession($username) {
    $token = generateToken();
    $session = [
        'username' => $username,
        'created'  => time(),
        'expires'  => time() + (30 * 24 * 3600), // 30 days
        'token'    => $token,
    ];
    writeJson(SESSIONS_DIR . "/{$token}.json", $session);
    return $token;
}

function getSession() {
    $token = $_SERVER['HTTP_X_SESSION_TOKEN']
          ?? $_COOKIE['forge_session']
          ?? null;

    if (!$token) return null;

    $path = SESSIONS_DIR . "/{$token}.json";
    if (!file_exists($path)) return null;

    $session = readJson($path);
    if (!$session || $session['expires'] < time()) {
        @unlink($path);
        return null;
    }

    return $session;
}

function requireAuth() {
    $session = getSession();
    if (!$session) error('Not authenticated. Please sign in.', 401);
    return $session;
}

function deleteSession($token) {
    $path = SESSIONS_DIR . "/{$token}.json";
    if (file_exists($path)) @unlink($path);
}

// ─────────────────────────────────────────────
// USER HELPERS
// ─────────────────────────────────────────────
function getUsers() {
    return readJson(USERS_FILE, []);
}

function saveUsers($users) {
    writeJson(USERS_FILE, $users);
}

function findUser($username) {
    $users = getUsers();
    foreach ($users as $u) {
        if (strtolower($u['username']) === strtolower($username)) return $u;
    }
    return null;
}

function findUserByEmail($email) {
    $users = getUsers();
    foreach ($users as $u) {
        if (strtolower($u['email']) === strtolower($email)) return $u;
    }
    return null;
}

function sanitizeUsername($u) {
    return preg_replace('/[^a-zA-Z0-9_\-]/', '', $u);
}

function validatePackageName($name) {
    // npm-style: lowercase, alphanumeric + hyphens, optional @scope/
    return preg_match('/^(@[a-z0-9\-]+\/)?[a-z0-9][a-z0-9\-_.]*$/', $name);
}

// ─────────────────────────────────────────────
// PUBLIC USER PROFILE (safe to expose)
// ─────────────────────────────────────────────
function publicUser($u) {
    return [
        'username'   => $u['username'],
        'name'       => $u['name'],
        'email'      => $u['email'],
        'bio'        => $u['bio'] ?? '',
        'website'    => $u['website'] ?? '',
        'github'     => $u['github'] ?? '',
        'avatar'     => $u['avatar'] ?? strtoupper(substr($u['username'], 0, 2)),
        'joined'     => $u['joined'],
        'role'       => $u['role'] ?? 'member',
    ];
}

// ─────────────────────────────────────────────
// ROUTER
// ─────────────────────────────────────────────
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

switch ($action) {

    // ═══════════════════════════════════════
    // REGISTER
    // ═══════════════════════════════════════
    case 'register':
        if ($method !== 'POST') error('Method not allowed', 405);

        $username = sanitizeUsername(trim($body['username'] ?? ''));
        $email    = strtolower(trim($body['email'] ?? ''));
        $password = $body['password'] ?? '';
        $name     = trim($body['name'] ?? $username);

        // Validate
        if (strlen($username) < 3)       error('Username must be at least 3 characters.');
        if (strlen($username) > 40)      error('Username must be 40 characters or less.');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) error('Invalid email address.');
        if (strlen($password) < 8)       error('Password must be at least 8 characters.');
        if (findUser($username))         error('Username already taken.');
        if (findUserByEmail($email))     error('Email already registered.');

        // Reserved names
        $reserved = ['admin','root','forge','npm','system','api','www','support'];
        if (in_array(strtolower($username), $reserved)) error('That username is reserved.');

        $users = getUsers();
        $users[] = [
            'username'      => $username,
            'name'          => $name ?: $username,
            'email'         => $email,
            'password_hash' => password_hash($password, PASSWORD_ARGON2ID),
            'bio'           => '',
            'website'       => '',
            'github'        => '',
            'avatar'        => strtoupper(substr($username, 0, 2)),
            'role'          => count($users) === 0 ? 'admin' : 'member',
            'joined'        => date('Y-m-d'),
            'joined_ts'     => time(),
            'packages'      => [],
        ];
        saveUsers($users);

        $token = createSession($username);
        success([
            'token' => $token,
            'user'  => publicUser(end($users)),
            'message' => "Welcome to Forge, {$username}!",
        ]);
        break;

    // ═══════════════════════════════════════
    // LOGIN
    // ═══════════════════════════════════════
    case 'login':
        if ($method !== 'POST') error('Method not allowed', 405);

        $login    = strtolower(trim($body['login'] ?? ''));    // username OR email
        $password = $body['password'] ?? '';

        if (!$login || !$password) error('Please enter your username and password.');

        // Find by username or email
        $user = findUser($login) ?? findUserByEmail($login);
        if (!$user) error('Invalid username or password.');
        if (!password_verify($password, $user['password_hash'])) error('Invalid username or password.');

        $token = createSession($user['username']);
        success([
            'token' => $token,
            'user'  => publicUser($user),
            'message' => "Welcome back, {$user['name']}!",
        ]);
        break;

    // ═══════════════════════════════════════
    // LOGOUT
    // ═══════════════════════════════════════
    case 'logout':
        $session = getSession();
        if ($session) {
            $token = $_SERVER['HTTP_X_SESSION_TOKEN'] ?? $_COOKIE['forge_session'] ?? '';
            deleteSession($token);
        }
        success(['message' => 'Logged out successfully.']);
        break;

    // ═══════════════════════════════════════
    // ME (get current user)
    // ═══════════════════════════════════════
    case 'me':
        $session = getSession();
        if (!$session) respond(['ok' => false, 'user' => null]);
        $user = findUser($session['username']);
        if (!$user) respond(['ok' => false, 'user' => null]);
        success(['user' => publicUser($user)]);
        break;

    // ═══════════════════════════════════════
    // UPDATE PROFILE
    // ═══════════════════════════════════════
    case 'update_profile':
        if ($method !== 'POST') error('Method not allowed', 405);
        $session = requireAuth();

        $users = getUsers();
        foreach ($users as &$u) {
            if ($u['username'] !== $session['username']) continue;

            $allowed = ['name', 'bio', 'website', 'github'];
            foreach ($allowed as $field) {
                if (isset($body[$field])) {
                    $u[$field] = trim(substr($body[$field], 0, 300));
                }
            }

            // Email change
            if (!empty($body['email'])) {
                $newEmail = strtolower(trim($body['email']));
                if (!filter_var($newEmail, FILTER_VALIDATE_EMAIL)) error('Invalid email.');
                $existing = findUserByEmail($newEmail);
                if ($existing && $existing['username'] !== $session['username']) error('Email already in use.');
                $u['email'] = $newEmail;
            }

            // Password change
            if (!empty($body['new_password'])) {
                if (empty($body['current_password'])) error('Current password required.');
                if (!password_verify($body['current_password'], $u['password_hash'])) error('Current password incorrect.');
                if (strlen($body['new_password']) < 8) error('New password too short.');
                $u['password_hash'] = password_hash($body['new_password'], PASSWORD_ARGON2ID);
            }

            saveUsers($users);
            success(['user' => publicUser($u), 'message' => 'Profile updated.']);
        }
        error('User not found.', 404);
        break;

    // ═══════════════════════════════════════
    // PUBLISH PACKAGE
    // ═══════════════════════════════════════
    case 'publish':
        if ($method !== 'POST') error('Method not allowed', 405);
        $session = requireAuth();

        $name        = trim($body['name'] ?? '');
        $version     = trim($body['version'] ?? '1.0.0');
        $description = trim($body['description'] ?? '');
        $category    = trim($body['category'] ?? 'utilities');
        $keywords    = $body['keywords'] ?? [];
        $license     = trim($body['license'] ?? 'MIT');
        $homepage    = trim($body['homepage'] ?? '');
        $repository  = trim($body['repository'] ?? '');
        $readme      = trim($body['readme'] ?? '');
        $changelog   = trim($body['changelog'] ?? '');
        $isPrivate   = (bool)($body['private'] ?? false);

        // Validate
        if (!$name)                             error('Package name is required.');
        if (!validatePackageName($name))        error('Invalid package name. Use lowercase letters, numbers, hyphens only. Optionally @scope/name.');
        if (strlen($description) < 10)         error('Description must be at least 10 characters.');
        if (!preg_match('/^\d+\.\d+\.\d+/', $version)) error('Version must follow semver (e.g. 1.0.0).');

        $validCategories = ['utilities','networking','crypto','data','ui','testing','devtools','ai'];
        if (!in_array($category, $validCategories)) error('Invalid category.');

        // Clean keywords
        if (is_string($keywords)) {
            $keywords = array_filter(array_map('trim', explode(',', $keywords)));
        }
        $keywords = array_slice(array_values(array_unique($keywords)), 0, 15);

        // Check package ownership
        $pkgPath = PKGS_DIR . "/{$name}.json";
        if (file_exists($pkgPath)) {
            $existing = readJson($pkgPath);
            if ($existing['owner'] !== $session['username']) {
                error('You do not own this package.', 403);
            }
            // Check version not already published
            foreach ($existing['versions'] as $v) {
                if ($v['version'] === $version) error("Version {$version} already published.");
            }
        }

        $now = date('Y-m-d');
        $nowTs = time();

        // Build package record
        if (!file_exists($pkgPath)) {
            // New package
            $pkg = [
                'name'         => $name,
                'owner'        => $session['username'],
                'description'  => $description,
                'category'     => $category,
                'keywords'     => $keywords,
                'license'      => $license,
                'homepage'     => $homepage,
                'repository'   => $repository,
                'private'      => $isPrivate,
                'created'      => $now,
                'created_ts'   => $nowTs,
                'downloads'    => 0,
                'stars'        => 0,
                'maintainers'  => [$session['username']],
                'versions'     => [],
                'readme'       => $readme,
                'changelog'    => [],
                'dist_tags'    => ['latest' => $version],
            ];
        } else {
            $pkg = readJson($pkgPath);
            $pkg['description'] = $description;
            $pkg['keywords']    = $keywords;
            $pkg['license']     = $license;
            $pkg['homepage']    = $homepage;
            $pkg['repository']  = $repository;
            $pkg['readme']      = $readme;
            $pkg['dist_tags']['latest'] = $version;
        }

        // Add version entry
        $pkg['versions'][] = [
            'version'    => $version,
            'date'       => $now,
            'date_ts'    => $nowTs,
            'published_by' => $session['username'],
            'changelog'  => $changelog,
            'tag'        => 'latest',
        ];

        // Update changelog array
        if ($changelog) {
            $pkg['changelog'][] = [
                'version' => $version,
                'date'    => $now,
                'notes'   => $changelog,
            ];
        }

        $pkg['updated']    = $now;
        $pkg['updated_ts'] = $nowTs;

        writeJson($pkgPath, $pkg);

        // Update user's packages list
        $users = getUsers();
        foreach ($users as &$u) {
            if ($u['username'] !== $session['username']) continue;
            if (!isset($u['packages'])) $u['packages'] = [];
            if (!in_array($name, $u['packages'])) $u['packages'][] = $name;
            break;
        }
        saveUsers($users);

        success([
            'message'  => "Published {$name}@{$version} successfully!",
            'package'  => $name,
            'version'  => $version,
        ]);
        break;

    // ═══════════════════════════════════════
    // GET PUBLISHED PACKAGES
    // ═══════════════════════════════════════
    case 'my_packages':
        $session = requireAuth();
        $pkgs = [];
        foreach (glob(PKGS_DIR . '/*.json') as $file) {
            $p = readJson($file);
            if ($p['owner'] === $session['username']) {
                $pkgs[] = [
                    'name'        => $p['name'],
                    'description' => $p['description'],
                    'version'     => $p['dist_tags']['latest'] ?? '—',
                    'category'    => $p['category'],
                    'license'     => $p['license'],
                    'downloads'   => $p['downloads'],
                    'stars'       => $p['stars'],
                    'created'     => $p['created'],
                    'updated'     => $p['updated'],
                    'private'     => $p['private'],
                    'versions'    => count($p['versions']),
                ];
            }
        }
        // Sort by updated desc
        usort($pkgs, fn($a,$b) => strcmp($b['updated'],$a['updated']));
        success(['packages' => $pkgs, 'total' => count($pkgs)]);
        break;

    // ═══════════════════════════════════════
    // UNPUBLISH (delete a version or whole pkg)
    // ═══════════════════════════════════════
    case 'unpublish':
        if ($method !== 'POST') error('Method not allowed', 405);
        $session = requireAuth();

        $name    = trim($body['name'] ?? '');
        $version = trim($body['version'] ?? '');

        $pkgPath = PKGS_DIR . "/{$name}.json";
        if (!file_exists($pkgPath)) error('Package not found.', 404);

        $pkg = readJson($pkgPath);
        if ($pkg['owner'] !== $session['username']) error('Not authorized.', 403);

        if ($version) {
            // Remove specific version
            $pkg['versions'] = array_values(array_filter($pkg['versions'], fn($v) => $v['version'] !== $version));
            if (empty($pkg['versions'])) {
                // No versions left, delete the package
                unlink($pkgPath);
                success(['message' => "Package {$name} deleted (no versions remaining)."]);
            }
            // Update latest tag
            if (!empty($pkg['versions'])) {
                $last = end($pkg['versions']);
                $pkg['dist_tags']['latest'] = $last['version'];
            }
            writeJson($pkgPath, $pkg);
            success(['message' => "Unpublished {$name}@{$version}."]);
        } else {
            // Delete entire package
            unlink($pkgPath);
            $users = getUsers();
            foreach ($users as &$u) {
                if ($u['username'] !== $session['username']) continue;
                $u['packages'] = array_values(array_filter($u['packages'] ?? [], fn($p) => $p !== $name));
                break;
            }
            saveUsers($users);
            success(['message' => "Package {$name} unpublished."]);
        }
        break;

    // ═══════════════════════════════════════
    // GET PACKAGE (published ones)
    // ═══════════════════════════════════════
    case 'get_package':
        $name = trim($_GET['name'] ?? '');
        if (!$name) error('Package name required.');
        $pkgPath = PKGS_DIR . "/{$name}.json";
        if (!file_exists($pkgPath)) error('Package not found.', 404);
        $pkg = readJson($pkgPath);
        // Don't expose private packages to non-owners
        $session = getSession();
        if ($pkg['private'] && (!$session || $session['username'] !== $pkg['owner'])) {
            error('Package not found.', 404);
        }
        success(['package' => $pkg]);
        break;

    // ═══════════════════════════════════════
    // LIST ALL PUBLISHED PACKAGES
    // ═══════════════════════════════════════
    case 'list_packages':
        $session = getSession();
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(50, max(1, (int)($_GET['limit'] ?? 20)));
        $q = strtolower(trim($_GET['q'] ?? ''));
        $cat = trim($_GET['cat'] ?? '');

        $pkgs = [];
        foreach (glob(PKGS_DIR . '/*.json') as $file) {
            $p = readJson($file);
            if ($p['private'] && (!$session || $session['username'] !== $p['owner'])) continue;
            if ($q && strpos(strtolower($p['name']), $q) === false
                   && strpos(strtolower($p['description']), $q) === false) continue;
            if ($cat && $p['category'] !== $cat) continue;
            $pkgs[] = [
                'name' => $p['name'], 'description' => $p['description'],
                'version' => $p['dist_tags']['latest'] ?? '—',
                'category' => $p['category'], 'license' => $p['license'],
                'owner' => $p['owner'], 'updated' => $p['updated'],
                'downloads' => $p['downloads'], 'stars' => $p['stars'],
                'private' => $p['private'],
            ];
        }
        $total = count($pkgs);
        $pkgs = array_slice($pkgs, ($page-1)*$limit, $limit);
        success(['packages' => $pkgs, 'total' => $total, 'page' => $page]);
        break;

    // ═══════════════════════════════════════
    // GET USER PROFILE (public)
    // ═══════════════════════════════════════
    case 'user_profile':
        $username = trim($_GET['username'] ?? '');
        if (!$username) error('Username required.');
        $user = findUser($username);
        if (!$user) error('User not found.', 404);

        $pkgs = [];
        foreach ($user['packages'] ?? [] as $pkgName) {
            $pkgPath = PKGS_DIR . "/{$pkgName}.json";
            if (!file_exists($pkgPath)) continue;
            $p = readJson($pkgPath);
            if ($p['private']) continue;
            $pkgs[] = ['name' => $p['name'], 'description' => $p['description'],
                       'version' => $p['dist_tags']['latest'] ?? '—',
                       'downloads' => $p['downloads'], 'updated' => $p['updated']];
        }
        success(['user' => publicUser($user), 'packages' => $pkgs]);
        break;

    default:
        error('Unknown action: ' . $action, 404);
}
