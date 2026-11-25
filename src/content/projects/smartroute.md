---
order: 1
name: SmartRoute
year: "2026"
labelVessel: Thesis
status: live
summary: Mobile trip planner that finds the cheapest order to visit 2 to 8 cities from flight fare data, then builds a day-by-day itinerary. Its genetic-algorithm optimizer is benchmarked against brute force and Kiwi.com Nomad.
points:
  - Genetic-algorithm optimizer returning the cheapest, fastest and most direct options
  - Reproducible benchmark with scenarios frozen before any price was seen
  - Fastify, Prisma and PostgreSQL backend plus a Kotlin Compose Multiplatform client for Android and iOS
  - Day-by-day itineraries with walking routes and attraction opening hours
metrics:
  - value: "22.6%"
    label: "cheaper than nearest-neighbour baseline (median)"
  - value: "16 / 18"
    label: "scenarios matched or beat Kiwi.com Nomad"
  - value: "~5 ms"
    label: "per optimisation"
  - value: "20 × 30"
    label: "scenarios × seeds, brute force as ground truth"
tags: [TypeScript, Node.js, Fastify, PostgreSQL, Kotlin Compose Multiplatform, GitHub Actions]
repo: https://github.com/RyoFallen/smartroute
---

SmartRoute is my thesis project: a full-stack trip planner built around one question. If you want to visit several cities, in which order is it cheapest to fly?

## The problem

The number of possible visiting orders grows factorially with the number of cities, and comparing them by hand stops being practical after a few cities. SmartRoute takes 2 to 8 cities, uses flight fare data, and looks for the cheapest order. It returns the cheapest, fastest and most direct options.

## Approach

The core is a genetic-algorithm optimizer. Around it sits a Fastify, Prisma and PostgreSQL backend with authentication, shared Zod schemas and an automated test suite. The client is written in Kotlin Compose Multiplatform and runs on Android and iOS.

On top of the optimizer, the app generates a day-by-day itinerary with walking routes and attraction opening hours.

## Benchmark design

The part I care about most is how the optimizer was judged:

- **20 scenarios, frozen before any price was seen**, so the test set could not be tuned to the results.
- **30 seeds per scenario**, because a genetic algorithm is stochastic and one run proves little.
- **Brute force as ground truth**, so quality is measured against the true optimum rather than another heuristic.
- **Two comparisons**: a nearest-neighbour baseline, and Kiwi.com Nomad as an external reference.

## Results

- Median **22.6% cheaper** than the nearest-neighbour baseline.
- Matched or beat Kiwi.com Nomad in **16 of 18 scenarios**. The other 2 of 20 were left out because Nomad's result was not comparable (different dates or stays, or no all-flight option).
- About **5 ms** per optimisation.

## Stack

TypeScript, Node.js, Fastify, Prisma, PostgreSQL, Zod, Kotlin Compose Multiplatform, GitHub Actions. CI includes an iOS build on a macOS runner.
