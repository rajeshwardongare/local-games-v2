# Caravan Idle

Idle trading sim in one file. Buy low, sell high across a 10-town route seeded by the date; pick direct vs scenic branches, hire guards, upgrade wagons. **Offline progress**: close the tab, reopen, and the away report shows what the caravan did (capped at 12h). Prestige loop multiplies your next run. State lives in `localStorage`. Open `index.html`.

## Hybrid audit pass (m6, 2026-12-29)
Experience-engine Workflow 2 audit + fixes. **Silent dead taps (was H/M):** an unaffordable/over-capacity `+1` buy or an empty-hold `−1` sell did nothing with zero feedback — trade buttons now carry `disabled` states like the upgrade buttons already did (affordance before the tap; the table rebuilds on every trade so states stay fresh). **Haptics** (idle game — low frequency): buy/sell 8, sell-all and found-cache `[15,30,15]`, upgrade 12, bandit-loss 40, prestige `[25,45,25]`. Event buzzes can fire during offline catch-up on tab return — harmless (patterns replace, never loop). Design note recorded, NOT touched (state/design): the town route is date-seeded but road events mix `Math.random` jitter — determinism is route-only by design.
