---
layout: article
title: Phenomatch — Matching Approved Drugs to Diseases Nobody Is Funding
date: 2026-12-23
category: Interests
permalink: /interests/phenomatch/
tags:
  - Drug Repurposing
  - Rare Disease
  - Bioinformatics
  - Open Data
---

# Phenomatch — Matching Approved Drugs to Diseases Nobody Is Funding

> **Research prioritisation only.** Nothing described here is medical advice, and nothing
> it produces may be used to guide the treatment of any patient. What the platform
> generates is a hypothesis for a researcher to investigate, not a finding.

## What It Is

Phenomatch is a platform that matches drugs that are **already approved** against diseases
that have **no approved therapy**, by comparing the symptoms involved rather than the
chemistry.

You describe what you are seeing, in ordinary words:

> *shaky hands, stiff muscles and slow movement*

and it returns ranked approved drugs whose existing indications present those same
symptoms — with a confidence score, and a reason for every number it shows.

It currently indexes **5,986 diseases with no approved therapy**, **19,411 approved
drugs**, **20,606 clinical phenotypes**, and **26,930 drug-to-symptom links** derived from
those drugs' approved indications. It runs as a search interface and a public GraphQL API.

## Why I Built It

I trained as an engineer and have spent my career in platform infrastructure, but biology
was the subject I actually loved. This is the part of it where my day job is genuinely
useful.

The problem is an incentive failure, not a science failure. Researchers have described
somewhere between **7,000 and 10,000 rare diseases**, and only about **5%** have an
FDA-approved treatment. Over the entire first forty years of the Orphan Drug Act, approvals
arrived for **392** of them. For the rest, the economics never close: a few thousand
patients worldwide cannot repay a decade of trials, so the work does not start.

Meanwhile, roughly twenty thousand drugs have already cleared the expensive part. Their
safety profiles are established, their dosing is known, and their manufacturing exists. If
one of them already acts on the symptoms of a disease nobody is funding, that is the
cheapest possible starting point for a trial — and the search for such pairs is a data
problem, which is the kind of problem I know how to build for.

I did not set out to discover a cure. I set out to build the thing that tells a researcher
**where to look first**, and shows its work well enough that they can disagree with it.

## How It Works

### Symptoms as the common language

Diseases and drugs do not share a vocabulary, but they share **phenotypes** — the observable
signs of illness. The Human Phenotype Ontology gives those signs a formal structure, and
Open Targets records which diseases a drug is approved to treat. Chain the two together and
an approved drug inherits the symptoms of every disease it treats.

### Matching by meaning, not by string

Two phenotypes rarely match word for word. Phenomatch scores them through their **most
informative common ancestor** in the ontology graph: two signs are similar to the degree
that the most specific concept covering both is itself rare. Sharing "abnormality of the
nervous system" means almost nothing; sharing "bradykinesia" means a great deal. Rarity is
measured as information content, so specificity is earned from the data rather than assigned
by hand.

### Everyday words, mapped honestly

Clinical ontologies are written for curators. They call shaking hands *Tremor* and trouble
swallowing *Dysphagia*, and they record synonyms only in a clinician's register. A curated
table of about 115 everyday phrases bridges that gap — and the interface always shows you
**which phrase it mapped to which clinical term**, so a misreading is visible rather than
silent. Words it does not recognise are listed as ignored, never guessed at.

### Guards against the obvious failures

Most of the engineering is in refusing to produce confident nonsense:

- **Structural findings are held back.** An early version enthusiastically recommended
  cardiac myosin inhibitors for a bone malformation, having matched on finger-morphology
  terms. A drug cannot lengthen a metacarpal. Anatomical findings are excluded from scoring
  by default.
- **…but that rule had to be corrected.** The ontology files cellular and acquired pathology
  as "morphology" too, so **anemia**, **jaundice**, **stroke** and **pleural effusion** were
  all being thrown out as structural, despite being squarely drug-treated. A phenotype is now
  excluded only when two independent signals agree, which recovered 14% of what the label
  alone discarded.
- **Prior art is suppressed.** A drug already approved for the disease under examination is
  not a discovery. Ontologies file some disease variants on entirely separate branches, so
  catching this needs symptom-profile overlap, not family trees.
- **Breadth is penalised.** A drug indicated for two hundred phenotypes will overlap with
  anything by chance, and its score says so.

### Everything is traceable

Each result decomposes to the individual symptom, the approved indication it came from, and
the ontology term the two share. Each carries its own caveats. Confidence is deliberately
shown on a **single-hue blue scale, never green-to-red** — a green badge would read as a
safety verdict, which is exactly the inference the tool must not invite.

### Open data only

Every source is openly licensed and redistributable, and that is enforced in code rather
than by convention: loaders call a licence gate, and non-commercial or bespoke-licence
sources are structurally excluded. The result is something anyone can run, audit and
redistribute.

## Does It Actually Work?

The honest test is whether the method recovers pharmacology it was never told about.

Given the parkinsonian triad — tremor, bradykinesia, postural instability — it returns
**levodopa, opicapone, biperiden and benztropine**. Given difficulty swallowing, drooling and
slurred speech, it returns **zinc acetate** and **zinc gluconate**: the approved therapy for
Wilson's disease, whose bulbar presentation those three signs are.

It was not given any of those associations. It reached them from symptom overlap alone. That
is not evidence it will find something new — it is evidence the method is sound enough to be
worth pointing at questions nobody has answered yet.

## Impact — What I Want This to Achieve

**The outcome I am aiming at is a shortened first step.** A researcher or lab with an
interest in an untreated disease currently faces weeks of literature work before they even
know which approved compounds are worth a second look. The goal is to turn that into an
afternoon, with the reasoning laid out well enough to argue with.

Concretely:

1. **Generate reviewable hypotheses.** Not answers — candidates, each with its evidence and
   its caveats attached, in a form a clinician can reject quickly.
2. **Make the reasoning auditable.** Every score decomposes to its inputs. A tool that cannot
   be checked should not be trusted, particularly in medicine.
3. **Keep it free and open.** Open sources, open licence, a public API. A platform that only
   works for people who can pay for data access does not help the diseases that have no
   commercial champion.
4. **Be honest about uncertainty.** "No approved indication recorded" is a proxy for
   "untreated" and it overcounts. The weighting learns from existing drug development, so it
   under-weights symptom classes industry has never pursued. Those limits are stated in the
   interface, not buried in documentation.

## What It Is Not

It does not model mechanism, binding or pharmacokinetics. It does not know whether a drug
crosses the blood-brain barrier. Symptom overlap between a drug's indications and an
untreated disease is a reason to look, and nothing more. Any candidate it surfaces still
needs the entire apparatus of real science behind it.

The ambition is narrow on purpose. There are thousands of diseases where nobody has done
even the first pass, because there is no money in doing it. Doing that first pass well, in
the open, and showing the work, seems like a worthwhile use of a platform engineer's
weekends.

## Technical Notes

Python, PostgreSQL and GraphQL, deployed as a single container. Semantic similarity over a
materialised ontology closure, information content computed from disease-annotation
frequency, and empirical-Bayes shrinkage for the addressability weighting. Around 290 tests,
including a live ingest in CI that reproduces the published numbers from the upstream
sources on every run.

**Sources:** Human Phenotype Ontology (CC BY 4.0), Open Targets (CC0), Mondo Disease Ontology
(CC BY 4.0), Orphanet (CC BY 4.0), ClinicalTrials.gov and openFDA (public domain).
