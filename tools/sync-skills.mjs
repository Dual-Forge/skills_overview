import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import YAML from 'yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.join(__dirname, '..');
const TEMPLATE_PATH = path.join(PROJECT_ROOT, 'skills-overview.template.html');
const OUTPUT_PATH = path.join(PROJECT_ROOT, 'skills-overview.html');

const SKILLS_ROOT =
  process.env.AGENTS_SKILLS_ROOT || path.join(os.homedir(), '.agents', 'skills');

const PLACEHOLDER = '%%%SKILLS_JSON%%%';

function parseFrontmatter(content) {
  if (!content.startsWith('---')) return {};
  const end = content.indexOf('\n---', 3);
  if (end === -1) return {};
  const raw = content.slice(3, end).trim();
  try {
    return YAML.parse(raw) || {};
  } catch (e) {
    console.warn('YAML parse error:', e.message);
    return {};
  }
}

function normalizeDescription(desc) {
  if (desc == null) return '';
  if (typeof desc === 'string') return desc.replace(/\s+/g, ' ').trim();
  return String(desc).replace(/\s+/g, ' ').trim();
}

/**
 * Single primary bucket per skill (first matching rule wins).
 */
function primaryCategory(skill) {
  const f = skill.folder.toLowerCase();
  const d = skill.description.toLowerCase();
  const n = skill.name.toLowerCase();
  const hay = `${f} ${d} ${n}`;

  if (
    /^vercel-/.test(f) ||
    f === 'shadcn' ||
    /vercel engineering|react native|composition patterns/i.test(hay)
  ) {
    return 'React & Vercel';
  }
  if (
    /architecture|mindset|renaissance|negentropy|human-architect/i.test(hay)
  ) {
    return 'Architecture';
  }
  if (
    /systematic-debug|test-driven|vanity-engineering|bencium-code-conventions/i.test(f) ||
    /debug|test-driven|tdd|vanity|code convention/i.test(hay) ||
    /receiving-code-review|requesting-code-review/i.test(f)
  ) {
    return 'Quality & review';
  }
  if (
    /writing-plans|writing-skills|executing-plans|dispatching-parallel|subagent-driven|finishing-a-development|using-superpowers|find-skills|brainstorming|adaptive-communication/i.test(
      f
    ) ||
    /workflow|parallel agents|implementation plan|brainstorm|superpowers/i.test(hay)
  ) {
    return 'Workflow';
  }
  if (/bencium-aeo|answer engine optimization/i.test(hay) || f.includes('aeo')) {
    return 'Content & reach';
  }
  if (
    /design|ux|ui|typography|canvas|brand|frontend|controlled-ux|impact-designer|innovative-ux|design-audit|web-design|agentic-ux/i.test(
      hay
    )
  ) {
    return 'Design & UX';
  }
  return 'Other';
}

function loadSkills() {
  if (!fs.existsSync(SKILLS_ROOT)) {
    console.error('Skills root not found:', SKILLS_ROOT);
    console.error('Set AGENTS_SKILLS_ROOT to your .agents/skills directory.');
    process.exit(1);
  }

  const entries = [];

  for (const dirent of fs.readdirSync(SKILLS_ROOT, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue;
    const folder = dirent.name;
    const mdPath = path.join(SKILLS_ROOT, folder, 'SKILL.md');
    if (!fs.existsSync(mdPath)) continue;

    const content = fs.readFileSync(mdPath, 'utf8');
    const fm = parseFrontmatter(content);
    const name = typeof fm.name === 'string' && fm.name.trim() ? fm.name.trim() : folder;
    let description = normalizeDescription(fm.description);
    if (!description) {
      console.warn('Missing description, using placeholder:', folder);
      description = 'No description in SKILL.md frontmatter.';
    }

    const folderPath = path.join(SKILLS_ROOT, folder);

    entries.push({
      id: folder,
      folder,
      name,
      description,
      folderPath,
      category: '',
    });
  }

  for (const e of entries) {
    e.category = primaryCategory(e);
  }

  entries.sort((a, b) => a.folder.localeCompare(b.folder, 'en'));

  return entries;
}

function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error('Template missing:', TEMPLATE_PATH);
    process.exit(1);
  }

  const skills = loadSkills();
  const payload = {
    generatedAt: new Date().toISOString(),
    skillsRoot: SKILLS_ROOT,
    count: skills.length,
    skills,
  };

  let template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  if (!template.includes(PLACEHOLDER)) {
    console.error('Template must contain placeholder:', PLACEHOLDER);
    process.exit(1);
  }

  template = template.replace(PLACEHOLDER, JSON.stringify(payload));
  fs.writeFileSync(OUTPUT_PATH, template, 'utf8');

  console.log('Wrote', OUTPUT_PATH);
  console.log('Skills:', skills.length, 'from', SKILLS_ROOT);
}

main();
