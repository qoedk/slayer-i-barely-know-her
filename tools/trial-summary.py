"""Summarise local release-trials directories. All results are from the rival side."""
import argparse
import collections
import csv
import json
import math
from pathlib import Path
import random
import statistics


def load(directory):
    games = {}
    for path in sorted(directory.glob("*.json")):
        row = json.loads(path.read_text())
        s = row["setup"]
        if row["result"] not in ("victory", "defeat", "unresolved", "draw"):
            raise ValueError(f"Unknown result in {path.name}")
        if row["at"] != row["final"]["seconds"] or row["at"] > row["cutoff"]:
            raise ValueError(f"Invalid end time in {path.name}")
        if row["result"] == "unresolved" and row["at"] != row["cutoff"]:
            raise ValueError(f"Partial run in {path.name}")
        key = (s.get("battle", "raids"), s["temper"], s["mode"], s["seed"],
               s["terrain"], row["script"], row["faction"], row["rival"])
        if key in games:
            raise ValueError(f"Duplicate scenario {path.name}")
        games[key] = row
    if not games:
        raise ValueError("No complete trials in " + str(directory))
    return games


def outcomes(games, limit):
    def result(row):
        if row["at"] > limit:
            return "unresolved"
        if row["result"] == "unresolved" and row["cutoff"] < limit:
            raise ValueError("Finish the full rotation before reporting a later cutoff")
        return row["result"]

    tally = collections.Counter(result(row) for row in games)
    wins = tally["defeat"]
    games = wins + tally["victory"] + tally["draw"]
    all_starts = games + tally["unresolved"]
    return wins, tally["victory"], tally["draw"], tally["unresolved"], wins / games if games else None, wins / all_starts


def interval(k, n):
    if not n:
        return "—"
    z = 1.959964
    centre = (k + z*z/2) / (n + z*z)
    offset = z * math.sqrt(k*(1 - k/n) + z*z/4) / (n + z*z)
    return f"{max(0, centre-offset):.1%}–{min(1, centre+offset):.1%}"


def pct(x):
    return "—" if x is None else f"{x:.1%}"


def improvement(a, b):
    return "—" if not a or b is None else f"{b/a-1:+.1%}"


def paired(a, b, keys, limit):
    # Keep mirrors and reversed seats in the same resampled opening block.
    blocks = collections.defaultdict(list)
    paired_keys = set(keys)
    for key in sorted(keys):
        scenario, a_side, b_side = key[:6], key[6], key[7]
        leader = min(a_side, b_side) if (*scenario, b_side, a_side) in paired_keys else a_side
        blocks[(*scenario, leader)].append(key)
    if len(blocks) < 2:
        return "—"
    groups = list(blocks.values())
    rng = random.Random(20261227)
    differences = []
    for _ in range(2000):
        matched = [k for pair in rng.choices(groups, k=len(groups)) for k in pair]
        base = outcomes((a[k] for k in matched), limit)[4]
        change = outcomes((b[k] for k in matched), limit)[4]
        if base is not None and change is not None:
            differences.append(100 * (change - base))
    if len(differences) < 2:
        return "—"
    bounds = statistics.quantiles(differences, n=40, method="inclusive")
    return f"{bounds[0]:+.1f} to {bounds[-1]:+.1f}"


def describe(games, previous, minutes, detail):
    for mode in sorted(set(k[:3] for k in games)):
        keys = sorted(k for k in games if k[:3] == mode)
        rows = [games[k] for k in keys]
        revs = ", ".join(sorted(set(x["revision"][:7] for x in rows)))
        print("###", *mode, "·", revs, "·", len(rows), "starts")
        print()
        print("| Minutes | W | L | D | Open | Completed | Wilson 95% | All | Previous paired | Current paired | Relative | Change 95% in points |")
        print("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
        common = sorted(set(previous).intersection(keys))
        for minute in minutes:
            t = minute * 60
            w, l, d, u, finished, total = outcomes(rows, t)
            if common:
                old = outcomes((previous[k] for k in common), t)[4]
                new = outcomes((games[k] for k in common), t)[4]
                compared = [pct(old), pct(new), improvement(old, new), paired(previous, games, common, t)]
            else:
                compared = ["—"] * 4
            print("| " + " | ".join(map(str, [minute, w, l, d, u, pct(finished), interval(w, w+l+d), pct(total), *compared])) + " |")
        print()
        waves = [wave for row in rows for wave in row["objectives"]]
        launches = sum(x["phase"] == "advance" for x in waves)
        follow = sum(x["phase"] == "press" for x in waves)
        stable = sum(any(w["phase"] == "advance" for w in row["objectives"]) for row in rows)
        hit = [row["firstHit"] for row in rows if row["firstHit"]]
        rebuild = [row["recovered"] for row in rows if row["recovered"]]
        print(stable, "starts with a main land attack,", launches, "advances,", follow, "follow-ups.")
        if hit:
            print(len(hit), "starts with home damage, median first damage", round(statistics.median(hit), 1), "s.")
        if rebuild:
            print(len(rebuild), "starts with a recovered force, median recovery", round(statistics.median(rebuild), 1), "s.")
        if common:
            changed = sum((games[k]["result"],games[k]["at"]) != (previous[k]["result"],previous[k]["at"]) for k in common)
            print(len(common), "matched starts,", changed, "differ in end time or result.")
        print()
        if detail:
            for row in rows:
                waves = row["objectives"]
                reasons = collections.Counter(w["reason"] for w in waves if w["phase"] == "regroup")
                events = collections.Counter(str(e.get("event",e.get("type"))) for e in row.get("events", []))
                for snap in row["snapshots"] + [row["final"]]:
                    r = snap["rival"]
                    setup = row["setup"]
                    detail.writerow([row["revision"][:7], *mode, setup["seed"], setup["terrain"],
                        setup.get("starts", 0), setup.get("waterfront", 0), row["personality"], row["script"],
                        row["faction"], row["rival"], snap["seconds"], snap["result"],
                        row["firstContact"], row["firstHit"], row["firstLoss"], round(row["recovered"], 2), r["era"],
                        r["army"], r["homeReserve"], r["losses"], r["kills"], r["affordable"],
                        r["idleBarracks"], *[r["stock"][v] for v in ("grain","timber","ore")],
                        json.dumps(r["spending"], separators=(",",":")), json.dumps(snap.get("crowns"), separators=(",",":")),
                        json.dumps(reasons), json.dumps(events),
                        sum(w["tick"] <= snap["seconds"]*20 and w["phase"]=="advance" for w in waves),
                        sum(w["tick"] <= snap["seconds"]*20 and w["phase"]=="press" for w in waves)])


def crown_detail(games, path):
    # One row per court. Tick counts include passengers where appropriate.
    with path.open("w", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow("revision seed terrain script format difficulty court rival playerResult reason seconds owner team activeTicks scoutTicks losses replacements delaysTicks carryingTicks blockedAtStandTicks aboardTicks theftsOfThisCrown dropsOfThisCrown homeReturns scoresWithThisCrown".split())
        for game in games.values():
            setup = game["setup"]
            trace = game["contest"]
            reason = (trace.get("result") or {}).get("reason", "timeout")
            for side in trace["sides"]:
                events = collections.Counter(e["event"] for e in game["events"] if e["owner"] == side["owner"])
                writer.writerow([
                    game["revision"][:7], setup["seed"], setup["terrain"], game["script"],
                    setup["mode"], setup["temper"], game["faction"], game["rival"],
                    game["result"], reason, game["at"], side["owner"], side["team"],
                    side["liveTicks"], side["scoutTicks"], side["losses"], side["replacements"],
                    json.dumps(side["recoveryTicks"]), side["carryingTicks"], side["blockedAtStandTicks"],
                    side["aboardTicks"], events["stolen"], events["drop"], events["home"], events["score"],
                ])


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("results", type=Path)
    cli.add_argument("--previous", type=Path)
    cli.add_argument("--minutes", type=int, nargs="+", default=[25,40,60])
    cli.add_argument("--csv", type=Path)
    cli.add_argument("--crowns", type=Path)
    args = cli.parse_args()
    prior = load(args.previous) if args.previous else {}
    current = load(args.results)
    if args.crowns:
        crown_detail(current, args.crowns)
    def report(writer):
        print("Rival wins, losses, draws and unresolved games. Completed rate includes draws. Raw snapshot results use the player perspective.\n")
        describe(current, prior, args.minutes, writer)
    if args.csv:
        with args.csv.open("w", newline="") as stream:
            out = csv.writer(stream, lineterminator="\n")
            out.writerow("revision battle difficulty format seed terrain starts waterfront style strategy court rival seconds playerResult firstContact firstHit firstLoss recovery era army nearHall losses kills affordable idleBarracks grain timber ore spending crown fullGameRegroups fullGameEvents advances presses".split())
            report(out)
    else:
        report(None)
