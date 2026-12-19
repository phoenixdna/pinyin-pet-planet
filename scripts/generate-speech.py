"""Build-time fixed curriculum narration. No key or TTS call in the browser.
Requires edge-tts in the local .tools/tts target (or installed environment).
Cache is content addressed; existing recordings are reused on subsequent runs.
"""
import asyncio, hashlib, json, pathlib, sys, re, subprocess, html
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.tools/tts'))
import edge_tts

async def main():
    texts=json.loads((ROOT/'assets/speech-texts.json').read_text('utf-8'))
    folder=ROOT/'assets/speech';folder.mkdir(exist_ok=True)
    queue=asyncio.Queue()
    def valid_file(text):
        file=folder/(hashlib.sha256(('xiaoxiao-v1:'+text).encode()).hexdigest()[:24]+'.mp3')
        return file.exists() and file.stat().st_size>500
    missing=[text for text in texts if not valid_file(text)]
    for index in range(0,len(missing),30):queue.put_nowait(missing[index:index+30])
    failed=[];completed=0
    async def worker():
        nonlocal completed
        while not queue.empty():
            batch=queue.get_nowait();label=hashlib.sha256('|'.join(batch).encode()).hexdigest()[:16]
            audio=ROOT/'assets/lesson-speech'/('batch-'+label+'.mp3');markers=[]
            try:
                with audio.open('wb') as output:
                    async for chunk in edge_tts.Communicate('。\n'.join(t.rstrip('。！？!?.') for t in batch)+'。','zh-CN-XiaoxiaoNeural',rate='-15%',boundary='WordBoundary').stream():
                        if chunk['type']=='audio':output.write(chunk['data'])
                        elif chunk['type']=='WordBoundary':markers.append(chunk)
                norm=lambda text:re.sub(r'[^\u3400-\u9fff0-9a-zA-Z]','',html.unescape(text))
                expected=''.join(norm(t) for t in batch);actual=''.join(norm(m['text']) for m in markers)
                if actual!=expected:raise ValueError('audio alignment mismatch')
                positions=[];at=0
                for m in markers:
                    n=len(norm(m['text']));positions.append((at,at+n,m['offset']/1e7,(m['offset']+m['duration'])/1e7));at+=n
                args=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(audio)];at=0
                for text in batch:
                    end=at+len(norm(text));chosen=[p for p in positions if p[0]>=at and p[1]<=end]
                    if not chosen or chosen[0][0]!=at or chosen[-1][1]!=end:raise ValueError('word crossed phrase boundary')
                    name=hashlib.sha256(('xiaoxiao-v1:'+text).encode()).hexdigest()[:24]
                    start=max(0,chosen[0][2]-.03);duration=chosen[-1][3]-start+.10
                    args+=['-map','0:a','-ss',str(start),'-t',str(duration),'-ar','24000','-ac','1','-b:a','40k',str(folder/(name+'.mp3'))];at=end
                process=await asyncio.to_thread(subprocess.run,args,capture_output=True,timeout=90)
                if process.returncode:raise RuntimeError('audio split failed')
                completed+=len(batch);print('narration prepared',len(texts)-len(missing)+completed,'/',len(texts),flush=True)
            except Exception:
                failed.extend(batch)
    await asyncio.gather(*(worker() for _ in range(3)))
    # A model can normalize or combine words at a sentence boundary. Never cut
    # ambiguous alignments: synthesize that batch's items individually instead.
    if failed:
        semaphore=asyncio.Semaphore(4)
        async def individual(text):
            async with semaphore:
                name=hashlib.sha256(('xiaoxiao-v1:'+text).encode()).hexdigest()[:24]
                await asyncio.wait_for(edge_tts.Communicate(text,'zh-CN-XiaoxiaoNeural',rate='-15%').save(str(folder/(name+'.mp3'))),45)
        await asyncio.gather(*(individual(text) for text in failed))
    if not all(valid_file(text) for text in texts):raise RuntimeError('Incomplete audio files; rerun to resume')
    plans={};sources={}
    for text in texts:
        name=hashlib.sha256(('xiaoxiao-v1:'+text).encode()).hexdigest()[:24]
        plans[text]=[name];sources[name]='__SPEECH__/'+name+'.mp3'
    extra=ROOT/'assets/character-audio-manifest.json'
    if extra.exists():
        manifest=json.loads(extra.read_text('utf-8'))
        plans.update(manifest['plans']);sources.update(manifest['sources'])
    (ROOT/'assets/speech-manifest.json').write_text(json.dumps({'voice':'zh-CN-XiaoxiaoNeural','rate':'-15%','plans':plans,'sources':sources},ensure_ascii=False),encoding='utf-8')
    (ROOT/'src/speech-bank.ts').write_text('export const recordedSpeechPlans:Record<string,string[]> = '+json.dumps(plans,ensure_ascii=False)+'\nexport const recordedSyllables:Record<string,string> = '+json.dumps(sources)+'\n',encoding='utf-8')
    print('completed',len(texts),flush=True)

asyncio.run(main())
