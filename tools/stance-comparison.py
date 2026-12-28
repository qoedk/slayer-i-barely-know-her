"""Compare three complete sets of trials. Run with the parent of the group directories."""
import argparse
import collections
import csv
import json
from pathlib import Path


sizes = {"roster": 160, "rotation": 40, "formats": 48, "holdout": 16,
         "difficulty": 12, "crown": 36, "crown-holdout": 24}
toggle = {"type": "realm", "action": "stance", "index": 1}


def result(directory, name, control=False):
    data = json.loads((directory / name).read_text())
    if data.pop("attackMove", False) != control:
        raise ValueError(f"Unexpected stance in {directory / name}")
    if data["cutoff"] != 3600 or (data["result"] == "unresolved" and data["at"] != 3600):
        raise ValueError(f"Short trial at {directory / name}")
    orders = data["orders"]
    if control:
        if not orders or orders[0]["tick"] or orders[0]["commands"].pop(0) != toggle:
            raise ValueError(f"Expected War Table stance before orders at {directory / name}")
        if not orders[0]["commands"]:
            orders.pop(0)
    if any(c.get("action") == "stance" for order in orders for c in order["commands"]):
        raise ValueError(f"Duplicate stance change at {directory / name}")
    return data


def comparison(root, group, baseline, posted, active, replay=None):
    paths = [root / f"{tag}-{group}" for tag in [baseline, posted, active]]
    names = [set(p.name for p in path.glob("*.json")) for path in paths]
    if names[0] != names[1] or names[1] != names[2] or len(names[0]) != sizes[group]:
        raise ValueError(f"Unmatched {group} ({[len(n) for n in names]})")
    if replay:
        repeated = root / f"{replay}-{group}"
        if names[1] != {p.name for p in repeated.glob("*.json")}:
            raise ValueError(f"Unmatched replay group {group}")
    for name in sorted(names[0]):
        older, new, control = [result(path, name, i == 2) for i, path in enumerate(paths)]
        if new["revision"] != control["revision"] or older["setup"] != new["setup"] or new["setup"] != control["setup"]:
            raise ValueError(f"Mismatched build or settings in {name}")
        changed = sorted(key for key in older.keys() | control.keys()
                         if key != "revision" and older.get(key) != control.get(key))
        s = new["setup"]
        row = dict(group=group, battle=s["battle"], difficulty=s["temper"], format=s["mode"],
                   seed=s["seed"], terrain=s["terrain"], court=new["faction"], rival=new["rival"],
                   script=new["script"], beforeRevision=older["revision"], afterRevision=new["revision"])
        for prefix, game in [("before", older), ("attackMove", control), ("standGround", new)]:
            row[prefix + "Result"] = game["result"]
            row[prefix + "Seconds"] = game["at"]
        row["beforeVsAttackMove"] = " ".join(changed) if changed else "identical"
        row["outcomeChangedWithStance"] = control["result"] != new["result"]
        if replay:
            again = result(repeated, name)
            if again["setup"] != new["setup"]:
                raise ValueError(f"Mismatched replay settings in {name}")
            row["replayRevision"] = again["revision"]
            changes = sorted(k for k in again.keys() | new.keys()
                             if k != "revision" and (k not in new or k not in again or again[k] != new[k]))
            row["replayChanges"] = " ".join(changes) if changes else "identical"
        yield row


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("--baseline", default="combat")
    parser.add_argument("--posted", default="posted")
    parser.add_argument("--active", default="active")
    parser.add_argument("--csv", type=Path)
    parser.add_argument("--replay", help="prefix for a further default-stance build with the same starts")
    args = parser.parse_args()
    rows = []
    for group in sizes:
        sample = list(comparison(args.root, group, args.baseline, args.posted, args.active, args.replay))
        print(group, len(sample), "starts", sum(r["outcomeChangedWithStance"] for r in sample), "changed with stance")
        rows.extend(sample)
    print("Old build vs Attack-move", collections.Counter(r["beforeVsAttackMove"] for r in rows))
    print("Outcomes by stance", collections.Counter((r["attackMoveResult"], r["standGroundResult"]) for r in rows))
    revisions = ["beforeRevision", "afterRevision"]
    if args.replay:
        revisions.append("replayRevision")
        print("Stand Ground vs replay", collections.Counter(r["replayChanges"] for r in rows))
    for key in revisions:
        if len({r[key] for r in rows}) != 1:
            raise ValueError(f"Mixed trial builds in {key}")
    if args.csv:
        with args.csv.open("w", newline="") as stream:
            out = csv.DictWriter(stream, fieldnames=rows[0].keys(), lineterminator="\n")
            out.writeheader()
            out.writerows(rows)


if __name__ == "__main__":
    main()
