# How a Human Developer Fixes a UI Bug: Complete Workflow

> **Analyzed and formatted by Agent: Github-Copilot, Model: Claude Sonnet 4.5**

## Overview

This document provides a comprehensive breakdown of the systematic process a developer follows when addressing UI bugs, from initial ticket assignment through resolution or escalation.

---

## Phase 1: Bug Ticket Access & Initial Assessment

### 1.1 Receiving the Bug
- Developer receives a Jira bug ticket (e.g., **BUG-1**)
- Accesses the bug via URL: `https://<jira-site>/browse/BUG-1`
  - **For AI agents**: Use MCP to access bug via REST API endpoint: `https://<jira-site>/rest/api/3/issue/{issueIdOrKey}`

### 1.2 Information Gathering
Developer reviews and extracts the following information from the Jira ticket:
- **Summary**: Brief description of the issue
- **Description**: Detailed information including:
  - Steps to Reproduce
  - Expected Results
  - Actual Results
- **Priority & Severity**: Impact assessment
- **Environment**: Testing environment details
- **Status & Resolution**: Current state
- **Deployable package**: Build/version information
- **Web URL**: Application URL
- **Test description**: Additional context
- **Credentials**: Access information (if applicable)

### 1.3 Key Details Identification
From the gathered information, developer identifies:
- **Prerequisites**: Setup requirements before reproducing
- **Each individual step** from "Steps to Reproduce"
- **Actual Results**: What currently happens
- **Expected Results**: What should happen
- **Repository**: UI codebase location
- **Application URL**: Where to test the bug
- **Credentials**: Login details (if needed)

---

## Phase 2: Manual Bug Reproduction & Verification

### 2.1 Initial Reproduction Attempt
- Developer manually executes "Steps to Reproduce"
  - **For AI agents**: Use Playwright script for automation
- Goal: Verify if the bug is reproducible

### 2.2 Execution Process

#### Step-by-Step Execution:
1. **Load URL**: Open application in browser
2. **Element Identification**: 
   - Locate UI elements based on step descriptions
   - If exact match not found (e.g., "user name" label vs. input field), find nearest logical element
3. **Authentication**: Log in if required
4. **Execute Reproduction Steps**: Follow each step sequentially
5. **Observe Failure**: Confirm the defect manifests as described

#### Data Collection During Reproduction:
- **Screenshots**: Capture before/after state of each step
- **Visual Verification**: Confirm correct step execution using developer judgment
- **DOM Inspection**: 
  - Analyze and memorize DOM structure of affected elements
  - Note changes before/after each step (especially in buggy areas)
- **Network Analysis**:
  - Monitor all network calls
  - Record: Headers, Request, Response, URL, Payload, Response Time
- **Source Files**: Store/remember application scripts from Sources panel
- **Console Output**: Capture and remember console logs
- **Debug Points**: Identify step locations for potential debugging

### 2.3 Reproducibility Decision

**If NOT Reproducible** (after multiple attempts):
- Add comment to Jira: *"Defect not reproducible using given steps and information. Please provide more accurate steps and test data details to reproduce the defect."*
- **Exit the bug fixing process**

**If Reproducible**:
- Add comment to Jira: *"Defect reproducible using given steps and information. Working on defect fix."*
- **Continue to next phase**

---

## Phase 3: Codebase Analysis

### 3.1 Repository Access
- Navigate to the Git repository mentioned in the bug ticket

### 3.2 Deep Code Analysis
Developer performs comprehensive analysis:
- **Source Files**: Read and memorize functionality of each file
- **Dependencies**: Identify internal libraries/node packages used in the application
- **Package of Interest**: Focus on specific packages related to the bug
- **Component Understanding**:
  - Implementation details of each component
  - Usage patterns and page associations
  - DOM identifiers and selectors
- **Package Internals**: Read source files of identified packages and memorize functionality

---

## Phase 4: Automated Debugging in Live Environment

### 4.1 Playwright Script Creation
- Create automation script using:
  - "Steps to Reproduce" from Jira
  - Previously gathered information (DOM structure, elements, actions)
- Add debug points near steps where failure occurs (as per Actual Results)

### 4.2 Script Execution with Parallel Monitoring
Developer triggers the automation script and simultaneously tracks:
- **Step Results**: Outcome of each executed step
- **Network Calls**: Real-time network activity
- **Source Code**: Script execution in Sources panel
- **Console Logs**: Console output in parallel

### 4.3 Dual-Level Debugging

#### Playwright Script Debug Points:
- When automation reaches a debug point, pause execution
- Inspect current state and memorized information from previous runs

#### Browser-Level Debug Points:
Using previously memorized information:
- Git repository knowledge
- Package file structures
- Previous execution memory
- Compiled script source from browser

Developer identifies patterns/strings to add breakpoints in Browser DevTools Source tab

#### Debug Functions Utilized:
- **Pause**: Stop execution at breakpoint
- **Continue/Resume**: Proceed to next breakpoint
- **Step Over**: Execute current line, move to next
- **Step Into**: Enter function calls
- **Step Out**: Exit current function
- **Run to Cursor**: Execute until selected line
- **Variables View**: Inspect variable values
- **Call Stack**: View execution path
- **Breakpoints**: Manage pause points

**Important Note**: Two separate debugging tools are in use:
1. **Playwright Script Debugger**: Controls test automation
2. **Browser DevTools Debugger**: Controls application runtime

Developer must distinguish between and appropriately use both tools.

### 4.4 Issue Pinpointing
- Use debug functions to isolate the problem
- Gather detailed information around the issue
- Disable all runtime debug points once issue is identified
- Allow Playwright script to complete execution

### 4.5 Root Cause Documentation
- Create detailed root cause description with gathered information
- Process findings for further analysis

---

## Phase 5: Local Environment Setup & Fix Development

### 5.1 Local Environment Preparation

#### Code Checkout:
- Clone/checkout the Git repository

#### Dependency Installation:
- Run dependency installation (typically `npm i`)

#### API Mock Layer Setup:
Using stored network (HAR) calls from Phase 4:
- Set up API service layer using Express.js or simple HAR server
- **Critical**: Configure mock server to ignore dynamic/irrelevant parameters that cause failures:
  - Security and Anti-Bot Tokens
  - Transactional & State IDs
  - Cache Busting & Pagination parameters

#### Mock Server Stabilization Strategies:
- **Regex Matching**: Pattern-based parameter handling
- **Pass-through Mocking**: Selective request forwarding
- **Variable Injection**: Dynamic value substitution
- Use tools: `express`, `har-express`, `cors`, `helmet` with minimal configuration

#### UI Configuration:
- Configure local UI application to communicate with mock API service

### 5.2 Local Reproduction

#### Modified Playwright Execution:
- Modify script for local execution:
  - Update URL to localhost
  - Adjust/skip login steps if possible (direct navigation to start page)

#### Initial Local Run:
- Execute Playwright script without debug points
- Confirm bug reproduces in local environment

#### Debug-Enabled Local Run:
- Execute with debug points enabled
- Use **actual (non-minified) source code** for browser debugging
- Add browser breakpoints for precise code inspection

### 5.3 Fix Development Loop

#### Iterative Debugging Process:
1. **Identify**: Use debug tools to pinpoint the exact line of code causing the issue
2. **Analyze**: Determine root cause and formulate possible fix
3. **Apply**: Implement the fix in source code
4. **Test**: Re-execute Playwright script in debug mode
5. **Verify**: Confirm fix resolves the issue
6. **Repeat**: Continue loop until fixed or max attempts reached (e.g., 5 tries)

---

## Phase 6: Version Control & Pull Request

### 6.1 If Fix Is Successful

#### Git Operations:
1. Checkout new branch in developer's fork
2. Add code changes to branch
3. Commit changes with descriptive message
4. Push code to fork branch
5. Create Pull Request (PR) with comprehensive details:
   - Bug reference (BUG-1)
   - Root cause explanation
   - Fix description
   - Testing performed

---

## Phase 7: Jira Ticket Update

### 7.1 If Fix Is Successful

#### Update Bug Ticket:
- Access the Jira ticket
- Add comment with:
  - **Synopsis**: Brief overview of resolution
  - **Summary**: Detailed explanation
  - **Root Cause**: Technical cause of the bug
  - **Fix Provided**: Description of implemented solution
- **Notify Reporter**: Tag reporter and request verification and closure

### 7.2 If Fix Fails (After Max Attempts)

#### Update Bug Ticket:
- Access the Jira ticket
- Add comment with:
  - **Synopsis**: Brief overview of investigation
  - **Summary**: Detailed explanation of efforts
  - **Root Cause**: Technical cause identified (if possible)
  - **Failure Reason**: Explanation of why fix could not be implemented

---

## Phase 8: Escalation (If Applicable)

### 8.1 When Fix Cannot Be Achieved
- Developer updates the ticket (as per Phase 7.2)
- Process ends at developer level

### 8.2 Escalation Process
- **Note**: Re-assignment to a more expert developer is handled by:
  - Team Lead
  - Product Owner (PO)
  - Scrum Master
- **Not performed by the original developer**

---

## Process Exit Points

The bug fixing process can terminate at several stages:

1. **Phase 2.3**: Bug is not reproducible → Exit with comment
2. **Phase 5.3**: Fix fails after maximum attempts → Exit with detailed comment
3. **Phase 6**: Successful fix and PR created → Normal completion
4. **Any Phase**: Critical blocker identified → Exit with escalation

---

## Key Principles

- **Systematic Approach**: Follow each phase methodically
- **Documentation**: Maintain detailed notes throughout
- **Verification**: Confirm each step before proceeding
- **Communication**: Keep stakeholders informed via Jira comments
- **Know When to Escalate**: Recognize limits and escalate appropriately

---

*This workflow ensures comprehensive bug investigation, reproducible fixes, and proper documentation for knowledge transfer and future reference.*
