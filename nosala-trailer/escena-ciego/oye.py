import glob,sys,soundfile as sf
from faster_whisper import WhisperModel
W=WhisperModel(glob.glob('/root/.cache/huggingface/hub/models--Systran--faster-whisper-small/snapshots/*')[0],device='cpu',compute_type='int8',cpu_threads=3)
for g in W.transcribe(sf.read(sys.argv[1],dtype="float32")[0],language='es',condition_on_previous_text=False,vad_filter=False)[0]:print(f'{g.start:.1f}-{g.end:.1f} {g.text}',flush=True)
