---
title: From a 95-page prompt to a production app
order: 2
section: ai
featured: false
kicker: AI Build Practice · Independent Projects
cardKicker: AI Build Practice · Independent Projects
summary: How a practice for building with AI matured, from AI-written scripts to a tested, multi-agent production stack.
description: Six stages of learning to build reliable AI tools, and the practices each failure taught, from one enormous prompt to a tested production app.
image: illus-practice.png
imageAlt: Illustration of six stages, from a single long prompt to a tested production app with separate planning, design, and build steps.
glance:
  problem: One-off AI prompts that drifted and invented details.
  done: A tested, multi-agent way of building AI tools.
  result: AI tools that are specified, grounded in verified data, and tested before release.
doneLabel: What changed
tools: [Google Apps Script, Retrieval-augmented generation (RAG), AI coding agents, GitHub, Vercel, PostgreSQL, Multi-agent workflows, Test-driven fixes]
takeaway: Most teams make the same mistakes when they first adopt AI. The fix is moving from one-off prompts to AI workflows that are specified, grounded in real data, tested, and safe to rely on.
---

## The short version

The work started with asking AI to write scripts and putting everything into one enormous prompt. Each failure taught a practice that professional teams use: separating steps, grounding answers in verified sources, writing specs before building, versioning releases, and testing before shipping. The newest project runs on a production stack with a database, automated tests, and independent review of every release.

## Stage 1: AI-written scripts

AI wrote a Google Apps Script interface for a movie and TV collection kept in Google Sheets. It worked, but code nobody had designed was hard to change or extend.

## Stage 2: One prompt that did everything

The first serious AI tool was a single 95-page prompt that held all of its reference information and performed every step at once. As it grew, facts drifted and the AI invented details, so its output couldn't be trusted.

## Stage 3: Separated steps and verified sources

The tool was rebuilt around retrieval-augmented generation (RAG), a way of making AI answer only from verified sources. A database separated verified facts from inferences, and analysis, scoring, and document building became separate steps. When its rules made the documents understate the facts, the cause was traced to the rules and the system was rebuilt from scratch.

## Stage 4: A coded app, and a lesson in design

Relationship Desk, a personal relationship manager, was built with an AI coding agent. It worked, but it imported every contact ever emailed and felt like filling out forms. The lesson: a working app is not a usable one, so the workflow now gets designed before any code is written.

## Stage 5: Specs, mockups, and versioned releases

That tool was rebuilt as a tracker in daily use. Planning and building happen in separate conversations: planning produces a written spec and approved mockups, and building works from them. Every release carries a version number.

## Stage 6: A production stack with AI agents

Dinner Helper is a live, multi-user web app on Vercel with a PostgreSQL database, managed in GitHub. Separate AI agents handle planning, UX design, and building from a kanban board. Every work item has acceptance criteria, every release is independently reviewed, and allergy-safety failures block a release until a test proves the fix. A human product owner sets requirements, approves designs, and decides what ships.
