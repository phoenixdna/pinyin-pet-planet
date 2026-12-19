import {loadModule} from './test-modules.mjs'
import {strict as assert} from 'node:assert'
const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
let mode='interrupted',reject=false,contexts=[],nodes=[],resumeCalls=0,starts=0,done=0,failed=0
class Context extends EventTarget{
 state=mode;sampleRate=24000;destination={}
 constructor(){super();contexts.push(this)}
 resume(){resumeCalls++;if(reject)return Promise.reject(Error('blocked'));this.state='running';return Promise.resolve()}
 decodeAudioData(){return Promise.resolve({length:10,getChannelData:()=>new Float32Array(10)})}
 createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}
 createBufferSource(){const node={buffer:null,onended:null,connect(){},start(){starts++;nodes.push(node)},stop(){node.onended?.()}};return node}
}
globalThis.window={AudioContext:Context}
const {playRecorded}=await loadModule('src/recorded-reading.ts')
const play=()=>playRecorded(['data:audio/mpeg;base64,AQID'],()=>done++,()=>failed++)
play();await tick();assert.equal(resumeCalls,1);assert.equal(starts,1)
// Simulate leaving WeChat to answer a call / return to the chat list.
contexts[0].state='interrupted';contexts[0].dispatchEvent(new Event('statechange'))
assert.equal(failed,1);assert.equal(done,0)
nodes[0].onended();assert.equal(done,0,'old audio completion must not award listening credit')
play();await tick();assert.equal(resumeCalls,2);nodes.at(-1).onended();assert.equal(done,1)
contexts[0].state='suspended';reject=true;play();await tick();assert.equal(failed,2);assert.equal(starts,2)
reject=false;play();await tick();nodes.at(-1).onended();assert.equal(done,2)
contexts[0].state='closed';mode='suspended';play();await tick();assert.equal(contexts.length,2);nodes.at(-1).onended();assert.equal(done,3)
const cancelled=play();await tick();cancelled.stop();nodes.at(-1).onended();assert.equal(done,3)
console.log('微信音频模拟：iOS interrupted、Android suspended、恢复拒绝/重试、关闭后重建、中断不记听完通过（不代表微信实机验收）')
