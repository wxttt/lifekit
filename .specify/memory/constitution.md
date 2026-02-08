<!--
Sync Impact Report
===================
Version change: N/A (initial) -> 1.0.0
Modified principles: N/A (initial creation)
Added sections:
  - Core Principles (5 principles)
  - Development Standards
  - Development Workflow
  - Governance
Removed sections: N/A
Templates requiring updates:
  - .specify/templates/plan-template.md: ✅ no changes needed (Constitution
    Check section is dynamically filled by /speckit.plan)
  - .specify/templates/spec-template.md: ✅ no changes needed (spec structure
    aligns with principle-driven user stories and requirements)
  - .specify/templates/tasks-template.md: ✅ no changes needed (task phases
    and parallel markers align with principles)
  - .specify/templates/agent-file-template.md: ✅ no changes needed
    (auto-generated from plans)
Follow-up TODOs: None
-->

# agents-227501b92f Constitution

## Core Principles

### I. Library-First Architecture

Every feature MUST begin as a standalone, independently importable
module. Libraries MUST be self-contained with no circular dependencies,
independently testable without requiring the full application context,
and documented with at minimum a public API surface description.
Every module MUST have a clear, single purpose. Organizational-only
modules (re-export barrels with no logic) are prohibited unless they
serve as the package's public entry point.

**Rationale**: A CLI tool/library lives or dies by its composability.
Consumers MUST be able to import discrete functionality without pulling
in unrelated subsystems.

### II. CLI Interface Contract

Every library MUST expose its functionality through a well-defined CLI
interface. The text I/O protocol is: arguments and stdin for input,
stdout for primary output, stderr for diagnostics and errors. Exit
codes MUST follow POSIX conventions (0 = success, non-zero = failure).
All commands MUST support both JSON and human-readable output formats
via a `--json` flag or equivalent. Flags and arguments MUST be
documented with `--help` output generated from source-level
definitions.

**Rationale**: Text-based I/O enables composition via pipes, scripting
integration, and straightforward debugging. Structured output (JSON)
enables programmatic consumption without fragile parsing.

### III. Test-First Development

Test-Driven Development is mandatory for all feature work. The
required cycle is: (1) write failing tests that encode the acceptance
criteria, (2) confirm tests fail, (3) implement until tests pass,
(4) refactor while keeping tests green. Unit tests MUST cover all
public API surfaces. Integration tests MUST cover cross-module
interactions and CLI invocation paths. Tests MUST be runnable in
isolation without external services or network access.

**Rationale**: TDD ensures requirements are captured as executable
specifications before implementation begins, preventing scope drift
and regression.

### IV. Type Safety and Contracts

TypeScript strict mode (`"strict": true`) MUST be enabled project-wide
with no escape hatches (`any` casts, `@ts-ignore`) unless accompanied
by a justification comment explaining why the type system cannot
express the constraint. Public API boundaries MUST define explicit
TypeScript interfaces or types. Runtime validation at system boundaries
(user input, file I/O, network responses) MUST use a schema validation
library (e.g., zod, io-ts). Internal module-to-module calls MAY rely
on compile-time type checking alone.

**Rationale**: TypeScript's type system is the primary defense against
interface misuse. Strict mode and explicit contracts catch errors at
compile time rather than in production.

### V. Simplicity and YAGNI

Every abstraction, dependency, and indirection MUST be justified by a
current requirement—not a hypothetical future need. Prefer inline code
over premature abstraction: three similar lines are better than a
premature helper. Dependencies MUST be evaluated for bundle size,
maintenance status, and security posture before adoption. The simplest
correct solution MUST be chosen over a more "elegant" or "extensible"
alternative unless a concrete requirement demands otherwise.

**Rationale**: Complexity is the primary cost driver in software
maintenance. Unused flexibility becomes technical debt that obscures
intent and slows future contributors.

## Development Standards

- **Runtime**: Node.js (LTS). Package manager: npm or compatible
  (pnpm, yarn).
- **Language**: TypeScript with strict mode enabled.
- **Linting**: ESLint with a consistent shared configuration.
  Formatting via Prettier or equivalent.
- **Dependencies**: Production dependencies MUST be pinned to exact
  versions in lockfiles. Dev dependencies follow semver ranges.
  New dependencies require justification against Principle V
  (Simplicity and YAGNI).
- **Build**: Compilation target MUST produce both ESM and CJS outputs
  when the package is consumed as a library. CLI entry points MUST
  include a shebang line and be registered in `package.json` `bin`.
- **Security**: No secrets in source control. Environment-specific
  configuration via environment variables or `.env` files (gitignored).

## Development Workflow

- **Branching**: Feature branches off `main`. Branch names follow the
  pattern `<issue-number>-<short-description>` (e.g., `42-add-parser`).
- **Commits**: Conventional Commits format (`feat:`, `fix:`, `docs:`,
  `chore:`, `test:`, `refactor:`). Each commit MUST be atomic and
  pass all checks independently.
- **Code Review**: All changes to `main` MUST go through a pull
  request. PRs MUST include a description of what changed and why,
  and MUST pass CI checks (lint, type-check, tests) before merge.
- **Quality Gates**: CI pipeline MUST run: `tsc --noEmit` (type
  check), linter, full test suite. Merge is blocked on any failure.
- **Releases**: Follow semantic versioning. MAJOR for breaking public
  API changes, MINOR for new features, PATCH for bug fixes.
  Changelog entries MUST accompany version bumps.

## Governance

This constitution is the authoritative source of project standards.
In case of conflict between this document and any other project
documentation, the constitution prevails.

**Amendment procedure**: Any team member MAY propose an amendment by
opening a pull request that modifies this file. The PR description
MUST state the rationale for the change and its expected impact.
Amendments take effect upon merge to `main`.

**Versioning policy**: This constitution follows semantic versioning.
MAJOR increments for principle removals or incompatible redefinitions.
MINOR increments for new principles or materially expanded guidance.
PATCH increments for clarifications, wording fixes, and non-semantic
refinements.

**Compliance review**: All pull requests and code reviews MUST verify
adherence to the principles defined above. Deviations MUST be
documented in a Complexity Tracking table (see plan template) with
justification and rejected alternatives.

**Version**: 1.0.0 | **Ratified**: 2026-02-07 | **Last Amended**: 2026-02-07
