import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {spawn} from 'node:child_process'

const check=process.argv.includes('--check'),port=check?0:8765
// 只提供生成后的单文件；不对外暴露项目源码或工作区目录。
const server=http.createServer(async(req,res)=>{
  if(req.method!=='GET'||!['/','/index.html'].includes(req.url)){res.writeHead(404);res.end('Not found');return}
  try{const html=await readFile(new URL('../index.html',import.meta.url));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Permissions-Policy':'microphone=(self)'});res.end(html)}catch{res.writeHead(500);res.end('index.html is missing; run npm run build')}
})
server.on('error',error=>{console.error(`无法启动语音试玩：${error.message}`);process.exitCode=1})
server.listen(port,'127.0.0.1',async()=>{
  const url=`http://127.0.0.1:${server.address().port}/`
  if(check){
    try{const page=await fetch(url),body=await page.text();if(page.status!==200||!body.includes('基础训练'))throw new Error('试玩页读取失败');const blocked=await fetch(url+'.codex/config.toml');if(blocked.status!==404)throw new Error('目录边界检查失败');console.log('本地语音试玩服务：页面正常，工作区目录不可访问')}catch(error){console.error(error);process.exitCode=1}finally{server.close()}
    return
  }
  console.log(`语音试玩已启动：${url}\n请在浏览器中允许麦克风，并保持此窗口开启。关闭窗口可停止服务。\n自动核对还依赖浏览器语音识别服务；连接失败时可回放录音，但不会判通过。`)
  if(process.platform==='win32')spawn('powershell.exe',['-NoProfile','-NonInteractive','-WindowStyle','Hidden','-Command',`Start-Process '${url}'`],{windowsHide:true,stdio:'ignore'}).on('error',()=>console.log('请复制上方网址到浏览器打开。'))
})
