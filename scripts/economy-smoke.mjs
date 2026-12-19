import {loadModule} from './test-modules.mjs'
import {assert} from './test-app.mjs'
const {decayBond,migrateEconomy,energyCap,assistThreshold,spendAssist,pointsForGame,examEnergy,earnEnergy,refillLegacyEnergy,ASSIST_THRESHOLDS,ECONOMY_RULES}=await loadModule('src/game-economy.ts')
const {petIdentity}=await loadModule('src/pet-identity.ts')
const now=1800000000000,interval=4*60*60*1000,make=(extra={})=>({seed:'00000000000000000000000000000001',hatched:true,intimacy:80,bondUpdatedAt:now,energy:0,energyReserve:0,points:0,totalPoints:0,economyVersion:1,food:0,outfit:'none',ownedOutfits:['none'],equippedTitle:'stage',...extra})
{
 const s=make();assert(!decayBond(s,now+interval-1)&&s.intimacy===80,'不到4小时就下降');decayBond(s,now+interval);assert(s.intimacy===79&&s.bondUpdatedAt===now+interval,'4小时没有下降1');decayBond(s,now+interval*3.5);assert(s.intimacy===77&&s.bondUpdatedAt===now+interval*3,'离线多周期或余数处理错误');decayBond(s,now+interval*3.9);assert(s.intimacy===77,'重复渲染重复下降');decayBond(s,now+interval*200);assert(s.intimacy===0,'亲密度降到负数')
 const egg=make({hatched:false});decayBond(egg,now+interval*10);assert(egg.intimacy===80,'彩蛋也被扣亲密度')
}
{
 const s=make({economyVersion:0,food:3});migrateEconomy(s);assert(s.energy===6&&s.food===0&&s.economyVersion===1,'旧口粮没折成行动力');migrateEconomy(s);assert(s.energy===6,'重复迁移重复发行动力');const cap=energyCap(s),r=earnEnergy(s,100);assert(s.energy===cap&&r.added===cap-6&&r.capped,'行动力超过上限或溢出提示错误')
 const old=make({economyVersion:0,food:100});migrateEconomy(old);assert(old.energy+old.energyReserve===200,'超出上限的旧库存丢失');const before=old.energyReserve;old.energy-=2;refillLegacyEnergy(old);assert(old.energy===energyCap(old)&&old.energyReserve===before-2,'旧库存储备补充或上限错误')
}
assert(new Set(ASSIST_THRESHOLDS).size===18,'18物种基础门槛没有区别')
assert(new Set(Object.values(ECONOMY_RULES.careCosts)).size===5,'5项宠物互动行动力消耗未区分')
const normalCaps=new Map(),seenSpecies=new Set()
for(let i=0;i<15000;i++){const s=make({seed:i.toString(16).padStart(32,'0')}),pet=petIdentity(s.seed);seenSpecies.add(pet.index);const threshold=assistThreshold(s);assert(threshold>50&&threshold<=75,'辅助门槛不在51至75');if(!pet.hidden)normalCaps.set(pet.rarity,energyCap(s));if(seenSpecies.size===18&&normalCaps.size===5)break}
assert(seenSpecies.size===18&&[20,25,30,35,40].every((cap,i)=>normalCaps.get(i+1)===cap),'物种覆盖或稀有度行动力上限错误')
for(const [difficulty,cost] of [[1,3],[2,5],[3,7]]){const s=make({intimacy:100,bondUpdatedAt:Date.now()});const r=spendAssist(s,difficulty);assert(r.ok&&r.cost===cost&&s.intimacy===100-cost,'辅助未按3/5/7扣亲密度');const low=make({intimacy:50,bondUpdatedAt:Date.now()});assert(!spendAssist(low,difficulty).ok&&low.intimacy===50,'亲密度不足仍可辅助')}
for(let n=0;n<=10;n++)assert(pointsForGame(n)===(n<6?0:n-5),'游戏积分分档不符 '+n)
assert([0,1,2,3].map(n=>examEnergy(n,3)).join(',')==='0,2,4,6','3题成绩与行动力不符')
assert(examEnergy(10,10)===12&&examEnergy(0,10)===0&&examEnergy(5,10)===5,'基础测验行动力不符')
console.log('4小时离线衰减、余数、非负、旧口粮迁移幂等、稀有度行动力上限、18种门槛、辅助3/5/7和积分分档通过')
