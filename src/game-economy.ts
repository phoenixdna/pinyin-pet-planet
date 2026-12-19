import {petIdentity} from './pet-identity'
export const ECONOMY_RULES={bondIntervalMs:4*60*60*1000,energyBase:20,energyPerRarity:5,hiddenEnergyBonus:5,assistCosts:[3,5,7],careCosts:{pat:1,brush:2,hide:3,ball:4,feed:5}} as const
export type EconomySave={seed:string;hatched:boolean;intimacy:number;bondUpdatedAt:number;lastGreetingDay?:string;energy:number;energyReserve:number;points:number;totalPoints:number;economyVersion:number;food:number;outfit:string;ownedOutfits:string[];equippedTitle:string}
export const ASSIST_THRESHOLDS=[64,70,75,62,74,61,68,69,63,66,67,71,60,59,65,58,72,57] as const
export function energyCap(save:Pick<EconomySave,'seed'>){const pet=petIdentity(save.seed);return ECONOMY_RULES.energyBase+(pet.rarity-1)*ECONOMY_RULES.energyPerRarity+(pet.hidden?ECONOMY_RULES.hiddenEnergyBonus:0)}
export function assistThreshold(save:Pick<EconomySave,'seed'>){const pet=petIdentity(save.seed);return Math.max(51,ASSIST_THRESHOLDS[pet.index]-(pet.rarity-1)-(pet.hidden?1:0))}
export function decayBond(save:Pick<EconomySave,'hatched'|'intimacy'|'bondUpdatedAt'>,now=Date.now()){
  if(!Number.isFinite(save.bondUpdatedAt)||save.bondUpdatedAt<=0){save.bondUpdatedAt=now;return true}
  if(!save.hatched){if(save.bondUpdatedAt!==now){save.bondUpdatedAt=now;return true}return false}
  const elapsed=Math.floor(Math.max(0,now-save.bondUpdatedAt)/ECONOMY_RULES.bondIntervalMs)
  if(!elapsed)return false
  save.intimacy=Math.max(0,save.intimacy-elapsed);save.bondUpdatedAt+=elapsed*ECONOMY_RULES.bondIntervalMs;return true
}
export function canClaimDailyGreeting(save:Pick<EconomySave,'hatched'|'lastGreetingDay'>,now=Date.now()){
  if(!save.hatched)return false
  return save.lastGreetingDay!==new Date(now).toISOString().slice(0,10)
}
export function claimDailyGreeting(save:Pick<EconomySave,'hatched'|'intimacy'|'lastGreetingDay'>,now=Date.now()){
  if(!canClaimDailyGreeting(save,now))return false
  save.lastGreetingDay=new Date(now).toISOString().slice(0,10)
  save.intimacy=Math.min(100,save.intimacy+2)
  return true
}
export function migrateEconomy(save:EconomySave){
  const cap=energyCap(save)
  if(save.economyVersion!==1){const converted=Math.max(0,save.energy||0)+Math.max(0,save.food||0)*2;save.energy=Math.min(cap,converted);save.energyReserve=Math.max(0,save.energyReserve||0)+Math.max(0,converted-cap);save.food=0;save.economyVersion=1}
  save.energyReserve=Math.max(0,Math.trunc(save.energyReserve||0))
  save.energy=Math.max(0,Math.min(cap,Math.trunc(save.energy||0)));save.points=Math.max(0,Math.trunc(save.points||0));save.totalPoints=Math.max(save.points,Math.trunc(save.totalPoints||0))
  save.ownedOutfits=Array.from(new Set(['none',...(Array.isArray(save.ownedOutfits)?save.ownedOutfits:[])]));if(!save.ownedOutfits.includes(save.outfit))save.outfit='none'
  if(!save.equippedTitle)save.equippedTitle='stage'
  decayBond(save)
}
export function refillLegacyEnergy(save:EconomySave){const added=Math.min(save.energyReserve,energyCap(save)-save.energy);if(added<=0)return 0;save.energy+=added;save.energyReserve-=added;return added}
export function earnEnergy(save:EconomySave,requested:number){const before=save.energy;save.energy=Math.min(energyCap(save),save.energy+Math.max(0,Math.trunc(requested)));return {requested,added:save.energy-before,capped:save.energy-before<requested}}
export function examEnergy(correct:number,total:number){return total===3?Math.max(0,Math.min(3,correct))*2:correct===total?12:Math.max(0,Math.min(total,correct))}
export function pointsForGame(correct:number){return correct<6?0:Math.min(5,correct-5)}
export function spendAssist(save:EconomySave,difficulty:number){
  decayBond(save);const cost=ECONOMY_RULES.assistCosts[Math.max(0,Math.min(2,difficulty-1))]
  if(!save.hatched||save.intimacy<assistThreshold(save)||save.intimacy<cost)return {ok:false,cost}
  save.intimacy-=cost;return {ok:true,cost}
}
