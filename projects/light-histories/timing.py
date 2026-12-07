"""What happens when the informative moment moves? Synthetic light only."""
from pathlib import Path
import json, random, sys
from study import sample,fit,predict
def longer(seed,n,noise):
    # Insert a dim observation before both possible peak positions.
    # The paired classes share it exactly.
    rng=random.Random(seed+100)
    for j,(x,y) in enumerate(sample(seed,n,noise)):
        if j%2==0:dim=[x[2]+rng.gauss(0,noise/2),x[3]+rng.gauss(0,noise/2)]
        yield x[:2]+dim+x[2:],y
def moved(seed):
    rng=random.Random(seed)
    for j,(x,y) in enumerate(longer(seed,1000,.12)):
        if j%2==0:swap=rng.random()<.5
        yield (x[:4]+x[6:8]+x[4:6]+x[8:] if swap else x),y
def peak(x):
    return [max(x[4],x[6])]
def compare():
    train=list(longer(31,500,.08))
    full=fit(train,'all')
    simple=fit([(peak(x),y) for x,y in train],'all')
    result={}
    for k,test in [('fixed',list(longer(913,1000,.12))),('variable',list(moved(913)))]:
        result[k]=dict(total=len(test),full=sum(predict(x,full,'all')==y for x,y in test),
                       peak=sum(predict(peak(x),simple,'all')==y for x,y in test))
    assert result['fixed']['peak']==result['variable']['peak']
    return result
if __name__=='__main__':
    p=Path(__file__).with_name('timing.json')
    s=json.dumps(compare(),indent=2)+'\n'
    if '--check' in sys.argv:assert p.read_text()==s
    else:p.write_text(s)
    print(s)
