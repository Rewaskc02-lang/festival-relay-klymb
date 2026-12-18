# AI usage

Codex built Festival Relay after the kickoff on 18 December 2026. The entrant authorized the solo build and submission. The entrant's instruction was “Check the briefs, choose the best one, build and submit my solo project, verify the receipt and update the handoff.”

## Inputs that shaped the build

The organizer asked for a revised schedule after each disruption, locked completed events, staffing and venue feasibility, spending, and reasons for changes. The workshop example specified 200 guests and replacement rooms seating 120 and 220. These were the source constraints used in implementation.

## Decisions and verification

Codex chose a deterministic browser planner so a judge can change a case and inspect every allocation. The first implementation generated the run of show. A review of the brief added per-shift lists of unused volunteers and a full JSON export so every step could be inspected independently. Tests check the organizer's small-room counterexample, a further cut that forces cancellation, accounting, double-booking, shifts and completed history. The algorithm prioritizes high-priority events; it does not guarantee the globally optimal schedule.

All project code, fixture data and UI were generated during this build. No prebuilt project assets, external services, or third-party libraries were used.
