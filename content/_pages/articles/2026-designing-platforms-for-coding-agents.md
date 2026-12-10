---
layout: article
title: When the Platform's Next User Is an Agent — Designing Internal Platforms for Coding Agents
permalink: /articles/2026-designing-platforms-for-coding-agents/
year: 2026
feature_area: Platform Product Craft · Agent-Native Platforms
summary: Internal developer platforms were designed for people clicking through consoles and reading runbooks. More and more, the one asking for a database or a deploy is a coding agent working on someone's behalf. Seven design principles for a platform that agents can use safely, and that humans can still trust.
---

# When the Platform's Next User Is an Agent

*Platform area: Platform product craft · Agent-native platforms · Status: perspective*

> A note on scope: this is a general perspective built from first principles and public material (the Model Context Protocol, OAuth, and the published platform-engineering literature). It does not describe any employer's internal systems.

## The Shift

For about a decade, platform engineering has meant one thing: build a paved road so product teams can ship without becoming infrastructure experts. Golden paths, service catalogs, self-service consoles and templates all assumed the same user — a person who reads the docs, clicks the button and notices when something looks wrong.

That assumption no longer holds. A growing share of the work that touches a platform starts in a coding agent: "add a cache to this service", "spin up a preview environment for this branch", "why did last night's deploy fail?". The agent reads the repo, decides what it needs and calls whatever interface it can find. If the platform only has a console, the agent screen-scrapes or gives up. If it has an API with vague errors, the agent guesses — confidently.

So the product question changes from *"is this easy for a developer?"* to *"is this safe and legible for a developer **and** for the agent acting for them?"* Those are not the same question, and the gap between them is where most of the design work lives.

## Principle 1 — Every Capability, Every Door

If a capability exists only in the console, it does not exist for an agent. If it exists only as an API, it is invisible to the person reviewing what the agent did.

The rule I'd hold a platform to: **one versioned API underneath, and every client — console, CLI, MCP server, config-as-code file — is a thin, equal door onto it.** No door gets features the others lack, and none bypasses governance. The Model Context Protocol makes the agent door cheap to build, but only if the API underneath is already well shaped: an MCP tool is just an API operation with a description good enough for a model to choose it correctly.

A useful test: pick any task a human can do in the console, and try to do it from the CLI and from an agent with no extra knowledge. Each place you get stuck is a backlog item.

## Principle 2 — Plan, Then Apply

Humans tolerate "click and see what happens". Agents shouldn't be allowed to. Every change that creates, resizes or deletes something should support a **plan step** that returns, in machine-readable form:

- exactly what will change (resources, configuration, dependencies);
- what it will cost, before anything is created;
- which policies it touches and whether it needs approval;
- whether it can be undone, and how.

The agent applies only a plan it has seen — ideally by referencing the plan's ID, so the platform can refuse if the world changed in between. This is the same idea as a Terraform plan, made into a first-class contract for every operation. It also gives the human in the loop something concrete to approve instead of a vague "the agent wants to make changes".

## Principle 3 — Guardrails Set by Humans, Autonomy Inside Them

The worst outcomes come from either extreme: an agent that must ask permission for everything (so people stop using it), or one that can do anything its human could (so one bad prompt is one bad day).

The middle path is **bounded autonomy**. Humans and platform owners define the envelope — allowed environments, size limits, spend limits, data classifications, which changes need a second pair of eyes — and agents act freely inside it. Anything outside the envelope becomes a request, not an error: the platform explains the boundary and routes the request to whoever can approve it.

A practical pattern is to tier changes by blast radius. Reading state and creating throwaway environments can be automatic; resizing production needs a plan and a human; deleting data needs a plan, a human and a waiting period. The tiers are policy, not code, so they can tighten or relax without a release.

## Principle 4 — Agents Are Identities, Not Borrowed Keys

The fastest way to lose control of an agent is to hand it its human's long-lived credentials. Then every action looks like the human, every token can do everything, and revoking it means revoking the person.

Instead, treat agents as **first-class identities with delegation**:

- an agent acts *on behalf of* a person or team, and the record says so;
- it receives short-lived, narrowly scoped tokens (OAuth 2.0 token exchange is built for exactly this), never the human's own;
- sub-agents get a further-narrowed subset of their parent's rights, never more;
- there is a kill switch that revokes an agent — and everything it spawned — in seconds, without locking out the human.

None of this is exotic; it's standard workload-identity practice. The new part is applying it to software that writes its own plans.

## Principle 5 — Errors Written for a Reader With No Context

A human who sees `403 Forbidden` will ask a colleague. An agent will retry, try a different endpoint, or invent a workaround. Platform errors become a product surface in their own right:

- **say what failed and why** in plain language and in a stable, machine-readable code;
- **say what would make it succeed** — the missing permission, the quota to request, the valid range;
- **say whether retrying makes sense**, and when;
- **never leak** secrets or other tenants' details into the message, because agents copy errors into logs, chat and pull requests.

Good agent errors turn out to be good human errors too. The discipline pays twice.

## Principle 6 — Meter and Audit Everything, by Default

When work is delegated to software, the question "who did this, and why?" gets harder exactly when it matters most. The platform has to answer it without anyone remembering to turn logging on:

- every action records the human, the agent, the plan it applied and the policy decision that allowed it;
- usage and cost are attributed to the team and the agent that caused them, in near real time;
- budgets and rate limits apply per agent as well as per team, so a runaway loop hits a ceiling instead of an invoice.

This is also what makes the trust argument to leadership: autonomy is easier to approve when every action can be traced and every dollar has an owner.

## Principle 7 — Governed Defaults Beat Governance Reviews

The old way to keep platforms safe was review: tickets, approval boards, architecture checklists. Agents generate change faster than any review board can read it.

The alternative is to **make the default the governed choice.** A new database comes encrypted, backed up, sized from a small menu and tagged with its data classification. A new service gets health checks, alerts and a runbook stub automatically. The agent doesn't have to know the policy, because the paved road already encodes it, and the few genuinely unusual requests stand out and go to people.

## What Changes for the Product Manager

Building for agents changes the PM's job in a few concrete ways:

- **Your interface spec is your product.** API shapes, tool descriptions, error codes and plan formats deserve the same care as a console flow — agents can only use what is described well.
- **Measure agent journeys.** Track how often an agent completes a task without human rescue, where it gets stuck and which errors it hits most. That is the new funnel.
- **Design the human moments on purpose.** Approval prompts, plan reviews and audit views are where trust is earned. Make them fast and clear, or people will route around them.
- **Treat cost as a feature.** Showing the price before the action is the cheapest guardrail there is.

## Closing Thought

Every platform I've worked on has been about the same promise: let builders move fast without re-litigating infrastructure or governance every time. Agents don't change that promise. They raise the stakes of keeping it, because the builder is now sometimes software that never gets tired, never hesitates and never notices that something looks off. The platform has to notice for it.
