"""Condense completed laptop-profile and paired-laptops runs without averaging devices."""
import argparse
import csv
import filecmp
import json
from pathlib import Path
from statistics import median


def number(value):
    return None if value is None else round(value, 2)


def mid(values):
    actual = [v for v in values if v is not None]
    return number(median(actual)) if actual else None


def load(file):
    report = json.loads(file.read_text())
    if not report.get('complete') or report.get('errors'):
        raise ValueError(f'Incomplete or failed sample in {file}')
    return report


def heading(report, label):
    return dict(run=label, version=report["revision"].split(" · ")[-1],
                opening=report.get("opening", "fresh"), hint=report["hint"], quality=report.get("quality", report.get("graphics")),
                browser=report["browser"], context=report.get("contextPreference"))


def measurements(scene, sample, duration):
    metrics = ('p50', 'p95', 'p99', 'worst', 'over50', 'freezes', 'calls', 'triangles')
    return dict(scene=scene, seconds=number(duration / 1000), load1m=number(sample.get("hostLoad")),
                **{k: number(sample.get(k)) for k in metrics},
                peakJSmb=number(sample["peakHeap"]/1e6) if sample.get("peakHeap") else None)


def idle(report, label):
    clicks = report['inputMs']
    for sample in report['windows']:
        delta, end = sample['delta'], sample['to']
        energy = sample.get('power', {})
        columns = []
        if report.get('source') or energy:
            columns = ['readings', 'watts', 'whPerMinute']
            if report.get('source') == 'battery':
                columns += ['chargeStart', 'chargeEnd', 'dischargeWatts', 'differencePct']
            else:
                columns += ['inputWatts', 'maxScaleErrorPct']
        yield dict(**heading(report, label), **measurements(sample['label'], end, delta['ms']),
                   **{k: energy.get(k) for k in columns},
                   ticks=delta['tick'], frames=delta['frames'], wakes=delta['wakes'],
                   zoom=number(end.get('zoom')),
                   taskMs=number(delta['taskMs']), audioS=number(delta['audio']), loops=end['loops'],
                   missed=clicks.count(None), clickMs=mid(clicks),
                   resumeMs=number(report['resumeMs']), menuMs=number(report['menuReadyMs']))


def scenes(report, label):
    metrics = ('ticks', 'frames', 'fps', 'zoom', 'visibleStart', 'visibleEnd',
               'barsStart', 'barsEnd', 'hintedStart', 'hintedEnd', 'minimum', 'across', 'moving',
               'army', 'kills', 'losses', 'rival', 'temper', 'browserTaskMs', 'stance')
    for scene, sample in report['scenes'].items():
        yield dict(**heading(report, label), **measurements(scene, sample, sample['durationMs']),
                   **{k: number(sample.get(k)) for k in metrics},
                   retainedMB=number(sample['retained']/1e6), battle=sample.get('battle'),
                   coldMs=number(report['cold']), warmMs=number(report['warm']))


def launches(report, label):
    for cache, sample in report['launch'].items():
        yield dict(**heading(report, label), cache=cache,
                   **{key: number(value) if isinstance(value, (int, float)) else value
                      for key, value in sample.items()})


def soak(report):
    for sample in report['windows']:
        delta, end = sample['delta'], sample['to']
        yield dict(**heading(report, sample['label']),
                   **measurements(report['scene'], end, delta['ms']), tick=end['tick'],
                   frames=delta['frames'], wakes=delta['wakes'], taskMs=number(delta['taskMs']),
                   audioS=number(delta['audio']), loops=end['loops'], sound=end.get('sound'),
                   heapMB=number(end['heap']/1e6), rendererMiB=number(end.get('rendererMiB')),
                   gpuProcessMiB=number(end.get('gpuProcessMiB')), zoom=number(end['zoom']),
                   geometries=end.get('geometries'), textures=end.get('textures'),
                   army=end['army'], moving=end['active'], minimum=end.get('minimum'),
                   left=number(end['left']), right=number(end['right']),
                   workers=end['workers'], **end['stock'])


def save(path, rows):
    if not rows:
        raise ValueError(f'No completed samples for {path.name}')
    with path.open('w', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0].keys(), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def pass_medians(report, run, samples):
    groups = {}
    for entry in samples:
        groups.setdefault(entry['size'], []).append(entry)
    for size, data in groups.items():
        yield dict(**heading(report, run), viewport=size, samples=len(data),
                   load1m=number(report['startingLoad']),
                   medianDraws=mid(d['draws'] for d in data),
                   medianTriangles=mid(d['triangles'] for d in data),
                   cpuMs=mid(d['cpuMs'] for d in data),
                   gpuSamples=sum(d['gpuMs'] is not None for d in data),
                   gpuMs=mid(d['gpuMs'] for d in data))


def visual(root):
    versions = json.loads((root / 'builds.json').read_text())
    rows, passes, pictures, extra = [], [], {}, []
    # Compare each round in A, B, C order even when the actual runs were reversed.
    for run in [variant + n for n in '123' for variant in 'ABC']:
        folder = root / ('visual-' + run)
        report = load(folder / 'report.json')
        if report['revision'] != versions[run[0]]:
            raise ValueError(f'Unexpected revision in {folder}')
        if 'openings' in versions and report.get('opening') != versions['A'].split(' · ')[-1]:
            raise ValueError(f'Unexpected opening slot in {folder}')
        for shot in sorted(folder.glob('*.png')):
            scene = shot.stem
            snapshot = json.loads(shot.with_suffix('.json').read_text())
            fields = ('tick', 'camera', 'zoom', 'pitch', 'inspect', 'age', 'stock', 'units', 'crew')
            pose = {key: snapshot[key] for key in fields}
            reference = pictures.setdefault(scene, {})
            pixels = snapshot.get('pixelDigest')
            if 'openings' in versions and not pixels:
                raise ValueError(f'Missing renderer comparison in {shot}')
            reference[run] = shot, pose, pixels
            compared = {'A': 'A1', 'B': 'A' + run[1], 'C': 'B' + run[1]}[run[0]]
            first, first_pose, first_pixels = reference[run[0] + '1']
            source, previous, previous_pixels = reference[compared]
            camera = ('camera', 'zoom', 'pitch', 'inspect')
            same_view = all(pose[k] == previous[k] for k in camera)
            same_state = all(pose[k] == previous[k] for k in fields if k not in camera)
            rows.append(dict(**heading(report, run), scene=scene, comparedWith=compared,
                             sameView=same_view, sameState=same_state, samePose=pose == previous,
                             sameCanvas=pixels == previous_pixels if pixels else None,
                             sameCanvasAsFirst=pixels == first_pixels if pixels else None,
                             identicalPNG=filecmp.cmp(shot, source, shallow=False),
                             samePoseAsFirst=pose == first_pose,
                             identicalPNGToFirst=filecmp.cmp(shot, first, shallow=False),
                             tick=snapshot['tick'], units=len(snapshot['units']),
                             zoom=number(snapshot['zoom']), calls=snapshot['calls'],
                             triangles=snapshot['triangles']))
        passes.extend(pass_medians(report, run, report['passes']))
        for scene, stats in report.get('extraPasses', {}).items():
            for sample in pass_medians(report, run, stats['passes']):
                extra.append(dict(**sample, scene=scene, tick=stats['tick'], zoom=number(stats['zoom']),
                                  allies=stats['allies'], rivals=stats['rivals'],
                                  camera=[number(n) for n in stats['camera']]))
    if len(pictures) != 30 or any(len(images) != 9 for images in pictures.values()):
        raise ValueError('Expected thirty matched camera positions on each build')
    save(root / 'visual.csv', rows)
    save(root / 'passes.csv', passes)
    if extra:
        if len({(r['run'], r['scene']) for r in extra}) != 27:
            raise ValueError('Missing detailed passes in one or more comparisons')
        save(root / 'active-passes.csv', extra)
    for variant, other in [('B', 'A'), ('C', 'B')]:
        selected = [row for row in rows if row['run'].startswith(variant)]
        print(variant, 'vs', other, sum(row['sameState'] for row in selected), 'same states,',
              sum(row['sameView'] for row in selected), 'same views,',
              sum(row['sameCanvas'] is True for row in selected), 'identical game frames,',
              sum(row['identicalPNG'] for row in selected), 'identical images of', len(selected))
    for variant in 'ABC':
        for size in dict.fromkeys(p['viewport'] for p in passes):
            trials = [r for r in passes if r['run'].startswith(variant) and r['viewport'] == size]
            print(variant, size, 'CPU ms', mid(r['cpuMs'] for r in trials),
                  'GPU ms', mid(r['gpuMs'] for r in trials),
                  'over', sum(r['gpuSamples'] for r in trials), 'timed GPU queries')


def summarize(root, group):
    if group == 'visual':
        visual(root)
        return
    if group == 'soak':
        report = load(root / 'measurements.json')
        rows = list(soak(report))
        save(root / 'windows.csv', rows)
        print(report['scene'], len(rows), 'windows',
              round(sum(r['seconds'] for r in rows), 1), 'seconds',
              sum(r['freezes'] for r in rows), 'stalls ≥500ms')
        print('Ticks at start, end and restore', *(report[k]['tick'] for k in ('start','final','restored')))
        print('Exact checkpoint', report['checkpoint'])
        power = report.get('meanBattery') or report.get('meanAC') or report.get('meterError')
        if power:
            print('Whole laptop on', report.get('source', 'ac'), power)
        if report['scene'] == 'fae':
            print('Whole group across midpoint', report['crossings'], 'times')
            print('Fewest troops in frame', min((r['minimum'] for r in rows if r['minimum'] is not None), default=None))
        else:
            print('Final stock', report['final']['stock'])
        for metric in ('rendererMiB', 'gpuProcessMiB'):
            values = [r[metric] for r in rows if r.get(metric)]
            if values:
                print(metric, 'first, last, peak', values[0], values[-1], max(values))
        print('Median window p95 and p99', mid(r['p95'] for r in rows), mid(r['p99'] for r in rows))
        print('Worst ms, peak JS MB', max((r['worst'] or 0) for r in rows),
              max((r['peakJSmb'] or 0) for r in rows))
        return
    versions = json.loads((root / 'builds.json').read_text())
    rows, starts, inputs = [], [], []
    labels = ['A1', 'B1', 'C1', 'C2', 'B2', 'A2', 'A3', 'B3', 'C3']
    with_idle = group in ('idle', 'power')
    for label in labels:
        folder = root / (group + '-' + label)
        report = load(folder / ('measurements.json' if with_idle else 'report.json'))
        if report['revision'] != versions[label[0]]:
            raise ValueError(f'Unexpected revision in {folder}')
        if 'openings' in versions and report.get('opening') != versions['A'].split(' · ')[-1]:
            raise ValueError(f'Unmatched opening slot in {folder}')
        if with_idle:
            stages = ['menu', 'harbour', 'pause', 'options', 'resumed']
            if [s['label'] for s in report['windows']] != stages:
                raise ValueError(f'Missing comparison stage in {folder}')
            for sample in report['windows']:
                stage, end, delta = sample['label'], sample['to'], sample['delta']
                if stage != 'menu' and (end['loops'] != 1 or end.get('sound') != 'running'
                                        or not delta['audio'] or delta['audio'] <= 0):
                    raise ValueError(f'Score interrupted during {stage} in {folder}')
                if (stage in ('menu', 'pause', 'options') and delta['tick'] != 0
                        or stage in ('harbour', 'resumed') and delta['tick'] <= 0):
                    raise ValueError(f'Unexpected simulation clock during {stage} in {folder}')
                if group == 'power':
                    if report.get('stage') != versions.get('stage'):
                        raise ValueError(f'Power stage changed in {folder}')
                    if stage != versions.get('stage', stage):
                        if sample.get('power'):
                            raise ValueError(f'Unexpected power measurement for {stage} in {folder}')
                        continue
                    energy = sample.get('power', {})
                    source = versions.get('power', 'ac')
                    expected = 'dischargeWatts' if source == 'battery' else 'inputWatts'
                    if (report.get('source', 'ac') != source or (energy.get('readings') or 0) < 50
                            or not energy.get(expected)):
                        raise ValueError(f'Missing {source} interval during {stage} in {folder}')
        if group == 'formations':
            sizes = [52, 64, 72, 100, 150, 200, 300]
            samples = report['scenes']
            if list(samples) != ['forest' + str(n) for n in sizes]:
                raise ValueError(f'Unexpected formation series in {folder}')
            for n, s in zip(sizes, samples.values()):
                if s['army'] != n or s['stance'] != 1 or not 0 < s['barsStart'] <= n:
                    raise ValueError(f'Unexpected formation or health bars in {folder}')
        if group == 'crossing' and versions.get('crossing') == 'idle':
            run = report['scenes']['crossing']
            if (run['temper'] != 0 or run['rival'] != 1 or run['minimum'] != 300
                    or run['across'] != 300 or run['moving'] or run['losses'] or run['kills']):
                raise ValueError(f'Incomplete peaceful crossing in {folder}')
        rows.extend((idle if with_idle else scenes)(report, label))
        if with_idle:
            if len(report['inputMs']) != 6:
                raise ValueError(f'Expected six presses in {folder}')
            for i, wait in enumerate(report['inputMs']):
                inputs.append(dict(**heading(report, label), press=i + 1,
                                   worker=4 + i % 2, accepted=wait is not None, latencyMs=number(wait)))
        if group == 'scenes':
            starts.extend(launches(report, label))
    if inputs:
        save(root / (group + '-clicks.csv'), inputs)
    if starts:
        if len(starts) != 2 * len(labels):
            raise ValueError('Missing cold or warm launch')
        save(root / 'launch.csv', starts)
        print('Launch medians, ready ms, first second slowest gap ms, slowest WebGL shader call ms')
        for cache in ['cold', 'warm']:
            for version in ['A', 'B', 'C']:
                trials = [r for r in starts if r['run'].startswith(version) and r['cache'] == cache]
                print(cache, version, *(mid(r[k] for r in trials)
                                         for k in ('readyMs', 'maxGapMs', 'longestMs')))
    save(root / (group + '.csv'), rows)
    if group == 'power':
        columns = ['seconds', 'readings', 'watts', 'whPerMinute', 'wakes', 'missed']
        columns += ['chargeStart', 'chargeEnd'] if versions.get('power') == 'battery' else ['inputWatts']
    elif with_idle:
        columns = ['ticks', 'wakes', 'taskMs', 'audioS', 'missed', 'clickMs', 'resumeMs']
    else:
        columns = ['ticks', 'fps', 'p50', 'p95', 'p99', 'worst', 'freezes', 'browserTaskMs']
    print(group, 'medians', *columns)
    for scene in dict.fromkeys(r['scene'] for r in rows):
        for version in ['A', 'B', 'C']:
            samples = [r for r in rows if r['run'].startswith(version) and r['scene'] == scene]
            if len(samples) != len(labels)//3:
                raise ValueError(f'Missing samples for {version} {scene}')
            print(scene, version, len(samples), *(mid(r[k] for r in samples) for k in columns))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('group', choices=('idle', 'scenes', 'formations', 'crossing', 'visual', 'soak', 'power'))
    args = parser.parse_args()
    summarize(args.folder, args.group)
