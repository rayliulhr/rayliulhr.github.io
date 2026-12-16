"""Exact counts for a fixed threshold under within-screen permutation."""
from collections import defaultdict
from itertools import accumulate
from math import comb, factorial, prod
from pathlib import Path
import sys

from compare import load


def hit_counts(sizes):
    """Number of permutations giving each possible hit count for nested sets."""
    n = len(sizes)
    if any(b < 0 or b > n for b in sizes):
        raise ValueError("Invalid number of acceptable columns")
    # Count placements of k non-attacking rooks in the acceptable cells.
    # Previously occupied columns are all acceptable in the next (larger) row.
    ways = [1] + [0] * n
    for i, b in enumerate(sorted(sizes), 1):
        for k in range(min(i, b), 0, -1):
            ways[k] += ways[k-1] * (b - k + 1)
    # A permutation with j hits was counted C(j,k) times when k were marked.
    hist = [0] * (n+1)
    for k in range(n, -1, -1):
        hist[k] = ways[k] * factorial(n-k) - sum(
            comb(j, k)*hist[j] for j in range(k+1, n+1) if hist[j])
    assert min(hist) >= 0 and sum(hist) == factorial(n)
    return hist


def convolve(a, b):
    result = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        if x:
            for j, y in enumerate(b):
                result[i+j] += x*y
    return result


def distribution(rows, limit=.425):
    screens = defaultdict(list)
    for _, v, l, _, screen in rows:
        screens[screen].append((v, l))
    hist, always = [1], 0
    for group in screens.values():
        sizes = [sum(x/v <= limit for _, x in group) for v, _ in group]
        always += sizes.count(len(group))
        hist = convolve(hist, hit_counts(sizes))
    assert sum(hist) == prod(factorial(len(g)) for g in screens.values())
    return hist, always


def summary(rows):
    hits = sum(l/v <= .425 for _, v, l, _, _ in rows)
    hist, always = distribution(rows)
    total = sum(hist)
    def percentile(p):
        return next(k for k, val in enumerate(accumulate(hist)) if val*1000 >= p*total)
    expected = sum(i*n for i,n in enumerate(hist))/total
    tail = sum(hist[hits:])/total
    return (f"{len(rows)},{hits},{expected:.4f},{percentile(25)},"
            f"{percentile(975)},{tail:.6f},{always}")


if __name__ == "__main__":
    table = load(Path(sys.argv[1]))
    print("subset,rows,observed,expected,q025,q975,fraction_at_least_observed,all_volumes_pass")
    print("all," + summary(table))
    print("novel," + summary([r for r in table if r[3] == "novel"]))
