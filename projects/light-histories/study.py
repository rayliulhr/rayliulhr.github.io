"""A synthetic optical inference exercise. Python 3 standard library."""
import random,sys,json,statistics
from pathlib import Path
def sample(seed,n,noise):
    rng=random.Random(seed)
    for _ in range(n):
        brightness=rng.uniform(.45,1)
        jitter=lambda x:brightness*x+rng.gauss(0,noise)
        early=[jitter(1),jitter(0),jitter(.22),jitter(.08)]
        late=[jitter(.22),jitter(.08)]
        for label in range(2):
            # Both classes have identical initial, dimmed and final frames.
            yield early+[jitter(.22+.63*label),jitter(.08)]+late,label
def features(x,view):
    if view=='last':return x[-2:]
    if view=='ends':return x[:4]+x[-2:]
    return x
def fit(rows,view):
    return [[statistics.mean(v) for v in zip(*(features(x,view) for x,y in rows if y==k))] for k in range(2)]
def predict(x,centers,view):
    return min(range(2),key=lambda k:sum((a-b)**2 for a,b in zip(features(x,view),centers[k])))
def evaluate():
    train=list(sample(31,500,.08))
    out=[]
    for noise in [.04,.12,.24]:
        test=list(sample(913,1000,noise))
        for view in ['last','ends','all']:
            model=fit(train,view)
            hits=sum(predict(x,model,view)==y for x,y in test)
            out.append(dict(noise=noise,view=view,correct=hits,total=len(test)))
            if view!='all':assert hits==len(test)//2
    return out
if __name__=='__main__':
    p=Path(__file__).with_name('results.json')
    result=json.dumps(evaluate(),indent=2)+'\n'
    if '--check' in sys.argv:assert p.read_text()==result
    else:p.write_text(result)
    print(result)
