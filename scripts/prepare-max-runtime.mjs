import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';

const setup={
  file:'setup.exe',
  url:'https://github.com/cl0nazepamm/3dsmax-mcp/releases/download/v2.0.1/3dsmax-mcp-2.0.1-Setup.exe',
  sha256:'53b5af9ac0094384d88616a101b13886e87620e64745d1b6242b07c0372919e0',
};
const unpacker={
  file:'unpacker.zip',
  url:'https://raw.githubusercontent.com/jrathlev/InnoUnpacker-Windows-GUI/578d3af5ec8aae028c21eb2d23532edf83f49df5/innounp-2/bin/innounp-267.zip',
  sha256:'ac1d98bba6588072ade06163781938df274f444bec7318069668608d1e5faae8',
};
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');

async function verifiedFile(cache,asset) {
  const file=path.join(cache,asset.file);
  let cached;
  try{cached=await fs.readFile(file);}catch(error){if(error.code!=='ENOENT')throw error;}
  if(cached&&digest(cached)===asset.sha256)return file;
  const incoming=await fs.mkdtemp(path.join(cache,'download-'));
  const download=path.join(incoming,'payload');
  try {
    const curl=path.join(process.env.SystemRoot,'System32','curl.exe');
    execFileSync(curl,['--disable','--fail','--silent','--show-error','--location','--proto','=https','--proto-redir','=https','--max-time','180','--retry','2','--output',download,asset.url],{windowsHide:true,stdio:'inherit'});
    if(digest(await fs.readFile(download))!==asset.sha256)throw new Error('Max distribution checksum mismatch: '+asset.file);
    await fs.rename(download,file);
  } finally {await fs.rm(incoming,{recursive:true,force:true});}
  return file;
}

// Max keeps native Python modules mapped while a scene is open. An incremental
// build can reuse a byte-identical file without trying to replace the loaded DLL.
async function needsCopy(source,target) {
  if(!/\.(?:pyd|dll|exe|zip)$/i.test(source))return true;
  let existing;
  try{existing=await fs.readFile(target);}catch(error){if(error.code==='ENOENT')return true;throw error;}
  return !existing.equals(await fs.readFile(source));
}

export async function prepareMaxRuntime(root,python,uv) {
  const cache=path.join(root,'.cache','max-distribution','2.0.1');
  await fs.mkdir(cache,{recursive:true});
  const [installer,archive]=await Promise.all([verifiedFile(cache,setup),verifiedFile(cache,unpacker)]);
  const staging=await fs.mkdtemp(path.join(cache,'extract-'));
  const dest=path.join(root,'runtime','max-mcp');
  try {
    execFileSync(python,['-m','zipfile','-e',archive,staging],{windowsHide:true});
    // Extract the distribution without running its installer or configuring other MCP clients.
    execFileSync(path.join(staging,'innounp.exe'),['-x','-y','-d'+staging,installer],{windowsHide:true,stdio:['ignore','ignore','inherit']});
    const app=path.join(staging,'{app}');
    await fs.mkdir(dest,{recursive:true});
    const upstreamPackages=path.join(app,'runtime','Lib','site-packages');
    const sitePackages=path.join(dest,'site-packages');
    const adapterMetadata=(await fs.readdir(upstreamPackages)).find(name=>/^3dsmax_mcp-.+\.dist-info$/.test(name));
    if(!adapterMetadata)throw new Error('Missing 3dsmax-mcp package metadata');
    await fs.mkdir(sitePackages,{recursive:true});
    execFileSync(uv,['pip','sync','--python',python,'--target',sitePackages,path.join(root,'vendor','3dsmax-mcp','requirements.txt')],{windowsHide:true,stdio:'inherit'});
    for(const name of ['maxmcp',adapterMetadata])
      await fs.cp(path.join(upstreamPackages,name),path.join(sitePackages,name),{recursive:true,filter:needsCopy});
    await fs.cp(path.join(staging,'{commonappdata}','Autodesk','ApplicationPlugins','3dsmax-mcp'),path.join(dest,'3dsmax-mcp'),{recursive:true,filter:needsCopy});
    await fs.copyFile(path.join(app,'LICENSE.txt'),path.join(dest,'LICENSE.txt'));
    execFileSync(python,['-I','-S','-B','-X','utf8','-c',"import site, sys; site.addsitedir(sys.argv[1]); from maxmcp.server import mcp; print('3dsmax-mcp ready')",sitePackages],{windowsHide:true,stdio:'inherit'});
  } finally {await fs.rm(staging,{recursive:true,force:true});}
}
