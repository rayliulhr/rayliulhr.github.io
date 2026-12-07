"""Reproduce the published optical comparison with Python 3.9+."""
import argparse, csv, io
from decimal import Decimal as D
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def analyze():
    with (ROOT / 'measurements.csv').open(encoding='utf8') as stream:
        rows = list(csv.reader(stream))[1:]
    if [r[0] for r in rows] != ['CagFbFP', 'NeuroFbFP_A', 'NeuroFbFP_B', 'NeuroFbFP_C']:
        raise ValueError('Expected Table 1 order with CagFbFP first')
    e0, q0 = map(D, rows[0][1:3])
    out = io.StringIO()
    writer = csv.writer(out, lineterminator='\n')
    writer.writerow('protein product reported residual epsilon_pct yield_pct product_pct absorption_term yield_term precision_low precision_high'.split())
    for name, e, q, reported in rows:
        e, q, reported = map(D, (e, q, reported))
        if not (e > 0 and 0 < q <= 1 and reported > 0):
            raise ValueError(name)
        product = e*q
        # Average the two possible orders of changing factors.
        absorption = (e-e0)*(q+q0)/2
        emission = (q-q0)*(e+e0)/2
        assert absorption + emission == product-e0*q0
        low = (e-50)*(q-D('.005'))
        high = (e+50)*(q+D('.005'))
        assert low <= reported+50 and high >= reported-50
        delta = [f'{100*(x/base-1):.2f}' for x, base in
                 [(e,e0),(q,q0),(product,e0*q0)]]
        writer.writerow([name,product,reported,product-reported,*delta,absorption,emission,low,high])
    return out.getvalue()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    path = ROOT / 'results.csv'
    result = analyze()
    if parser.parse_args().check:
        if path.read_text() != result:
            raise SystemExit('results.csv differs from the calculation')
        print('All four rows match.')
    else:
        path.write_text(result)
