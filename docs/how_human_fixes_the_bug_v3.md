# 🐛 How a Human Developer Fixes a UI Bug

> **Analyzed and formatted by Agent: GitHub Copilot, Model: Claude Opus 4.5**

---

## 📋 Table of Contents

1. [Bug Ticket Reception](#1-bug-ticket-reception)
2. [Information Extraction](#2-information-extraction)
3. [Manual Reproduction](#3-manual-reproduction)
4. [Codebase Analysis](#4-codebase-analysis)
5. [Automated Debugging (Live)](#5-automated-debugging-live)
6. [Local Environment Setup](#6-local-environment-setup)
7. [Fix Development & Testing](#7-fix-development--testing)
8. [Pull Request Creation](#8-pull-request-creation)
9. [Ticket Resolution](#9-ticket-resolution)
10. [Process Flow Diagram](#10-process-flow-diagram)

---

## 1. Bug Ticket Reception

### 1.1 Receive Bug Assignment
- Developer receives a Jira bug ticket (e.g., `BUG-1`)

### 1.2 Access the Ticket
- Navigate to: `https://<jira-site>/browse/BUG-1`

> 💡 **AI Implementation Note:**  
> Use MCP (Model Context Protocol) to access the bug via REST API:  
> `https://<jira-site>/rest/api/3/issue/{issueIdOrKey}`

---

## 2. Information Extraction

### 2.1 Read Ticket Details
Extract and understand the following fields:

| Field | Description |
|-------|-------------|
| **Summary** | Brief issue description |
| **Description** | Detailed context including reproduction steps |
| **Priority** | Business importance level |
| **Severity** | Technical impact level |
| **Environment** | Target platform/browser/OS |
| **Status** | Current workflow state |
| **Resolution** | Final outcome (when closed) |
| **Deployable Package** | Build/version info |
| **Web URL** | Application endpoint |
| **Test Description** | QA context |
| **Steps to Reproduce** | Exact actions to trigger bug |
| **Expected Results** | Correct behavior |
| **Actual Results** | Observed incorrect behavior |

### 2.2 Identify Key Components

From the ticket, identify:

- [ ] **Prerequisites** from Steps to Reproduce
- [ ] **Individual Steps** from Steps to Reproduce
- [ ] **Actual Results** (what happens)
- [ ] **Expected Results** (what should happen)
- [ ] **UI Repository** location
- [ ] **Application URL** for testing
- [ ] **Credentials** (if required)

---

## 3. Manual Reproduction

### 3.1 Initial Reproduction Attempt

Execute "Steps to Reproduce" manually to verify reproducibility.

> 💡 **AI Implementation Note:**  
> Use Playwright script for automated reproduction

### 3.2 Execution Steps

```
┌─────────────────────────────────────────────────────────────┐
│  1. Load URL in browser                                     │
│  2. Identify UI elements from step descriptions             │
│     └─ If exact match fails, find nearest form element      │
│        (e.g., "user name" label → adjacent input field)     │
│  3. Login to portal (if mentioned)                          │
│  4. Execute each step using element identification          │
│  5. Observe failure result                                  │
└─────────────────────────────────────────────────────────────┘
```

### 3.3 Data Collection During Reproduction

Capture and memorize:

| Category | Details to Capture |
|----------|-------------------|
| **Screenshots** | Before/after state of each element |
| **DOM Structure** | Element hierarchy, especially buggy areas |
| **Network Calls** | Headers, Request, Response, URL, Payload, Response Time |
| **Source Files** | Application scripts from Sources panel |
| **Console Output** | Logs, warnings, errors |

### 3.4 Reproducibility Decision

```
                    ┌──────────────────────┐
                    │  Complete Steps to   │
                    │      Reproduce       │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  Is Defect Present?  │
                    └──────────┬───────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
        ┌─────▼─────┐    ┌─────▼─────┐    ┌─────▼─────┐
        │    YES    │    │  PARTIAL  │    │    NO     │
        │Reproducible│   │  Retry    │    │Not Repro  │
        └─────┬─────┘    └─────┬─────┘    └─────┬─────┘
              │                │                │
              │         (After multiple        │
              │          attempts)             │
              │                │               │
    ┌─────────▼─────────┐     │     ┌─────────▼─────────┐
    │ Comment on JIRA:  │     │     │ Comment on JIRA:  │
    │ "Defect           │     │     │ "Defect not       │
    │  reproducible...  │     │     │  reproducible..." │
    │  working on fix"  │     │     │                   │
    └─────────┬─────────┘     │     └─────────┬─────────┘
              │               │               │
              ▼               │               ▼
         Continue to         │          EXIT PROCESS
         Phase 4             │     (Request more info)
                             │
                        (Retry Loop)
```

### 3.5 Identify Debug Points
- Locate the nearest step definitions where the issue manifests
- Mark potential debugging locations

---

## 4. Codebase Analysis

### 4.1 Repository Access
- Navigate to the Git repository mentioned in the bug ticket

### 4.2 Source Code Study

```
┌─────────────────────────────────────────────────────────────┐
│                    CODEBASE ANALYSIS                        │
├─────────────────────────────────────────────────────────────┤
│  📁 Read each source file                                   │
│     └─ Memorize functionality                               │
│                                                             │
│  📦 Identify internal libraries/node packages               │
│     └─ Focus on packages of interest                        │
│     └─ Memorize their functionality                         │
│                                                             │
│  🧩 Understand component implementation                     │
│     └─ Usage patterns                                       │
│     └─ Pages where used                                     │
│     └─ DOM identifiers                                      │
│                                                             │
│  📖 Read source files of key packages                       │
│     └─ Memorize functionality                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Automated Debugging (Live)

### 5.1 Create Playwright Automation Script
- Use "Steps to Reproduce" as foundation
- Incorporate collected data: DOM, elements, debug points, actions
- Add debug points near failing steps

### 5.2 Script Execution with Parallel Monitoring

Monitor simultaneously:
- ✅ Results of each step
- 🌐 Network calls
- 📜 Source code execution
- 📝 Console logs

### 5.3 Dual-Debug Environment

> ⚠️ **IMPORTANT:** Two debugging tools are used simultaneously:
> 1. **Playwright Script Debugger** - Controls test automation
> 2. **Browser DevTools Debugger** - Inspects running application

| Debug Function | Purpose |
|----------------|---------|
| **Pause** | Halt execution |
| **Continue/Resume** | Proceed to next breakpoint |
| **Step Over** | Execute line, skip into functions |
| **Step Into** | Enter function calls |
| **Step Out** | Exit current function |
| **Run to Cursor** | Execute until selected line |
| **Variables View** | Inspect variable states |
| **Call Stack** | View execution path |
| **Breakpoints** | Manage pause points |

### 5.4 Issue Identification Process

1. Use browser debug tools to pinpoint the problem
2. Gather detailed information around the issue
3. Once pinpointed, disable debug points
4. Let Playwright script complete execution
5. Document **Root Cause Description**

---

## 6. Local Environment Setup

### 6.1 Repository Setup

```bash
# Clone the repository
git clone <repo-url>
cd <project-folder>

# Install dependencies
npm install
```

### 6.2 Mock API Layer Configuration

Using stored HAR (HTTP Archive) calls:

```
┌─────────────────────────────────────────────────────────────┐
│              MOCK API SERVER SETUP                          │
├─────────────────────────────────────────────────────────────┤
│  Tools: express, har-express, cors, helmet                  │
├─────────────────────────────────────────────────────────────┤
│  Dynamic Parameters to IGNORE:                              │
│  ├─ Security and Anti-Bot Tokens                            │
│  ├─ Transactional & State IDs                               │
│  └─ Cache Busting & Pagination params                       │
├─────────────────────────────────────────────────────────────┤
│  Strategies for Parameter Handling:                         │
│  ├─ Regex Matching                                          │
│  ├─ Pass-through Mocking                                    │
│  └─ Variable Injection                                      │
└─────────────────────────────────────────────────────────────┘
```

### 6.3 Configure UI ↔ API Communication
- Point local UI application to mock API service

---

## 7. Fix Development & Testing

### 7.1 Local Reproduction

1. **Modify Playwright Script:**
   - Update URL to local endpoint
   - Skip/adjust login steps (directly navigate to start page)

2. **Initial Run (No Debug):**
   - Execute script without debug points
   - Confirm issue reproduces locally

3. **Debug Run (With Breakpoints):**
   - Enable Playwright debug points
   - Use **actual source code** (not minified) in browser
   - Add browser breakpoints for precise inspection

### 7.2 Iterative Fix Loop

```
┌─────────────────────────────────────────────────────────────┐
│                    FIX ITERATION LOOP                       │
│                    (Max 5 attempts)                         │
└─────────────────────────────────────────────────────────────┘
                             │
                             ▼
                ┌────────────────────────┐
                │  1. Identify problem   │
                │     line of code       │
                └───────────┬────────────┘
                            │
                            ▼
                ┌────────────────────────┐
                │  2. Formulate fix      │
                └───────────┬────────────┘
                            │
                            ▼
                ┌────────────────────────┐
                │  3. Apply fix          │
                └───────────┬────────────┘
                            │
                            ▼
                ┌────────────────────────┐
                │  4. Re-execute script  │
                │     in debug mode      │
                └───────────┬────────────┘
                            │
                            ▼
                ┌────────────────────────┐
                │  5. Issue resolved?    │
                └───────────┬────────────┘
                            │
              ┌─────────────┼─────────────┐
              │                           │
        ┌─────▼─────┐               ┌─────▼─────┐
        │    YES    │               │    NO     │
        └─────┬─────┘               └─────┬─────┘
              │                           │
              ▼                           │
         Proceed to                       │
         Phase 8                 (Increment attempt counter)
                                          │
                                          ▼
                               ┌──────────────────┐
                               │ Attempts >= 5?   │
                               └────────┬─────────┘
                                        │
                          ┌─────────────┼─────────────┐
                          │                           │
                    ┌─────▼─────┐               ┌─────▼─────┐
                    │    YES    │               │    NO     │
                    └─────┬─────┘               └─────┬─────┘
                          │                           │
                          ▼                           │
                    EXIT PROCESS              (Loop back to step 1)
                    (Update ticket,
                     escalate)
```

---

## 8. Pull Request Creation

### When Fix is Successful:

```bash
# Create new branch in fork
git checkout -b fix/BUG-1-description

# Stage and commit changes
git add .
git commit -m "fix(BUG-1): <descriptive message>"

# Push to fork
git push origin fix/BUG-1-description
```

### Pull Request Content:

- **Title:** `fix(BUG-1): Brief description`
- **Body:**
  - Bug reference and link
  - Root cause explanation
  - Fix description
  - Testing performed
  - Screenshots (if applicable)

---

## 9. Ticket Resolution

### 9.1 If Fix Successful ✅

Update Jira ticket with comment:
- **Synopsis:** Brief overview
- **Summary:** Detailed explanation
- **Root Cause:** Technical cause
- **Fix Provided:** Description of solution
- **Action:** Tag reporter, request verification and closure

### 9.2 If Fix Failed ❌

Update Jira ticket with comment:
- **Synopsis:** Brief overview
- **Summary:** Investigation details
- **Root Cause:** Technical cause (if identified)
- **Failure Reason:** Why fix could not be implemented

### 9.3 Escalation

> 📌 **Note:** Re-assignment to a more expert developer is performed by:
> - Team Lead
> - Product Owner (PO)
> - Scrum Master
>
> **NOT** by the original developer

---

## 10. Process Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        UI BUG FIX WORKFLOW                               │
└──────────────────────────────────────────────────────────────────────────┘

    ┌───────────┐
    │  START    │
    └─────┬─────┘
          │
          ▼
    ┌───────────────┐
    │ 1. Receive    │
    │    Bug Ticket │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐
    │ 2. Extract    │
    │    Info       │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐         ┌─────────────────┐
    │ 3. Manual     │────────►│ Not Reproducible│──────► EXIT
    │    Reproduce  │   NO    │ Comment & Exit  │       (Request Info)
    └───────┬───────┘         └─────────────────┘
            │ YES
            ▼
    ┌───────────────┐
    │ 4. Analyze    │
    │    Codebase   │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐
    │ 5. Automated  │
    │    Debug      │
    │    (Live)     │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐
    │ 6. Setup      │
    │    Local Env  │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐         ┌─────────────────┐
    │ 7. Fix Dev    │────────►│ Max Attempts    │
    │    & Test     │  FAIL   │ Reached         │
    └───────┬───────┘         └────────┬────────┘
            │ SUCCESS                  │
            ▼                          ▼
    ┌───────────────┐         ┌─────────────────┐
    │ 8. Create     │         │ 9b. Update      │
    │    PR         │         │     Ticket      │
    └───────┬───────┘         │     (Failed)    │
            │                 └────────┬────────┘
            ▼                          │
    ┌───────────────┐                  │
    │ 9a. Update    │                  │
    │     Ticket    │                  │
    │     (Success) │                  │
    └───────┬───────┘                  │
            │                          │
            ▼                          ▼
    ┌───────────────┐         ┌─────────────────┐
    │     END       │         │   ESCALATE      │
    │   (Resolved)  │         │   (Lead/PO/SM)  │
    └───────────────┘         └─────────────────┘
```

---

## Summary Checklist

- [ ] Bug ticket accessed and understood
- [ ] Key information extracted
- [ ] Bug manually reproduced and verified
- [ ] Codebase analyzed and understood
- [ ] Playwright script created with debug points
- [ ] Live debugging completed
- [ ] Local environment set up with mock API
- [ ] Issue pinpointed in source code
- [ ] Fix implemented and tested
- [ ] Pull request created with proper documentation
- [ ] Jira ticket updated with resolution details

---

*This document provides a comprehensive guide for systematic UI bug resolution, ensuring consistency and thoroughness in the debugging process.*
