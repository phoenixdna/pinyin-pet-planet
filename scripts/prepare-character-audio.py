"""Cache contextual, tone-specific audio-cmn recordings for character buttons."""
import base64,hashlib,io,json,pathlib,urllib.request,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
syllables=json.loads((ROOT/'assets/character-syllables.json').read_text('utf-8'))
archive=ROOT/'.tools/audio-cmn-master.zip'
folder=ROOT/'assets/speech'
folder.mkdir(exist_ok=True)
missing=[s for s in syllables if not (folder/(hashlib.sha256(('audio-cmn-v1:'+s).encode()).hexdigest()[:24]+'.mp3')).exists()]
if missing and not archive.exists():
    print('Downloading audio-cmn source archive',flush=True)
    with urllib.request.urlopen('https://codeload.github.com/hugolpz/audio-cmn/zip/refs/heads/master',timeout=90) as response:
        archive.write_bytes(response.read())
plans={};sources={}
with zipfile.ZipFile(archive) as z:
    for syllable in syllables:
        name=hashlib.sha256(('audio-cmn-v1:'+syllable).encode()).hexdigest()[:24]
        file=folder/(name+'.mp3')
        # The source archive spells only ju4 as jv4 (same standard syllable).
        source='jv4' if syllable=='ju4' else syllable
        if not file.exists():file.write_bytes(z.read('audio-cmn-master/24k-abr/syllabs/cmn-'+source+'.mp3'))
        if file.stat().st_size<1000:raise ValueError('Empty recording: '+syllable)
        plans['@syllable:'+syllable]=[name];sources[name]='__SPEECH__/'+name+'.mp3'
(ROOT/'assets/character-audio-manifest.json').write_text(json.dumps({'plans':plans,'sources':sources}),encoding='utf-8')
print('Prepared tone-specific syllables:',len(syllables),flush=True)
