"""Recalculate recovery from the nine published summary rows. Python 3.9+."""
import csv
from pathlib import Path

RULES = ("cutoff", "20", "50")
FIELDS = ["query", "rule", "models_kept", "example_1", "example_2", "example_3"]


def load(path):
    data = {}
    with path.open(encoding="utf-8", newline="") as handle:
        reader = csv.reader(handle)
        if next(reader, None) != FIELDS:
            raise ValueError("Unexpected column names")
        for query, rule, size, *flags in reader:
            key = query, rule
            if query not in ("A", "B", "C") or rule not in RULES or key in data:
                raise ValueError(f"Unknown or duplicate row {key}")
            if len(flags) != 3 or not set(flags) <= {"0", "1"}:
                raise ValueError(f"Invalid membership flags for {key}")
            found = {j for j, flag in enumerate(flags, 1) if flag == "1"}
            n = int(size)
            if not len(found) <= n <= 110382 or (rule != "cutoff" and n != int(rule)):
                raise ValueError(f"Invalid list size for {key}")
            data[key] = (n, found)

    if len(data) != 9:
        raise ValueError("Expected all three searches under each rule")
    for query in "ABC":
        if not data[query, "20"][1] <= data[query, "50"][1]:
            raise ValueError(f"Top 50 must contain the top 20 for {query}")
    return data


def report(data):
    for rule in RULES:
        print(rule)
        for query in "ABC":
            n, found = data[query, rule]
            print(f"  {query}   kept {n:2d}   recovered {len(found)}/3   examples {sorted(found)}")
    a, b = (data[q, "20"][1] for q in "AB")
    print("Shared by A and B in the top 20", sorted(a & b))


if __name__ == "__main__":
    report(load(Path(__file__).with_name("counts.csv")))
