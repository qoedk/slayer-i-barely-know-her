"""Compare the two replay folders documented in docs/AFTER_RAIDS.md."""
import argparse
import csv
import json
import random
from collections import Counter, defaultdict
from math import sqrt
from pathlib import Path
from statistics import median

DATA = Path(__file__).resolve().parents[1] / 'docs' / 'release'
RESOURCES = ('grain', 'timber', 'ore')
NAMES = {2: 'Medium', 3: 'Hard'}
# Historical files from the original recovery experiment predate per-game prices.
PRICES = {'advance': ('paidAge', 1, [(190, 130, 50), (490, 330, 150), (1080, 685, 340)]),
          'hall': ('paidHall', 2, [(80, 160, 60), (250, 400, 175)])}
STAGES = {'orders': 16, 'rematch': 16, 'field': 32, 'holdout': 32, 'reserve': 48}
MOMENTS = ('barracks firstTraining contact injury nearHit playerStructureHit homeHit '
           'firstTroopLoss armyRecovery firstWorkerLoss firstReplacement hallLost '
           'outpost harbour warship').split()
for stage in range(1, 4):
    MOMENTS += [key + str(stage) for key in ('needs', 'afford', 'paidAge', 'age')]
    if stage > 1:
        MOMENTS += ['paidHall' + str(stage), 'hall' + str(stage)]

def load(path):
    return json.loads(path.read_text(encoding='utf-8'))

def write(dest, key, rows):
    with (dest / (key + '.csv')).open('w', newline='', encoding='utf-8') as file:
        output = csv.DictWriter(file, fieldnames=list(rows[0]), lineterminator='\n')
        output.writeheader()
        output.writerows(rows)

def goods(label, stock):
    return {f'{label}_{k}': stock.get(k, 0) for k in RESOURCES}

def kinds(expenses, prefix):
    return {k: -sum(change.get(k, 0) for name, change in expenses.items() if name.startswith(prefix))
            for k in RESOURCES}

def games(before, after, key, count):
    file_list = sorted((before / key).glob('*.json'))
    assert len(file_list) == count, (key, len(file_list))
    assert {f.name for f in file_list} == {f.name for f in (after / key).glob('*.json')}
    for path in file_list:
        a, b = load(path), load(after / key / path.name)
        assert a['setup'] == b['setup'] and a['setup']['temper'] in NAMES, path
        yield a, b

def result(row):
    # The simulation stores the scripted player's result.
    return {'defeat': 'rival', 'victory': 'script', 'unresolved': 'open'}[row['result']]

def check_point(series, label, game, pt, last):
    book = pt['expenses']
    row = dict(series=series, id=game['id'], build=label, seconds=pt['seconds'], last=int(last))
    for action, (marker, start, costs) in PRICES.items():
        for i,k in enumerate(RESOURCES):
            if 'prices' in game:
                table = game['prices'][action]
                expected = 0
                for purchase in game['advances']:
                    if purchase['action'] != action or purchase['at'] > pt['seconds']:
                        continue
                    index = purchase['tier'] - start
                    assert 0 <= index < len(table), (game['id'], purchase)
                    expected += table[index][k]
            else:
                expected = sum(price[i] for j,price in enumerate(costs, start)
                               if game['milestones'].get(marker + str(j), float('inf')) <= pt['seconds'])
            actual = -book.get(action, {}).get(k, 0)
            assert expected == actual, (game['id'], pt['seconds'], action, k, expected, actual)
    for k in RESOURCES:
        initial = game['initial']['rivalStock'][k]
        discrepancy = initial + pt['income'][k] - pt['spent'][k] - pt['stock'][k]
        assert abs(discrepancy) < 0.001, (game['id'], k, discrepancy)
    for k in ('rivalHP', 'playerHP', 'era', 'level', 'playerEra', 'playerLevel', 'settlements',
              'workers', 'workersDown', 'workerLosses', 'replaced', 'army', 'playerArmy',
              'homeReserve', 'freeSpace', 'armyCap', 'nearContacts', 'nearWorkerHits',
              'hitBuildings', 'razed', 'lost', 'killed', 'refit'):
        row[k] = pt[k]
    row.update(sites=len(pt['siteNames']), advancing=int(pt['advancing']), hallWork=int(pt['hallWork']),
               training=int(pt['training']), unmet=' '.join(pt['missing']), **pt['idle'])
    for k in ('stock', 'income', 'spent', 'playerIncome'):
        row.update(goods(k, pt[k]))
    row.update(goods('delivery', book.get('delivery', {})))
    row.update(goods('market', book.get('market:buy', {})))
    for k in ('train:', 'build:', 'hall', 'advance', 'worker', 'ship:'):
        row.update(goods(k.rstrip(':'), kinds(book, k)))
    return row

def match_entry(series, a, b):
    setup = a['setup']
    assert a['complete'] and b['complete']
    for k in ('id', 'initial', 'attackMove', 'opponent', 'strategy', 'style'):
        assert a[k] == b[k], (k, a['id'])
    if series == 'orders':
        assert a['matchingOpening'] and b['matchingOpening']
        assert a['tape'] == b['tape']
    entry = dict(series=series, id=a['id'], seed=setup['seed'], map=setup['terrain'],
                 placement=setup.get('starts', 2), mode=setup.get('battle', 'raids'),
                 level=NAMES[setup['temper']], style=a['style'], player=setup['faction'],
                 rival=a['opponent'], script=a['strategy'], mobile=int(a['attackMove']))
    for label, game in [('before', a), ('after', b)]:
        entry.update({label: result(game), label + '_seconds': game['at'],
                      label + '_peak_posts': game['peakPosts'], label + '_refit': game['final']['refit'],
                      label + '_era': game['final']['era'], label + '_tier': game['final']['level'],
                      label + '_lost_workers': len(game['losses']), label + '_replaced': game['final']['replaced']})
    ignored = {'revision', 'rivalSource'}
    entry['changed'] = int(any(a.get(k) != b.get(k) for k in set(a).union(b) - ignored))
    entry.update(peakArmy=b['peakSize'], peakWorkers=b['maxRecruits'],
                 injuries=b['contacts'], nearbyInjuries=b['nearContacts'],
                 structuresHP=b['hitBuildings'], nearWorkers=b['nearWorkerHits'],
                 recoverArmy_s=round(b['recovered'], 2) if b['milestones'].get('armyRecovery') else '',
                 missions=len(b['missions']), idlePotential=b['final']['idle']['affordableBarracks'])
    entry.update({k: b['milestones'].get(k, '') for k in MOMENTS})
    return entry

def recoveries(before, after):
    observed = set()
    for a, b in games(before, after, 'relief', 40):
        key = b['rival'], b['setup']['temper']
        assert key not in observed
        observed.add(key)
        assert a['before'] == b['before'] and a['after'] == b['after']
        for build, case in [('before', a), ('after', b)]:
            times = case['times']
            assert case['at'] == 180
            if 'reassigned' in times:
                assert times['reassigned'] >= 60
            if 'complete' in times:
                assert times['paid'] < times['complete']
                assert case['barracksCost']['timber'] == -30
            if 'training' in times:
                assert times['training'] >= times['complete']
            if 'builder' in times and 'farmer' in times:
                assert case['handsCost'] >= 50
            row = dict(build=build, court=key[0], level=NAMES[key[1]], bedsBefore=case['before']['room'],
                       bedsAfter=case['after']['room'], blocked_s=case['blocked'],
                       **goods('after', case['after']['stock']))
            for k in ('reassigned', 'activeBuilder', 'paid', 'complete', 'training', 'farmer', 'builder',
                      'advance', 'hall'):
                row[k] = times.get(k, '')
            row.update(hiringGrain=case['handsCost'], barracksTimber=-case.get('barracksCost', {}).get('timber', 0),
                       down=case['down'], era=case['era'], tier=case['level'], bedsEnd=case['room'],
                       **goods('delivery', case['delivery']), **goods('spent', case['spent']), **goods('end', case['stock']))
            yield row

def operations(before, after):
    prior = load(DATA / 'hoarder-operations.json')
    games = [('Dec16', 3, prior)]
    for label, path in [('before', before), ('after', after)]:
        for level in NAMES:
            row = load(path / 'operations' / f'hoarder-{level}.json')
            assert row['temper'] == level
            games.append((label, level, row))
    for label, level, row in games:
        for k in ('seed', 'mode', 'terrain', 'actual', 'startPositions'):
            assert prior[k] == row[k], k
        for event in row['events']:
            yield dict(build=label, level=NAMES[level], outcome=row['winner'], cutoff=row['end'],
                       **{k: event.get(k, '') for k in ['from','to','kind','dispatch','start','end','size',
                           'strikes','unitHits','workerHits','buildingHits','kills','downs','razed',
                           'contact','held','captured','lost','reason']})

def wilson(wins, n):
    if not n:
        return ['', '']
    z = 1.96
    d = n + z*z
    middle = wins + z*z/2
    margin = z * sqrt(wins * (n - wins) / n + z*z/4)
    return [round(100*(middle + sign*margin)/d, 2) for sign in (-1, 1)]

def paired_change(group):
    # All mirrored seats on the same board stay in one resampled block.
    blocks = defaultdict(list)
    for row in group:
        blocks[(row['seed'], row['map'])].append(row)
    if len(blocks) < 2:
        return ['', '']
    population = list(blocks.values())
    rng = random.Random(20261228)
    trials = []
    for _ in range(2000):
        rows = [r for pair in rng.choices(population, k=len(population)) for r in pair]
        scores = []
        for build in ('before', 'after'):
            tally = Counter(r[build] for r in rows)
            finished = len(rows)-tally['open']
            if finished:
                scores.append(100*tally['rival']/finished)
        if len(scores) == 2:
            trials.append(scores[1]-scores[0])
    trials.sort()
    return [round(trials[int(q*(len(trials)-1))], 2) for q in (0.025,0.975)] if trials else ['', '']

def summary(matches):
    groups = defaultdict(list)
    for row in matches:
        groups[(row['series'], row['mode'], row['level'])].append(row)
        if row['series'] in ('field', 'holdout', 'reserve'):
            groups[('all-seats', row['mode'], row['level'])].append(row)
    for (series, mode, level), group in sorted(groups.items()):
        ab = [Counter(r[v] for r in group) for v in ('before', 'after')]
        def score(tally):
            played = tally['rival'] + tally['script']
            return 100 * tally['rival']/played if played else None
        before, after = map(score, ab)
        low, high = wilson(ab[1]['rival'], len(group) - ab[1]['open'])
        delta_low, delta_high = paired_change(group)
        yield dict(series=series, mode=mode, level=level, starts=len(group),
                   beforeWins=ab[0]['rival'], beforeOpen=ab[0]['open'], wins=ab[1]['rival'],
                   losses=ab[1]['script'], open=ab[1]['open'], everyStartPct=round(ab[1]['rival']*100/len(group),2),
                   completePct=round(after, 2) if after is not None else '', low=low, high=high,
                   relativePct=round(100*(after/before-1),2) if before and after is not None else '',
                   deltaLowPP=delta_low, deltaHighPP=delta_high,
                   changed=sum(r['changed'] for r in group), changedWinner=sum(r['after']!=r['before'] for r in group),
                   builtOutposts=sum(r['after_peak_posts'] > 0 for r in group),
                   pressure=sum(bool(r['nearbyInjuries'] or r['structuresHP']) for r in group),
                   workerLosses=sum(r['after_lost_workers'] for r in group),
                   workersReplaced=sum(r['after_replaced'] for r in group),
                   medianIdle=median(r['idlePotential'] for r in group))

def observed(values):
    seq = [v for v in values if v is not None]
    return round(median(seq), 3) if seq else ''

def economy(matches):
    for difficulty in NAMES:
        games = [g for g in matches if g['setup']['temper'] == difficulty]
        for minute in (5, 12, 15, 25, 40):
            points = [p for g in games for p in g['samples'] if p['seconds'] == 60*minute and p['rivalHP']]
            row = dict(level=NAMES[difficulty], minute=minute, active=len(points))
            for metric in ('workers', 'settlements', 'army', 'era', 'level'):
                name = 'tier' if metric == 'level' else metric
                row[name] = observed(p[metric] for p in points)
            row['sites'] = observed(len(p['siteNames']) for p in points)
            for k in RESOURCES:
                row['deliveryPerMin_' + k] = observed(
                    p['expenses'].get('delivery', {}).get(k, 0)/minute for p in points)
                for key in ('spent', 'income', 'stock'):
                    row[key + '_' + k] = observed(p[key][k] for p in points)
            yield row

def progression(matches):
    for difficulty in NAMES:
        games = [g for g in matches if g['setup']['temper'] == difficulty]
        level = NAMES[difficulty]
        for marker in ('firstTraining', 'outpost', 'contact', 'nearHit', 'homeHit', 'age1', 'hall2',
                       'age2', 'hall3', 'age3', 'firstTroopLoss', 'armyRecovery'):
            times = [g['milestones'][marker] for g in games if marker in g['milestones']]
            yield dict(level=level, starts=len(games), event=marker, cases=len(times), median_s=observed(times))
        losses = [h for g in games for h in g['losses']]
        restored = [h['replaced']-h['at'] for h in losses if 'replaced' in h]
        yield dict(level=level, starts=len(losses), event='rehireDelay', cases=len(restored), median_s=observed(restored))
        delays = [g['recovered'] for g in games if 'armyRecovery' in g['milestones']]
        yield dict(level=level, starts=sum('firstTroopLoss' in g['milestones'] for g in games),
                   event='armyDelay', cases=len(delays), median_s=observed(delays))

def continuations(root, rotated):
    """Publish all follow-ups together, keeping the initial result unchanged."""
    unfinished = {g['id']: g for g in rotated if result(g) == 'open' and not g['final']['rivalHP']}
    expected = {(name, policy) for name in unfinished
                for policy in ('original', 'move', 'gather', 'gather-move')}
    expected.update((name, policy) for name in unfinished if (root / 'validation' / (name+'.json')).is_file()
                    for policy in ('market', 'both', 'siege', 'siege-move'))
    seen = set()
    for path in sorted(root.glob('posts-*.jsonl')):
        for line in path.read_text(encoding='utf-8').splitlines():
            row = json.loads(line)
            name = Path(row['file']).stem
            trial = unfinished[name]
            key = name, row['policy']
            assert key not in seen and row['revision'] == trial['revision'][:7]
            seen.add(key)
            assert row['capture'] == trial['milestones']['hallLost']
            if row['policy'] == 'original':
                assert row['result'] == trial['result'] and row['at'] == trial['at']
            elif row['changed']:
                assert row['changed'] >= row['capture']
            yield dict(id=name, policy=row['policy'], captured_s=row['capture'], posts=row['count'],
                       firstChange_s=row['changed'] or '', marchesHeld=row['waited'],
                       at_s=row['at'], result=row['result'], remaining=row['remaining'],
                       troopsLost=row['losses'], extraRecruitOrders=row.get('production', 0),
                       purchaseOrders=row['trades'], saleOrders=row['sales'])
    assert seen == expected, seen ^ expected

def variants(before, restored, market, budget, timer, other, after):
    # Include every match changed by any one of the tested decisions.
    candidates = {'before': before, 'repairs': restored, 'early': market, 'budget': budget, 'timer': timer}
    if other:
        candidates['alternative'] = other
    candidates['after'] = after
    for series in STAGES:
        for path in sorted((before / series).glob('*.json')):
            games = [load(base / series / path.name) for base in candidates.values()]
            for game in games[1:]:
                assert game['setup'] == games[0]['setup'] and game['initial'] == games[0]['initial']
            observed = [{k:v for k,v in g.items() if k not in ('revision','rivalSource')} for g in games]
            if all(row == observed[0] for row in observed[1:]):
                continue
            for label, game in zip(candidates, games):
                book = game['final']['expenses']
                yield dict(series=series, id=game['id'], build=label, outcome=result(game), seconds=game['at'],
                           lost=len(game['losses']), rehired=game['final']['replaced'], rebuilt=game['final']['refit'],
                           banner=game['milestones'].get('age1',''), legend=game['milestones'].get('age3',''),
                           timberSold=-book.get('market:sell', {}).get('timber',0),
                           grainBought=book.get('market:buy', {}).get('grain',0))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('before', 'after', 'results'):
        parser.add_argument(name, type=Path)
    parser.add_argument('--repairs', type=Path)
    parser.add_argument('--early', type=Path)
    parser.add_argument('--budget', type=Path)
    parser.add_argument('--timer', type=Path)
    parser.add_argument('--alternative', type=Path)
    parser.add_argument('--follow-up', action='store_true')
    parser.add_argument('--validation', action='store_true')
    opt = parser.parse_args()
    matches, snapshots, plots, casualties = [], [], [], []
    rotated = []
    for key, n in STAGES.items():
        for a,b in games(opt.before, opt.after, key, n):
            matches.append(match_entry(key, a, b))
            if key in ('field', 'holdout', 'reserve'):
                rotated.append(b)
            for label, row in [('before', a), ('after', b)]:
                common = dict(series=key, id=row['id'], build=label)
                samples = row['samples'] + [row['final']]
                for sample in samples:
                    if sample is not row['final'] and sample['seconds'] == row['at']:
                        continue
                    snapshots.append(check_point(key, label, row, sample, sample is row['final']))
                plots.extend(dict(**common, **e) for e in row['structures'] if e['event'] != 'finished')
                for loss in row['losses']:
                    casualties.append(dict(**common, slot=loss['slot'], at=loss['at'],
                                           replaced=loss.get('replaced', '')))
    assert len({g['opponent'] for g in rotated}) == 20
    assert len({g['setup']['terrain'] for g in rotated}) == 9
    datasets = dict(economy=list(economy(rotated)), progression=list(progression(rotated)), duels=matches, checkpoints=snapshots, plots=plots, workers=casualties,
                    recovery=list(recoveries(opt.before,opt.after)), operations=list(operations(opt.before,opt.after)),
                    results=list(summary(matches)))
    if opt.repairs and opt.early and opt.budget and opt.timer:
        datasets['variants'] = list(variants(opt.before, opt.repairs, opt.early, opt.budget, opt.timer, opt.alternative, opt.after))
    if opt.validation:
        more, comparison = [], []
        for a,b in games(opt.before, opt.after, 'validation', 80):
            entry = match_entry('validation', a, b)
            for game in (a, b):
                check_point('validation', 'test', game, game['final'], True)
            if opt.alternative:
                alt = load(opt.alternative / 'validation' / (a['id'] + '.json'))
                assert a['setup'] == alt['setup']
                check_point('validation', 'alternative', alt, alt['final'], True)
                comparison.append(match_entry('alternative', a, alt))
                entry.update(alternative=result(alt), alternative_seconds=alt['at'])
                if entry['level'] == 'Hard':
                    assert {k:v for k,v in alt.items() if k != 'rivalSource'} == {
                        k:v for k,v in b.items() if k != 'rivalSource'}
            more.append(entry)
            rotated.append(b)
        for level in NAMES.values():
            for mode in ('raids', 'strategic'):
                subset = [row for row in more if row['level'] == level and row['mode'] == mode]
                assert len({row['rival'] for row in subset}) == 20
                assert len({row['map'] for row in subset}) == 9
        datasets['validation'] = more
        datasets['validation-results'] = list(summary(more + comparison))
    if opt.follow_up:
        datasets['continuations'] = list(continuations(opt.after, rotated))
    opt.results.mkdir(parents=True, exist_ok=True)
    for tag, rows in datasets.items():
        if rows:
            write(opt.results, tag, rows)
        print(tag, len(rows))

if __name__ == '__main__':
    main()
