import json, subprocess, pathlib, hashlib, concurrent.futures
base=pathlib.Path(__file__).resolve().parents[1]
paths=sorted((base/'assets/episodes').glob('ep-*.mp4'))+sorted((base/'assets/movies').glob('story-*.mp4'))+sorted((base/'assets/movies').glob('chem-*.mp4'))
assert len(paths)==108,len(paths)
def verify(p):
 j=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,profile,pix_fmt,width,height:format=duration','-of','json',str(p)]))
 streams=j['streams'];v=next(s for s in streams if s['codec_name']=='h264')
 assert v['pix_fmt']=='yuv420p' and v['profile']=='Constrained Baseline',(p,v)
 dur=float(j['format']['duration'])
 if 'chem-' not in p.name:
  assert abs(dur-15)<.15,(p,dur)
  assert any(s['codec_name']=='aac' for s in streams),p
 else:assert abs(dur-9)<.15
 return hashlib.sha256(p.read_bytes()).hexdigest()
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:h=list(ex.map(verify,paths))
assert len(set(h))==108
print('PASS 108 MP4 files: H.264 Constrained Baseline, yuv420p, expected duration; 96 story clips have AAC audio; 108 distinct hashes.')
