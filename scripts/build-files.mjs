import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
const assets={};async function walk(dir,prefix=''){for(const e of await readdir(dir,{withFileTypes:true})){if(['server','.openai'].includes(e.name))continue;const key=prefix+'/'+e.name;if(e.isDirectory())await walk(dir+'/'+e.name,key);else assets[key]={data:(await readFile(dir+'/'+e.name)).toString('base64'),type:types[key.slice(key.lastIndexOf('.'))]||'application/octet-stream'};}}
await walk('dist');
const worker=(await readFile('worker/index.js','utf8')).replace('/* ASSET_MAP */ {}',JSON.stringify(assets));
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/server/index.js',worker);await writeFile('dist/.openai/hosting.json',await readFile('.openai/hosting.json'));
console.log('Built server with '+Object.keys(assets).length+' static assets');
