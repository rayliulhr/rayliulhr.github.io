"""A descriptive reanalysis of published volume ratios. Python 3.9+ and openpyxl."""
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
from statistics import mean
import csv
import sys

SHA256 = "c7365bbc8c7ff3f4c15634a4a226dd3cb41baa9c7601f89f0580fb8dfa42bf31"
OUTLIERS = {"LCN15", "SCP2D1", "SCP2"}


def load(path):
    from openpyxl import load_workbook
    if sha256(path.read_bytes()).hexdigest() != SHA256:
        raise ValueError("Different source version. Check Table 7A before comparing.")
    book = load_workbook(path, read_only=True, data_only=True)
    stream = book["Table7A"].values
    expected = ("Protein Name", "Lipid", "Lipid full name", "Pocket volume",
                "Lipid volume", "Novelty", "Screen")
    if next(stream) != expected:
        raise ValueError("Table 7A columns changed")
    rows = [(p, v, l, n, a) for p, _, _, v, l, n, a in stream]
    book.close()
    if len(rows) != 756 or len({x[0] for x in rows}) != 35:
        raise ValueError("Unexpected row or protein count")
    if any(min(v,l) <= 0 for p,v,l,n,a in rows):
        raise ValueError("Volume must be positive")
    return rows


def compare(rows, limit):
    # Reassign only within the same assay. Equal mass for every source row
    # gives the exact mean under uniform random permutation, including fixed points.
    pools = defaultdict(list)
    for p, v, l, n, a in rows:
        pools[a].append((p, l))
    summary = defaultdict(list)
    for p, v, l, n, a in rows:
        donors = pools[a]
        others = [x for q, x in donors if p != q]
        if not others:
            raise ValueError("No different protein in this stratum")
        summary[p].append((int(l / v <= limit),
                           sum(x / v <= limit for q, x in donors) / len(donors),
                           sum(x / v <= limit for x in others) / len(others)))
    values = [v for block in summary.values() for v in block]
    per_protein = [tuple(map(mean, zip(*block))) for block in summary.values()]
    return len(values), len(summary), sum(v[0] for v in values), *map(mean, zip(*values)), *map(mean, zip(*per_protein))


def scenarios(rows):
    yield "all", rows
    for col, key in [(3, "known"), (3, "novel"), (4, "in vitro"), (4, "in cellulo")]:
        yield key, [r for r in rows if r[col] == key]
    yield "excluding three small pockets", [r for r in rows if r[0] not in OUTLIERS]


def report(rows, out):
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(("subset","limit","rows","proteins","passed","observed","permuted_mean",
                     "other_protein_mean","balanced_observed","balanced_permuted_mean","balanced_other_protein_mean"))
    for key, group in scenarios(rows):
        for limit in (.35,.40,.425,.45,.5):
            n, k, passed, *fractions = compare(group, limit)
            writer.writerow([key,limit,n,k,passed]+[f"{x:.6f}" for x in fractions])


if __name__ == "__main__":
    report(load(Path(sys.argv[1])), sys.stdout)
