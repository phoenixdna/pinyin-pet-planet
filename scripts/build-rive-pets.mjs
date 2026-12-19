import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadModule } from './test-modules.mjs'

const root = resolve(import.meta.dirname, '..')
const outDir = resolve(root, 'rive-pets')
const tmpDir = resolve(outDir, '.tmp')
const riveBin = process.env.RIVE_BIN || 'C:\\Users\\Administrator\\.rive\\bin\\rive.exe'

const { petPuppet } = await loadModule('src/pet-art.ts')

mkdirSync(outDir, { recursive: true })
mkdirSync(tmpDir, { recursive: true })

writeFileSync(
  resolve(outDir, 'rive.yaml'),
  `name: pinyin_pets\nmain: pet_3\nlogs:\n  file: build/rive.log\n  problems: build/problems.log\n`,
  'utf8',
)

writeFileSync(
  resolve(outDir, 'viewmodels.rml'),
  `<Rive version="1" kind="fragment">
    <ViewModel defaultInstanceId="1:2" name="PetVM" id="1:1">
        <ViewModelPropertyNumber name="stage" id="1:10"/>
        <ViewModelPropertyNumber name="outfit" id="1:11"/>
        <ViewModelPropertyNumber name="action" id="1:12"/>
        <ViewModelInstance exports="true" name="Default" id="1:2">
            <ViewModelInstanceNumber propertyValue="0" viewModelPropertyId="1:10"/>
            <ViewModelInstanceNumber propertyValue="0" viewModelPropertyId="1:11"/>
            <ViewModelInstanceNumber propertyValue="0" viewModelPropertyId="1:12"/>
        </ViewModelInstance>
    </ViewModel>
</Rive>
`,
  'utf8',
)

function condNum(propId, opValue, value) {
  return `<TransitionViewModelCondition opValue="${opValue}">
                    <TransitionPropertyViewModelComparator>
                        <BindablePropertyNumber>
                            <DataBindContext sourcePathIds="1:1-${propId}" propertyKey="636"/>
                        </BindablePropertyNumber>
                    </TransitionPropertyViewModelComparator>
                    <TransitionValueNumberComparator value="${value}"/>
                </TransitionViewModelCondition>`
}

function keyProp(objId, prop, frames, interp = 'cubic') {
  const kf = frames
    .map(([frame, value], idx) => {
      const last = idx === frames.length - 1
      if (last || interp !== 'cubic') {
        return `            <KeyFrameDouble value="${value}" frame="${frame}" interpolationType="${last ? 'hold' : interp}"/>`
      }
      return `            <KeyFrameDouble value="${value}" frame="${frame}" interpolationType="cubic">
                <CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/>
            </KeyFrameDouble>`
    })
    .join('\n')
  return `        <KeyedObject objectId="${objId}">
            <KeyedProperty property="${prop}">
${kf}
            </KeyedProperty>
        </KeyedObject>`
}

function opacityAnim(name, id, pairs) {
  const blocks = pairs
    .filter(([objId]) => Boolean(objId))
    .map(([objId, val]) => keyProp(objId, 'opacity', [[0, val]], 'hold'))
    .join('\n')
  return `    <LinearAnimation loopValue="oneShot" duration="1" name="${name}" id="${id}">
${blocks}
    </LinearAnimation>`
}

for (let index = 0; index < 18; index++) {
  const svgPath = resolve(tmpDir, `pet_${index}.svg`)
  const rmlPath = resolve(tmpDir, `pet_${index}.rml`)
  const svg = petPuppet(index, 0, '守护', 'none', { rigIds: true, allLayers: true }).replace(
    '<svg ',
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="230" ',
  )
  writeFileSync(svgPath, svg, 'utf8')
  execFileSync(riveBin, ['svg', svgPath, '--fragment', `--artboard=pet_${index}`, '--force', '--quiet'])
  let rml = readFileSync(rmlPath, 'utf8')

  const ns = index + 2
  let seq = 10
  const nextId = () => `${ns}:${seq++}`
  const nodeIds = {}

  // Remove the root Artboard id="0:1" and add our own clean ids + viewModel bindings
  rml = rml.replace(/<Artboard ([^>]*) id="[^"]+">/, (_, attrs) => {
    return `<Artboard ${attrs} defaultStateMachineId="${ns}:500" viewModelId="1:1" viewModelInstanceId="1:2" id="${ns}:1">`
  })

  const tracked = [
    'puppet-whole',
    'puppet-posture',
    'puppet-head',
    'puppet-eyes',
    'eyes-open',
    'eyes-happy',
    'mouth-normal',
    'mouth-eat',
    'puppet-tail',
    'left-paw',
    'right-paw',
    'puppet-wings',
    'guardian-aura',
    'stage-crown',
    'pet-scarf',
    'outfit-scarf',
    'outfit-bow',
    'outfit-satchel',
    'outfit-cape',
    'outfit-cape-clasp',
  ]

  for (const name of tracked) {
    const pattern = new RegExp(`(<(?:Node|Shape)[^>]*\\bname="${name}")([^>]*>)`)
    rml = rml.replace(pattern, (_, head, tail) => {
      const id = nextId()
      nodeIds[name] = id
      return `${head} id="${id}"${tail}`
    })
  }

  // Strip hardcoded opacity="0" on tracked toggleable nodes so animations drive visibility cleanly
  for (const toggleName of [
    'eyes-happy',
    'mouth-eat',
    'puppet-wings',
    'guardian-aura',
    'stage-crown',
    'pet-scarf',
    'outfit-scarf',
    'outfit-bow',
    'outfit-satchel',
    'outfit-cape',
    'outfit-cape-clasp',
  ]) {
    const id = nodeIds[toggleName]
    if (id) {
      rml = rml.replace(new RegExp(`opacity="0"([^>]*\\bid="${id}")`), '$1')
      rml = rml.replace(new RegExp(`(id="${id}"[^>]*)\\s+opacity="0"`), '$1')
    }
  }

  const smId = `${ns}:500`
  const animIds = {
    idle: `${ns}:600`,
    pat: `${ns}:601`,
    eat: `${ns}:602`,
    happy: `${ns}:603`,
    blinkWait: `${ns}:604`,
    blinkDo: `${ns}:605`,
    exprNormal: `${ns}:606`,
    exprHappy: `${ns}:607`,
    exprEat: `${ns}:608`,
    stage0: `${ns}:609`,
    stage1: `${ns}:610`,
    stage2: `${ns}:611`,
    outfit0: `${ns}:612`,
    outfit1: `${ns}:613`,
    outfit2: `${ns}:614`,
    outfit3: `${ns}:615`,
    outfit4: `${ns}:616`,
    collarOff: `${ns}:617`,
    collarOn: `${ns}:618`,
  }

  const isDragon = index === 4
  const smXml = `    <StateMachine name="PetSM" id="${smId}">
        <StateMachineLayer name="Motion" id="${ns}:510">
            <AnyState x="260" y="-120"/>
            <ExitState x="520" y="-120"/>
            <EntryState>
                <StateTransition stateToId="${ns}:511"/>
            </EntryState>
            <AnimationState x="140" y="40" animationId="${animIds.idle}" id="${ns}:511">
                <StateTransition stateToId="${ns}:512" duration="140" enableEarlyExit="true">
                    ${condNum('1:12', 'equal', 1)}
                </StateTransition>
                <StateTransition stateToId="${ns}:513" duration="140" enableEarlyExit="true">
                    ${condNum('1:12', 'equal', 2)}
                </StateTransition>
                <StateTransition stateToId="${ns}:514" duration="140" enableEarlyExit="true">
                    ${condNum('1:12', 'greaterThanOrEqual', 3)}
                </StateTransition>
            </AnimationState>
            <AnimationState x="360" y="0" animationId="${animIds.pat}" id="${ns}:512">
                <StateTransition stateToId="${ns}:511" duration="180" enableEarlyExit="true">
                    ${condNum('1:12', 'notEqual', 1)}
                </StateTransition>
            </AnimationState>
            <AnimationState x="360" y="100" animationId="${animIds.eat}" id="${ns}:513">
                <StateTransition stateToId="${ns}:511" duration="180" enableEarlyExit="true">
                    ${condNum('1:12', 'notEqual', 2)}
                </StateTransition>
            </AnimationState>
            <AnimationState x="360" y="200" animationId="${animIds.happy}" id="${ns}:514">
                <StateTransition stateToId="${ns}:511" duration="180" enableEarlyExit="true">
                    ${condNum('1:12', 'lessThan', 3)}
                </StateTransition>
            </AnimationState>
        </StateMachineLayer>
        <StateMachineLayer name="Blink" id="${ns}:520">
            <AnyState x="260" y="-120"/>
            <ExitState x="520" y="-120"/>
            <EntryState>
                <StateTransition stateToId="${ns}:521"/>
            </EntryState>
            <AnimationState x="140" y="40" animationId="${animIds.blinkWait}" id="${ns}:521">
                <StateTransition stateToId="${ns}:522" enableExitTime="true" exitTimeIsPercetange="true" exitTime="100"/>
            </AnimationState>
            <AnimationState x="340" y="40" animationId="${animIds.blinkDo}" id="${ns}:522">
                <StateTransition stateToId="${ns}:521" enableExitTime="true" exitTimeIsPercetange="true" exitTime="100"/>
            </AnimationState>
        </StateMachineLayer>
        <StateMachineLayer name="Expression" id="${ns}:530">
            <AnyState x="260" y="-120"/>
            <ExitState x="520" y="-120"/>
            <EntryState>
                <StateTransition stateToId="${ns}:531"/>
            </EntryState>
            <AnimationState x="140" y="40" animationId="${animIds.exprNormal}" id="${ns}:531">
                <StateTransition stateToId="${ns}:532" duration="80" enableEarlyExit="true">
                    ${condNum('1:12', 'equal', 1)}
                </StateTransition>
                <StateTransition stateToId="${ns}:532" duration="80" enableEarlyExit="true">
                    ${condNum('1:12', 'greaterThanOrEqual', 4)}
                </StateTransition>
                <StateTransition stateToId="${ns}:533" duration="80" enableEarlyExit="true">
                    ${condNum('1:12', 'equal', 2)}
                </StateTransition>
            </AnimationState>
            <AnimationState x="340" y="0" animationId="${animIds.exprHappy}" id="${ns}:532">
                <StateTransition stateToId="${ns}:531" duration="120" enableEarlyExit="true">
                    ${condNum('1:12', 'equal', 0)}
                </StateTransition>
                <StateTransition stateToId="${ns}:531" duration="120" enableEarlyExit="true">
                    ${condNum('1:12', 'equal', 3)}
                </StateTransition>
                <StateTransition stateToId="${ns}:533" duration="80" enableEarlyExit="true">
                    ${condNum('1:12', 'equal', 2)}
                </StateTransition>
            </AnimationState>
            <AnimationState x="340" y="100" animationId="${animIds.exprEat}" id="${ns}:533">
                <StateTransition stateToId="${ns}:531" duration="120" enableEarlyExit="true">
                    ${condNum('1:12', 'notEqual', 2)}
                </StateTransition>
            </AnimationState>
        </StateMachineLayer>
        <StateMachineLayer name="Stage" id="${ns}:540">
            <AnyState x="260" y="-120"/>
            <ExitState x="520" y="-120"/>
            <EntryState>
                <StateTransition stateToId="${ns}:541"/>
            </EntryState>
            <AnimationState x="120" y="40" animationId="${animIds.stage0}" id="${ns}:541">
                <StateTransition stateToId="${ns}:542" duration="180" enableEarlyExit="true">
                    ${condNum('1:10', 'equal', 1)}
                </StateTransition>
                <StateTransition stateToId="${ns}:543" duration="180" enableEarlyExit="true">
                    ${condNum('1:10', 'greaterThanOrEqual', 2)}
                </StateTransition>
            </AnimationState>
            <AnimationState x="280" y="40" animationId="${animIds.stage1}" id="${ns}:542">
                <StateTransition stateToId="${ns}:541" duration="180" enableEarlyExit="true">
                    ${condNum('1:10', 'equal', 0)}
                </StateTransition>
                <StateTransition stateToId="${ns}:543" duration="180" enableEarlyExit="true">
                    ${condNum('1:10', 'greaterThanOrEqual', 2)}
                </StateTransition>
            </AnimationState>
            <AnimationState x="440" y="40" animationId="${animIds.stage2}" id="${ns}:543">
                <StateTransition stateToId="${ns}:541" duration="180" enableEarlyExit="true">
                    ${condNum('1:10', 'equal', 0)}
                </StateTransition>
                <StateTransition stateToId="${ns}:542" duration="180" enableEarlyExit="true">
                    ${condNum('1:10', 'equal', 1)}
                </StateTransition>
            </AnimationState>
        </StateMachineLayer>
        <StateMachineLayer name="Outfit" id="${ns}:550">
            <AnyState x="260" y="-120"/>
            <ExitState x="520" y="-120"/>
            <EntryState>
                <StateTransition stateToId="${ns}:551"/>
            </EntryState>
            <AnimationState x="100" y="40" animationId="${animIds.outfit0}" id="${ns}:551">
                <StateTransition stateToId="${ns}:552" duration="120" enableEarlyExit="true">${condNum('1:11', 'equal', 1)}</StateTransition>
                <StateTransition stateToId="${ns}:553" duration="120" enableEarlyExit="true">${condNum('1:11', 'equal', 2)}</StateTransition>
                <StateTransition stateToId="${ns}:554" duration="120" enableEarlyExit="true">${condNum('1:11', 'equal', 3)}</StateTransition>
                <StateTransition stateToId="${ns}:555" duration="120" enableEarlyExit="true">${condNum('1:11', 'equal', 4)}</StateTransition>
            </AnimationState>
            <AnimationState x="220" y="0" animationId="${animIds.outfit1}" id="${ns}:552">
                <StateTransition stateToId="${ns}:551" duration="100" enableEarlyExit="true">${condNum('1:11', 'notEqual', 1)}</StateTransition>
            </AnimationState>
            <AnimationState x="220" y="70" animationId="${animIds.outfit2}" id="${ns}:553">
                <StateTransition stateToId="${ns}:551" duration="100" enableEarlyExit="true">${condNum('1:11', 'notEqual', 2)}</StateTransition>
            </AnimationState>
            <AnimationState x="220" y="140" animationId="${animIds.outfit3}" id="${ns}:554">
                <StateTransition stateToId="${ns}:551" duration="100" enableEarlyExit="true">${condNum('1:11', 'notEqual', 3)}</StateTransition>
            </AnimationState>
            <AnimationState x="220" y="210" animationId="${animIds.outfit4}" id="${ns}:555">
                <StateTransition stateToId="${ns}:551" duration="100" enableEarlyExit="true">${condNum('1:11', 'notEqual', 4)}</StateTransition>
            </AnimationState>
        </StateMachineLayer>
        <StateMachineLayer name="Collar" id="${ns}:560">
            <AnyState x="260" y="-120"/>
            <ExitState x="520" y="-120"/>
            <EntryState>
                <StateTransition stateToId="${ns}:561"/>
            </EntryState>
            <AnimationState x="140" y="40" animationId="${animIds.collarOff}" id="${ns}:561">
                <StateTransition stateToId="${ns}:562" duration="120" enableEarlyExit="true">
                    ${condNum('1:10', 'greaterThanOrEqual', 1)}
                    ${condNum('1:11', 'equal', 0)}
                </StateTransition>
                <StateTransition stateToId="${ns}:562" duration="120" enableEarlyExit="true">
                    ${condNum('1:10', 'greaterThanOrEqual', 1)}
                    ${condNum('1:11', 'equal', 3)}
                </StateTransition>
            </AnimationState>
            <AnimationState x="360" y="40" animationId="${animIds.collarOn}" id="${ns}:562">
                <StateTransition stateToId="${ns}:561" duration="120" enableEarlyExit="true">
                    ${condNum('1:10', 'equal', 0)}
                </StateTransition>
                <StateTransition stateToId="${ns}:561" duration="120" enableEarlyExit="true">
                    ${condNum('1:11', 'equal', 1)}
                </StateTransition>
                <StateTransition stateToId="${ns}:561" duration="120" enableEarlyExit="true">
                    ${condNum('1:11', 'equal', 2)}
                </StateTransition>
                <StateTransition stateToId="${ns}:561" duration="120" enableEarlyExit="true">
                    ${condNum('1:11', 'equal', 4)}
                </StateTransition>
            </AnimationState>
        </StateMachineLayer>
    </StateMachine>`

  const animationsXml = `    <LinearAnimation loopValue="loop" duration="150" name="Idle" id="${animIds.idle}">
${keyProp(nodeIds['puppet-whole'], 'y', [[0, 0], [75, -3.5], [150, 0]])}
${keyProp(nodeIds['puppet-whole'], 'scaleY', [[0, 1], [75, 1.022], [150, 1]])}
${keyProp(nodeIds['puppet-head'], 'rotation', [[0, -0.02], [75, 0.025], [150, -0.02]])}
${nodeIds['puppet-tail'] ? keyProp(nodeIds['puppet-tail'], 'rotation', [[0, -0.04], [50, 0.05], [100, -0.03], [150, -0.04]]) : ''}
    </LinearAnimation>
    <LinearAnimation loopValue="loop" duration="48" name="Pat" id="${animIds.pat}">
${keyProp(nodeIds['puppet-whole'], 'y', [[0, 0], [24, -6], [48, 0]])}
${keyProp(nodeIds['puppet-head'], 'rotation', [[0, -0.08], [24, 0.08], [48, -0.08]])}
${nodeIds['right-paw'] ? keyProp(nodeIds['right-paw'], 'rotation', [[0, 0], [24, -0.35], [48, 0]]) : ''}
    </LinearAnimation>
    <LinearAnimation loopValue="loop" duration="36" name="Eat" id="${animIds.eat}">
${keyProp(nodeIds['puppet-head'], 'y', [[0, 0], [18, 6], [36, 0]])}
${keyProp(nodeIds['puppet-head'], 'rotation', [[0, 0], [18, 0.09], [36, 0]])}
    </LinearAnimation>
    <LinearAnimation loopValue="loop" duration="42" name="Happy" id="${animIds.happy}">
${keyProp(nodeIds['puppet-whole'], 'y', [[0, 0], [21, -12], [42, 0]])}
${keyProp(nodeIds['puppet-whole'], 'scaleY', [[0, 0.96], [21, 1.04], [42, 0.96]])}
    </LinearAnimation>
    <LinearAnimation loopValue="oneShot" duration="180" name="BlinkWait" id="${animIds.blinkWait}">
${keyProp(nodeIds['puppet-eyes'], 'scaleY', [[0, 1]], 'hold')}
    </LinearAnimation>
    <LinearAnimation loopValue="oneShot" duration="12" name="BlinkDo" id="${animIds.blinkDo}">
${keyProp(nodeIds['puppet-eyes'], 'scaleY', [[0, 1], [6, 0.12], [12, 1]])}
    </LinearAnimation>
${opacityAnim('ExprNormal', animIds.exprNormal, [[nodeIds['eyes-open'], 1], [nodeIds['eyes-happy'], 0], [nodeIds['mouth-normal'], 1], [nodeIds['mouth-eat'], 0]])}
${opacityAnim('ExprHappy', animIds.exprHappy, [[nodeIds['eyes-open'], 0], [nodeIds['eyes-happy'], 1], [nodeIds['mouth-normal'], 1], [nodeIds['mouth-eat'], 0]])}
${opacityAnim('ExprEat', animIds.exprEat, [[nodeIds['eyes-open'], 1], [nodeIds['eyes-happy'], 0], [nodeIds['mouth-normal'], 0], [nodeIds['mouth-eat'], 1]])}
${opacityAnim('Stage0', animIds.stage0, [[nodeIds['puppet-wings'], isDragon ? 1 : 0], [nodeIds['guardian-aura'], 0], [nodeIds['stage-crown'], 0]])}
${opacityAnim('Stage1', animIds.stage1, [[nodeIds['puppet-wings'], isDragon ? 1 : 0], [nodeIds['guardian-aura'], 0], [nodeIds['stage-crown'], 0]])}
${opacityAnim('Stage2', animIds.stage2, [[nodeIds['puppet-wings'], 1], [nodeIds['guardian-aura'], 1], [nodeIds['stage-crown'], 1]])}
${opacityAnim('CollarOff', animIds.collarOff, [[nodeIds['pet-scarf'], 0]])}
${opacityAnim('CollarOn', animIds.collarOn, [[nodeIds['pet-scarf'], 1]])}
${opacityAnim('Outfit0', animIds.outfit0, [[nodeIds['outfit-scarf'], 0], [nodeIds['outfit-bow'], 0], [nodeIds['outfit-satchel'], 0], [nodeIds['outfit-cape'], 0], [nodeIds['outfit-cape-clasp'], 0]])}
${opacityAnim('Outfit1', animIds.outfit1, [[nodeIds['outfit-scarf'], 1], [nodeIds['outfit-bow'], 0], [nodeIds['outfit-satchel'], 0], [nodeIds['outfit-cape'], 0], [nodeIds['outfit-cape-clasp'], 0]])}
${opacityAnim('Outfit2', animIds.outfit2, [[nodeIds['outfit-scarf'], 0], [nodeIds['outfit-bow'], 1], [nodeIds['outfit-satchel'], 0], [nodeIds['outfit-cape'], 0], [nodeIds['outfit-cape-clasp'], 0]])}
${opacityAnim('Outfit3', animIds.outfit3, [[nodeIds['outfit-scarf'], 0], [nodeIds['outfit-bow'], 0], [nodeIds['outfit-satchel'], 1], [nodeIds['outfit-cape'], 0], [nodeIds['outfit-cape-clasp'], 0]])}
${opacityAnim('Outfit4', animIds.outfit4, [[nodeIds['outfit-scarf'], 0], [nodeIds['outfit-bow'], 0], [nodeIds['outfit-satchel'], 0], [nodeIds['outfit-cape'], 1], [nodeIds['outfit-cape-clasp'], 1]])}`

  rml = rml.replace('</Artboard>', `${smXml}\n${animationsXml}\n</Artboard>`)
  const wrapped = `<Rive version="1" kind="fragment">\n${rml}\n</Rive>\n`
  writeFileSync(resolve(outDir, `pet_${index}.rml`), wrapped, 'utf8')
}

rmSync(tmpDir, { recursive: true, force: true })
console.log('已生成 18 只萌宠的 Rive RML 工程: rive-pets/')
