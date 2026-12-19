import {readFileSync} from 'node:fs'
import ts from 'typescript'
const root=new URL('../',import.meta.url),cache=new Map()
export async function moduleUrl(path){
  if(cache.has(path))return cache.get(path)
  let source=readFileSync(new URL(path,root),'utf8')
  for(const match of [...source.matchAll(/from ['"](.\/[^'"]+)['"]/g)]){
    const resolved=new URL(match[1]+'.ts',new URL(path,root)),relative=resolved.href.slice(root.href.length)
    source=source.replace(match[0],`from '${await moduleUrl(relative)}'`)
  }
  const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
  const url='data:text/javascript;base64,'+Buffer.from(code).toString('base64');cache.set(path,url);return url
}
export async function loadModule(path){return import(await moduleUrl(path))}
