---
order: 2
name: Agent Orchestra
year: "2026"
labelVessel: Agentic
status: live
summary: A multi-model coding workflow. One model plans the work and reviews every result; specialist models implement it in parallel. Nothing counts as done until the reviewer has read the diff and run the checks itself.
points:
  - Planner splits a task into units with disjoint file ownership and a checkable acceptance test
  - Model routing lives in one table, so each kind of work goes to the model that suits it
  - Reviewer from a different model family reads diffs, runs builds and browser tests, and can send work back
  - "Trialled on this portfolio's UI: audit, five units, one commit per unit, before/after screenshots"
metrics:
  - value: "5 / 5"
    label: "work units accepted after review"
  - value: "7 / 10"
    label: "audit findings fully resolved (3 partly)"
  - value: "1"
    label: "spec error caught by the reviewer from rendered screenshots"
  - value: "1 : 1"
    label: "unit to commit, each revertible on its own"
tags: [Multi-agent orchestration, Claude, Gemini, MCP, Playwright, Git]
repo: https://github.com/RyoFallen/agent-orchestra
---

Agent Orchestra is the workflow I use for non-trivial coding tasks: instead of one AI model doing everything, an orchestrator plans and reviews, and specialist models do the implementation.

## How it works

- **Plan.** The orchestrator splits the task into units. Each unit owns a disjoint set of files and has an acceptance check that a command can verify.
- **Route.** A single routing table decides which model handles which kind of work: frontend, backend, tests, exploration. Cheap, mechanical units go to a cheaper model; units that fail review twice are promoted to a stronger one.
- **Review.** Every result goes back to the orchestrator, which comes from a different model family than the implementers so the review is a genuine second opinion. It reads the actual diff, runs the build and tests, and returns a verdict: accepted, fix or redo.

## Trial: this portfolio's UI

The orchestrator audited the production site in both themes at desktop and mobile sizes, ranked ten findings, and chose five units. The units were implemented, reviewed and committed one by one, with before/after screenshots.

## What the review caught

The orchestrator's own spec asked for a red radial backdrop behind the portrait. Once it saw the rendered result, it judged that this read as a glow, which the design rules forbid, and sent the unit back. Reviewing from renders, not from diffs alone, caught an error the plan itself had introduced.

## What didn't work

- **Pixel estimates.** The orchestrator diagnosed problems accurately, but sizes it predicted before seeing the layout missed three times. The implementers measured, corrected and explained each deviation.
- **Parallel isolation.** Per-unit worktrees failed because of how the workspace was set up, so the units ran sequentially in one checkout. That was slower, but every unit still stayed in its own commit.

## Lesson

Plans should state the outcome and how to measure it, not the exact values. Let the agent that can see the render choose the numbers.
