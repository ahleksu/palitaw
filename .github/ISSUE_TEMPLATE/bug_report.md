---
name: Bug report
about: Report reproducible incorrect behavior
title: "[Bug]: "
labels: ["needs-triage", "bug"]
---

> Do not disclose suspected vulnerabilities, credentials, secrets, personal data, or exploit details here. Follow `SECURITY.md` instead.

## Summary

<!-- Describe one incorrect observable behavior. -->

## Reproduction Steps

<!-- Provide the smallest deterministic sequence that reproduces the problem. -->

1.
2.
3.

## Expected Behavior

<!-- State the observable result that is expected to occur. -->

## Actual Behavior

<!-- State what occurs instead, including exact safe error text when relevant. -->

## Environment

<!-- Include affected version, platform, runtime, browser, configuration, or deployment without secrets. -->

## Impact

<!-- Identify affected users, frequency, severity, and available workaround. -->

## Regression Information

<!-- State whether this worked before and identify the last known working version when known. -->

## Logs or Screenshots

<!-- Attach only sanitized evidence. -->

## Acceptance Criteria

<!-- Each checklist item becomes one criterion (C1, C2, ...) that check-evidence.mjs reads for G3. Write each item so that a command, a test, or a person can check it. -->
<!-- Define the success, failure, and regression outcomes that will prove the fix. -->

- [ ] The reproduction steps no longer produce the incorrect behavior.
- [ ] The expected behavior occurs.
- [ ] A regression check covers the fixed behavior.

## Must Not Change

<!-- List the behavior near the fix that works today and must keep working. The judges check each item as a criterion, so write each one so that a command, a test, or a person can check it. -->

-
