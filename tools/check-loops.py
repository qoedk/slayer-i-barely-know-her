"""Check the supplied game masters without writing audio. Requires FFmpeg and NumPy."""
import csv
import subprocess
from pathlib import Path
import numpy as np

root = Path(__file__).resolve().parents[1]
rate = 24000
masters = {}
with (root/'docs'/'SCORE_COVERAGE.csv').open() as source:
    for row in csv.DictReader(source):
        masters[row['Key']] = (row['Asset'], int(row['Start s']), int(row['End s']))

def db(x):
    return round(20*np.log10(max(1.e-9, float(x))), 2)

def rms(x):
    return np.sqrt(np.mean(np.square(x), dtype=np.float64))

def check(asset, begin, end):
    process = subprocess.Popen(['ffmpeg','-v','error','-threads','1','-i',str(root/'public'/asset),
        '-ar',str(rate),'-ac','2','-f','f32le','pipe:1'], stdout=subprocess.PIPE)
    assert process.stdout
    def read(sec):
        # Little endian, two channels, 32-bit samples
        samples = np.frombuffer(process.stdout.read(rate*sec*8),dtype='<f4').reshape(-1,2)
        assert len(samples)==sec*rate and np.isfinite(samples).all(), asset
        return samples
    pre = read(begin)
    energies, peaks = [], []
    for i in range(end-begin):
        chunk=read(1)
        if i==0:
            head=chunk
        energies.append(rms(chunk))
        peaks.append(np.max(np.abs(chunk)))
    tail=chunk
    after = np.frombuffer(process.stdout.read(),dtype='<f4').reshape(-1,2)
    assert process.wait()==0 and len(after)>=rate//2
    # Compare the immediately adjacent waveform with both master handles.
    n=rate//2
    seam_step=np.max(np.abs(tail[-1]-head[0]))
    adjacent=np.concatenate((np.diff(tail[-n:],axis=0),np.diff(head[:n],axis=0)))
    local_p99=np.percentile(np.abs(adjacent),99)
    jump=abs(db(rms(tail[-n:]))-db(rms(head[:n])))
    error=max(rms(pre[-n:]-tail[-n:]),rms(after[:n]-head[:n]))
    assert max(peaks)>0 and min(energies)>0 and local_p99>0,asset
    return [end-begin,len(after)/rate,db(max(peaks)),db(rms(energies)),db(min(energies)),round(jump,2),
        round(float(seam_step/local_p99),3),db(error)]

rows=[]
for key, data in masters.items():
    record=[key,*check(*data)]
    print(*record,flush=True)
    rows.append(record)
with (root/'docs'/'SCORE_LEVELS.csv').open('w',newline='') as dest:
    writer=csv.writer(dest,lineterminator='\n')
    writer.writerow(['Music key','Loop s','Tail s','Peak dBFS','RMS dBFS','Quietest second dBFS',
         'Boundary half-second RMS difference dB','Join step / nearby p99','Handle error RMS dBFS'])
    writer.writerows(rows)
