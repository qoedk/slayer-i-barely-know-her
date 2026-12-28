"""Pair a local play log with one performance ZIP. Print only that match's measurements."""
import argparse
from collections import Counter
import json
from pathlib import Path
from zipfile import ZipFile, BadZipFile

# The game has bounded exports. Do not extract the archive to disk.
LIMIT = 32 * 1024 * 1024


def read_json(stream):
    data = stream.read(LIMIT + 1)
    if len(data) > LIMIT:
        raise ValueError('This report is larger than expected')
    return json.loads(data)


def member(archive, name):
    if archive.namelist().count(name) != 1:
        raise ValueError('Missing or duplicated report component')
    with archive.open(name) as stream:
        return read_json(stream)


def pair(playlog, performance):
    with ZipFile(performance) as archive:
        session = member(archive, 'session.json')
        settings = member(archive, 'settings.json')
        timing = member(archive, 'match-performance.json')
    with playlog.open('rb') as stream:
        records = read_json(stream)['matches']
    if type(session.get('matchId')) is not int:
        raise ValueError('No match ID in the performance export')
    selected = [m for m in records if m.get('id') == session['matchId']]
    if len(selected) != 1:
        raise ValueError('The export must match exactly one play log entry')
    row = selected[0]
    if session.get('schema') != 2 or row.get('version') != 2:
        raise ValueError('Use a version 2 export pair')
    if not session.get('version') or session['version'] != row.get('build'):
        raise ValueError('The two exports came from different builds')
    setup = row['setup']
    for key in ('seed', 'battle', 'mode', 'terrain', 'faction', 'rival'):
        if settings[key] != setup.get(key, None if key == 'rival' else 0):
            raise ValueError('The game setups do not match')
    return row, timing


def pick(group, fields):
    return {key: group.get(key) for key in fields.split()}


def report(log, timing, all_samples=False):
    samples = log['samples']
    rival = (log.get('economy') or {}).get('rival', {}).get('stock', {})
    events = log['events']
    changes = [pick(e, 't from to') for e in events if e['type'] == 'difficulty']
    counts = Counter((e['side'], e['type']) for e in events if e['type'] in ('fallen', 'razed', 'built'))
    top = sorted(timing['timeline'], key=lambda x: x['worstMs'], reverse=True)[:5]
    summary = {
        'build': log['build'],
        'setup': pick(log['setup'], 'battle mode seed starts terrain faction rival speed temper personality'),
        'startTick': log.get('startTick'),
        'outcome': log['result'] or 'unfinished',
        'endSecond': log['seconds'],
        'lastLevel': log.get('difficulty'),
        'levelChanges': changes,
        'omitted': pick(log, 'omittedEvents omittedDamage'),
        'firstRaidNotice': next((e['t'] for e in events
                                 if e['type'] == 'war' and e.get('what') == 'raid'), None),
        'events': {side: {key: counts[side, key] for key in ('built', 'razed', 'fallen')}
                   for side in ('ours', 'theirs', 'ally', 'rival')},
        'rivalLedger': {key: pick(rival[key], 'grain timber ore gold') for key in
                        ('opening', 'income', 'spent', 'closing', 'difference') if key in rival},
        'frames': pick(timing['summary'], 'activeMs frames averageFps p50Ms p95Ms p99Ms worstMs over100ms'),
        'slowestWindows': [pick(r, 'tick durationMs worstMs fps calls triangles soldiers guards otherTroops')
                           for r in top],
        'manualMarks': [e['tick'] for e in timing['incidents'] if e['kind'] == 'manual'],
        'retainedSamples': len(samples),
        'snapshots': [],
    }
    # Keep beginning and end plus the nearest sample at each analysis checkpoint.
    keep = {0, len(samples)-1}
    for sec in (300, 720, 900, 1500, 2400):
        i = next((i for i, s in enumerate(samples) if s['t'] >= sec), None)
        if i is not None:
            keep.add(i)
    for i, sample in enumerate(samples):
        if not all_samples and i not in keep:
            continue
        row = pick(sample, 't difficulty army guards homeHP rivalHall era rivalEra')
        ai = sample.get('rivalEconomy', {})
        row['rival'] = pick(ai, 'workers buildings ships scouting')
        row['rival']['stock'] = pick(ai.get('stock', {}), 'grain timber ore gold')
        row['posts'] = [pick(t, 'hp buildings army workers') for t in sample.get('towns', [])
                        if t.get('sharedWithRival') and t['hp'] > 0]
        summary['snapshots'].append(row)
    return summary


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('playlog', type=Path)
    parser.add_argument('performance', type=Path)
    parser.add_argument('--all-samples', action='store_true')
    args = parser.parse_args()
    try:
        print(json.dumps(report(*pair(args.playlog, args.performance), args.all_samples),
                         allow_nan=False, indent=2))
    except (OSError, ValueError, BadZipFile, KeyError, TypeError, RuntimeError, AttributeError) as error:
        parser.exit(1, f'Could not pair these exports ({type(error).__name__}). Check the match and build.\n')
