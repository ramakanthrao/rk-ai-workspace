# How AI Should Work: Comprehensive AI Debugging Agent Architecture v3

> **Document Purpose**: Complete blueprint for an AI Debugging Agent that mirrors human developer workflows through a cognitive "Sense → Think → Act → Reflect" loop.
> 
> **Analyzed by**: GitHub Copilot (Claude Opus 4.5)  
> **Date**: January 1, 2026  
> **Based on**: ai-debugger implementation, how_human_fixes_the_bug_v0-v3.md documents

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Human Developer Workflow Analysis](#2-human-developer-workflow-analysis)
3. [AI Agent Architecture Philosophy](#3-ai-agent-architecture-philosophy)
4. [Core System Components](#4-core-system-components)
5. [The AI Sidecar Agent Deep Dive](#5-the-ai-sidecar-agent-deep-dive)
6. [Sensory-Brain-Action Framework](#6-sensory-brain-action-framework)
7. [Debug Mode Integration](#7-debug-mode-integration)
8. [Self-Healing Mechanisms](#8-self-healing-mechanisms)
9. [Knowledge Base and Learning](#9-knowledge-base-and-learning)
10. [MCP Server Architecture](#10-mcp-server-architecture)
11. [Complete Data Flow](#11-complete-data-flow)
12. [Implementation Roadmap](#12-implementation-roadmap)

---

## 1. Executive Summary

### 1.1 Vision

The AI Debugging Agent is an autonomous system that replicates the cognitive processes of a human developer fixing UI bugs. It operates as a **cognitive entity** with:

- **Perception**: Sensing failures through CDP instrumentation
- **Reasoning**: Analyzing root causes using LLM intelligence  
- **Action**: Generating and applying healing patches
- **Learning**: Storing fixes for continuous improvement

### 1.2 The AI Sidecar Agent: Central Nervous System

The **AISidecarAgent** is the most critical component, serving as the brain that:

| Role | Description |
|------|-------------|
| **Executing** | Runs test scripts via Playwright automation |
| **Updating** | Applies patches and code modifications in real-time |
| **Interpreting** | Parses error messages, stack traces, and DOM states |
| **Analyzing** | Uses LLM to determine root causes |
| **Debugging** | Sets breakpoints, captures call stacks, inspects variables |
| **Healing** | Generates and applies self-healing fixes |
| **Learning** | Stores successful fixes in knowledge base |

### 1.3 Core Principles

```
┌─────────────────────────────────────────────────────────────────┐
│                    COGNITIVE LOOP                               │
│                                                                 │
│     ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│     │  SENSE   │───▶│  THINK   │───▶│   ACT    │              │
│     │(Perceive)│    │ (Reason) │    │(Execute) │              │
│     └──────────┘    └──────────┘    └──────────┘              │
│           ▲                               │                    │
│           │         ┌──────────┐          │                    │
│           └─────────│ REFLECT  │◀─────────┘                    │
│                     │ (Learn)  │                               │
│                     └──────────┘                               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Human Developer Workflow Analysis

### 2.1 Complete 9-Phase Human Workflow

Based on analysis of `how_human_fixes_the_bug_v0-v3.md`, humans follow these phases:

#### Phase 1: Bug Ticket Reception
```
Human Action                          AI Equivalent
─────────────                         ─────────────
Receive JIRA notification      →      JIRAMCP webhook/polling
Access ticket URL              →      REST API: /rest/api/3/issue/{key}
Mental preparation             →      Context initialization
```

#### Phase 2: Information Extraction
```
Human Action                          AI Equivalent
─────────────                         ─────────────
Read Summary, Description      →      LLM-powered field extraction
Extract Steps to Reproduce     →      Natural language parsing
Note environment details       →      Configuration detection
Find credentials               →      Secure credential retrieval
```

#### Phase 3: Manual Bug Reproduction
```
Human Action                          AI Equivalent
─────────────                         ─────────────
Load URL in browser            →      Playwright page.goto()
Identify UI elements           →      CDP DOM inspection
Execute each step              →      Playwright actions
Take screenshots               →      page.screenshot()
Inspect DOM structure          →      CDP DOM.getDocument
Monitor network calls          →      CDP Network domain
Observe console output         →      CDP Runtime.consoleAPICalled
```

#### Phase 4: Reproducibility Decision
```
┌────────────────────────────────────────────────────────────────┐
│                    REPRODUCIBILITY CHECK                       │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│   After N attempts (default: 3)                                │
│                                                                │
│   ┌─────────────────┐         ┌─────────────────┐             │
│   │  REPRODUCIBLE   │         │ NOT REPRODUCIBLE │             │
│   └────────┬────────┘         └────────┬────────┘             │
│            │                           │                       │
│            ▼                           ▼                       │
│   Comment: "Defect            Comment: "Defect not             │
│   reproducible, working       reproducible, need               │
│   on fix"                     more details"                    │
│            │                           │                       │
│            ▼                           ▼                       │
│      CONTINUE                       EXIT                       │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

#### Phase 5: Codebase Analysis
```
Human Action                          AI Equivalent
─────────────                         ─────────────
Clone git repository           →      Git MCP server
Read source files              →      AST parsing, semantic search
Identify packages              →      Dependency graph analysis
Map DOM to source              →      Component-selector mapping
```

#### Phase 6: Automated Debugging (Live)
```
┌────────────────────────────────────────────────────────────────┐
│                   DUAL DEBUGGER SETUP                          │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────────────┐    ┌─────────────────────┐           │
│  │ PLAYWRIGHT DEBUGGER │    │  BROWSER DEVTOOLS   │           │
│  │ (Test Automation)   │    │ (Application Runtime)│           │
│  ├─────────────────────┤    ├─────────────────────┤           │
│  │ • Test step control │    │ • Debugger.pause    │           │
│  │ • Assertion checks  │    │ • Debugger.resume   │           │
│  │ • Screenshot capture│    │ • Debugger.stepOver │           │
│  │                     │    │ • Runtime.evaluate  │           │
│  │                     │    │ • DOM.getDocument   │           │
│  └─────────────────────┘    └─────────────────────┘           │
│            │                          │                        │
│            └──────────┬───────────────┘                        │
│                       ▼                                        │
│              ┌─────────────────┐                               │
│              │ AI SIDECAR AGENT│                               │
│              │  (Coordinator)  │                               │
│              └─────────────────┘                               │
│                                                                │
│  IMPORTANT: Developer distinguishes between both tools         │
│  and uses them appropriately. AI must do the same.            │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

#### Phase 7: Issue Pinpointing & Root Cause
```
Human Action                          AI Equivalent
─────────────                         ─────────────
Use debug tools to isolate     →      Multi-point breakpoint analysis
Gather information             →      Call stack comparison
Formulate root cause           →      LLM root cause synthesis
Document findings              →      Structured report generation
```

#### Phase 8: Local Environment Setup & Fix
```
Human Action                          AI Equivalent
─────────────                         ─────────────
Checkout git code              →      Git operations
Install dependencies           →      npm/pip install
Set up mock API (HAR)          →      HAR server with express
Apply fix                      →      Code patching
Verify with re-execution       →      Automated test rerun
Iterate (max 5 tries)          →      Fix-verify loop
```

#### Phase 9: Finalization & Reporting
```
Human Action                          AI Equivalent
─────────────                         ─────────────
Create branch, commit, push    →      Git MCP operations
Create Pull Request            →      GitHub/GitLab API
Update JIRA ticket             →      JIRA MCP update
Notify reporter                →      JIRA comment with @mention
```

### 2.2 Human-AI Cognitive Mapping

| Human Cognition | AI Implementation |
|-----------------|-------------------|
| **Eyes** (Vision) | CDP: Page.captureScreenshot, DOM.getDocument |
| **Ears** (Hearing) | CDP: Runtime.consoleAPICalled |
| **Working Memory** | Session state object, execution context |
| **Long-term Memory** | Knowledge Base (fixes.json) |
| **Pattern Recognition** | LLM failure pattern analysis |
| **Problem Solving** | LLM fix generation |
| **Hands** (Action) | Playwright automation, code patching |
| **Reflexes** | Immediate retry on timeout, screenshot on error |
| **Learning** | Fix storage with success rate tracking |

---

## 3. AI Agent Architecture Philosophy

### 3.1 Five-Layer Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 5: MEMORY (Knowledge Base)                                │
│ ─────────────────────────────────────────────────────────────── │
│ • Persistent fix storage (fixes.json)                           │
│ • Success rate tracking                                         │
│ • Pattern learning                                              │
│ • Cross-session knowledge                                       │
└─────────────────────────────────────────────────────────────────┘
                              ↑↓
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 4: REFLEX (Immediate Response)                            │
│ ─────────────────────────────────────────────────────────────── │
│ • reflex_retry() - Automatic retry on timeout                   │
│ • reflex_screenshot() - Capture on error                        │
│ • reflex_heal() - Apply known fix immediately                   │
└─────────────────────────────────────────────────────────────────┘
                              ↑↓
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 3: ACTION (Execution)                                     │
│ ─────────────────────────────────────────────────────────────── │
│ • act_navigate() - Page navigation                              │
│ • act_fill() - Input field population                           │
│ • act_click() - Element interaction                             │
│ • act_patch() - Apply code fix                                  │
│ • act_report() - Generate reports                               │
└─────────────────────────────────────────────────────────────────┘
                              ↑↓
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 2: BRAIN (Processing & Decision)                          │
│ ─────────────────────────────────────────────────────────────── │
│ • think_analyze() - LLM failure analysis                        │
│ • think_decide() - Strategy selection                           │
│ • think_plan() - Step sequencing                                │
│ • think_compare() - Call stack comparison                       │
│ • think_root_cause() - Root cause identification                │
└─────────────────────────────────────────────────────────────────┘
                              ↑↓
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 1: SENSORY (Input Collection)                             │
│ ─────────────────────────────────────────────────────────────── │
│ • sense_page() - Page state capture                             │
│ • sense_console() - Console log monitoring                      │
│ • sense_network() - Network call tracking                       │
│ • sense_dom() - DOM structure analysis                          │
│ • sense_exception() - Error detection                           │
│ • sense_debugger() - Breakpoint state                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Core System Components

### 4.1 System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        COMPLETE SYSTEM ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐     ┌─────────────────┐     ┌───────────────────────┐ │
│  │  JIRA MCP   │────▶│    Workflow     │────▶│  AI Script Generator  │ │
│  │   Server    │     │  Orchestrator   │     │    (LLM-powered)      │ │
│  └─────────────┘     └─────────────────┘     └───────────────────────┘ │
│                              │                          │               │
│                              ▼                          ▼               │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                     AI SIDECAR AGENT                             │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐ │  │
│  │  │ WebSocket  │  │    LLM     │  │   Tool     │  │ Breakpoint │ │  │
│  │  │  Server    │  │ Interface  │  │  Engine    │  │  Manager   │ │  │
│  │  └────────────┘  └────────────┘  └────────────┘  └────────────┘ │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐ │  │
│  │  │  Failure   │  │  Selector  │  │ Knowledge  │  │   Patch    │ │  │
│  │  │  Analyzer  │  │  Healing   │  │    Base    │  │ Generator  │ │  │
│  │  └────────────┘  └────────────┘  └────────────┘  └────────────┘ │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                              │                                          │
│                              ▼                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                       TEST RUNNER                                │  │
│  │  ┌────────────────┐  ┌────────────────┐  ┌────────────────────┐ │  │
│  │  │   Playwright   │  │      CDP       │  │  Patch Applicator  │ │  │
│  │  │    Engine      │  │    Session     │  │                    │ │  │
│  │  └────────────────┘  └────────────────┘  └────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                              │                                          │
│                              ▼                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                    TARGET APPLICATION                            │  │
│  │                    (Browser Instance)                            │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Component Responsibilities

#### A. JIRA MCP Server
- Fetch bug details via REST API
- Update ticket status and comments
- Manage workflow transitions
- Handle file attachments

#### B. Workflow Orchestrator
- Coordinate all components
- Manage 9-phase workflow state
- Handle phase transitions
- Track overall progress

#### C. AI Script Generator
- Parse natural language steps with LLM
- Generate executable Playwright code
- Add CDP instrumentation
- Include error handling

#### D. AI Sidecar Agent (CRITICAL)
- Central nervous system of entire architecture
- See Section 5 for deep dive

#### E. Test Runner
- Launch browser with CDP enabled
- Execute generated test scripts
- Capture failures with full context
- Apply patches from agent

#### F. Knowledge Base
- Persistent fix storage
- Success rate tracking
- Pattern-based fix lookup
- Continuous learning

---

## 5. The AI Sidecar Agent Deep Dive

### 5.1 Why the Sidecar Agent is Critical

The AISidecarAgent is the **brain** of the system. It performs ALL intelligent operations:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     AI SIDECAR AGENT RESPONSIBILITIES                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  EXECUTING                                                              │
│  ─────────                                                              │
│  • Triggers Playwright test execution                                   │
│  • Orchestrates multi-step test flows                                   │
│  • Manages test lifecycle (setup → run → teardown)                     │
│                                                                         │
│  UPDATING                                                               │
│  ────────                                                               │
│  • Applies code patches in real-time                                    │
│  • Modifies selectors dynamically                                       │
│  • Injects wait strategies and retries                                  │
│                                                                         │
│  INTERPRETING                                                           │
│  ────────────                                                           │
│  • Parses error messages and stack traces                               │
│  • Understands DOM state and element visibility                         │
│  • Decodes network responses and console output                         │
│                                                                         │
│  ANALYZING                                                              │
│  ─────────                                                              │
│  • Uses LLM to determine root causes                                    │
│  • Compares call stacks across breakpoints                              │
│  • Identifies failure patterns                                          │
│                                                                         │
│  DEBUGGING                                                              │
│  ─────────                                                              │
│  • Sets strategic breakpoints (5-point strategy)                        │
│  • Captures call stacks at each point                                   │
│  • Inspects variables and execution context                             │
│  • Uses CDP Debugger domain                                             │
│                                                                         │
│  HEALING                                                                │
│  ───────                                                                │
│  • Generates selector alternatives                                      │
│  • Creates wait/retry strategies                                        │
│  • Applies navigation fixes                                             │
│  • Self-heals failing tests                                             │
│                                                                         │
│  LEARNING                                                               │
│  ────────                                                               │
│  • Stores successful fixes in knowledge base                            │
│  • Tracks fix success rates                                             │
│  • Retrieves known fixes for similar errors                             │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Agent Processing Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                  AGENT MESSAGE PROCESSING FLOW                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 1: RECEIVE                                                 │
│ WebSocket receives failure message containing:                  │
│ • errorType, errorMessage                                       │
│ • jsStackFrames (up to 20 frames)                              │
│ • pageState (URL, DOM, elements)                               │
│ • executionContext                                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 2: CLASSIFY                                                │
│ Determine error type:                                           │
│ • SELECTOR_NOT_FOUND                                            │
│ • TIMEOUT_ERROR                                                 │
│ • NAVIGATION_ERROR                                              │
│ • ELEMENT_NOT_INTERACTABLE                                      │
│ • ASSERTION_ERROR                                               │
│ • NETWORK_ERROR                                                 │
│ • UNKNOWN_ERROR                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 3: ANALYZE (LLM)                                           │
│ Send context to LM Studio:                                      │
│ "You are an expert UI test debugging agent..."                  │
│                                                                 │
│ LLM returns:                                                    │
│ • Root cause (one sentence)                                     │
│ • Fix strategy (selector-healing|wait-strategy|retry|...)       │
│ • Recommended tools to invoke                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 4: EXECUTE TOOLS                                           │
│ Based on LLM decision, invoke tools:                            │
│ • analyze_failure → Structured analysis                         │
│ • generate_selector_healing_patch → Selector alternatives       │
│ • generate_wait_retry_patch → Retry logic                       │
│ • store_fix_in_knowledge_base → Persist fix                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 5: GENERATE PATCH                                          │
│ Create executable patch code for test runner                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 6: SEND PATCH                                              │
│ WebSocket sends: { command: 'patchScript', params: {...} }      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 7: TRACK & LEARN                                           │
│ • Log patch result                                              │
│ • Update success rate                                           │
│ • Store in knowledge base if successful                         │
└─────────────────────────────────────────────────────────────────┘
```

### 5.3 Agent Tool Definitions

```python
AGENT_TOOLS = [
    {
        "name": "analyze_failure",
        "description": "Analyze failure and provide root cause",
        "params": ["errorType", "errorMessage", "stackTrace", "pageState"]
    },
    {
        "name": "generate_selector_healing_patch",
        "description": "Generate selector healing with alternatives",
        "params": ["originalSelector", "alternatives"]
    },
    {
        "name": "generate_wait_retry_patch",
        "description": "Generate wait and retry logic",
        "params": ["action", "maxRetries", "delay"]
    },
    {
        "name": "generate_navigation_patch",
        "description": "Generate navigation retry with reload",
        "params": ["url"]
    },
    {
        "name": "store_fix_in_knowledge_base",
        "description": "Store learned fix for future use",
        "params": ["bugId", "originalIssue", "solution", "fixType"]
    }
]
```

---

## 6. Sensory-Brain-Action Framework

### 6.1 Framework Overview

Based on `how_to_implement_psudo_code_sample.md`, the AI operates in a cognitive loop:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SENSE → THINK → ACT → REFLECT                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐              │
│  │   SENSE     │     │    THINK    │     │     ACT     │              │
│  │  (Input)    │────▶│   (Brain)   │────▶│  (Output)   │              │
│  └─────────────┘     └─────────────┘     └─────────────┘              │
│        │                    │                    │                     │
│        ▼                    ▼                    ▼                     │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐              │
│  │ CDP Events  │     │ LLM Analysis│     │  Patches    │              │
│  │ Page State  │     │ Pattern     │     │  Actions    │              │
│  │ Console     │     │ Matching    │     │  Reports    │              │
│  │ Network     │     │ Decision    │     │             │              │
│  └─────────────┘     └─────────────┘     └─────────────┘              │
│                                                 │                      │
│                            ┌────────────────────┘                      │
│                            ▼                                           │
│                      ┌─────────────┐                                   │
│                      │   REFLECT   │                                   │
│                      │  (Learn)    │                                   │
│                      └─────────────┘                                   │
│                            │                                           │
│                            ▼                                           │
│                      ┌─────────────┐                                   │
│                      │ Knowledge   │                                   │
│                      │ Base Update │                                   │
│                      └─────────────┘                                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Sensory Layer Functions

```python
# === SENSORY LAYER (Inputs) ===

async def sense_page_state(page) -> PageState:
    """Capture complete page state (Vision - what human sees)."""
    return PageState(
        url=page.url,
        title=await page.title(),
        visible_elements=await count_visible_elements(page),
        error_messages=await find_error_messages(page),
        ready_state=await page.evaluate("document.readyState")
    )

async def sense_console_logs(cdp_client) -> List[ConsoleLog]:
    """Monitor console output (Hearing - what developer hears).
    Listens to: Runtime.consoleAPICalled
    """
    pass

async def sense_network_calls(cdp_client) -> List[NetworkCall]:
    """Track all network requests and responses.
    Listens to: Network.requestWillBeSent, Network.responseReceived
    """
    pass

async def sense_exceptions(cdp_client) -> List[Exception]:
    """Detect runtime JavaScript exceptions.
    Listens to: Runtime.exceptionThrown
    """
    pass

async def sense_debugger_state(cdp_client) -> DebuggerState:
    """Capture debugger paused state with call stack.
    Listens to: Debugger.paused
    """
    pass

async def sense_dom_structure(page, selector: str) -> DOMNode:
    """Analyze DOM structure around a specific element.
    Used for selector healing - finding alternatives.
    """
    pass
```

### 6.3 Brain Layer Functions

```python
# === BRAIN LAYER (Processing) ===

async def think_analyze_failure(error, page_state, stack_frames) -> FailureAnalysis:
    """Analyze failure using LLM and determine root cause.
    Human equivalent: 'Let me look at this error and figure out what went wrong...'
    """
    prompt = format_analysis_prompt(error, page_state, stack_frames)
    response = await llm.chat(prompt)
    return parse_analysis_response(response)

async def think_decide_strategy(analysis: FailureAnalysis) -> FixStrategy:
    """Decide which fix strategy to apply.
    Human equivalent: 'Based on what I found, I should try...'
    """
    if analysis.error_type == "SELECTOR_NOT_FOUND":
        return FixStrategy.SELECTOR_HEALING
    elif analysis.error_type == "TIMEOUT_ERROR":
        return FixStrategy.WAIT_STRATEGY
    elif analysis.error_type == "NAVIGATION_ERROR":
        return FixStrategy.NAVIGATION_RETRY
    else:
        return FixStrategy.LLM_GUIDED

async def think_compare_call_stacks(stacks: List[CallStack]) -> StackComparison:
    """Compare call stacks from multiple breakpoints.
    Human equivalent: 'Let me compare what's happening at each debug point...'
    """
    depths = [len(s.frames) for s in stacks]
    depth_variation = max(depths) - min(depths)
    async_detected = any("async" in f.function_name for s in stacks for f in s.frames)
    return StackComparison(
        depth_variation=depth_variation,
        async_operations=async_detected,
        divergence_point=find_divergence(stacks)
    )

async def think_generate_fix(strategy, context) -> FixCode:
    """Generate fix code based on strategy and context.
    Human equivalent: 'I'll write code to fix this by...'
    """
    pass
```

### 6.4 Action Layer Functions

```python
# === ACTION LAYER (Execution) ===

async def act_navigate(page, url: str) -> None:
    """Navigate browser to URL."""
    await page.goto(url, wait_until="networkidle")

async def act_fill_input(page, selector: str, value: str) -> None:
    """Fill an input field."""
    await page.fill(selector, value)

async def act_click_element(page, selector: str) -> None:
    """Click an element."""
    await page.click(selector)

async def act_apply_patch(websocket, patch: PatchCommand) -> None:
    """Send patch to test runner for application."""
    await websocket.send(json.dumps({
        "command": "patchScript",
        "params": {
            "code": patch.code,
            "fixType": patch.fix_type,
            "aiAssisted": True
        }
    }))

async def act_set_breakpoint(cdp_client, script_id: str, line: int) -> None:
    """Set a breakpoint in the target application."""
    await cdp_client.send("Debugger.setBreakpoint", {
        "location": {"scriptId": script_id, "lineNumber": line}
    })

async def act_report_result(jira_client, bug_id: str, result: FixResult) -> None:
    """Report fix result to JIRA."""
    comment = format_result_comment(result)
    await jira_client.add_comment(bug_id, comment)
```

### 6.5 Reflex Layer Functions

```python
# === REFLEX LAYER (Immediate Response) ===

async def reflex_retry_on_timeout(action, max_retries=3, delay=1.0):
    """Automatically retry an action on timeout.
    Human equivalent: Blinking when something comes at your eyes.
    """
    for attempt in range(max_retries):
        try:
            return await action()
        except TimeoutError:
            if attempt < max_retries - 1:
                await asyncio.sleep(delay * (attempt + 1))
            else:
                raise

async def reflex_screenshot_on_error(page, error) -> str:
    """Automatically take screenshot when error occurs.
    Human equivalent: Taking a mental snapshot when something unexpected happens.
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    path = f"screenshots/error_{timestamp}.png"
    await page.screenshot(path=path, full_page=True)
    return path

async def reflex_apply_known_fix(error, knowledge_base) -> Optional[FixCode]:
    """Immediately apply a known fix if one exists.
    Human equivalent: Remembering a previous solution to the same problem.
    """
    known_fix = knowledge_base.get_best_fix(
        error_type=error.type,
        selector=error.selector
    )
    if known_fix and known_fix.success_rate > 0.8:
        return known_fix.code
    return None
```

### 6.6 Memory/Reflection Layer Functions

```python
# === MEMORY LAYER (Learning) ===

def reflect_store_fix(fix: Fix) -> str:
    """Store a successful fix for future use.
    Human equivalent: Remembering how you solved a problem so you can do it again.
    """
    fix_id = f"FIX-{datetime.now().timestamp()}"
    fixes.append({
        "id": fix_id,
        "bugId": fix.bug_id,
        "type": fix.type,
        "solution": fix.solution,
        "successCount": 1,
        "failureCount": 0,
        "createdAt": datetime.now().isoformat()
    })
    save_fixes()
    return fix_id

def reflect_update_success_rate(fix_id: str, success: bool) -> None:
    """Update fix success rate based on application result.
    Human equivalent: Learning from feedback about whether your solution worked.
    """
    for fix in fixes:
        if fix["id"] == fix_id:
            if success:
                fix["successCount"] += 1
            else:
                fix["failureCount"] += 1
            fix["successRate"] = fix["successCount"] / (
                fix["successCount"] + fix["failureCount"]
            )
            break
    save_fixes()

def reflect_find_similar_fixes(error) -> List[Fix]:
    """Find fixes for similar errors.
    Human equivalent: Recalling past experiences with similar problems.
    """
    similar = []
    for fix in fixes:
        similarity = calculate_similarity(error, fix)
        if similarity > 0.7:
            similar.append((fix, similarity))
    return [f for f, s in sorted(similar, key=lambda x: -x[1])]
```

---

## 7. Debug Mode Integration

### 7.1 CDP Debug Functions Mapping

Based on `debug_mode_tools_referance.md`:

| Debug Tool | CDP Command | AI Use Case |
|------------|-------------|-------------|
| ▶️ Connect | CDP.attach | Initialize debug session |
| ⏯️ Continue/Resume | Debugger.resume | After inspection |
| ⏸️ Pause | Debugger.pause | Inspect state |
| ⏹️ Stop | CDP.detach | End session |
| 🔄 Restart | Page.reload | Reset state |
| ⏭️ Step Over | Debugger.stepOver | Line-by-line execution |
| ⏬ Step Into | Debugger.stepInto | Enter function |
| ⏪ Step Out | Debugger.stepOut | Exit function |
| ⏩ Run to Cursor | Debugger.continueToLocation | Skip to point |
| Variables View | Runtime.getProperties | Get variable values |
| Watch Expressions | Runtime.evaluate | Track expressions |
| Call Stack | Debugger.paused event | Stack frames |
| Breakpoints | Debugger.setBreakpoint | Set pause points |
| Add Breakpoint | Debugger.setBreakpoint | Dynamic debug |
| Remove Breakpoint | Debugger.removeBreakpoint | Clean up |
| Conditional BP | Debugger.setBreakpoint (condition) | Smart debugging |
| Exception BP | Debugger.setPauseOnExceptions | Catch errors |
| Debug Console | Runtime.evaluate | Eval expressions |

### 7.2 Multi-Point Breakpoint Strategy

The AI uses a 5-point breakpoint strategy around critical lines:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    MULTI-POINT BREAKPOINT ANALYSIS                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Critical Line: 47 (identified as failure point)                        │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐ │
│  │                                                                   │ │
│  │  Line 45: Pre-handler       ← Entry point analysis                │ │
│  │           Stack: [onClick, render]                                │ │
│  │           Frames: 2                                               │ │
│  │                                                                   │ │
│  │  Line 46: Validation start  ← Pre-processing check               │ │
│  │           Stack: [validateForm, onClick, render]                  │ │
│  │           Frames: 3                                               │ │
│  │                                                                   │ │
│  │  Line 47: Main handler      ← CRITICAL POINT                      │ │
│  │           Stack: [processForm, validateForm, onClick, render]     │ │
│  │           Frames: 4                                               │ │
│  │                                                                   │ │
│  │  Line 48: Post-validation   ← Post-processing check              │ │
│  │           Stack: [submitData, processForm, validateForm, ...]     │ │
│  │           Frames: 5                                               │ │
│  │                                                                   │ │
│  │  Line 49: Response handling ← Exit point analysis                 │ │
│  │           Stack: [handleResponse, submitData, ...]                │ │
│  │           Frames: 5                                               │ │
│  │                                                                   │ │
│  └───────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  Comparative Analysis:                                                  │
│  • Stack depth increases: 2 → 3 → 4 → 5 → 5                            │
│  • Async operation detected at line 48 (submitData)                    │
│  • State mutation between lines 46-47                                  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 8. Self-Healing Mechanisms

### 8.1 Selector Healing Engine

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SELECTOR HEALING ENGINE                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Original selector fails: input[name="email"] → Timeout                 │
│                                                                         │
│  STEP 1: Detect Failure                                                 │
│  ───────────────────────                                                │
│  • "Timeout waiting for selector"                                       │
│  • "Element not found"                                                  │
│                                                                         │
│  STEP 2: Analyze DOM                                                    │
│  ───────────────────                                                    │
│  • Capture surrounding DOM structure                                    │
│  • Find similar elements                                                │
│  • Extract all attributes                                               │
│                                                                         │
│  STEP 3: Rank Alternatives (Priority Order)                             │
│  ──────────────────────────────────────────                             │
│  1. ID:           #email-input                                          │
│  2. aria-label:   [aria-label="Email"]                                  │
│  3. placeholder:  [placeholder="Enter email"]                           │
│  4. name:         [name="userEmail"]                                    │
│  5. class:        .email-field                                          │
│  6. data-testid:  [data-testid="email"]                                 │
│  7. XPath:        //input[@type="email"]                                │
│  8. Text-based:   input:near(:text("Email"))                            │
│                                                                         │
│  STEP 4: Generate Healing Patch                                         │
│  ──────────────────────────────                                         │
│  const alternatives = ['#email', '[name="email"]', ...];                │
│  let element = null;                                                    │
│  for (const selector of alternatives) {                                 │
│    try {                                                                │
│      element = await page.$(selector);                                  │
│      if (element) break;                                                │
│    } catch (e) {}                                                       │
│  }                                                                      │
│  if (element) await element.click();                                    │
│                                                                         │
│  STEP 5: Store in Knowledge Base                                        │
│  ───────────────────────────────                                        │
│  {                                                                      │
│    "original": "input[name='email']",                                   │
│    "working": "#email-input",                                           │
│    "successRate": 1.0                                                   │
│  }                                                                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 8.2 Fix Strategies

| Strategy | When Used | Example |
|----------|-----------|---------|
| **selector-healing** | Element not found | Try alternative selectors |
| **wait-strategy** | Timeout errors | Add explicit waits |
| **navigation-retry** | Page load failures | Reload and retry |
| **retry** | Intermittent failures | Exponential backoff |
| **fallback** | Unknown errors | Generic error handling |

---

## 9. Knowledge Base and Learning

### 9.1 Fix Storage Structure

```json
{
  "fixes": [
    {
      "id": "FIX-1704067200.123",
      "bugId": "BUG-1234",
      "type": "selector-healing",
      "originalIssue": "Selector 'input[name=email]' not found",
      "solution": "Use '#email-input' instead",
      "code": "await page.click('#email-input')",
      "successCount": 15,
      "failureCount": 2,
      "successRate": 0.882,
      "createdAt": "2026-01-01T00:00:00Z",
      "lastUsed": "2026-01-01T12:00:00Z"
    }
  ]
}
```

### 9.2 Learning Algorithm

```python
def learn_from_result(fix_id: str, success: bool):
    """Update knowledge base based on fix result."""
    fix = knowledge_base.get(fix_id)
    
    if success:
        fix.success_count += 1
    else:
        fix.failure_count += 1
    
    # Recalculate success rate
    total = fix.success_count + fix.failure_count
    fix.success_rate = fix.success_count / total
    
    # Promote successful fixes
    if fix.success_rate > 0.9 and total > 10:
        fix.priority = "HIGH"
    
    # Demote failing fixes
    if fix.success_rate < 0.5 and total > 5:
        fix.priority = "LOW"
    
    knowledge_base.save(fix)
```

---

## 10. MCP Server Architecture

### 10.1 Required MCP Servers

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         MCP SERVERS                                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐        │
│  │    JIRA MCP     │  │    GIT MCP      │  │   BROWSER MCP   │        │
│  │                 │  │                 │  │                 │        │
│  │ • get_issue     │  │ • clone_repo    │  │ • navigate      │        │
│  │ • add_comment   │  │ • checkout      │  │ • click         │        │
│  │ • transition    │  │ • commit        │  │ • fill          │        │
│  │ • attach_file   │  │ • push          │  │ • screenshot    │        │
│  │ • search        │  │ • create_pr     │  │ • get_dom       │        │
│  │                 │  │ • get_diff      │  │ • evaluate      │        │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘        │
│                                                                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐        │
│  │  FILESYSTEM MCP │  │     LLM MCP     │  │  KNOWLEDGE MCP  │        │
│  │                 │  │                 │  │                 │        │
│  │ • read_file     │  │ • analyze       │  │ • get_fix       │        │
│  │ • write_file    │  │ • generate      │  │ • store_fix     │        │
│  │ • list_dir      │  │ • compare       │  │ • update_rate   │        │
│  │ • search        │  │ • summarize     │  │ • find_similar  │        │
│  │                 │  │                 │  │                 │        │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘        │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 10.2 MCP Communication Protocol

```python
# Example MCP server implementation (Python)
from mcp import MCPServer, tool

class JIRAMCPServer(MCPServer):
    
    @tool(description="Get issue details from JIRA")
    async def get_issue(self, issue_key: str) -> dict:
        """Fetch complete issue details."""
        response = await self.jira_client.get(
            f"/rest/api/3/issue/{issue_key}"
        )
        return response.json()
    
    @tool(description="Add comment to JIRA issue")
    async def add_comment(self, issue_key: str, comment: str) -> None:
        """Add comment to issue."""
        await self.jira_client.post(
            f"/rest/api/3/issue/{issue_key}/comment",
            json={"body": comment}
        )
    
    @tool(description="Transition issue status")
    async def transition_issue(self, issue_key: str, transition_id: str) -> None:
        """Transition issue to new status."""
        await self.jira_client.post(
            f"/rest/api/3/issue/{issue_key}/transitions",
            json={"transition": {"id": transition_id}}
        )
```

---

## 11. Complete Data Flow

### 11.1 End-to-End Bug Fix Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    END-TO-END BUG FIX DATA FLOW                         │
└─────────────────────────────────────────────────────────────────────────┘

  ┌─────────┐
  │  JIRA   │
  │  BUG    │
  └────┬────┘
       │ 1. Webhook/Poll
       ▼
  ┌─────────────┐
  │  JIRA MCP   │
  │   Server    │
  └──────┬──────┘
         │ 2. get_issue(BUG-1)
         ▼
  ┌─────────────────┐
  │    Workflow     │
  │  Orchestrator   │
  └────────┬────────┘
           │ 3. Extract info
           ▼
  ┌─────────────────┐      ┌─────────────────┐
  │   AI Script     │─────▶│    LLM MCP      │
  │   Generator     │      │    Server       │
  └────────┬────────┘      └─────────────────┘
           │ 4. Generate Playwright script
           ▼
  ┌─────────────────────────────────────────────────────────────────┐
  │                     AI SIDECAR AGENT                            │
  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
  │  │  WebSocket  │  │    LLM      │  │   Knowledge Base        │ │
  │  │   Server    │  │  Interface  │  │                         │ │
  │  └──────┬──────┘  └──────┬──────┘  └────────────┬────────────┘ │
  │         │                │                      │               │
  └─────────┼────────────────┼──────────────────────┼───────────────┘
            │ 5. Execute     │ 6. Analyze           │ 7. Check fixes
            ▼                ▼                      ▼
  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
  │   Test Runner   │  │   LM Studio     │  │   fixes.json    │
  │  (Playwright +  │  │   (Local LLM)   │  │                 │
  │      CDP)       │  │                 │  │                 │
  └────────┬────────┘  └─────────────────┘  └─────────────────┘
           │
           │ 8. CDP instrumentation
           ▼
  ┌─────────────────┐
  │    Browser      │
  │   Instance      │
  └────────┬────────┘
           │
           │ 9. Test result
           ▼
  ┌─────────────────┐
  │   SUCCESS?      │
  └────────┬────────┘
           │
     ┌─────┴─────┐
     │           │
    YES          NO
     │           │
     ▼           ▼
  ┌───────┐  ┌───────────────┐
  │ PR    │  │ Self-Heal     │
  │ + JIRA│  │ (Loop back    │
  │ Update│  │  to step 5)   │
  └───────┘  └───────────────┘
```

---

## 12. Implementation Roadmap

### 12.1 Phase 1: Core Infrastructure (Week 1-2)

- [ ] Set up Python project structure
- [ ] Implement WebSocket communication layer
- [ ] Create basic MCP server framework
- [ ] Integrate Playwright for browser automation

### 12.2 Phase 2: Sensory Layer (Week 3-4)

- [ ] Implement CDP event listeners
- [ ] Create page state capture
- [ ] Build console log monitoring
- [ ] Add network call tracking

### 12.3 Phase 3: Brain Layer (Week 5-6)

- [ ] Integrate LLM (LM Studio or OpenAI)
- [ ] Implement failure analysis
- [ ] Build strategy decision logic
- [ ] Create call stack comparison

### 12.4 Phase 4: Action Layer (Week 7-8)

- [ ] Build patch generation system
- [ ] Implement selector healing
- [ ] Create wait/retry strategies
- [ ] Add navigation fixes

### 12.5 Phase 5: Memory Layer (Week 9-10)

- [ ] Implement knowledge base storage
- [ ] Build fix success tracking
- [ ] Create pattern matching for similar errors
- [ ] Add learning algorithm

### 12.6 Phase 6: MCP Servers (Week 11-12)

- [ ] Build JIRA MCP server
- [ ] Create Git MCP server
- [ ] Implement Browser MCP server
- [ ] Add Filesystem MCP server

### 12.7 Phase 7: Integration & Testing (Week 13-14)

- [ ] End-to-end workflow testing
- [ ] Performance optimization
- [ ] Documentation
- [ ] Deployment

---

## Summary

This document provides a comprehensive blueprint for implementing an AI Debugging Agent that:

1. **Mirrors Human Workflow**: Follows the exact 9-phase process a human developer uses
2. **Uses Cognitive Architecture**: Sense → Think → Act → Reflect loop
3. **Centers on AI Sidecar Agent**: The critical component that orchestrates everything
4. **Leverages CDP**: Deep browser instrumentation for debugging
5. **Enables Self-Healing**: Automatic fix generation and application
6. **Learns Continuously**: Knowledge base grows with each fixed bug
7. **Integrates via MCP**: Model Context Protocol servers for external systems

The implementation should prioritize the **AI Sidecar Agent** as it handles executing, updating, interpreting, analyzing, debugging, healing, and learning - the core intelligence of the system.

---

*Document generated by GitHub Copilot (Claude Opus 4.5) based on analysis of ai-debugger implementation and how_human_fixes_the_bug documentation.*