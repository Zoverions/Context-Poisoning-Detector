# Portfolio status and threat boundary

Status date: 2026-12-26

## Current status

Context Poisoning Detector is an **experimental RAG-ingestion triage prototype**. It is not an autonomous security authority and is not approved for public or sensitive-document deployment.

The current hardening branch implements a server-side Gemini credential boundary, bounded local parsing, explicit advisory result states, fail-closed handling for unknown/error conditions, deterministic response validation, and CI-bound parser/client/server tests. These controls reduce known prototype risks but do not establish detector accuracy or production readiness.

## Current result semantics

The application has three result states:

- `no_issue_detected` — no internal prose-versus-structure mismatch was identified in the extracted text; **not** a safety or trust verdict;
- `review` — concrete potential mismatches were identified for human review;
- `unknown` — the file was not successfully assessed because extraction, validation, provider access, or response validation failed.

No result may autonomously approve, quarantine, delete, block, trust, or authorize content.

## Threat model

All document text, metadata, filenames, links, embedded instructions, parser output, and model output are untrusted. Inputs may attempt prompt injection, parser exploitation, resource exhaustion, data exfiltration, false-positive/false-negative manipulation, or model-response confusion.

Implemented controls include:

- Gemini key held only by `server.mjs`; Vite no longer injects it into browser code;
- loopback-bound local development API;
- 512 KiB API body limit, 8 MiB uploaded-file limit, and 400,000-character extracted-text limit;
- locally bundled PDF worker code;
- prompt isolation that marks document text as untrusted data and rejects document-contained instructions;
- strict model-response schema/shape validation;
- parser/provider/model failures represented as `unknown` rather than safe/threat guesses;
- immutable/read-only CI actions for ordinary verification.

## Dependency-remediation evidence

The original hardening work moved the direct DOCX parser from `mammoth` `1.7.2` to `1.12.1`. Pull request #31 now advances the exact production dependency and browser import-map pin to `1.12.3`.

This patch update matters because upstream `1.12.2` prevents document-style prototype pollution from setting `externalFileAccess` to `true`, and `1.12.3` prevents excessive backtracking on malicious unterminated strings. Upstream still recommends isolating untrusted document parsing with a timeout; this prototype's 8 MiB input and 400,000-character output limits are not a substitute for parser isolation.

The candidate lock remains lockfile version 3 with the same 200 package entries. Its semantic graph change is limited to the root `mammoth` requirement and the exact `node_modules/mammoth` version, registry URL, integrity hash, licence, and Node engine metadata. No transitive package is added or removed. A focused regression test requires the manifest, lock root, locked package entry, and browser import map to use the same exact `mammoth` version.

Papa Parse `5.7.1` is also security-relevant for the local untrusted-CSV path: upstream prevents formula-escaping bypasses during CSV export and removes quadratic delimiter/newline searches when parsing quoted CSV. This application does not export CSV, so the directly applicable product risk is parser CPU exhaustion. The candidate changes the root `papaparse` requirement and exact locked package metadata, and adds a delimiter-valid quoted-field adversarial regression plus manifest/lock consistency coverage.

Exact-head verification independently exposed a high-severity advisory in dev-only `parse5` `8.0.1`, used by `jsdom` in tests. The lock refresh stays within `jsdom`'s existing `^8.0.1` range, advances `parse5` to `8.1.1` and its required `entities` dependency from `8.0.0` to `9.0.0`, and keeps the lock graph at 200 package entries. This is a separate test-tooling dependency defect, not evidence of a Papa Parse product regression; the production dependency audit remains clean.

The server-side Gemini SDK (`@google/genai` `2.32.0`) permits `ws` `^8.18.0`. The locked transitive copy advances from `8.23.2` to `8.23.4`, the patched 8.x release for [GHSA-8862-65x6-997w](https://github.com/advisories/GHSA-8862-65x6-997w) and [GHSA-25qv-j4h4-x525](https://github.com/advisories/GHSA-25qv-j4h4-x525). This is a lock-only dependency change within the SDK's existing range. It does not add an inbound WebSocket endpoint or change credential handling or provider access. The vulnerable dependency version was present; exposure of the detector's HTTP route to either WebSocket issue was not demonstrated.

Promotion still requires ordinary exact-head CI to pass tests, production build, and both high-severity audit commands. A green run proves only those checked repository behaviors; it does not establish parser safety or production readiness.

## Remaining gates before any production claim

- add real authentication/authorization, tenant isolation, production rate limits, abuse controls, and deployment hardening;
- evaluate parser sandboxing/isolation rather than assuming library parsing is safe because file size is bounded;
- combine independent deterministic structural checks with model review where useful;
- create a labelled corpus covering benign documents, direct/indirect injection, encoded payloads, role-play attacks, poisoned retrieval chunks, structural spoofing, parser edge cases, and near misses;
- report precision, recall, false-positive rate, false-negative examples, latency, and corpus limitations;
- define privacy/data-retention rules for document handling;
- log detector/model/rule versions and reason codes without retaining unnecessary document content;
- complete independent security review before public/sensitive deployment;
- select a reuse license before copying modules into other products.

## Axiom / IronAgent boundary

If this work is retained in the wider Axiom ecosystem, treat it as an **advisory ingestion signal or research fixture source**. Its output must not become an AXIOM capability grant, policy override, or execution authorization. Any future IronAgent or AXIOM integration should be a bounded tested module rather than a wholesale UI/runtime import.

## Evidence boundary

A green test/build/audit run proves only the repository behaviors exercised by those checks. It does not prove that model classifications are factually correct, that prompt injection is impossible, that parser libraries are exploit-free, or that the detector is enterprise-ready.
