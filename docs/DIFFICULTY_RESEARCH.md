# Three difficulties for Ravenfjord

> **Before the Great Hall update.** For the released settings and follow-up results, see [Great Hall last stand](BALANCE.md).

Research note · 15 December 2026 · All proposed numbers are playtest hypotheses. No gameplay settings changed.

**Start with the rival's first decision.** A player can field eight guards and finish Banner by 3:38 on the test map. The current Hard rival first damages an undefended hall at 4:18. A player who knows the opening has time to buy both safety and progress. Meanwhile a beginner who misses the attack can lose the hall in six seconds. We can make preparation matter earlier and still give players time to recover.

Keep the current default as a Very Easy **benchmark**. Offer three active choices. Keep Unbothered separate for building in peace. A fourth active button is optional.

## What the current game rewards

I reran [the six-minute duel script](../tools/balance.ts) against Hilda. These supersede older figures in BALANCE.md for this checkout. Times are simulation minutes and seconds. The script's economy opening has no army and leaves several workers idle. It is a vulnerability test.

| Current setting | Raid timer | First raider flagged | First hall damage | Hall falls | Garrison hall at 6:00 |
|---|---:|---:|---:|---:|---:|
| Miss Congeniality | 3:00 | 3:10 | 4:04 | 4:12 | 480/480 |
| Petty LaBelle | 2:05 | 2:37 | 3:25 | 3:31 | 480/480 |
| Mother of All Bitches | 1:25 | 3:30 | 4:18 | 4:24 | 480/480 |

The 2:20 assault script won Easy at 5:42. On both higher levels it razed 14 buildings and still had its hall intact at the cutoff. Neither was a confirmed victory. The Hard rival held four posts against the garrison by 6:00, so its early strength went partly into territory.

[The raid routine](../src/sim/battle.ts) waits for 3/5/7 available attackers plus two reserves. Troops on missions are excluded. In this opening Hard needs nine available troops to send seven. A shorter timer alone cannot guarantee an earlier raid. A rival can also stay home when the player enters its court. Log which condition delays departure before attributing the entire gap to one cause.

### Delivered income and spending

I ran the existing simulation without raids on seed 0 for 120 seconds, starting at 35 grain, 35 timber and zero ore. Workers 0–1 gathered grain, 2–3 timber and 4–5 ore. No building or movement orders. Stocks ended at 277/195/60. An idle control ended at 57/35/0. Subtracting the control gives approximate **delivered rates per worker per minute of 55 grain, 40 timber or 15 ore**. The village contributed another 11 grain per minute in this sample. Loads in transit do not count.

| Purchase | Current cost | Time | Spending per minute if continuously queued |
|---|---|---:|---|
| Villager | 25 grain | 7s | 214 grain, about 3.9 early gatherers |
| Shieldmaiden | 15 grain | 5s | 180 grain, about 3.3 gatherers |
| Rune Seer | 12 grain, 5 ore | 5s | 144 grain and 60 ore, about 2.6 gatherers and 4 miners |
| Standard study | 30 grain, 20 timber, 15 ore | 30s | 60 grain, 40 timber, 30 ore for two distinct studies |

These are capacity estimates before housing, prerequisites, interruptions and bonuses. A villager repays 25 grain in roughly 27 seconds of grain work, or 34 seconds including training before allowing for first travel and housing. Two barracks can replace eight guards in 20 seconds for 120 grain if stocked and housed. One barracks provides ten army slots and ten beds. See [settlement data](../src/data/settlement.ts), [unit data](../src/data/battle.ts) and [housing](../src/sim/settlement.ts).

### What does an army actually delay?

Same seed, six workers, no raids or extra hires. Build a house at (19, −5), start one on grain, three on timber and one on ore. At 0:20 build a yard at (23, −7) and move one woodcutter to ore. At 0:40 send the builder to grain. In defended runs send a woodcutter to build barracks at (23, −3) at 0:45, then back to timber at 1:10. Request one guard every six seconds from 1:00 until the target is met. Request Banner each second once the troops are ready and funds permit.

| Guards before rite | Banner starts | Banner finishes | Grain / timber / ore at finish |
|---:|---:|---:|---:|
| 0 | 1:44 | 2:44 | 125 / 480 / 35 |
| 4 | 2:13 | 3:13 | 133 / 490 / 50 |
| 8 | 2:38 | 3:38 | 127 / 610 / 65 |

The yard both doubles eligible base loads and offers a drop-off. Two woodcutters in this opening leave enough timber at Banner to cover Crown's entire 330 timber bill. That is a reason to test moving a woodcutter earlier. It does not establish that timber is excessive on every map. Grain and ore were scarce when the rite started.

[Age costs](../src/data/expansion.ts) are 190/130/50, 490/330/150 and 1,080/685/340. Ceremonies take 60/90/120 seconds alongside [the Court queue](../src/sim/court.ts). Three prepaid slots run one project at a time. A 60-second Banner ceremony earns another minute of deliveries. Lengthening it could **increase** the stockpile at unlock. Gathering itself already slows from 3.6 to 4.2, 5.4 and 6.6 seconds per load before walking. Worker study adds four per load, worth 40% on raw grain or timber and 80% on raw ore before other bonuses. Watch ore in particular.

## What other games teach us

| Source | Published mechanic | Implication for Ravenfjord |
|---|---|---|
| [Age of Empires IV English villagers](https://aoe4analyzer.app/guide/english/unit/villager) and [spearmen](https://aoe4analyzer.app/guide/english/unit/spearman) | A villager costs 50 food and takes 20s. A spearman costs 60 food and 20 wood in 15s. Base sheep and wood rates are 45/minute on site, excluding travel. | Sustaining both queues costs 390 food and 80 wood per minute, at least 8.7 food workers and 1.8 woodcutters. Our two queues consume a similar 394 grain but no wood, about 7.2 early grain workers before industry. A second resource creates another decision. Compare labour, since army sizes and travel differ. |
| [AoE IV Double Broadax](https://aoe4analyzer.app/guide/english/technology/double-broadax) | 50 food, 100 gold and 45s for 15% faster wood gathering. | Five lumberjacks get at most 33.75 extra wood/minute at the base rate. The benefit scales with commitment. Test whether our universal worker study wins every time against armour. |
| [0 A.D. Petra AI configuration](https://github.com/0ad/0ad/blob/master/binaries/data/mods/public/simulation/ai/petra/config.js) | Easy/Medium/Hard resource multipliers are 0.75/1.00/1.25. Time multipliers are 1.10/1.00/1.00. Worker targets and phase thresholds are separate controls. | Medium offers a clean reference. A proportional bonus still rewards denying the rival access to resources. |
| [OpenRA Red Alert bots](https://github.com/OpenRA/OpenRA/blob/bleed/mods/ra/rules/ai.yaml) | Rush, normal and turtle use squad sizes 20, 40 and 10. Production decisions also have cash thresholds. | Separate strategic style from difficulty. A smaller early party can be more demanding than a large late one. |

Our rival receives flat grain/timber/ore supplements of **60/60/20, 120/120/20 and 180/180/40 per minute** on top of gathering. Hard's free grain alone equals the base cost of twelve guards a minute. It continues when workers are displaced. Conversely the rival pays 40 grain per extra worker against the player's 25 and hires at most once a minute. Align hiring and production constraints when testing fair Medium. Simply deleting income risks starving the rival.

## Proposed three active difficulties

Keep the existing names from [the menu catalogue](../src/i18n/saga.ts). The optional subtitles below are exact prompts from the [Dialogue Bible, section 13](DIALOGUE_BIBLE.md#13-category-and-scene-prompt-generator). They are menu ideas, not new queen dialogue. The Bible does not label these as a prescribed difficulty set.

| Level and optional subtitle | First visible pressure at a working site | Behaviour after contact |
|---|---|---|
| Easy · Miss Congeniality · *Crown Casual* | 3:50–4:20, three units with advance warning | Contest the nearest post, withdraw from a defended approach, allow 100–130s to rebuild before another attempt. |
| Medium · Petty LaBelle · *Spear Pressure* | 3:05–3:30, three or four units | Scout the yard or mine. If defended, take a post. Return in 75–100s with a counter to something actually seen. Keep a home reserve. |
| Hard · Mother of All Bitches · *Mother of All Logistics* | 2:35–2:55, two or three units | Probe before the main force is ready. If the gate is stacked, contest a second route or expansion. Follow in 50–75s if funded. Recall to defend against a rush. |

Measure arrival at a visible economic target, separately from hall damage. Give a clear warning and a viable retreat. A successful first raid can mean 20–40 worker-seconds lost or a contested post. Losing the entire match on the first missed cue should be rare. On Hard, four early guards should buy time while eight delay the player's next opportunity. In the midgame the rival should convert a post lead into a defended expansion or pressure on ore. In the late game a fortified opponent should prompt a supported siege, with a chance to intercept it.

Use identical player rates and prices across levels. Test equal economic rules first, with Easy leaving more idle time and Hard spending savings sooner. Only if Hard still underperforms after those tests, try a disclosed 10% bonus on actual deliveries. Keep it separate from changes to scouting and production.

## Which experiments to run first

1. **Pressure only.** Keep today's economy as a control. Separate the first scouting party from the main wave threshold. Reserve the party before post assignments. Test whether arrival times sort correctly and whether defending one gate still solves every level.
2. **Fair income.** Compare current supplements against equal worker cost, hiring opportunities and zero flat grants. Check stock and idle production every minute. A rich rival with idle barracks needs better spending decisions. A poor one with idle workers needs better assignments.
3. **Choose one economic lever per trial.** If the second barracks still dominates, test 15 grain plus 5 timber per guard, adding 60 timber/minute per busy barracks. Separately test 7s guards at today's price. This extends an eight-unit two-barracks refill from 20 to 28s but lowers grain demand to 129/minute per barracks. If timber still piles up after worker reassignment, compare a 1.5× yard yield with today's 2×, preserving the short walk. Leave farms and mines alone initially.
4. **Research choices.** Keep age timers fixed. If worker study is almost always first, compare +2 per load at 30s against today's +4, then separately test +4 at 45s. A longer queue matters only when another useful project competes. Track first study, extra deliveries before the next fight and which armour or hall upgrade waited.
5. **Full games.** Aim initially for Banner at 3–4 minutes, Crown at 8–11 and Legend at 15–19 in games that reach it, with a typical contested finish around 20–30. Allow early wins. Check whether a player can win at Crown as well as by investing in Legend.

Run matched seeds on coast and delta, both player cultures and both rivals, using rush, garrison, economic expansion and double barracks. Compare each plan with itself. Record unfinished games separately. Then try the same returning players on all three levels in varied order. Tentative human win-rate bands are 70–85%, 45–60% and 25–40% for that group. Treat a small pilot as feedback, not a population estimate. Ask what forced a change of plan and what the player would do differently.

Use [existing logs](../src/telemetry.ts) to separate first affordability, prerequisites, player commitment and completion. Check spending against deliveries over 60-second windows, excluding refunds and distinguishing reserves for an age from unused wealth. Command-tick balances can include deliveries. Exact gross spending, first economic contact and reasons for rival delays need observation or future instrumentation. No human logs, full-length balance runs or Egyptian and delta trials were included in this note.
