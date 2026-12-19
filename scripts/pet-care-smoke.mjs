import {openApp,assert} from './test-app.mjs'
function openCare(value={}){
 let clock=0,id=0;const timers=new Map()
 const env=openApp({energy:20,food:0,intimacy:20,...value},'http://localhost/',{beforeParse(w){w.setTimeout=(callback,delay=0)=>{const token=++id;timers.set(token,{callback,at:clock+delay});return token};w.clearTimeout=token=>timers.delete(token)}})
 env.advance=ms=>{const end=clock+ms;while(true){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;timers.delete(next[0]);clock=next[1].at;next[1].callback()}clock=end}
 env.click('[data-page="pet"]');return env
}
{
 const e=openCare(),{doc,click,get,advance}=e
 assert(doc.querySelectorAll('.pet-tab-panel [role="progressbar"]').length===9,'属性bar未拆分或缺行动力')
 click('[data-pet-tab="interaction"]');assert(doc.querySelector('.pet-habitat .puppet-head')&&doc.querySelector('.pet-habitat .puppet-paw'),'缺2D角色分层')
 click('#feed-pet');advance(5000);assert(get().energy===20&&get().intimacy===20,'未投粮就结算')
 click('[data-care-food="0"]');click('[data-care-food="0"]');click('[data-care-food="1"]');assert(!doc.querySelector('[data-pet-action="feeding"]'),'重复投同一颗粮计数');click('[data-care-food="2"]');advance(2399);assert(get().energy===20,'动画未完就扣行动力');advance(1);assert(get().energy===15&&get().fed===1&&get().intimacy===28,'能量餐5行动力/+8亲密结算不符')
 click('[data-play="抛星球"]');advance(5000);assert(get().energy===15,'未抛球就扣行动力');for(let i=0;i<3;i++){click(`[data-care-target="${i}"]`);advance(1400)}advance(900);assert(get().energy===11&&get().intimacy===34&&get().playCount===1,'三次接球4行动力/+6亲密结算不符')
 click('[data-play="捉迷藏"]');advance(900);assert(doc.querySelector('[data-pet-action="seeking"]'),'没有找云朵阶段');for(let i=0;i<3;i++){click(`[data-care-cloud="${i}"]`);if(doc.querySelector('[data-pet-action="found"]'))break;assert(get().energy===11,'点错云朵扣行动力')}advance(1500);assert(get().energy===8&&get().intimacy===39,'找回伙伴3行动力/+5亲密结算不符')
 click('[data-care-pat]');advance(1500);assert(get().energy===7&&get().intimacy===41,'摸头不是1行动力/+2亲密')
 click('[data-play="梳毛"]');click('[data-care-brush="0"]');click('[data-care-brush="0"]');click('[data-care-brush="1"]');advance(2000);assert(get().energy===7,'重复梳同一处或未满三处已结算');click('[data-care-brush="2"]');advance(1300);assert(get().energy===5&&get().intimacy===45&&get().playCount===4,'梳毛2行动力/+4亲密不符')
 click('#feed-pet');click('[data-care-food="0"]');click('.care-cancel');advance(5000);assert(get().energy===5&&get().intimacy===45,'取消互动仍结算');click('[data-care-pat]');click('[data-page="home"]');advance(5000);assert(get().energy===5&&get().intimacy===45,'离页取消仍结算');e.close()
}
{
 const e=openCare({energy:0});e.click('[data-pet-tab="interaction"]');assert(e.doc.querySelector('#feed-pet').disabled&&e.doc.querySelector('[data-care-pat]').disabled,'行动力不足仍允许互动');e.click('#feed-pet');e.advance(4000);assert(e.get().intimacy===20,'零行动力仍增加亲密度');e.close()
 const low=openCare({energy:3});low.click('[data-pet-tab="interaction"]');assert(low.doc.querySelector('#feed-pet').disabled&&low.doc.querySelector('[data-play="抛星球"]').disabled&&!low.doc.querySelector('[data-play="捉迷藏"]').disabled&&!low.doc.querySelector('[data-play="梳毛"]').disabled&&!low.doc.querySelector('[data-care-pat]').disabled,'分档行动力门槛禁用状态错误');low.close()
 const reserve=openCare({energy:45,energyReserve:6});reserve.click('[data-pet-tab="interaction"]');const startCap=reserve.get().energy;assert(reserve.doc.querySelector('.care-reserve')?.textContent.includes('储备 +6'),'互动页未显示储备行动力');reserve.click('#feed-pet');for(let i=0;i<3;i++)reserve.click(`[data-care-food="${i}"]`);reserve.advance(2400);assert(reserve.get().energy===startCap&&reserve.get().energyReserve===1&&reserve.doc.querySelector('.care-reserve')?.textContent.includes('储备 +1')&&reserve.doc.querySelector('.care-mood').textContent.includes('储备自动补回 +5'),'储备行动力扣除与提示错误');reserve.close()
}
{
 const e=openCare({intimacy:99});e.click('[data-pet-tab="interaction"]');e.click('[data-care-pat]');e.advance(1500);assert(e.get().intimacy===100,'亲密度超过100');e.close()
}
{
 const e=openCare();e.click('[data-pet-tab="interaction"]');e.click('[data-play="抛星球"]');e.click('[data-care-target="2"]');e.click('.care-cancel');e.advance(5000);assert(e.get().energy===20,'取消接球旧计时仍扣费')
 e.click('[data-play="梳毛"]');const rect=(x,y,w,h)=>({left:x,top:y,right:x+w,bottom:y+h,width:w,height:h});e.doc.querySelector('.pet-habitat').getBoundingClientRect=()=>rect(0,0,320,390);e.doc.querySelectorAll('[data-care-brush]').forEach((b,i)=>b.getBoundingClientRect=()=>rect(60+i*65,150,44,44));const tool=e.doc.querySelector('.care-brush-tool');tool.dispatchEvent(new e.dom.window.MouseEvent('pointerdown',{bubbles:true,clientX:280,clientY:290}));for(let i=0;i<3;i++)tool.dispatchEvent(new e.dom.window.MouseEvent('pointermove',{bubbles:true,clientX:82+i*65,clientY:172}));assert(e.doc.querySelector('[data-pet-action="groomed"]'),'拖动梳子无法梳毛');e.advance(1300);assert(e.get().energy===18&&e.get().intimacy===24,'拖动梳毛结算不符');e.close()
}
{
 const now=1800000000000,e=openApp({intimacy:80,bondUpdatedAt:now-10*60*60*1000},'http://localhost/',{now});assert(e.get().intimacy===78,'离线10小时未下降2点');e.clock.now+=2*60*60*1000;e.click('[data-page="pet"]');assert(e.get().intimacy===77,'离线余数未保留');e.click('[data-pet-tab="titles"]');assert(e.get().intimacy===77,'重复渲染重复下降');e.close()
}
{
 const e=openApp({fed:2,playCount:3});assert(e.get().intimacy===41,'旧档案亲密度迁移失败');e.close();const egg=openApp({hatched:false,intimacy:0});egg.click('[data-page="pet"]');assert(!egg.doc.querySelector('[data-pet-tab]')&&!egg.doc.querySelector('.pet-habitat'),'孵化前暴露互动或宠物资料');egg.close()
}
console.log('四tab属性、2D互动行动力消耗/亲密增长、取消/离页、拖动梳毛、上限、离线4小时衰减与旧存档通过')
