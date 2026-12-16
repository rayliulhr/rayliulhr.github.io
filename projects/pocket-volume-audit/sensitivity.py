"""Exploratory coverage and influence analysis of the Table 7A comparison."""
from collections import Counter, defaultdict
from statistics import mean
from compare import compare, load
from pathlib import Path
import csv
import sys


def gaps(rows):
    n, k, _, observed, expected, _, balanced, reference, _ = compare(rows, .425)
    return (n, k, 100 * (observed - expected), 100 * (balanced - reference))


def report(rows, out):
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(("minimum_rows", "rows", "proteins", "row_gap_pp", "protein_gap_pp"))
    counts = Counter(r[0] for r in rows)
    for n in (1, 2, 3, 5, 11):
        subset = [r for r in rows if counts[r[0]] >= n]
        m, k, a, b = gaps(subset)
        writer.writerow([n, m, k, f"{a:.6f}", f"{b:.6f}"])

    # Reconstruct both pools on every deletion.
    deletions = [gaps([r for r in rows if r[0] != p]) for p in sorted(counts)]
    for i, label in [(2, "row"), (3, "protein")]:
        x = [d[i] for d in deletions]
        print(f"{label} gap, leave-one-protein-out, pp: {min(x):.6f} to {max(x):.6f}", file=sys.stderr)

    # Attribute a component of the FULL equal-recipient gap without changing donors.
    single = [int(l/v <= .425) - mean(y/v <= .425 for _, _, y, _, s in rows if s == a)
              for p, v, l, _, a in rows if counts[p] == 1]
    share = 100 * sum(single) / len(counts)
    print(f"{len(single)} singleton proteins contribute {share:.6f} pp "
          f"({100 * share / gaps(rows)[3]:.2f}% of the gap)", file=sys.stderr)
    print(f"Four most frequent proteins: {sum(n for p,n in counts.most_common(4))} rows", file=sys.stderr)

    # Alternative draw, not a one-to-one permutation.
    by_assay = defaultdict(lambda: defaultdict(list))
    for p, v, l, n, a in rows:
        by_assay[a][p].append(l)
    diffs = defaultdict(list)
    for p, v, l, n, a in rows:
        rate = mean(mean(y/v <= .425 for y in pool) for pool in by_assay[a].values())
        diffs[p].append(int(l/v <= .425) - rate)
    micro = mean(x for vs in diffs.values() for x in vs)
    macro = mean(mean(vs) for vs in diffs.values())
    print(f"Equal donor proteins per assay, pp: row {100*micro:.6f}, protein {100*macro:.6f}", file=sys.stderr)


if __name__ == "__main__":
    report(load(Path(sys.argv[1])), sys.stdout)
