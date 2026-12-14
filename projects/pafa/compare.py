"""PafA | Retrospective comparison using published measurements.
Hongrui Liu, 2026. Python 3.9+, standard library only.

curl -LO https://fordycelab.github.io/data-portal/data.json
curl -LO https://files.rcsb.org/download/5TJ3.pdb
python3 compare.py data.json 5TJ3.pdb
Pass --scene to write the coordinate file used by the web view.

Measurements: Markin et al., doi:10.1126/science.abf8761.
Coordinates: doi:10.2210/pdb5TJ3/pdb, chain A, as deposited.
"""
from collections import defaultdict
from math import dist
import argparse
import hashlib
import json
import math
import re
from pathlib import Path
from statistics import median


def paired_measurements(records, names):
    measurements = {}
    for row in records:
        if (row.get("p"), row.get("pw"), row.get("mt"), row.get("u"), row.get("lim")) != (
            "Markin2021_Science", "PafA", "kcat/KM", "M-1s-1", "none"
        ):
            continue
        if row.get("n") or row["lig"] not in {"MeP", "cMUP"}:
            continue
        variant = row["pm"]
        match = re.fullmatch(r"[A-Z](\d+)[A-Z]", variant)
        if not match:
            continue
        value = float(row["v"])
        if not math.isfinite(value) or value <= 0:
            continue
        site = int(match[1])
        if site in names and names[site] != variant[0]:
            raise ValueError(f"Check sequence numbering at {site}")
        by_substrate = measurements.setdefault((variant, int(match[1])), {})
        if row["lig"] in by_substrate:
            raise ValueError(f"Duplicate measurement for {variant}, {row['lig']}")
        by_substrate[row["lig"]] = math.log10(value)
    return [(position, values["cMUP"], values["MeP"])
            for (_, position), values in measurements.items() if len(values) == 2]


def trace(pdb):
    aa = dict(zip("ALA ARG ASN ASP CYS GLN GLU GLY HIS ILE LEU LYS MET PHE PRO SER THR TRP TYR VAL TPO".split(),
                  "ARNDCQEGHILKMFPSTWYVT"))
    coords, names = {}, {}
    for line in pdb.splitlines():
        if not line.startswith(("ATOM  ", "HETATM")) or line[12:16].strip() != "CA":
            continue
        if line[21] != "A" or line[16] not in " A" or line[17:20] not in aa:
            continue
        i = int(line[22:26])
        if i in coords or line[26] != " ":
            raise ValueError("Ambiguous residue number")
        coords[i] = tuple(float(line[j:j+8]) for j in (30, 38, 46))
        names[i] = aa[line[17:20]]
    return coords, names

def compare(rows, xyz, scene=False):
    # All four comparisons use the same coordinate-matched subset.
    rows = [(i, a, b) for i, a, b in rows if i in xyz]
    train = [r for r in rows if r[0] % 5]
    test = [r for r in rows if not r[0] % 5]
    for label, group in (("train", train), ("test", test)):
        print(label, len(group), "variants at", len(set(t[0] for t in group)), "sites")
    ratios = defaultdict(list)
    for i, a, b in train:
        ratios[i].append(b-a)
    constant = median(b for _, a, b in train)
    shift = median(b-a for _, a, b in train)
    # For local estimates, give each distinct training position equal weight.
    def neighbors(i, spatial):
        return sorted(ratios, key=lambda j: (dist(xyz[i], xyz[j]) if spatial else abs(i-j), j))
    near = {(i, s): neighbors(i, s) for i in set(r[0] for r in test) for s in (0, 1)}
    def score(label, predict):
        error = median(abs(predict(i, a)-b) for i, a, b in test)
        print(f"{label}: {error:.6f} median absolute log10 error ({10**error:.3f}x)")
    score("MeP median", lambda i, a: constant)
    score("Global ratio", lambda i, a: a+shift)
    for k in (4, 8, 16):
        for s in (0, 1):
            score(f"{('Sequence', 'Structure')[s]}, k={k}",
                  lambda i, a: a + median(median(ratios[j]) for j in near[i, s][:k]))
    if scene:
        example = 295
        payload = {"trace": [[i, *p] for i, p in xyz.items()], "site": example,
                   "near": [near[example, s][:8] for s in (0, 1)]}
        print("Example", example, payload["near"])
        Path("trace.json").write_text(json.dumps(payload, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("portal", type=Path)
    parser.add_argument("pdb", type=Path)
    parser.add_argument("--scene", action="store_true")
    args = parser.parse_args()
    for f in (args.portal, args.pdb):
        print(f.name, hashlib.sha256(f.read_bytes()).hexdigest())
    coordinates, wild_type = trace(args.pdb.read_text())
    measurements = paired_measurements(json.loads(args.portal.read_bytes()), wild_type)
    print(len(measurements), "pairs before structure matching")
    compare(measurements, coordinates, args.scene)
