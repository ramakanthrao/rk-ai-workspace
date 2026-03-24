# How a Human (Developer) Fixes a UI Bug

This document outlines the step-by-step process a developer follows to resolve a UI bug, from receiving the ticket to submitting a fix.

## 1. Bug Reception and Initial Analysis
- **Receive Ticket:** Developer receives a Jira bug (e.g., BUG-1).
- **Access Ticket:** Developer accesses the Jira bug via URL (e.g., `https://<jira-site>/browse/BUG-1`).
    - *Note for AI:* Use MCP to access the bug via `https://<jira-site>/rest/api/3/issue/{issueIdOrKey}`.
- **Read Information:** Developer reviews all details in BUG-1, including:
    - Summary
    - Description (Steps to Reproduce, Expected Results, Actual Results)
    - Priority & Severity
    - Environment
    - Status & Resolution
    - Deployable package & Web URL
    - Test description
- **Identify Key Details:**
    - Prerequisites from "Steps to Reproduce".
    - Each individual step in "Steps to Reproduce".
    - Actual Results vs. Expected Results.
    - The UI repository belonging to the bug (from description).
    - URL of the buggy application.
    - Credentials (if any).

## 2. Manual Reproduction (Verification)
- **Attempt Reproduction:** Developer tries to run the "Steps to Reproduce" manually to evaluate reproducibility.
    - *Note for AI:* This would be done using a Playwright script.
- **Execution Steps:**
    1.  **Load URL:** Open the application URL in a browser.
    2.  **Identify Elements:** Map steps to UI elements. If exact text matches fail (e.g., "user name" label vs. input field), find the nearest logical form element.
    3.  **Login:** Log in to the portal if required.
    4.  **Execute Steps:** Follow the identified element interactions to execute all steps and observe the failure.
- **Observation & Data Collection:**
    - Take screenshots before and after each step.
    - Visually confirm the step was performed correctly.
    - Inspect and memorize the DOM structure of specific elements (especially the buggy area) before and after steps.
    - Inspect and memorize network calls (Headers, Request, Response, URL, Payload, Response Time).
    - Store/remember application script files from the Source panel.
    - Store/remember console output from the Console tab.
- **Outcome:**
    - **Not Reproducible:** If the defect cannot be reproduced after several attempts, comment on the bug: *"Defect not reproducible using given steps and information. Please provide more accurate steps and test data."* Then, exit the process.
    - **Reproducible:** If reproduced, comment on the bug: *"Defect reproducible using given steps and information. Working on defect fix."* Then, continue the process.
    - **Debug Planning:** Identify the nearest step definitions to add debug points where the issue occurs.

## 3. Codebase Analysis
- **Repository Access:** Go to the git repository mentioned in the bug ticket.
- **Source Code Review:**
    - Read source files and memorize functionality.
    - Identify internal libraries/node packages used.
    - Focus on packages of interest and memorize their functionality.
    - Understand the implementation of each component, its usage, the page it's used on, and DOM identifiers.

## 4. Automated Reproduction & Debugging (Live Environment)
- **Create Automation Script:** Write a Playwright script using "Steps to Reproduce" and data from the manual run (DOM, elements, actions).
- **Add Debug Points:** Insert debug points in the Playwright script near the steps where the failure occurs.
- **Execute & Monitor:**
    - Run the script and track results of each step, network calls, source code, and console logs in parallel.
    - When the script hits a debug point, inspect the state.
- **Browser-Side Debugging:**
    - Use previously memorized information (git repo, package files, execution memory) to identify locations for debug points in the browser's Source tab.
    - Use remote debug functions: Pause, Continue, Step Over/Into/Out, Run to Cursor, Variables View, Call Stack, Breakpoints.
    - *Note:* Distinguish between the Playwright script debugger and the Browser debugger.
- **Pinpoint Issue:** Use browser debug tools to isolate the problem.
- **Completion:** Once the issue is pinpointed, disable debug points and let the Playwright script finish.
- **Root Cause Analysis:** Formulate a root cause description based on the debug session.

## 5. Local Reproduction & Fix Implementation
- **Setup Local Environment:**
    - Use "Root Cause" info and stored HAR (network) calls.
    - Checkout the git code.
    - Install dependencies (e.g., `npm i`).
- **Mock API Layer:**
    - Set up an API service layer using stored HAR calls (e.g., using Express.js or a simple HAR server).
    - **Fix Local Mock Server:** Ignore dynamic/irrelevant API parameters that cause failures (Security Tokens, State IDs, Cache Busting) using Regex Matching, Pass-through Mocking, or Variable Injection.
- **Connect UI:** Configure the local UI application to communicate with the mock API service.
- **Execute Local Script:**
    - Run the Playwright script locally (modify URL and skip login if possible).
    - Run first without debug points to reproduce the issue.
    - Run again with debug points, using the actual (non-minified) source code in the browser.
- **Develop Fix:**
    - Identify the specific line of code causing the issue.
    - Determine a possible fix.
    - Apply the fix.
    - Re-execute the Playwright script in debug mode to verify.
    - Repeat this loop until fixed or a limit (e.g., 5 tries) is reached.

## 6. Finalization & Reporting
- **If Fixed:**
    - **Git Operations:** Checkout a new branch, commit changes, push to fork, and create a Pull Request (PR) with bug and fix details.
    - **Update Ticket:** Comment on the Jira ticket with:
        - Synopsis
        - Summary
        - Root Cause
        - Fix Provided
        - Notify the reporter to verify and close.
- **If Not Fixed (after max tries):**
    - **Update Ticket:** Comment on the Jira ticket with:
        - Synopsis
        - Summary
        - Root Cause
        - Explanation of why the fix failed.
    - **Escalation:** The process ends. Re-assignment to a more expert developer is handled by the Lead/PO/Scrum Master.

---
Analyzed and formatted by the agent: Agent: Github-Copilot, Model: Gemini 3 Pro(preview)
