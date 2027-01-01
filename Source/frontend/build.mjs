// Build from the authored V2 sources, never from the preview or release mirrors.
import { createRequire } from 'node:module';
import { cpSync, mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { transformPicker } from './source/picker/transform.mjs';
import { transformPrint } from './source/web/branding/print.mjs';

const suite = import.meta.dirname;
const source = join(suite, 'source');
const themes = ['Modern','Classic','Redline','Ironclad','Heritage','Dispatch','Workhorse','Nexus'];
const project = name => join(suite, 'themes', 'Ox_lib ' + name + ' V2');
const root = name => join(project(name), 'web');
const core = join(root('Nexus'), 'src');
const require = createRequire(join(suite, 'package.json'));
const { build } = require('esbuild');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n','\n');
const copy = (from, to) => cpSync(from, to, { recursive:true });
const posix = path => path.split(sep).join('/');
const readTheme = (name, file) => read(join(root(name), 'src', file));

// Reuse one controller, configuration, NUI transport and audio engine. Keep each
// theme's original cue table, including Redline's custom shift effects.
function audioSource() {
  const palettes = themes.map(name => {
    const code = readTheme(name,'utils/themeAudio.ts');
    const start = code.indexOf('\n  ' + name.toLowerCase() + ': {');
    const end = code.indexOf('\n  },', start);
    if (start < 0 || end < 0) throw Error('Missing sound palette: ' + name);
    return code.slice(start,end+5);
  });
  const audio = readTheme('Redline','utils/themeAudio.ts');
  return audio.replace(/^import .*?presets';/m,
    "let activeThemeName = 'modern';\nexport function selectPalette(name: string) { activeThemeName = name; }")
    .replace(/const soundPalettes:[\s\S]*?\n};/, 'const soundPalettes: Record<string, SoundPalette> = {' + palettes.join('') + '\n};');
}

const shared = /\/(?:providers\/(?:ConfigProvider|LocaleProvider|errorBoundary)|utils\/(?:themeAudio|fetchNui|misc|setClipboard|isIconUrl|debugData)|hooks\/(?:useController|useNuiEvent|useThemeAudioEvents|useOxReducedMotion|useKeyPress)|components\/LibIcon)(?:\.tsx?)?$/;
const plugin = { name:'drs-ox-shift', setup(api) {
  // Use one dependency graph even though the individual projects have local node_modules.
  api.onResolve({ filter: /^[^./]/ }, args => {
    if (args.path.startsWith('core/')) return api.resolve('./' + args.path.slice(5), {resolveDir:core,kind:args.kind});
    if (args.resolveDir === core || args.importer.includes('node_modules')) return;
    return api.resolve(args.path, {resolveDir:core,kind:args.kind});
  });
  api.onResolve({filter:/^\./}, args => {
    if (args.resolveDir.includes('node_modules')) return;
    // Standard mode borrows only the Modern timing logic and dial, keeping
    // the selected theme's local controls, sound, scale and typography.
    if (args.path.startsWith('./suite/Standard')) {
      const dir = args.namespace === 'standard' ? args.resolveDir : join(args.resolveDir,'features/skillcheck');
      return {namespace:'standard',path:join(dir,basename(args.path))};
    }
    const full = posix(resolve(args.resolveDir, args.path));
    if (full.endsWith('/suite/ThemeCards')) return {path:join(source,'picker/ThemeCards.tsx')};
    if (full.endsWith('/suite/ThemeCards.css')) return {path:join(source,'picker/ThemeCards.css')};
    if (full.endsWith('/suite/Ironclad.css')) return {path:join(source,'ironclad/library.css')};
    if (full.endsWith('/suite/MenuPrint')) return {path:join(source,'web/branding/MenuPrint.tsx')};
    if (full.endsWith('/suite/MenuPrint.css')) return {path:join(source,'web/branding/MenuPrint.css')};
    const match = full.match(shared);
    if (!match || full.startsWith(posix(core) + '/')) return;
    return api.resolve('.' + match[0], {resolveDir:core,kind:args.kind});
  });
  api.onLoad({filter:/.*/,namespace:'standard'}, args => {
    const dir = dirname(args.path);
    const modern = file => readTheme('Modern', 'features/skillcheck/' + file);
    if (args.path.endsWith('.css')) {
      const css = modern('skillcheck.css').replace(":root[data-ox-theme='modern']", ":root[data-skill-mode='standard']")
        .replaceAll('.ox-skill-check', '.ox-standard-dial');
      return {contents:css,loader:'css',resolveDir:dir};
    }
    if (args.path.endsWith('StandardClock')) {
      return {contents:modern('indicator.tsx'),loader:'tsx',resolveDir:dir};
    }
    return {contents:modern('index.tsx').replaceAll('ox-skill-check','ox-standard-dial')
      .replace("'./indicator'","'./suite/StandardClock'").replace("'./skillcheck.css'","'./suite/Standard.css'"),
      loader:'tsx',resolveDir:dir};
  });
  api.onLoad({filter:/\.tsx?$/}, args => {
    const filepath = posix(args.path);
    if (!filepath.includes('/web/src/')) return;
    const file = filepath.split('/web/src/').pop();
    let code = transformPicker(read(args.path), file);
    code = transformPrint(code, file);
    if (file === 'App.tsx' && !filepath.includes('/Ox_lib Modern V2/')) {
      code = "import Standard from './suite/Standard';\n" + code
        .replace('const App: React.FC = () => {', 'const App = ({ lockSkillChecks }) => {')
        .replace('<SkillCheck />','{lockSkillChecks ? <Standard /> : <SkillCheck />}');
      if (!code.includes('<Standard />')) throw Error('Check skill renderer in ' + filepath);
    }
    if (file === 'main.tsx') {
      // Each entry exports just its presentation tree, plus its isolated stylesheet.
      const css = code.match(/^import '.+\.css';/gm);
      if (!css?.length) throw Error('Missing styles in ' + filepath);
      code = css.join('\n') + "\nexport { default } from './App';";
      // Load the suite skin after the standalone components, for Ironclad only.
      if (filepath.includes('/Ox_lib Ironclad V2/')) code += "\nimport './suite/Ironclad.css';";
      code += "\nimport './suite/MenuPrint.css';";
    }
    if (file === 'utils/themeAudio.ts') code = audioSource();
    if (file === 'theme/presets.ts') {
      const id = code.match(/activeThemeName = '(\w+)'/)?.[1];
      const entry = code.match(new RegExp('\\n  ' + id + ': (\\{[\\s\\S]*?\\n  \\}),'));
      if (!entry) throw Error('Missing preset: ' + filepath);
      const preset = id === 'ironclad'
        ? '{...' + entry[1] + ', ...' + read(join(source, 'ironclad/palette.json')) + '}'
        : entry[1];
      code = "export const activeThemeName = '" + id + "';\nexport const activeThemePreset = " + preset + ';';
    }
    return {contents:code, loader:file.endsWith('.tsx') ? 'tsx' : 'ts'};
  });
  api.onResolve({filter:/^\/fonts\//}, args => ({path:'.' + args.path,external:true}));
} };

async function buildLibrary(out) {
  const web = join(out,'web/build');
  const entries = { suite:join(source,'web/suite.jsx') };
  for (const name of themes) entries[name.toLowerCase()] = join(root(name),'src/main.tsx');
  const result = await build({
    entryPoints:entries, outdir:web, bundle:true, minify:true, splitting:true, format:'esm',
    jsx:'automatic', target:'chrome103', plugins:[plugin], write:false, loader:{'.svg':'dataurl'},
    define:{
      'process.env.NODE_ENV':'"production"', 'import.meta.env.DEV':'false',
      'import.meta.env.MODE':'"production"', 'import.meta.env.VITE_OX_BRANDING':'"0"',
      SUITE_THEMES:JSON.stringify(themes.map(t=>t.toLowerCase())),
    }
  });
  mkdirSync(web,{recursive:true});
  copy(join(source,'web/index.html'),join(web,'index.html'));
  for (const file of result.outputFiles) {
    if (dirname(file.path) !== web || !/\.(css|js)$/.test(file.path)) throw Error('Unexpected output ' + file.path);
    writeFileSync(file.path, file.contents);
  }
  for (const name of themes) for (const ext of ['js','css']) {
    if (!result.outputFiles.some(f=>basename(f.path)===name.toLowerCase()+'.'+ext)) throw Error('Missing ' + name + ' ' + ext);
  }
}

const edition = process.argv[2];
if (edition !== 'Community') throw Error('Run node build.mjs Community');
const destination = join(suite,'output',edition);
if (existsSync(destination)) throw Error('Move the previous output aside first.');
await buildLibrary(destination);
console.log('Built ' + destination);
