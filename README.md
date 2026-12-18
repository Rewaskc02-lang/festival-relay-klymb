# Festival Relay

A browser-based dispatch board for Klymb's Crisis Manager problem. Start with the opening schedule, advance through a speaker cancellation, two venue closures and a budget cut, then inspect the changes or export all plans. The fictional demo includes 5,000 guests, 50 volunteers, 10 venues, 30 events and ₹500,000.

Run locally with `python3 -m http.server` and open localhost:8000. Run `node test.mjs` to verify the planner.

## Fresh cases

Expand **Load a fresh festival case** to paste JSON. The editor includes a complete editable fixture. Slots are ordered strings. Each room has an id, capacity and booking cost. Each volunteer has an id and available slots. Events carry an id, original slot and room, seats, minimum staff, priority and operating cost. Updates specify completedSlots and either cancel/event, close/room or budget/amount. Both costs are paid once per retained event. Each event occupies one whole slot. Unsafe or invalid inputs should be corrected before use.

The download contains a schedule, assigned staff, total spending, balance, free volunteers per slot, and change log for each scenario. All processing stays in the browser. Higher-priority events are considered first. Earlier feasible slots and stable rooms are preferred. This heuristic can miss a better global allocation. Completed costs are sunk and an impossible retroactive budget cut is flagged.

AI usage and design decisions are documented in PROMPTS.md. Deployed source revision is recorded in the Klymb entry notes.
