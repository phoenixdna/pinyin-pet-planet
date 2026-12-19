import { energyCap, assistThreshold, decayBond, canClaimDailyGreeting, claimDailyGreeting, refillLegacyEnergy, ECONOMY_RULES, type EconomySave } from './game-economy'
import { petPuppet, cloudArt } from './pet-art'
export { petPuppet } from './pet-art'
export type BondSave=EconomySave & {fed:number;playCount:number}
export const BOND_RULES={maximum:100,feed:8,ball:6,hide:5,pat:2,brush:4}
const CARE_COSTS=ECONOMY_RULES.careCosts
export function bondTitle(value:number){return value<30?'初识伙伴':value<60?'熟悉伙伴':value<90?'亲密伙伴':'默契伙伴'}
export function statBar(label:string,value:number,max=100,tone='purple'){
  const safe=Math.max(0,Math.min(max,value))
  return `<div class="pet-stat ${tone}"><div class="pet-stat-label"><span>${label}</span><strong>${safe}<small> / ${max}</small></strong></div><div class="pet-stat-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${safe}"><i style="width:${safe/max*100}%"></i></div></div>`
}

function icon(kind:string){
  const paths:Record<string,string>={food:'<path d="M4 11h16c0 7-3 9-8 9s-8-2-8-9Z"/><path d="M8 7V4m4 3V3m4 4V4M3 11h18"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="m12 6 2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z"/>',hide:'<path d="M7 19a5 5 0 0 1-1-10 6 6 0 0 1 11-2 6 6 0 0 1 1 12Z"/><path d="M9 12h.01M15 12h.01m-5 3q2 2 4 0"/>',brush:'<path d="m5 15 8-8q4-3 7 1t-1 7l-8 7Z"/><path d="m5 15-2-2m5-1-2-2m5-1-2-2m5-1-2-2M12 18l5-5"/>'}
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[kind]}</svg>`
}
let lastCareMessage='它已经准备好，和你一起度过今天啦。'
export function careScene(index:number,palette:number,stage:string,outfit='none'){
  return `<div class="pet-habitat" data-pet-action="idle" data-pet-stage="${stage}" style="--pet-size:${stage==='守护'?1.07:stage==='成长'?1:.92};--target-x:0px"><div class="habitat-sky"><i>✧</i><i>✦</i><i>✧</i><i>✧</i><i>·</i></div><svg class="habitat-landscape" viewBox="0 0 480 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="habitat-ground" x2="0" y2="1"><stop stop-color="#d8e5d9"/><stop offset="1" stop-color="#a8c9bf"/></linearGradient><linearGradient id="habitat-planet"><stop stop-color="#ffe9cd"/><stop offset="1" stop-color="#d6b9e8"/></linearGradient></defs><g class="orbit-planet"><circle cx="390" cy="93" r="41" fill="url(#habitat-planet)"/><ellipse cx="390" cy="93" rx="68" ry="13" fill="none" stroke="#fff3df" stroke-width="7" transform="rotate(-25 390 93)"/><circle cx="379" cy="76" r="8" fill="#fff4"/></g><circle cx="69" cy="87" r="17" fill="#f5eddb" opacity=".8"/><circle cx="76" cy="81" r="16" fill="#d8d7ef"/><path d="M0 254Q94 204 188 263Q326 202 480 250V390H0Z" fill="#c7d5e8"/><path d="M-40 350Q226 195 520 339V410H-40Z" fill="url(#habitat-ground)"/><ellipse cx="245" cy="326" rx="138" ry="42" fill="#dce7d3"/><ellipse cx="245" cy="326" rx="119" ry="31" fill="none" stroke="#edf3e4" stroke-width="2" stroke-dasharray="5 8"/><g fill="#f2e9cf" stroke="#bbc5b1" stroke-width="1.5"><path d="M41 308q-12-31 2-44q14 14 7 43M441 324q-13-35 1-49q16 17 7 48"/><path d="M40 290q-26-9-26 6q10 13 27 8M445 305q28-10 27 5q-12 13-26 8"/></g><g fill="#d2abd0"><ellipse cx="69" cy="335" rx="12" ry="5"/><ellipse cx="397" cy="346" rx="15" ry="6"/></g><g fill="#f4e6ce"><circle cx="91" cy="307" r="4"/><circle cx="380" cy="313" r="3"/><circle cx="324" cy="358" r="4"/></g></svg><div class="care-hud"><span><i></i> 星光栖息地</span><small>${stage}伙伴</small></div><div class="pet-speech" aria-live="polite">你来啦，真开心！<span>♡</span></div><div class="habitat-hill"></div><div class="pet-shadow"></div><button class="puppet-actor" data-care-pat aria-label="摸摸你的萌宠">${petPuppet(index,palette,stage,outfit)}</button><div class="care-bowl" aria-hidden="true"><svg viewBox="0 0 80 54"><ellipse cx="40" cy="18" rx="34" ry="11" fill="#8c98be"/><path d="M6 18Q10 51 40 51Q70 51 74 18" fill="#f8d5b4" stroke="#d7a990" stroke-width="2"/><ellipse cx="40" cy="18" rx="28" ry="7" fill="#bb8d6b"/><path d="m35 31 5 7 5-7" fill="none" stroke="#fff5e4" stroke-width="3"/></svg><i>✦</i><i>✦</i><i>✦</i></div><div class="care-ball" aria-hidden="true">✦</div><div class="care-hearts" aria-hidden="true"><i>♥</i><i>✦</i><i>♥</i></div><div class="care-clouds">${[0,1,2].map(i=>`<button data-care-cloud="${i}" aria-label="找找第 ${i+1} 朵云" disabled>${cloudArt}</button>`).join('')}</div><div class="care-food-tray" aria-label="点三颗星星粮放进碗里">${[0,1,2].map(i=>`<button data-care-food="${i}" aria-label="放入第 ${i+1} 颗粮食" disabled><span>✦</span></button>`).join('')}</div><div class="care-targets" aria-label="选一个接球位置">${[0,1,2].map(i=>`<button data-care-target="${i}" aria-label="把球抛向${['左边','中间','右边'][i]}" disabled>✧</button>`).join('')}</div><div class="brush-spots">${[0,1,2].map(i=>`<button data-care-brush="${i}" aria-label="梳理第 ${i+1} 处星光" disabled>✦</button>`).join('')}</div><button class="care-brush-tool" aria-label="拖动梳子经过三处星光" disabled>${icon('brush')}</button><div class="bond-float" aria-hidden="true"></div><div class="care-task-progress" aria-live="polite"></div><button class="care-cancel" hidden>先休息一下</button><span class="habitat-caption">点一点伙伴，摸摸它的小脑袋</span></div>`
}

export function carePanel(save:BondSave){
  const actions=[['food','能量餐',`行动力${CARE_COSTS.feed} · 亲密+${BOND_RULES.feed}`,'id="feed-pet"',save.energy<CARE_COSTS.feed],['ball','接星星球',`行动力${CARE_COSTS.ball} · 亲密+${BOND_RULES.ball}`,'data-play="抛星球"',save.energy<CARE_COSTS.ball],['hide','云朵捉迷藏',`行动力${CARE_COSTS.hide} · 亲密+${BOND_RULES.hide}`,'data-play="捉迷藏"',save.energy<CARE_COSTS.hide],['brush','星光梳毛',`行动力${CARE_COSTS.brush} · 亲密+${BOND_RULES.brush}`,'data-play="梳毛"',save.energy<CARE_COSTS.brush]] as const
  const greeting=canClaimDailyGreeting(save)?`<button id="daily-greeting" class="daily-greeting-btn">☀ 和伙伴道声早安 · 免费亲密度 +2</button>`:''
  const reserve=save.energyReserve>0?`<small class="care-reserve">储备 +${save.energyReserve}</small>`:''
  return `<div class="bond-panel">${statBar('亲密度',save.intimacy,100,'pink')}<p class="bond-status">♡ ${bondTitle(save.intimacy)} · ${save.intimacy>=assistThreshold(save)?'达到本宠的游戏召唤门槛':`再亲近 ${assistThreshold(save)-save.intimacy} 点，解锁闯关召唤`}</p>${greeting}</div><div class="care-panel"><div class="care-panel-heading"><div><small>OUR LITTLE MOMENTS</small><h3>今天，想一起做什么？</h3></div><div class="care-stock"><span>⚡</span><strong>${save.energy}</strong><span>/ ${energyCap(save)}</span>${reserve}</div></div><div class="care-actions">${actions.map(([type,title,hint,attrs,disabled])=>`<button ${attrs} ${disabled?'disabled':''}><span class="care-action-icon">${icon(type)}</span><span>${title}<small>${hint}</small></span><b>›</b></button>`).join('')}</div><p class="care-mood" aria-live="polite">${lastCareMessage}</p><p class="care-help">消耗各不相同：摸头 ${CARE_COSTS.pat}、梳毛 ${CARE_COSTS.brush}、捉迷藏 ${CARE_COSTS.hide}、接星星球 ${CARE_COSTS.ball}、能量餐 ${CARE_COSTS.feed} 行动力；完成后增加亲密度。每4小时亲密度下降1点。<button data-page="words">去识字测验补充行动力 →</button></p><div class="care-memories"><span>一起吃过 <b>${save.fed}</b> 顿</span><i>✧</i><span>一起玩过 <b>${save.playCount}</b> 次</span></div></div>`
}

export function wireCare(root:HTMLElement,save:BondSave,index:number,persist:()=>void,render:()=>void){
  const scene=root.querySelector<HTMLElement>('.pet-habitat')!,timers:ReturnType<typeof setTimeout>[]=[],mood=root.querySelector<HTMLElement>('.care-mood')!,speech=scene.querySelector<HTMLElement>('.pet-speech')!,caption=scene.querySelector<HTMLElement>('.habitat-caption')!,progress=scene.querySelector<HTMLElement>('.care-task-progress')!,cancel=scene.querySelector<HTMLButtonElement>('.care-cancel')!
  let active=true,busy=false,epoch=0,hideTarget=-1,found=false,throws=0,dragging=false
  const food=new Set<number>(),brushed=new Set<number>()
  function setAction(action:string){scene.dataset.petAction=action}
  function later(fn:()=>void,delay:number){const token=epoch;timers.push(setTimeout(()=>{if(active&&root.isConnected&&token===epoch)fn()},delay))}
  function say(text:string,bubble:string){mood.textContent=text;caption.textContent=text;speech.textContent=bubble}
  function showProgress(count:number,total=3){progress.innerHTML=`${Array.from({length:total},(_,i)=>`<i class="${i<count?'filled':''}">${i<count?'♥':'○'}</i>`).join('')}<span>${count} / ${total}</span>`}
  function enable(selector:string,value=true){scene.querySelectorAll<HTMLButtonElement>(selector).forEach(b=>b.disabled=!value)}
  function lock(action:string){busy=true;setAction(action);scene.scrollIntoView?.({behavior:'smooth',block:'center'});root.querySelectorAll<HTMLButtonElement>('.care-actions button,[data-care-pat]').forEach(b=>b.disabled=true);cancel.hidden=false}
  function celebrate(points:number){scene.querySelector('.bond-float')!.textContent=`♥ +${points}`}
  function complete(points:number,cost:number,label:string,feed=false){
    if(!active)return
    decayBond(save)
    if(save.energy<cost){lastCareMessage='行动力不够啦，先去完成三题识字测验吧。';render();return}
    save.energy-=cost;if(feed)save.fed++;else save.playCount++
    const reserveUsed=refillLegacyEnergy(save)
    save.intimacy=Math.min(BOND_RULES.maximum,save.intimacy+points)
    lastCareMessage=`${label}，亲密 +${points}，行动力 -${cost}${reserveUsed?`（储备自动补回 +${reserveUsed}，剩余储备 ${save.energyReserve}）`:''}！`
    persist();render()
  }
  const actor=scene.querySelector<HTMLButtonElement>('[data-care-pat]');if(actor)actor.disabled=save.energy<CARE_COSTS.pat

  cancel.onclick=()=>{epoch++;dragging=false;setAction('idle');lastCareMessage='休息一下也很好，伙伴会在这里等你。';render()}
  root.querySelector<HTMLButtonElement>('#daily-greeting')?.addEventListener('click',()=>{if(busy||!claimDailyGreeting(save))return;celebrate(2);setAction('delighted');lastCareMessage='早安呀！新的一天和伙伴更亲近了，亲密度 +2！';persist();later(()=>render(),900)})
  root.querySelector<HTMLButtonElement>('#feed-pet')?.addEventListener('click',()=>{if(busy||save.energy<CARE_COSTS.feed)return;lock('feed-ready');showProgress(0);enable('[data-care-food]');say('点三颗星星粮，把小碗装好吧。','闻起来香香的！')})
  scene.querySelectorAll<HTMLButtonElement>('[data-care-food]').forEach(b=>b.onclick=()=>{
    if(scene.dataset.petAction!=='feed-ready'||b.disabled)return;food.add(Number(b.dataset.careFood));b.disabled=true;b.classList.add('spent');showProgress(food.size)
    if(food.size<3){speech.textContent=['','再来一颗吧！','已经闻到香味啦！'][food.size];return}
    setAction('feeding');cancel.hidden=true;celebrate(BOND_RULES.feed);say('小碗装好啦，看看它认真吃饭的样子。','啊呜，真好吃！');later(()=>complete(BOND_RULES.feed,CARE_COSTS.feed,'小碗吃得干干净净',true),2400)
  })
  root.querySelector<HTMLButtonElement>('[data-play="抛星球"]')?.addEventListener('click',()=>{if(busy||save.energy<CARE_COSTS.ball)return;lock('ball-ready');showProgress(0);enable('[data-care-target]');say('点一颗星星，把球抛过去。来回接三次！','准备好了，抛给我吧！')})
  scene.querySelectorAll<HTMLButtonElement>('[data-care-target]').forEach(b=>b.onclick=()=>{
    if(scene.dataset.petAction!=='ball-ready')return;enable('[data-care-target]',false);scene.style.setProperty('--target-x',`${(Number(b.dataset.careTarget)-1)*66}px`);setAction('ball');say('看，它跑过去接球，再把球送回来。','我来接住它！')
    later(()=>{throws++;showProgress(throws);if(throws<3){setAction('ball-ready');enable('[data-care-target]');say(`已经接到 ${throws} 次，选颗星星再抛一次吧。`,'再来一次！')}else{setAction('delighted');cancel.hidden=true;celebrate(BOND_RULES.ball);say('三次都接住啦，你们真有默契！','我们是接球好搭档！');later(()=>complete(BOND_RULES.ball,CARE_COSTS.ball,'完成三次来回接球'),900)}},1400)
  })
  root.querySelector<HTMLButtonElement>('[data-play="捉迷藏"]')?.addEventListener('click',()=>{if(busy||save.energy<CARE_COSTS.hide)return;lock('hiding');hideTarget=Math.floor(Math.random()*3);scene.style.setProperty('--hide-x',`${(hideTarget-1)*88}px`);say('伙伴藏进云朵啦。留意轻轻动的云，再点点看！','我要藏起来咯！');later(()=>{setAction('seeking');enable('[data-care-cloud]');scene.querySelector(`[data-care-cloud="${hideTarget}"]`)?.classList.add('cloud-hint');speech.textContent='猜猜我在哪里？'},900)})
  scene.querySelectorAll<HTMLButtonElement>('[data-care-cloud]').forEach(b=>b.onclick=()=>{if(scene.dataset.petAction!=='seeking'||found)return;if(Number(b.dataset.careCloud)!==hideTarget){b.classList.add('empty-cloud');b.disabled=true;say('这朵云里没有，再看看轻轻动的那一朵。','再找找，我在等你呢。');return}found=true;setAction('found');enable('[data-care-cloud]',false);cancel.hidden=true;celebrate(BOND_RULES.hide);say('找到啦！它开心地扑向你。','被你找到啦！');later(()=>complete(BOND_RULES.hide,CARE_COSTS.hide,'在云朵里找到伙伴'),1500)})
  const brush=scene.querySelector<HTMLButtonElement>('.care-brush-tool')!
  root.querySelector<HTMLButtonElement>('[data-play="梳毛"]')?.addEventListener('click',()=>{if(busy||save.energy<CARE_COSTS.brush)return;lock('brushing');showProgress(0);enable('[data-care-brush],.care-brush-tool');say('拖动梳子经过三处星光；也可以直接点星光。','轻轻梳，痒痒的～')})
  function brushSpot(b:HTMLButtonElement){if(scene.dataset.petAction!=='brushing'||b.disabled)return;brushed.add(Number(b.dataset.careBrush));b.disabled=true;b.classList.add('brushed');showProgress(brushed.size);const target=b.getBoundingClientRect(),bounds=scene.getBoundingClientRect();if(bounds.width){scene.style.setProperty('--brush-x',`${target.left-bounds.left+target.width/2}px`);scene.style.setProperty('--brush-y',`${target.top-bounds.top+target.height/2}px`)}speech.textContent=brushed.size===3?'蓬松又舒服，谢谢你！':'这里也梳一梳吧。';if(brushed.size===3){dragging=false;setAction('groomed');cancel.hidden=true;enable('.care-brush-tool',false);celebrate(BOND_RULES.brush);say('三处都梳好啦，毛毛变得蓬松又闪亮。','好舒服，最喜欢你啦！');later(()=>complete(BOND_RULES.brush,CARE_COSTS.brush,'完成星光梳毛'),1300)}}
  scene.querySelectorAll<HTMLButtonElement>('[data-care-brush]').forEach(b=>b.onclick=()=>brushSpot(b))
  brush.onpointerdown=event=>{if(scene.dataset.petAction!=='brushing')return;dragging=true;brush.setPointerCapture?.(event.pointerId);event.preventDefault()}
  brush.onpointermove=event=>{if(!dragging||scene.dataset.petAction!=='brushing')return;const rect=scene.getBoundingClientRect();scene.style.setProperty('--brush-x',`${event.clientX-rect.left}px`);scene.style.setProperty('--brush-y',`${event.clientY-rect.top}px`);scene.querySelectorAll<HTMLButtonElement>('[data-care-brush]').forEach(b=>{const r=b.getBoundingClientRect();if(event.clientX>=r.left-10&&event.clientX<=r.right+10&&event.clientY>=r.top-10&&event.clientY<=r.bottom+10)brushSpot(b)})}
  brush.onpointerup=brush.onpointercancel=()=>{dragging=false}
  root.querySelector<HTMLButtonElement>('[data-care-pat]')?.addEventListener('click',()=>{if(busy||save.energy<CARE_COSTS.pat)return;lock('patting');cancel.hidden=true;celebrate(BOND_RULES.pat);say('轻轻摸摸，它眯起眼睛，向你挥挥爪。','嘿嘿，还要摸摸～');later(()=>complete(BOND_RULES.pat,CARE_COSTS.pat,'收到伙伴的蹭蹭'),1500)})
  return ()=>{active=false;epoch++;dragging=false;timers.forEach(clearTimeout)}
}

