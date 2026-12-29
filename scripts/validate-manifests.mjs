import { readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const name = 'kurzly';
const endpoint = 'https://kurzly.net/api/mcp';
const repository = 'https://github.com/lukiyh12/kurzly-plugin';
const skillFile = 'skills/kurzly/SKILL.md';
const pluginFiles = ['plugin.json', '.claude-plugin/plugin.json', '.cursor-plugin/plugin.json'];
const mcpFiles = { 'mcp_config.json': 'serverUrl', '.mcp.json': 'url' };
const errors = new Set();

const report = (file, message) => errors.add(file + ': ' + message);
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function read(file) {
  try {
    return readFileSync(resolve(root, file), 'utf8');
  } catch {
    report(file, 'could not read file');
  }
}

const email = /[a-z0-9.!#$%&'*+/=?^_~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
const credentials = [
  /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/,
  /\b(?:github_pat_|gh[pousr]_|xox[baprs]-|sk-(?:proj-)?|AIza|(?:AKIA|ASIA))[a-z0-9_-]{16,}\b/i,
  /\beyJ[a-z0-9_-]+\.[a-z0-9_-]+\.[a-z0-9_-]+\b/i,
  /\bBearer[ \t]+(?=[a-z0-9._~+/-]*[0-9._~+/-])[a-z0-9._~+/-]{8,}={0,2}(?![a-z0-9._~+/=$-])/i,
  /\bAuthorization[ \t]*:[ \t]*Basic[ \t]+[a-z0-9+/]+=*/i,
  /\bhttps?:\/\/[^/\s@]+:[^/\s@]+@/i,
  /[?&](?:access_token|api_key|client_secret|token|password)=[^&#\s]+/i,
  /\b(?:api[_-]?key|(?:access|refresh|auth)[_-]?token|client[_-]?secret|password)[ \t]*[:=][ \t]*["']?[a-z0-9._~+/-]{4,}/i,
];
const secretKey = /(?:^|_)(?:authorization|api_?key|(?:access_|refresh_|auth_|id_|session_)?token|secret|password|private_?key|credential)s?$/i;
const envReference = /^\s*(?:(?:Bearer|Basic)\s+)?\$\{(?:env:)?[a-z_][a-z0-9_]*\}\s*$/i;

function inspectText(file, text) {
  if ([...text.matchAll(email)].some(([address]) => address.toLowerCase() !== 'support@kurzly.net')) {
    report(file, 'unexpected email address');
  }
  if (credentials.some((pattern) => pattern.test(text))) {
    report(file, 'possible hardcoded credential');
  }
}

function isInside(path) {
  const fromRoot = relative(root, path);
  return fromRoot !== '..' && !fromRoot.startsWith('..' + sep) && !isAbsolute(fromRoot);
}

function checkPath(file, field, value) {
  try {
    if (typeof value === 'string' && value.trim() && !isAbsolute(value)) {
      const path = resolve(root, value);
      if (isInside(path) && isInside(realpathSync(path))) {
        const stat = statSync(path);
        if (stat.isFile() || (field === 'skills' && stat.isDirectory())) return true;
      }
    }
  } catch {
    // A missing or unreadable path is reported without printing its value.
  }
  report(file, field + ' must reference an existing path inside the repository');
  return false;
}

function inspect(file, value) {
  if (typeof value === 'string') {
    inspectText(file, value);
  } else if (Array.isArray(value)) {
    value.forEach((entry) => inspect(file, entry));
  } else if (isObject(value)) {
    for (const [key, entry] of Object.entries(value)) {
      inspectText(file, key);
      const normalizedKey = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replaceAll('-', '_');
      if (secretKey.test(normalizedKey) && entry != null && entry !== '' &&
          !(typeof entry === 'string' && envReference.test(entry))) {
        report(file, 'possible hardcoded credential in a sensitive field');
      }
      if (['icon', 'logo', 'skill', 'skills'].includes(key)) {
        const paths = key === 'skills' && Array.isArray(entry) && entry.length ? entry : [entry];
        paths.forEach((path) => checkPath(file, key, path));
      }
      inspect(file, entry);
    }
  }
}

function readManifest(file) {
  const text = read(file);
  if (text === undefined) return;
  inspectText(file, text);
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    report(file, 'invalid JSON');
    return;
  }
  if (!isObject(value)) {
    report(file, 'expected a JSON object');
    return;
  }
  inspect(file, value);
  return value;
}

const plugins = pluginFiles.map(readManifest);
for (const [index, plugin] of plugins.entries()) {
  if (!plugin) continue;
  const file = pluginFiles[index];
  if (plugin.name !== name) report(file, 'name must be ' + name);
  if (typeof plugin.version !== 'string' || !plugin.version.trim()) {
    report(file, 'version must be a nonempty string');
  } else if (index !== 0 && plugins[0] && plugin.version !== plugins[0].version) {
    report(file, 'version must match plugin.json');
  }
  if (plugin.repository !== repository) report(file, 'repository must be ' + repository);
  if (plugin.license !== 'MIT') report(file, 'license must be MIT');
  if (file !== '.claude-plugin/plugin.json' && !Object.hasOwn(plugin, 'logo')) {
    report(file, 'logo is required');
  }
}

for (const [file, urlField] of Object.entries(mcpFiles)) {
  const config = readManifest(file);
  if (!config) continue;
  const servers = config.mcpServers;
  if (!isObject(servers) || Object.keys(servers).length !== 1 || !Object.hasOwn(servers, name)) {
    report(file, 'mcpServers must contain only ' + name);
  }
  const server = servers?.[name];
  if (!isObject(server) || server[urlField] !== endpoint ||
      ['url', 'serverUrl'].some((field) => Object.hasOwn(server, field) && server[field] !== endpoint)) {
    report(file, 'mcpServers.kurzly.' + urlField + ' must be ' + endpoint);
  }
  if (file === '.mcp.json' && server?.type !== 'http') {
    report(file, 'mcpServers.kurzly.type must be http');
  }
}

function readSkillFrontmatter(text) {
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  if (frontmatter === undefined) return;
  const fields = new Map();
  let allowsContinuation = false;
  for (const line of frontmatter.split(/\r?\n/)) {
    if (/^\s*(?:#.*)?$/.test(line)) continue;
    if (/^ /.test(line)) {
      if (!allowsContinuation) return;
      continue;
    }
    const field = line.match(/^([a-z][a-z0-9_-]*):(?:[ \t]+(.*)|$)/i);
    if (!field || fields.has(field[1])) return;
    const [, key, value = ''] = field;
    const quoted = value.match(/^(?:"((?:[^"\\]|\\.)*)"|'((?:[^']|'')*)')(?:[ \t]+#.*)?[ \t]*$/);
    const plain = value.replace(/(?:^|[ \t]+)#.*$/, '').trimEnd();
    const block = /^[>|](?:[+-][1-9]?|[1-9][+-]?)?$/.test(plain);
    if (!quoted && !block && (/^["'|>]/.test(plain) || /:(?:[ \t]|$)/.test(plain))) return;
    fields.set(key, quoted ? (quoted[1] ?? quoted[2]) : plain);
    allowsContinuation = block || plain === '';
  }
  return fields;
}

const skill = checkPath(skillFile, 'skill', skillFile) ? read(skillFile) : undefined;
if (skill !== undefined) {
  inspectText(skillFile, skill);
  const frontmatter = readSkillFrontmatter(skill);
  if (!frontmatter) {
    report(skillFile, 'invalid or unsupported frontmatter');
  } else if (frontmatter.get('name') !== name) {
    report(skillFile, 'frontmatter name must be ' + name);
  }
  const urls = [...skill.matchAll(/(<|\(|\x60)?(https?:\/\/[^\s<>"')\x60\]]+)/gi)]
    .map(([, delimiter, url]) => delimiter ? url : url.replace(/[.,;!]+$/, ''));
  const mcpUrls = urls.filter((url) => {
    try {
      return /^\/api\/mcp(?:[/.]|$)/i.test(new URL(url).pathname);
    } catch {
      return false;
    }
  });
  if (!mcpUrls.length || mcpUrls.some((url) => url !== endpoint)) {
    report(skillFile, 'MCP URL must be ' + endpoint);
  }
}

if (errors.size > 0) {
  console.error([...errors].join('\n'));
  process.exitCode = 1;
} else {
  console.log('Validated 6 Kurzly manifests.');
}
