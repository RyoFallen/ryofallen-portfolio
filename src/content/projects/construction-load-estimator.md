---
order: 4
name: Construction Load Estimator
year: "2026"
labelVessel: Cloud
status: live
summary: Single-file script re-architected into a two-tier cloud app, with a Flask frontend calling an Azure Function backend. Each tier deploys independently through CI/CD.
points:
  - Flask frontend on Azure App Service
  - Python Azure Function backend over JSON and CORS
  - GitHub Actions deploys both tiers independently on every push
tags: [Python, Flask, Azure Functions, Azure App Service, GitHub Actions]
repo: https://github.com/RyoFallen/software-build-at
---

## The problem

The estimator started as a single-file script. The goal was to turn it into a proper cloud application with a clear split between presentation and logic.

## Approach

I split it into two tiers: a Flask frontend on Azure App Service that calls a Python Azure Function backend over JSON and CORS. GitHub Actions deploys both tiers independently on every push. I also wrote the architecture and deployment documentation.

## Stack

Python, Flask, Azure Functions, Azure App Service, GitHub Actions.
