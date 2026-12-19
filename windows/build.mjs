// Run from a checkout with Zig 0.14.1 and ImageMagick installed.
// node windows/build.mjs <output-directory> [absolute-zig-path]
import {execFileSync} from 'node:child_process';
import {mkdirSync, copyFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const src = fileURLToPath(new URL('.', import.meta.url));
const dir = resolve(process.argv[2] || '../workspace-windows');
const zig = process.argv[3] || 'zig';
const cwd = mkdtempSync(join(tmpdir(), 'umut-workspace-'));
const run = (file, args) => execFileSync(file, args, {cwd, stdio:'inherit'});
try {
  mkdirSync(dir, {recursive:true});
  for (const name of ['Workspace.c','Workspace.rc','Workspace.manifest'])
    copyFileSync(join(src, name), join(cwd, name));
  run('magick', [join(src,'../dist/workspace-mark-512.png'),'-define','icon:auto-resize=256,128,64,48,32,24,16','Workspace.ico']);
  run(zig, ['rc', '/fo', 'Workspace.res', 'Workspace.rc']);
  run(zig, ['cc','-target','x86_64-windows-gnu','-std=c11','-Os','-s','-Wl,--subsystem,windows',
    'Workspace.c','Workspace.res','-lshell32','-luser32','-ladvapi32','-o',join(dir,'UmutWorkspace.exe')]);
} finally {
  rmSync(cwd,{recursive:true,force:true});
}
