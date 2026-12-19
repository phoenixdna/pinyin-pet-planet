import {petIdentity,species} from './pet-identity'
import {energyCap,assistThreshold,decayBond} from './game-economy'
import {careScene,carePanel,wireCare,statBar,petPuppet,type BondSave} from './pet-care'
export type PetSave=BondSave&{nickname:string;words:string[];done:string[];gameWins:number}
type PetInfo={stage:string;name:string;id:string;scores:{name:string;value:number}[];egg:string}
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let tab:'attributes'|'titles'|'dress'|'interaction'='attributes',notice=''
export const OUTFITS=[{id:'none',name:'原来的我',price:0,icon:'♡'},{id:'scarf',name:'星云围巾',price:3,icon:'🧣'},{id:'bow',name:'花朵领结',price:5,icon:'🎀'},{id:'satchel',name:'探险挎包',price:8,icon:'🎒'},{id:'cape',name:'星光披风',price:12,icon:'✨'}] as const
function titles(save:PetSave,stage:string){return [{id:'stage',name:`${stage}伙伴`,ready:true,hint:'随成长阶段自动变化'},{id:'pinyin',name:'拼音小探险家',ready:save.done.length>=10,hint:'完成10个基础练习'},{id:'reader',name:'识字小队长',ready:save.words.length>=50,hint:'掌握50字'},{id:'guardian',name:'星球守护者',ready:stage==='守护',hint:'达到守护阶段'},{id:'thinker',name:'益智好搭档',ready:save.gameWins>=1,hint:'完成益智挑战'}]}
export function renderPetProfile(save:PetSave,info:PetInfo){
  if(!save.hatched)return `<div class="pet-stage">${info.egg}<p class="pet-rule">完成一轮10题基础训练，亲手孵化后就能和伙伴互动。</p><button class="cta" data-page="training">去完成基础训练 →</button></div>`
  const pet=petIdentity(save.seed),name=species[pet.index][0],threshold=assistThreshold(save),title=titles(save,info.stage).find(t=>t.id===save.equippedTitle&&t.ready)?.name||`${info.stage}伙伴`
  const avatar=`<div data-pet-index="${pet.index}" data-pet-stage="${info.stage}" data-hidden="${pet.hidden}" class="profile-portrait rarity-${pet.rarity} ${pet.hidden?`hidden-pet hidden-border-${pet.index-12}`:'zodiac-pet'} ${pet.shiny?'shiny':''}">${petPuppet(pet.index,pet.palette,info.stage,save.outfit)}${pet.shiny?'<i class="bling bling-a">✦</i><i class="bling bling-b">✧</i><i class="bling bling-c">✦</i>':''}</div><div class="profile-name"><h2>${escape(info.name)}</h2><span>${name} · ${title} · ${'★'.repeat(pet.rarity)}</span><small>唯一 ID：${info.id}</small></div>`
  const tabs=`<div class="pet-profile-tabs" role="tablist" aria-label="萌宠资料">${[['attributes','属性','▥'],['titles','称号','♔'],['dress','装扮','✧'],['interaction','互动','♡']].map(([id,name,icon])=>`<button id="pet-tab-${id}" data-pet-tab="${id}" role="tab" aria-selected="${tab===id}" aria-controls="pet-panel-${id}" tabindex="${tab===id?0:-1}"><span>${icon}</span>${name}</button>`).join('')}</div>`
  let panel=''
  if(tab==='attributes')panel=`<h3>伙伴的状态</h3>${statBar('亲密度',save.intimacy,100,'pink')}${statBar('行动力',save.energy,energyCap(save),'gold')}${save.energyReserve>0?`<p class="pet-rule">旧库存折算的储备行动力还有${save.energyReserve}点，使用行动力后会自动补充，不会超过当前上限。</p>`:''}<p class="pet-rule">亲密度每4小时下降1点。互动能增加亲密度；这只伙伴达到${threshold}点后，可以在益智游戏里帮你。</p><h3>五项小本领</h3>${info.scores.map(t=>statBar(t.name,t.value)).join('')}<h3>成长足迹</h3>${statBar('识字成长',save.words.length,info.stage==='幼年'?50:100,'green')}${statBar('喂养成长',save.fed,info.stage==='幼年'?5:12,'gold')}<p class="pet-rule">辅助只用于游戏，按题目难度消耗3、5或7点亲密度；不会替你选答案。</p>`
  if(tab==='titles')panel=`<h3>属于你们的称号</h3><p class="pet-rule">幼年、成长、守护称号会随外观一起变化。完成学习和游戏，也能获得新的称号。</p><div class="pet-title-grid">${titles(save,info.stage).map(t=>`<button data-pet-title="${t.id}" ${t.ready?'':'disabled'} class="${save.equippedTitle===t.id?'equipped':''}"><span>${t.ready?'✦':'♧'}</span><strong>${t.name}</strong><small>${save.equippedTitle===t.id?'正在使用':t.ready?'可以佩戴':t.hint}</small></button>`).join('')}</div><label class="rename">给它起昵称 <input id="nickname" maxlength="8" placeholder="输入昵称"><button id="save-name">保存</button></label>`
  if(tab==='dress')panel=`<h3>伙伴的小衣箱</h3><p class="pet-rule">可用积分 ${save.points} · 累计获得 ${save.totalPoints}。完成10题益智游戏后，可按成绩获得积分。已拥有的装扮可以免费换穿。</p><div class="pet-outfits">${OUTFITS.map(item=>{const owned=save.ownedOutfits.includes(item.id);return `<button data-outfit="${item.id}" ${!owned&&save.points<item.price?'disabled':''} class="${save.outfit===item.id?'equipped':''}"><span class="outfit-preview" aria-hidden="true">${petPuppet(pet.index,pet.palette,info.stage,item.id)}</span><strong>${item.name}</strong><small>${save.outfit===item.id?'正在穿戴':owned?'点击换上':`${item.price} 积分兑换`}</small></button>`}).join('')}</div><p class="pet-rule">${notice||'装扮只改变外观，不改变学习和游戏成绩。'}</p>`
  if(tab==='interaction')panel=`<div class="pet-visual care-visual rarity-${pet.rarity} ${pet.hidden?'hidden-pet':''} ${pet.shiny?'shiny':''}">${careScene(pet.index,pet.palette,info.stage,save.outfit)}${pet.shiny?'<i class="bling bling-a">✦</i><i class="bling bling-b">✧</i><i class="bling bling-c">✦</i>':''}</div>${carePanel(save)}`
  return `<div class="pet-stage profile-stage">${avatar}${tabs}<section class="pet-tab-panel" role="tabpanel" id="pet-panel-${tab}" aria-labelledby="pet-tab-${tab}">${panel}</section></div>`
}
export function wirePetProfile(root:HTMLElement,save:PetSave,info:PetInfo,persist:()=>void,render:()=>void){
  const nickname=root.querySelector<HTMLInputElement>('#nickname');if(nickname)nickname.value=save.nickname
  root.querySelectorAll<HTMLButtonElement>('[data-pet-tab]').forEach(button=>{button.onclick=()=>{tab=button.dataset.petTab as typeof tab;notice='';render();root.querySelector<HTMLButtonElement>(`[data-pet-tab="${tab}"]`)?.focus()};button.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const list=['attributes','titles','dress','interaction'] as const;tab=e.key==='Home'?list[0]:e.key==='End'?list[3]:list[(list.indexOf(tab)+(e.key==='ArrowRight'?1:3))%4];render();root.querySelector<HTMLButtonElement>(`[data-pet-tab="${tab}"]`)?.focus()}})
  root.querySelectorAll<HTMLButtonElement>('[data-pet-title]').forEach(button=>button.onclick=()=>{const title=titles(save,info.stage).find(t=>t.id===button.dataset.petTitle);if(!title?.ready)return;save.equippedTitle=title.id;persist();render()})
  root.querySelectorAll<HTMLButtonElement>('[data-outfit]').forEach(button=>button.onclick=()=>{
    const item=OUTFITS.find(t=>t.id===button.dataset.outfit);if(!item)return
    if(!save.ownedOutfits.includes(item.id)){if(save.points<item.price)return;save.points-=item.price;save.ownedOutfits.push(item.id);notice=`换到${item.name}啦，可用积分减少${item.price}。`}else notice=`已经换上${item.name}。`
    save.outfit=item.id;persist();render()
  })
  if(save.hatched&&tab==='interaction'){decayBond(save);return wireCare(root,save,petIdentity(save.seed).index,persist,render)}
  return ()=>{}
}
