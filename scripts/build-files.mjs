import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
const assets={};async function walk(dir,prefix=''){for(const e of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){if(['server','.openai'].includes(e.name))continue;const key=prefix+'/'+e.name;if(e.isDirectory())await walk(dir+'/'+e.name,key);else assets[key]={data:(await readFile(dir+'/'+e.name)).toString('base64'),type:types[key.slice(key.lastIndexOf('.'))]||'application/octet-stream'};}}
await walk('dist');
const source=await readFile('worker/index.js','utf8');
// Deterministic for each packaged version, independent of the build machine and time.
const build=createHash('sha256').update(source).update(JSON.stringify(assets)).digest('hex').slice(0,32);
const entry=assets['/index.html'];
const html=Buffer.from(entry.data,'base64').toString('utf8');
entry.data=Buffer.from(html.replace('</head>',`<meta name="workspace-build" content="${build}">\n</head>`)).toString('base64');
assets['/workspace-version.txt']={data:Buffer.from(build).toString('base64'),type:types['.txt']};
const worker=source.replace('/* ASSET_MAP */ {}',()=>JSON.stringify(assets));
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/server/index.js',worker);await writeFile('dist/.openai/hosting.json',await readFile('.openai/hosting.json'));
console.log('Built server with '+Object.keys(assets).length+' static assets');
