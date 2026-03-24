# How AI Should Work: Comprehensive AI Debugging Agent Architecture v3

> **Document Purpose**: This document provides a complete understanding of how an AI debugging agent should operate, mirroring human developer workflows while leveraging AI capabilities for intelligent automation.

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
12. [Implementation Strategy](#12-implementation-strategy)

---

## 1. Executive Summary

### 1.1 Vision

The AI Debugging Agent is an autonomous system that replicates and enhances the complete human developer bug-fixing workflow. It operates as a **cognitive loop** that:

- **Perceives** failures through CDP instrumentation and browser state analysis
- **Reasons** about root causes using LLM intelligence
- **Acts** by generating and applying healing patches
- **Reflects** by storing learned fixes for continuous improvement

### 1.2 Core Principles

| Principle | Description |
|-----------|-------------|
| **Human-Mirroring** | Every AI action corresponds to a human developer action |
| **Layered Architecture** | Sensory → Brain → Action → Reflex → Memory |
| **Self-Healing** | Autonomous fix generation and application |
| **Continuous Learning** | Knowledge base grows with each fixed bug |
| **Minimal Human Intervention** | Agent handles complete workflow autonomously |

### 1.3 Key Innovation: The AI Sidecar Agent

The AI Sidecar Agent (AISidecarAgent) serves as the **central nervous system** of the debugging architecture:

```
┌─────────────────────────────────────────────────────────────────┐
│                    AI SIDECAR AGENT                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐│
│  │ Perceive │→ │ Analyze  │→ │  Decide  │→ │ Execute & Learn  ││
│  │ (Sense)  │  │ (Brain)  │  │ (Brain)  │  │ (Act + Reflect)  ││
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘│
│        ↑                                            │           │
│        └────────────── Feedback Loop ───────────────┘           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Human Developer Workflow Analysis

### 2.1 Complete Human Workflow (9 Phases)

Based on analysis of the how_human_fixes_the_bug documents, a human developer follows these phases:

#### Phase 1: Bug Ticket Reception & Access
```
Human Action:
├── Receive JIRA bug notification (e.g., BUG-1)
├── Access via URL: https://<jira-site>/browse/BUG-1
└── Mental preparation for debugging session

AI Equivalent:
├── JIRAMCP connection (REST API: /rest/api/3/issue/{issueIdOrKey})
├── Automatic ticket parsing and extraction
└── Context initialization and memory setup
```

#### Phase 2: Information Extraction & Analysis
```
Human Action:
├── Read Summary, Description, Priority, Severity
├── Extract Steps to Reproduce
├── Identify Expected vs Actual Results
├── Note environment details
└── Find repository URL and credentials

AI Equivalent:
├── LLM-powered structured extraction
├── Step parsing with semantic understanding
├── Environment configuration detection
└── Credential secure storage and retrieval
```

#### Phase 3: Manual Bug Reproduction
```
Human Action:
├── Load URL in browser
├── Identify UI elements from step descriptions
├── Execute each step manually
├── Take screenshots before/after each step
├── Inspect DOM structure of affected elements
├── Monitor network calls (headers, request, response)
├── Observe console output
├── Determine if bug is reproducible

AI Equivalent:
├── Playwright browser automation
├── CDP instrumentation for deep monitoring
├── Automatic screenshot capture
├── DOM state serialization
├── HAR file generation for network calls
├── Console log aggregation
└── Reproducibility verification with retry logic
```

#### Phase 4: Reproducibility Decision Point
```
Human Action:
├── IF NOT reproducible after N attempts:
│   └── Comment: "Defect not reproducible, need more details"
│   └── EXIT process
├── IF reproducible:
│   └── Comment: "Defect reproducible, working on fix"
│   └── CONTINUE to next phase

AI Equivalent:
├── Configurable retry count (default: 3)
├── Automatic JIRA comment generation
├── Status transition via API
└── Workflow branching logic
```

#### Phase 5: Codebase Analysis
```
Human Action:
├── Clone/access git repository
├── Read and memorize source files
├── Identify internal libraries and packages
├── Understand component implementations
├── Map DOM identifiers to source code
└── Identify debug point locations

AI Equivalent:
├── Git repository cloning
├── AST-based code analysis
├── Dependency graph construction
├── Component-to-selector mapping
├── LLM-powered code understanding
└── Strategic breakpoint identification
```

#### Phase 6: Automated Debugging (Live Environment)
```
Human Action:
├── Create Playwright automation script
├── Add debug points to script
├── Execute with parallel monitoring:
│   ├── Step results
│   ├── Network calls
│   ├── Source code execution
│   └── Console logs
├── Use DUAL debugging tools:
│   ├── Playwright debugger (test automation)
│   └── Browser DevTools (application runtime)
├── Debug functions used:
│   ├── Pause, Continue, Resume
│   ├── Step Over, Step Into, Step Out
│   ├── Variables View, Call Stack
│   └── Breakpoints management

AI Equivalent:
├── Dynamic Playwright script generation
├── CDP Debugger domain integration
├── Multi-stream monitoring:
│   ├── Runtime.consoleAPICalled
│   ├── Network.requestWillBeSent/responseReceived
│   ├── Debugger.paused
│   └── Runtime.exceptionThrown
├── Automated breakpoint management
└── Call stack analysis and comparison
```

#### Phase 7: Issue Pinpointing & Root Cause
```
Human Action:
├── Use debug tools to isolate problem
├── Gather information around issue
├── Formulate root cause description
├── Document findings

AI Equivalent:
├── Multi-point breakpoint analysis (5 strategic points)
├── Call stack comparison across breakpoints
├── Pattern detection (depth variations, async ops)
├── LLM-powered root cause synthesis
└── Structured documentation generation
```

#### Phase 8: Local Environment Setup & Fix Development
```
Human Action:
├── Checkout git code locally
├── Install dependencies (npm install)
├── Set up mock API layer using HAR files
├── Configure UI to use mock APIs
├── Execute Playwright locally:
│   ├── First run: reproduce without debug
│   ├── Second run: with breakpoints, use real source
├── Identify fix in source code
├── Apply fix
├── Verify with re-execution
├── Iterate until fixed or max retries

AI Equivalent:
├── Automated git operations
├── Dependency installation
├── HAR-based mock server generation
├── Dynamic API routing configuration
├── Iterative fix-verify loop
├── LLM-guided fix suggestions
└── Success verification
```

#### Phase 9: Finalization & Reporting
```
Human Action:
├── IF FIXED:
│   ├── Create new branch
│   ├── Commit changes
│   ├── Push to remote
│   ├── Create Pull Request
│   └── Update JIRA with synopsis, summary, root cause, fix
├── IF NOT FIXED:
│   ├── Update JIRA with findings
│   └── Escalate to senior developer

AI Equivalent:
├── Automated git workflow
├── PR creation with structured description
├── JIRA update via API
├── Success/failure reporting
└── Escalation routing
```

### 2.2 Cognitive Mapping: Human → AI

| Human Cognition | AI Implementation |
|-----------------|-------------------|
| **Eyes (Vision)** | CDP Page state, Screenshots, DOM inspection |
| **Ears (Hearing)** | Console log monitoring, WebSocket messages |
| **Memory (Short-term)** | Execution context, Current session state |
| **Memory (Long-term)** | Knowledge Base, Fixes database |
| **Reasoning (Brain)** | LLM analysis, Pattern matching |
| **Hands (Action)** | Playwright automation, Code patching |
| **Reflexes** | Immediate error handling, Retry logic |
| **Learning** | Fix storage, Success rate tracking |

---

## 3. AI Agent Architecture Philosophy

### 3.1 The Human-Analog Model

The AI agent architecture mirrors human cognitive processes:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         HUMAN-AI COGNITIVE MAP                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  HUMAN                                    AI AGENT                      │
│  ─────                                    ────────                      │
│                                                                         │
│  Eyes (see page)          ───────→      CDP: Page.captureScreenshot    │
│  Eyes (read DOM)          ───────→      CDP: DOM.getDocument           │
│  Ears (console)           ───────→      CDP: Runtime.consoleAPICalled  │
│  Touch (interact)         ───────→      Playwright: click, fill, type  │
│                                                                         │
│  Working Memory           ───────→      Session State Object            │
│  Long-term Memory         ───────→      Knowledge Base (fixes.json)     │
│                                                                         │
│  Pattern Recognition      ───────→      LLM: Analyze failure patterns   │
│  Problem Solving          ───────→      LLM: Generate fix strategies    │
│  Decision Making          ───────→      LLM: Select best approach       │
│                                                                         │
│  Reflexes                 ───────→      Immediate retry on timeout      │
│  Learning                 ───────→      Store successful fixes          │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Layered Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 5: MEMORY (Knowledge Base)                                │
│ ─────────────────────────────────────────────────────────────── │
│ • Persistent storage of fixes                                   │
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
│ • reflex_log() - Log unexpected states                          │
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

### 4.1 Component Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SYSTEM ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────────────────┐   │
│  │   JIRAMCP   │────▶│  Workflow   │────▶│    AI Script Generator   │   │
│  │   Server    │     │  Orchestrator│     │   (LLM-powered)         │   │
│  └─────────────┘     └─────────────┘     └─────────────────────────┘   │
│                             │                        │                  │
│                             ▼                        ▼                  │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    AI SIDECAR AGENT                             │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │   │
│  │  │  WebSocket  │  │     LLM     │  │   Tool Execution        │ │   │
│  │  │   Server    │  │  Interface  │  │   Engine                │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────┘ │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │   │
│  │  │ Breakpoint  │  │  Failure    │  │   Knowledge Base        │ │   │
│  │  │  Manager    │  │  Analyzer   │  │   Manager               │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                             │                                           │
│                             ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                       TEST RUNNER                               │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │   │
│  │  │  Playwright │  │     CDP     │  │   Patch Applicator      │ │   │
│  │  │   Engine    │  │  Session    │  │                         │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                             │                                           │
│                             ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    TARGET APPLICATION                           │   │
│  │                    (Browser Instance)                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Component Responsibilities

#### A. JIRAMCP Server
```python
class JIRAMCPServer:
    """
    Model Context Protocol server for JIRA integration.
    
    Responsibilities:
    - Fetch bug details from JIRA
    - Update ticket status and comments
    - Manage transitions
    - Handle attachments
    """
    
    def get_issue(self, issue_key: str) -> dict:
        """Fetch complete issue details."""
        
    def add_comment(self, issue_key: str, comment: str) -> None:
        """Add comment to issue."""
        
    def transition_issue(self, issue_key: str, transition: str) -> None:
        """Transition issue status."""
        
    def attach_file(self, issue_key: str, file_path: str) -> None:
        """Attach file to issue."""
```

#### B. Workflow Orchestrator
```python
class WorkflowOrchestrator:
    """
    Manages the complete bug-fixing workflow.
    
    Responsibilities:
    - Coordinate all components
    - Manage workflow state
    - Handle phase transitions
    - Track progress
    """
    
    async def process_bug(self, bug_id: str) -> WorkflowResult:
        """Execute complete bug-fixing workflow."""
        
    async def _phase_1_fetch_bug(self) -> BugDetails:
        """Phase 1: Fetch bug from JIRA."""
        
    async def _phase_2_analyze_bug(self) -> AnalyzedBug:
        """Phase 2: Analyze bug with LLM."""
        
    async def _phase_3_reproduce_bug(self) -> ReproductionResult:
        """Phase 3: Attempt bug reproduction."""
        
    # ... phases 4-9
```

#### C. AI Script Generator
```python
class AIScriptGenerator:
    """
    LLM-powered Playwright script generation.
    
    Responsibilities:
    - Parse natural language steps
    - Generate executable Playwright code
    - Add CDP instrumentation
    - Include error handling
    """
    
    async def generate_script(self, analyzed_bug: AnalyzedBug) -> str:
        """Generate complete Playwright test script."""
        
    async def _analyze_steps_with_llm(self, steps: List[str]) -> List[ParsedStep]:
        """Use LLM to understand reproduction steps."""
        
    async def _generate_selectors(self, step: ParsedStep) -> List[str]:
        """Generate robust selectors for elements."""
```

#### D. AI Sidecar Agent (Central Component)
```python
class AISidecarAgent:
    """
    Central nervous system of the debugging architecture.
    
    This is the MOST CRITICAL component that:
    - Receives failure data from test runner
    - Analyzes failures with LLM
    - Generates healing patches
    - Manages breakpoints
    - Stores learned fixes
    - Coordinates all debugging activities
    """
    
    # See Section 5 for complete deep dive
```

#### E. Test Runner
```python
class TestRunner:
    """
    Executes Playwright tests with CDP instrumentation.
    
    Responsibilities:
    - Launch browser with CDP enabled
    - Execute generated test scripts
    - Capture failures with full context
    - Apply patches from agent
    - Report results
    """
    
    async def run_test(self, script: str, bug_id: str) -> TestResult:
        """Execute test and return results."""
        
    async def _setup_cdp_listeners(self) -> None:
        """Set up CDP event listeners."""
        
    async def _apply_patch(self, patch: PatchCommand) -> None:
        """Apply healing patch during execution."""
```

#### F. Knowledge Base
```python
class KnowledgeBase:
    """
    Persistent storage for learned fixes.
    
    Responsibilities:
    - Store successful fixes
    - Track fix success rates
    - Enable pattern-based fix lookup
    - Support continuous learning
    """
    
    def add_fix(self, fix: Fix) -> str:
        """Store a new fix."""
        
    def find_fixes_for_selector(self, selector: str) -> List[Fix]:
        """Find fixes that may apply to a selector."""
        
    def get_best_fix(self, error_type: str, context: dict) -> Optional[Fix]:
        """Get best fix based on success rate and context."""
```

---

## 5. The AI Sidecar Agent Deep Dive

### 5.1 Why the Sidecar Agent is Critical

The AI Sidecar Agent is the **brain** of the system. It:

1. **Interprets** all failure data
2. **Analyzes** root causes with LLM
3. **Decides** which healing strategy to use
4. **Generates** appropriate patches
5. **Learns** from successful fixes
6. **Orchestrates** debugging sessions

### 5.2 Complete Agent Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         AI SIDECAR AGENT                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    COMMUNICATION LAYER                                │ │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐       │ │
│  │  │   WebSocket     │  │   HTTP/REST     │  │   Event Bus     │       │ │
│  │  │   Server        │  │   Endpoints     │  │   (Internal)    │       │ │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘       │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    MESSAGE ROUTER                                     │ │
│  │  Routes messages to appropriate handlers based on type:               │ │
│  │  • failureAnalysis → FailureAnalyzer                                 │ │
│  │  • debugPause → BreakpointManager                                    │ │
│  │  • consoleLog → LogAggregator                                        │ │
│  │  • exception → ExceptionHandler                                      │ │
│  │  • testComplete → ResultProcessor                                    │ │
│  │  • patchApplied → PatchTracker                                       │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    ANALYSIS ENGINE                                    │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                   LLM INTERFACE                                 │ │ │
│  │  │  • LM Studio integration (OpenAI-compatible API)                │ │ │
│  │  │  • Prompt engineering for failure analysis                      │ │ │
│  │  │  • Response parsing and validation                              │ │ │
│  │  │  • Conversation history for context                             │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                   TOOL DEFINITIONS                              │ │ │
│  │  │  1. analyze_failure - Root cause analysis                       │ │ │
│  │  │  2. generate_selector_healing_patch - Fix broken selectors      │ │ │
│  │  │  3. generate_wait_retry_patch - Add waits/retries               │ │ │
│  │  │  4. generate_navigation_patch - Fix navigation issues           │ │ │
│  │  │  5. store_fix_in_knowledge_base - Persist learned fixes         │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    DEBUGGING ENGINE                                   │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 BREAKPOINT MANAGER                              │ │ │
│  │  │  • Multi-point breakpoint strategy (5 points around target)     │ │ │
│  │  │  • Call stack capture at each point                             │ │ │
│  │  │  • Comparative analysis across points                           │ │ │
│  │  │  • Execution path tracking                                      │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 CALL STACK ANALYZER                             │ │ │
│  │  │  • Stack depth variation detection                              │ │ │
│  │  │  • Function sequence analysis                                   │ │ │
│  │  │  • Async operation pattern recognition                          │ │ │
│  │  │  • State mutation point identification                          │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    HEALING ENGINE                                     │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 SELECTOR HEALING                                │ │ │
│  │  │  • DOM attribute ranking (ID > aria-label > placeholder > ...)  │ │ │
│  │  │  • Alternative selector generation                              │ │ │
│  │  │  • XPath fallback strategies                                    │ │ │
│  │  │  • Text-based selector creation                                 │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 FIX STRATEGIES                                  │ │ │
│  │  │  • selector-healing: Try alternative selectors                  │ │ │
│  │  │  • wait-strategy: Add explicit waits                            │ │ │
│  │  │  • navigation-retry: Reload and retry                           │ │ │
│  │  │  • retry: Exponential backoff retry                             │ │ │
│  │  │  • fallback: Pattern-based generic fix                          │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    KNOWLEDGE LAYER                                    │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 FIX DATABASE                                    │ │ │
│  │  │  • Persistent JSON storage                                      │ │ │
│  │  │  • Fix metadata (type, selector, success rate)                  │ │ │
│  │  │  • Usage tracking                                               │ │ │
│  │  │  • Export/import capabilities                                   │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 PATTERN MATCHER                                 │ │ │
│  │  │  • Error pattern recognition                                    │ │ │
│  │  │  • Similar failure grouping                                     │ │ │
│  │  │  • Fix recommendation based on history                          │ │ │
│  │  │  • Success prediction                                           │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.3 Agent Processing Flow

```
                    ┌─────────────────┐
                    │  Test Runner    │
                    │  Sends Failure  │
                    └────────┬────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 1: RECEIVE                              │
│  WebSocket server receives failure analysis message             │
│  Message contains:                                              │
│  • errorType, errorMessage                                      │
│  • jsStackFrames (up to 20 frames)                             │
│  • pageState (URL, DOM, elements)                              │
│  • executionContext                                             │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 2: CLASSIFY                             │
│  Determine error type:                                          │
│  • SELECTOR_NOT_FOUND                                           │
│  • TIMEOUT_ERROR                                                │
│  • NAVIGATION_ERROR                                             │
│  • SYNTAX_ERROR                                                 │
│  • ELEMENT_NOT_INTERACTABLE                                     │
│  • ASSERTION_ERROR                                              │
│  • NETWORK_ERROR                                                │
│  • UNKNOWN_ERROR                                                │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 3: ANALYZE (LLM)                        │
│  Send context to LM Studio:                                     │
│  "You are an expert UI test debugging agent..."                 │
│                                                                 │
│  LLM returns:                                                   │
│  • Root cause (one sentence)                                    │
│  • Fix strategy (selector-healing|wait-strategy|retry|...)      │
│  • Recommended tools to invoke                                  │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 4: EXECUTE TOOLS                        │
│  Based on LLM decision, invoke tools:                           │
│                                                                 │
│  analyze_failure:                                               │
│    → Returns structured analysis                                │
│                                                                 │
│  generate_selector_healing_patch:                               │
│    → Returns: { command: 'patchScript', params: { code, ... }}  │
│                                                                 │
│  generate_wait_retry_patch:                                     │
│    → Returns retry logic with configurable attempts             │
│                                                                 │
│  store_fix_in_knowledge_base:                                   │
│    → Persists fix for future use                                │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 5: GENERATE PATCH                       │
│  Create executable patch code:                                  │
│                                                                 │
│  Selector Healing Example:                                      │
│  const alternatives = ['#email', '[name="email"]', ...];        │
│  let element = null;                                            │
│  for (const selector of alternatives) {                         │
│    try { element = await page.$(selector); if (element) break; }│
│    catch (e) {}                                                 │
│  }                                                              │
│  if (element) await element.click();                            │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 6: SEND PATCH                           │
│  Send patch command to test runner via WebSocket:               │
│  {                                                              │
│    command: 'patchScript',                                      │
│    params: {                                                    │
│      code: '...',                                               │
│      fixType: 'selector-healing',                               │
│      aiAssisted: true                                           │
│    }                                                            │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 7: TRACK & LEARN                        │
│  • Log patch application result                                 │
│  • Update fix success rate                                      │
│  • Store in knowledge base if successful                        │
│  • Update conversation history for LLM context                  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.4 Agent Tools Definition

```python
class AgentTools:
    """Tools available to the LLM for decision making."""
    
    TOOLS = [
        {
            "name": "analyze_failure",
            "description": "Analyze failure and provide root cause",
            "params": {
                "errorType": "string",
                "errorMessage": "string",
                "stackTrace": "string",
                "pageState": "object"
            }
        },
        {
            "name": "generate_selector_healing_patch",
            "description": "Generate selector healing patch with alternatives",
            "params": {
                "originalSelector": "string",
                "alternatives": "array"
            }
        },
        {
            "name": "generate_wait_retry_patch",
            "description": "Generate wait and retry logic",
            "params": {
                "action": "string",
                "maxRetries": "number",
                "delay": "number"
            }
        },
        {
            "name": "generate_navigation_patch",
            "description": "Generate navigation retry with reload",
            "params": {
                "url": "string"
            }
        },
        {
            "name": "store_fix_in_knowledge_base",
            "description": "Store learned fix for future use",
            "params": {
                "bugId": "string",
                "originalIssue": "string",
                "solution": "string",
                "fixType": "string"
            }
        }
    ]
```

---

## 6. Sensory-Brain-Action Framework

### 6.1 Framework Overview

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
│        │                    │                    │                     │
│        ▼                    ▼                    ▼                     │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐              │
│  │ CDP Events  │     │ LLM Analysis│     │  Patches    │              │
│  │ Page State  │     │ Pattern     │     │  Actions    │              │
│  │ Console     │     │ Matching    │     │  Reports    │              │
│  │ Network     │     │ Decision    │     │             │              │
│  └─────────────┘     └─────────────┘     └─────────────┘              │
│                                                 │                      │
│                                                 │                      │
│                            ┌────────────────────┘                      │
│                            │                                           │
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
class SensoryLayer:
    """
    Collects all input signals from the browser environment.
    Mimics human senses: eyes (vision), ears (sound/logs).
    """
    
    async def sense_page_state(self, page) -> PageState:
        """
        Capture complete page state (Vision - what human sees).
        
        Returns:
            PageState with URL, title, viewport, DOM summary
        """
        return PageState(
            url=page.url,
            title=await page.title(),
            viewport=await page.viewport_size(),
            visible_elements=await self._count_visible_elements(page),
            total_elements=await self._count_total_elements(page),
            error_messages=await self._find_error_messages(page),
            ready_state=await page.evaluate("document.readyState")
        )
    
    async def sense_console_logs(self, cdp_client) -> List[ConsoleLog]:
        """
        Monitor console output (Hearing - what developer hears).
        
        Listens to: Runtime.consoleAPICalled
        """
        logs = []
        cdp_client.on("Runtime.consoleAPICalled", lambda e: logs.append(e))
        return logs
    
    async def sense_network_calls(self, cdp_client) -> List[NetworkCall]:
        """
        Track all network requests and responses.
        
        Listens to: Network.requestWillBeSent, Network.responseReceived
        """
        # Implementation
        
    async def sense_exceptions(self, cdp_client) -> List[Exception]:
        """
        Detect runtime JavaScript exceptions.
        
        Listens to: Runtime.exceptionThrown
        """
        # Implementation
        
    async def sense_debugger_state(self, cdp_client) -> DebuggerState:
        """
        Capture debugger paused state with call stack.
        
        Listens to: Debugger.paused
        """
        # Implementation
    
    async def sense_dom_structure(self, page, selector: str) -> DOMNode:
        """
        Analyze DOM structure around a specific element.
        
        Used for selector healing - finding alternatives.
        """
        # Implementation
```

### 6.3 Brain Layer Functions

```python
class BrainLayer:
    """
    Processes sensory input and makes decisions.
    Mimics human reasoning and problem-solving.
    """
    
    def __init__(self, llm_client):
        self.llm = llm_client
        self.conversation_history = []
    
    async def think_analyze_failure(
        self, 
        error: ErrorInfo, 
        page_state: PageState,
        stack_frames: List[StackFrame]
    ) -> FailureAnalysis:
        """
        Analyze failure using LLM and determine root cause.
        
        Human equivalent: "Let me look at this error and figure out 
        what went wrong..."
        """
        prompt = self._format_analysis_prompt(error, page_state, stack_frames)
        response = await self.llm.chat(prompt)
        return self._parse_analysis_response(response)
    
    async def think_decide_strategy(
        self, 
        analysis: FailureAnalysis
    ) -> FixStrategy:
        """
        Decide which fix strategy to apply.
        
        Human equivalent: "Based on what I found, I should try..."
        """
        # Strategy decision tree
        if analysis.error_type == "SELECTOR_NOT_FOUND":
            return FixStrategy.SELECTOR_HEALING
        elif analysis.error_type == "TIMEOUT_ERROR":
            return FixStrategy.WAIT_STRATEGY
        elif analysis.error_type == "NAVIGATION_ERROR":
            return FixStrategy.NAVIGATION_RETRY
        else:
            return FixStrategy.LLM_GUIDED
    
    async def think_compare_call_stacks(
        self, 
        stacks: List[CallStack]
    ) -> StackComparison:
        """
        Compare call stacks from multiple breakpoints.
        
        Human equivalent: "Let me compare what's happening at each 
        debug point..."
        """
        # Analysis
        depths = [len(s.frames) for s in stacks]
        depth_variation = max(depths) - min(depths)
        
        # Detect patterns
        async_detected = any("async" in f.function_name for s in stacks for f in s.frames)
        
        return StackComparison(
            depth_variation=depth_variation,
            async_operations=async_detected,
            divergence_point=self._find_divergence(stacks)
        )
    
    async def think_generate_fix(
        self, 
        strategy: FixStrategy,
        context: FixContext
    ) -> FixCode:
        """
        Generate fix code based on strategy and context.
        
        Human equivalent: "I'll write code to fix this by..."
        """
        if strategy == FixStrategy.SELECTOR_HEALING:
            return self._generate_selector_fix(context)
        elif strategy == FixStrategy.WAIT_STRATEGY:
            return self._generate_wait_fix(context)
        # ... other strategies
```

### 6.4 Action Layer Functions

```python
class ActionLayer:
    """
    Executes actions based on brain decisions.
    Mimics human hands/body performing tasks.
    """
    
    async def act_navigate(self, page, url: str) -> None:
        """Navigate browser to URL."""
        await page.goto(url, wait_until="networkidle")
    
    async def act_fill_input(self, page, selector: str, value: str) -> None:
        """Fill an input field."""
        await page.fill(selector, value)
    
    async def act_click_element(self, page, selector: str) -> None:
        """Click an element."""
        await page.click(selector)
    
    async def act_apply_patch(
        self, 
        websocket, 
        patch: PatchCommand
    ) -> None:
        """Send patch to test runner for application."""
        await websocket.send(json.dumps({
            "command": "patchScript",
            "params": {
                "code": patch.code,
                "fixType": patch.fix_type,
                "aiAssisted": True
            }
        }))
    
    async def act_set_breakpoint(
        self, 
        cdp_client, 
        script_id: str, 
        line: int
    ) -> None:
        """Set a breakpoint in the target application."""
        await cdp_client.send("Debugger.setBreakpoint", {
            "location": {
                "scriptId": script_id,
                "lineNumber": line
            }
        })
    
    async def act_report_result(
        self, 
        jira_client, 
        bug_id: str, 
        result: FixResult
    ) -> None:
        """Report fix result to JIRA."""
        comment = self._format_result_comment(result)
        await jira_client.add_comment(bug_id, comment)
```

### 6.5 Reflex Layer Functions

```python
class ReflexLayer:
    """
    Immediate, automatic responses to common situations.
    Mimics human reflexes - fast, pre-programmed reactions.
    """
    
    async def reflex_retry_on_timeout(
        self, 
        action: Callable, 
        max_retries: int = 3,
        delay: float = 1.0
    ) -> Any:
        """
        Automatically retry an action on timeout.
        
        Human equivalent: Blinking when something comes at your eyes.
        """
        for attempt in range(max_retries):
            try:
                return await action()
            except TimeoutError:
                if attempt < max_retries - 1:
                    await asyncio.sleep(delay * (attempt + 1))  # Exponential backoff
                else:
                    raise
    
    async def reflex_screenshot_on_error(
        self, 
        page, 
        error: Exception
    ) -> str:
        """
        Automatically take screenshot when error occurs.
        
        Human equivalent: Taking a mental snapshot when something 
        unexpected happens.
        """
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        path = f"screenshots/error_{timestamp}.png"
        await page.screenshot(path=path, full_page=True)
        return path
    
    async def reflex_apply_known_fix(
        self, 
        error: ErrorInfo,
        knowledge_base: KnowledgeBase
    ) -> Optional[FixCode]:
        """
        Immediately apply a known fix if one exists.
        
        Human equivalent: Remembering a previous solution to the 
        same problem.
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
class MemoryLayer:
    """
    Long-term storage and learning.
    Mimics human memory and ability to learn from experience.
    """
    
    def __init__(self, storage_path: str = "data/fixes.json"):
        self.storage_path = storage_path
        self.fixes = self._load_fixes()
    
    def reflect_store_fix(self, fix: Fix) -> str:
        """
        Store a successful fix for future use.
        
        Human equivalent: Remembering how you solved a problem 
        so you can do it again.
        """
        fix_id = f"FIX-{datetime.now().timestamp()}"
        self.fixes.append({
            "id": fix_id,
            "bugId": fix.bug_id,
            "type": fix.type,
            "originalIssue": fix.original_issue,
            "solution": fix.solution,
            "code": fix.code,
            "successCount": 1,
            "failureCount": 0,
            "createdAt": datetime.now().isoformat()
        })
        self._save_fixes()
        return fix_id
    
    def reflect_update_success_rate(
        self, 
        fix_id: str, 
        success: bool
    ) -> None:
        """
        Update fix success rate based on application result.
        
        Human equivalent: Learning from feedback about whether 
        your solution worked.
        """
        for fix in self.fixes:
            if fix["id"] == fix_id:
                if success:
                    fix["successCount"] += 1
                else:
                    fix["failureCount"] += 1
                fix["successRate"] = fix["successCount"] / (
                    fix["successCount"] + fix["failureCount"]
                )
                break
        self._save_fixes()
    
    def reflect_find_similar_fixes(
        self, 
        error: ErrorInfo
    ) -> List[Fix]:
        """
        Find fixes for similar errors.
        
        Human equivalent: Recalling past experiences with 
        similar problems.
        """
        similar = []
        for fix in self.fixes:
            similarity = self._calculate_similarity(error, fix)
            if similarity > 0.7:
                similar.append((fix, similarity))
        
        return [f for f, s in sorted(similar, key=lambda x: -x[1])]
```

---

## 7. Debug Mode Integration

### 7.1 CDP Debug Functions Mapping

Based on the debug_mode_tools_reference.md, here's how debug tools map to AI actions:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    DEBUG TOOLS → AI ACTIONS                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Debug Tool                 CDP Command              AI Use Case        │
│  ───────────                ───────────              ─────────────      │
│                                                                         │
│  ▶️ Connect                  CDP.attach               Initialize debug   │
│  ⏯️ Continue/Resume          Debugger.resume          After inspection   │
│  ⏸️ Pause                    Debugger.pause           Inspect state      │
│  ⏹️ Stop                     CDP.detach               End session        │
│  🔄 Restart                  Page.reload              Reset state        │
│                                                                         │
│  ⏭️ Step Over                Debugger.stepOver        Line-by-line       │
│  ⏬ Step Into                Debugger.stepInto        Enter function     │
│  ⏪ Step Out                 Debugger.stepOut         Exit function      │
│  ⏩ Run to Cursor            Debugger.continueToLoc   Skip to point      │
│                                                                         │
│  Variables View             Runtime.getProperties    Get variable vals  │
│  Watch Expressions          Runtime.evaluate         Track expressions  │
│  Call Stack                 Debugger.paused          Stack frames       │
│  Breakpoints                Debugger.setBreakpoint   Set pause points   │
│                                                                         │
│  Add Breakpoint             Debugger.setBreakpoint   Dynamic debug      │
│  Remove Breakpoint          Debugger.removeBreakpnt  Clean up           │
│  Conditional Breakpoint     Debugger.setBreakpoint   Smart debugging    │
│                                                                         │
│  Exception Breakpoints      Debugger.setPauseOnExc   Catch errors       │
│  Debug Console              Runtime.evaluate         Eval expressions   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 7.2 Multi-Point Breakpoint Strategy

The AI uses a sophisticated 5-point breakpoint strategy:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    MULTI-POINT BREAKPOINT ANALYSIS                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Critical Line: 47 (identified as failure point)                        │
│                                                                         │
│  Breakpoint Strategy:                                                   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                                                                 │   │
│  │  Line 45: Pre-handler       ← Entry point analysis              │   │
│  │           Stack: [onClick, render]                              │   │
│  │           Frames: 2                                             │   │
│  │                                                                 │   │
│  │  Line 46: Validation start  ← Pre-processing check              │   │
│  │           Stack: [validateForm, onClick, render]                │   │
│  │           Frames: 3                                             │   │
│  │                                                                 │   │
│  │  Line 47: Main handler      ← CRITICAL POINT                    │   │
│  │           Stack: [processForm, validateForm, onClick, render]   │   │
│  │           Frames: 4                                             │   │
│  │                                                                 │   │
│  │  Line 48: Post-validation   ← Post-processing check             │   │
│  │           Stack: [submitData, processForm, validateForm, ...]   │   │
│  │           Frames: 5                                             │   │
│  │                                                                 │   │
│  │  Line 49: Response handling ← Exit point analysis               │   │
│  │           Stack: [handleResponse, submitData, ...]              │   │
│  │           Frames: 5                                             │   │
│  │                                                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Comparative Analysis:                                                  │
│  • Stack depth increases: 2 → 3 → 4 → 5 → 5                            │
│  • Async operation detected at line 48 (submitData)                    │
│  • State mutation between lines 46-47                                  │
│                                                                         │
│  Generated Fixes:                                                       │
│  1. Add error handling at line 47                                      │
│  2. Add await/async completion at line 48                              │
│  3. Initialize state properly before line 46                           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 7.3 Dual Debugger Coordination

The AI must coordinate TWO debugging tools simultaneously:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    DUAL DEBUGGER COORDINATION                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────┐  ┌─────────────────────────────┐      │
│  │    PLAYWRIGHT DEBUGGER      │  │    BROWSER DEVTOOLS         │      │
│  │    (Test Automation)        │  │    (Application Runtime)    │      │
│  ├─────────────────────────────┤  ├─────────────────────────────┤      │
│  │                             │  │                             │      │
│  │  Purpose:                   │  │  Purpose:                   │      │
│  │  Control test execution     │  │  Inspect app behavior       │      │
│  │                             │  │                             │      │
│  │  Actions:                   │  │  Actions:                   │      │
│  │  • Step through test steps  │  │  • Pause on exceptions      │      │
│  │  • Inspect test variables   │  │  • Inspect DOM state        │      │
│  │  • Control test flow        │  │  • Monitor network          │      │
│  │                             │  │  • View console output      │      │
│  │                             │  │                             │      │
│  │  CDP Domain:                │  │  CDP Domains:               │      │
│  │  N/A (Playwright internal)  │  │  • Debugger.*               │      │
│  │                             │  │  • Runtime.*                │      │
│  │                             │  │  • Network.*                │      │
│  │                             │  │  • DOM.*                    │      │
│  │                             │  │  • Page.*                   │      │
│  │                             │  │                             │      │
│  └─────────────────────────────┘  └─────────────────────────────┘      │
│                    │                          │                         │
│                    └──────────┬───────────────┘                         │
│                               │                                         │
│                               ▼                                         │
│                    ┌─────────────────────────────┐                      │
│                    │    AI SIDECAR AGENT         │                      │
│                    │    (Coordinator)            │                      │
│                    │                             │                      │
│                    │  Responsibilities:          │                      │
│                    │  • Sync both debug states   │                      │
│                    │  • Correlate test step to   │                      │
│                    │    application state        │                      │
│                    │  • Make coordinated         │                      │
│                    │    decisions                │                      │
│                    │                             │                      │
│                    └─────────────────────────────┘                      │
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
│  Problem: Original selector fails                                       │
│  Example: input[name="email"] → Timeout                                 │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ STEP 1: Detect Failure                                          │   │
│  │ Error patterns detected:                                        │   │
│  │ • "Timeout waiting for selector"                                │   │
│  │ • "Element not found"                                           │   │
│  │ • "Selector didn't match any elements"                          │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                  │                                      │
│                                  ▼                                      │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │// filepath: d:\projects\ai-agents-workspace\docs\how_should_ai_work_v3.md
# How AI Should Work: Comprehensive AI Debugging Agent Architecture v3

> **Document Purpose**: This document provides a complete understanding of how an AI debugging agent should operate, mirroring human developer workflows while leveraging AI capabilities for intelligent automation.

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
12. [Implementation Strategy](#12-implementation-strategy)

---

## 1. Executive Summary

### 1.1 Vision

The AI Debugging Agent is an autonomous system that replicates and enhances the complete human developer bug-fixing workflow. It operates as a **cognitive loop** that:

- **Perceives** failures through CDP instrumentation and browser state analysis
- **Reasons** about root causes using LLM intelligence
- **Acts** by generating and applying healing patches
- **Reflects** by storing learned fixes for continuous improvement

### 1.2 Core Principles

| Principle | Description |
|-----------|-------------|
| **Human-Mirroring** | Every AI action corresponds to a human developer action |
| **Layered Architecture** | Sensory → Brain → Action → Reflex → Memory |
| **Self-Healing** | Autonomous fix generation and application |
| **Continuous Learning** | Knowledge base grows with each fixed bug |
| **Minimal Human Intervention** | Agent handles complete workflow autonomously |

### 1.3 Key Innovation: The AI Sidecar Agent

The AI Sidecar Agent (AISidecarAgent) serves as the **central nervous system** of the debugging architecture:

```
┌─────────────────────────────────────────────────────────────────┐
│                    AI SIDECAR AGENT                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐│
│  │ Perceive │→ │ Analyze  │→ │  Decide  │→ │ Execute & Learn  ││
│  │ (Sense)  │  │ (Brain)  │  │ (Brain)  │  │ (Act + Reflect)  ││
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘│
│        ↑                                            │           │
│        └────────────── Feedback Loop ───────────────┘           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Human Developer Workflow Analysis

### 2.1 Complete Human Workflow (9 Phases)

Based on analysis of the how_human_fixes_the_bug documents, a human developer follows these phases:

#### Phase 1: Bug Ticket Reception & Access
```
Human Action:
├── Receive JIRA bug notification (e.g., BUG-1)
├── Access via URL: https://<jira-site>/browse/BUG-1
└── Mental preparation for debugging session

AI Equivalent:
├── JIRAMCP connection (REST API: /rest/api/3/issue/{issueIdOrKey})
├── Automatic ticket parsing and extraction
└── Context initialization and memory setup
```

#### Phase 2: Information Extraction & Analysis
```
Human Action:
├── Read Summary, Description, Priority, Severity
├── Extract Steps to Reproduce
├── Identify Expected vs Actual Results
├── Note environment details
└── Find repository URL and credentials

AI Equivalent:
├── LLM-powered structured extraction
├── Step parsing with semantic understanding
├── Environment configuration detection
└── Credential secure storage and retrieval
```

#### Phase 3: Manual Bug Reproduction
```
Human Action:
├── Load URL in browser
├── Identify UI elements from step descriptions
├── Execute each step manually
├── Take screenshots before/after each step
├── Inspect DOM structure of affected elements
├── Monitor network calls (headers, request, response)
├── Observe console output
├── Determine if bug is reproducible

AI Equivalent:
├── Playwright browser automation
├── CDP instrumentation for deep monitoring
├── Automatic screenshot capture
├── DOM state serialization
├── HAR file generation for network calls
├── Console log aggregation
└── Reproducibility verification with retry logic
```

#### Phase 4: Reproducibility Decision Point
```
Human Action:
├── IF NOT reproducible after N attempts:
│   └── Comment: "Defect not reproducible, need more details"
│   └── EXIT process
├── IF reproducible:
│   └── Comment: "Defect reproducible, working on fix"
│   └── CONTINUE to next phase

AI Equivalent:
├── Configurable retry count (default: 3)
├── Automatic JIRA comment generation
├── Status transition via API
└── Workflow branching logic
```

#### Phase 5: Codebase Analysis
```
Human Action:
├── Clone/access git repository
├── Read and memorize source files
├── Identify internal libraries and packages
├── Understand component implementations
├── Map DOM identifiers to source code
└── Identify debug point locations

AI Equivalent:
├── Git repository cloning
├── AST-based code analysis
├── Dependency graph construction
├── Component-to-selector mapping
├── LLM-powered code understanding
└── Strategic breakpoint identification
```

#### Phase 6: Automated Debugging (Live Environment)
```
Human Action:
├── Create Playwright automation script
├── Add debug points to script
├── Execute with parallel monitoring:
│   ├── Step results
│   ├── Network calls
│   ├── Source code execution
│   └── Console logs
├── Use DUAL debugging tools:
│   ├── Playwright debugger (test automation)
│   └── Browser DevTools (application runtime)
├── Debug functions used:
│   ├── Pause, Continue, Resume
│   ├── Step Over, Step Into, Step Out
│   ├── Variables View, Call Stack
│   └── Breakpoints management

AI Equivalent:
├── Dynamic Playwright script generation
├── CDP Debugger domain integration
├── Multi-stream monitoring:
│   ├── Runtime.consoleAPICalled
│   ├── Network.requestWillBeSent/responseReceived
│   ├── Debugger.paused
│   └── Runtime.exceptionThrown
├── Automated breakpoint management
└── Call stack analysis and comparison
```

#### Phase 7: Issue Pinpointing & Root Cause
```
Human Action:
├── Use debug tools to isolate problem
├── Gather information around issue
├── Formulate root cause description
├── Document findings

AI Equivalent:
├── Multi-point breakpoint analysis (5 strategic points)
├── Call stack comparison across breakpoints
├── Pattern detection (depth variations, async ops)
├── LLM-powered root cause synthesis
└── Structured documentation generation
```

#### Phase 8: Local Environment Setup & Fix Development
```
Human Action:
├── Checkout git code locally
├── Install dependencies (npm install)
├── Set up mock API layer using HAR files
├── Configure UI to use mock APIs
├── Execute Playwright locally:
│   ├── First run: reproduce without debug
│   ├── Second run: with breakpoints, use real source
├── Identify fix in source code
├── Apply fix
├── Verify with re-execution
├── Iterate until fixed or max retries

AI Equivalent:
├── Automated git operations
├── Dependency installation
├── HAR-based mock server generation
├── Dynamic API routing configuration
├── Iterative fix-verify loop
├── LLM-guided fix suggestions
└── Success verification
```

#### Phase 9: Finalization & Reporting
```
Human Action:
├── IF FIXED:
│   ├── Create new branch
│   ├── Commit changes
│   ├── Push to remote
│   ├── Create Pull Request
│   └── Update JIRA with synopsis, summary, root cause, fix
├── IF NOT FIXED:
│   ├── Update JIRA with findings
│   └── Escalate to senior developer

AI Equivalent:
├── Automated git workflow
├── PR creation with structured description
├── JIRA update via API
├── Success/failure reporting
└── Escalation routing
```

### 2.2 Cognitive Mapping: Human → AI

| Human Cognition | AI Implementation |
|-----------------|-------------------|
| **Eyes (Vision)** | CDP Page state, Screenshots, DOM inspection |
| **Ears (Hearing)** | Console log monitoring, WebSocket messages |
| **Memory (Short-term)** | Execution context, Current session state |
| **Memory (Long-term)** | Knowledge Base, Fixes database |
| **Reasoning (Brain)** | LLM analysis, Pattern matching |
| **Hands (Action)** | Playwright automation, Code patching |
| **Reflexes** | Immediate error handling, Retry logic |
| **Learning** | Fix storage, Success rate tracking |

---

## 3. AI Agent Architecture Philosophy

### 3.1 The Human-Analog Model

The AI agent architecture mirrors human cognitive processes:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         HUMAN-AI COGNITIVE MAP                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  HUMAN                                    AI AGENT                      │
│  ─────                                    ────────                      │
│                                                                         │
│  Eyes (see page)          ───────→      CDP: Page.captureScreenshot    │
│  Eyes (read DOM)          ───────→      CDP: DOM.getDocument           │
│  Ears (console)           ───────→      CDP: Runtime.consoleAPICalled  │
│  Touch (interact)         ───────→      Playwright: click, fill, type  │
│                                                                         │
│  Working Memory           ───────→      Session State Object            │
│  Long-term Memory         ───────→      Knowledge Base (fixes.json)     │
│                                                                         │
│  Pattern Recognition      ───────→      LLM: Analyze failure patterns   │
│  Problem Solving          ───────→      LLM: Generate fix strategies    │
│  Decision Making          ───────→      LLM: Select best approach       │
│                                                                         │
│  Reflexes                 ───────→      Immediate retry on timeout      │
│  Learning                 ───────→      Store successful fixes          │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Layered Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 5: MEMORY (Knowledge Base)                                │
│ ─────────────────────────────────────────────────────────────── │
│ • Persistent storage of fixes                                   │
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
│ • reflex_log() - Log unexpected states                          │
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

### 4.1 Component Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SYSTEM ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────────────────┐   │
│  │   JIRAMCP   │────▶│  Workflow   │────▶│    AI Script Generator   │   │
│  │   Server    │     │  Orchestrator│     │   (LLM-powered)         │   │
│  └─────────────┘     └─────────────┘     └─────────────────────────┘   │
│                             │                        │                  │
│                             ▼                        ▼                  │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    AI SIDECAR AGENT                             │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │   │
│  │  │  WebSocket  │  │     LLM     │  │   Tool Execution        │ │   │
│  │  │   Server    │  │  Interface  │  │   Engine                │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────┘ │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │   │
│  │  │ Breakpoint  │  │  Failure    │  │   Knowledge Base        │ │   │
│  │  │  Manager    │  │  Analyzer   │  │   Manager               │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                             │                                           │
│                             ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                       TEST RUNNER                               │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │   │
│  │  │  Playwright │  │     CDP     │  │   Patch Applicator      │ │   │
│  │  │   Engine    │  │  Session    │  │                         │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                             │                                           │
│                             ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    TARGET APPLICATION                           │   │
│  │                    (Browser Instance)                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Component Responsibilities

#### A. JIRAMCP Server
```python
class JIRAMCPServer:
    """
    Model Context Protocol server for JIRA integration.
    
    Responsibilities:
    - Fetch bug details from JIRA
    - Update ticket status and comments
    - Manage transitions
    - Handle attachments
    """
    
    def get_issue(self, issue_key: str) -> dict:
        """Fetch complete issue details."""
        
    def add_comment(self, issue_key: str, comment: str) -> None:
        """Add comment to issue."""
        
    def transition_issue(self, issue_key: str, transition: str) -> None:
        """Transition issue status."""
        
    def attach_file(self, issue_key: str, file_path: str) -> None:
        """Attach file to issue."""
```

#### B. Workflow Orchestrator
```python
class WorkflowOrchestrator:
    """
    Manages the complete bug-fixing workflow.
    
    Responsibilities:
    - Coordinate all components
    - Manage workflow state
    - Handle phase transitions
    - Track progress
    """
    
    async def process_bug(self, bug_id: str) -> WorkflowResult:
        """Execute complete bug-fixing workflow."""
        
    async def _phase_1_fetch_bug(self) -> BugDetails:
        """Phase 1: Fetch bug from JIRA."""
        
    async def _phase_2_analyze_bug(self) -> AnalyzedBug:
        """Phase 2: Analyze bug with LLM."""
        
    async def _phase_3_reproduce_bug(self) -> ReproductionResult:
        """Phase 3: Attempt bug reproduction."""
        
    # ... phases 4-9
```

#### C. AI Script Generator
```python
class AIScriptGenerator:
    """
    LLM-powered Playwright script generation.
    
    Responsibilities:
    - Parse natural language steps
    - Generate executable Playwright code
    - Add CDP instrumentation
    - Include error handling
    """
    
    async def generate_script(self, analyzed_bug: AnalyzedBug) -> str:
        """Generate complete Playwright test script."""
        
    async def _analyze_steps_with_llm(self, steps: List[str]) -> List[ParsedStep]:
        """Use LLM to understand reproduction steps."""
        
    async def _generate_selectors(self, step: ParsedStep) -> List[str]:
        """Generate robust selectors for elements."""
```

#### D. AI Sidecar Agent (Central Component)
```python
class AISidecarAgent:
    """
    Central nervous system of the debugging architecture.
    
    This is the MOST CRITICAL component that:
    - Receives failure data from test runner
    - Analyzes failures with LLM
    - Generates healing patches
    - Manages breakpoints
    - Stores learned fixes
    - Coordinates all debugging activities
    """
    
    # See Section 5 for complete deep dive
```

#### E. Test Runner
```python
class TestRunner:
    """
    Executes Playwright tests with CDP instrumentation.
    
    Responsibilities:
    - Launch browser with CDP enabled
    - Execute generated test scripts
    - Capture failures with full context
    - Apply patches from agent
    - Report results
    """
    
    async def run_test(self, script: str, bug_id: str) -> TestResult:
        """Execute test and return results."""
        
    async def _setup_cdp_listeners(self) -> None:
        """Set up CDP event listeners."""
        
    async def _apply_patch(self, patch: PatchCommand) -> None:
        """Apply healing patch during execution."""
```

#### F. Knowledge Base
```python
class KnowledgeBase:
    """
    Persistent storage for learned fixes.
    
    Responsibilities:
    - Store successful fixes
    - Track fix success rates
    - Enable pattern-based fix lookup
    - Support continuous learning
    """
    
    def add_fix(self, fix: Fix) -> str:
        """Store a new fix."""
        
    def find_fixes_for_selector(self, selector: str) -> List[Fix]:
        """Find fixes that may apply to a selector."""
        
    def get_best_fix(self, error_type: str, context: dict) -> Optional[Fix]:
        """Get best fix based on success rate and context."""
```

---

## 5. The AI Sidecar Agent Deep Dive

### 5.1 Why the Sidecar Agent is Critical

The AI Sidecar Agent is the **brain** of the system. It:

1. **Interprets** all failure data
2. **Analyzes** root causes with LLM
3. **Decides** which healing strategy to use
4. **Generates** appropriate patches
5. **Learns** from successful fixes
6. **Orchestrates** debugging sessions

### 5.2 Complete Agent Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         AI SIDECAR AGENT                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    COMMUNICATION LAYER                                │ │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐       │ │
│  │  │   WebSocket     │  │   HTTP/REST     │  │   Event Bus     │       │ │
│  │  │   Server        │  │   Endpoints     │  │   (Internal)    │       │ │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘       │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    MESSAGE ROUTER                                     │ │
│  │  Routes messages to appropriate handlers based on type:               │ │
│  │  • failureAnalysis → FailureAnalyzer                                 │ │
│  │  • debugPause → BreakpointManager                                    │ │
│  │  • consoleLog → LogAggregator                                        │ │
│  │  • exception → ExceptionHandler                                      │ │
│  │  • testComplete → ResultProcessor                                    │ │
│  │  • patchApplied → PatchTracker                                       │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    ANALYSIS ENGINE                                    │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                   LLM INTERFACE                                 │ │ │
│  │  │  • LM Studio integration (OpenAI-compatible API)                │ │ │
│  │  │  • Prompt engineering for failure analysis                      │ │ │
│  │  │  • Response parsing and validation                              │ │ │
│  │  │  • Conversation history for context                             │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                   TOOL DEFINITIONS                              │ │ │
│  │  │  1. analyze_failure - Root cause analysis                       │ │ │
│  │  │  2. generate_selector_healing_patch - Fix broken selectors      │ │ │
│  │  │  3. generate_wait_retry_patch - Add waits/retries               │ │ │
│  │  │  4. generate_navigation_patch - Fix navigation issues           │ │ │
│  │  │  5. store_fix_in_knowledge_base - Persist learned fixes         │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    DEBUGGING ENGINE                                   │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 BREAKPOINT MANAGER                              │ │ │
│  │  │  • Multi-point breakpoint strategy (5 points around target)     │ │ │
│  │  │  • Call stack capture at each point                             │ │ │
│  │  │  • Comparative analysis across points                           │ │ │
│  │  │  • Execution path tracking                                      │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 CALL STACK ANALYZER                             │ │ │
│  │  │  • Stack depth variation detection                              │ │ │
│  │  │  • Function sequence analysis                                   │ │ │
│  │  │  • Async operation pattern recognition                          │ │ │
│  │  │  • State mutation point identification                          │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    HEALING ENGINE                                     │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 SELECTOR HEALING                                │ │ │
│  │  │  • DOM attribute ranking (ID > aria-label > placeholder > ...)  │ │ │
│  │  │  • Alternative selector generation                              │ │ │
│  │  │  • XPath fallback strategies                                    │ │ │
│  │  │  • Text-based selector creation                                 │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 FIX STRATEGIES                                  │ │ │
│  │  │  • selector-healing: Try alternative selectors                  │ │ │
│  │  │  • wait-strategy: Add explicit waits                            │ │ │
│  │  │  • navigation-retry: Reload and retry                           │ │ │
│  │  │  • retry: Exponential backoff retry                             │ │ │
│  │  │  • fallback: Pattern-based generic fix                          │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                    KNOWLEDGE LAYER                                    │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 FIX DATABASE                                    │ │ │
│  │  │  • Persistent JSON storage                                      │ │ │
│  │  │  • Fix metadata (type, selector, success rate)                  │ │ │
│  │  │  • Usage tracking                                               │ │ │
│  │  │  • Export/import capabilities                                   │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │ │
│  │  │                 PATTERN MATCHER                                 │ │ │
│  │  │  • Error pattern recognition                                    │ │ │
│  │  │  • Similar failure grouping                                     │ │ │
│  │  │  • Fix recommendation based on history                          │ │ │
│  │  │  • Success prediction                                           │ │ │
│  │  └─────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.3 Agent Processing Flow

```
                    ┌─────────────────┐
                    │  Test Runner    │
                    │  Sends Failure  │
                    └────────┬────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 1: RECEIVE                              │
│  WebSocket server receives failure analysis message             │
│  Message contains:                                              │
│  • errorType, errorMessage                                      │
│  • jsStackFrames (up to 20 frames)                             │
│  • pageState (URL, DOM, elements)                              │
│  • executionContext                                             │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 2: CLASSIFY                             │
│  Determine error type:                                          │
│  • SELECTOR_NOT_FOUND                                           │
│  • TIMEOUT_ERROR                                                │
│  • NAVIGATION_ERROR                                             │
│  • SYNTAX_ERROR                                                 │
│  • ELEMENT_NOT_INTERACTABLE                                     │
│  • ASSERTION_ERROR                                              │
│  • NETWORK_ERROR                                                │
│  • UNKNOWN_ERROR                                                │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 3: ANALYZE (LLM)                        │
│  Send context to LM Studio:                                     │
│  "You are an expert UI test debugging agent..."                 │
│                                                                 │
│  LLM returns:                                                   │
│  • Root cause (one sentence)                                    │
│  • Fix strategy (selector-healing|wait-strategy|retry|...)      │
│  • Recommended tools to invoke                                  │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 4: EXECUTE TOOLS                        │
│  Based on LLM decision, invoke tools:                           │
│                                                                 │
│  analyze_failure:                                               │
│    → Returns structured analysis                                │
│                                                                 │
│  generate_selector_healing_patch:                               │
│    → Returns: { command: 'patchScript', params: { code, ... }}  │
│                                                                 │
│  generate_wait_retry_patch:                                     │
│    → Returns retry logic with configurable attempts             │
│                                                                 │
│  store_fix_in_knowledge_base:                                   │
│    → Persists fix for future use                                │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 5: GENERATE PATCH                       │
│  Create executable patch code:                                  │
│                                                                 │
│  Selector Healing Example:                                      │
│  const alternatives = ['#email', '[name="email"]', ...];        │
│  let element = null;                                            │
│  for (const selector of alternatives) {                         │
│    try { element = await page.$(selector); if (element) break; }│
│    catch (e) {}                                                 │
│  }                                                              │
│  if (element) await element.click();                            │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 6: SEND PATCH                           │
│  Send patch command to test runner via WebSocket:               │
│  {                                                              │
│    command: 'patchScript',                                      │
│    params: {                                                    │
│      code: '...',                                               │
│      fixType: 'selector-healing',                               │
│      aiAssisted: true                                           │
│    }                                                            │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 7: TRACK & LEARN                        │
│  • Log patch application result                                 │
│  • Update fix success rate                                      │
│  • Store in knowledge base if successful                        │
│  • Update conversation history for LLM context                  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.4 Agent Tools Definition

```python
class AgentTools:
    """Tools available to the LLM for decision making."""
    
    TOOLS = [
        {
            "name": "analyze_failure",
            "description": "Analyze failure and provide root cause",
            "params": {
                "errorType": "string",
                "errorMessage": "string",
                "stackTrace": "string",
                "pageState": "object"
            }
        },
        {
            "name": "generate_selector_healing_patch",
            "description": "Generate selector healing patch with alternatives",
            "params": {
                "originalSelector": "string",
                "alternatives": "array"
            }
        },
        {
            "name": "generate_wait_retry_patch",
            "description": "Generate wait and retry logic",
            "params": {
                "action": "string",
                "maxRetries": "number",
                "delay": "number"
            }
        },
        {
            "name": "generate_navigation_patch",
            "description": "Generate navigation retry with reload",
            "params": {
                "url": "string"
            }
        },
        {
            "name": "store_fix_in_knowledge_base",
            "description": "Store learned fix for future use",
            "params": {
                "bugId": "string",
                "originalIssue": "string",
                "solution": "string",
                "fixType": "string"
            }
        }
    ]
```

---

## 6. Sensory-Brain-Action Framework

### 6.1 Framework Overview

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
│        │                    │                    │                     │
│        ▼                    ▼                    ▼                     │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐              │
│  │ CDP Events  │     │ LLM Analysis│     │  Patches    │              │
│  │ Page State  │     │ Pattern     │     │  Actions    │              │
│  │ Console     │     │ Matching    │     │  Reports    │              │
│  │ Network     │     │ Decision    │     │             │              │
│  └─────────────┘     └─────────────┘     └─────────────┘              │
│                                                 │                      │
│                                                 │                      │
│                            ┌────────────────────┘                      │
│                            │                                           │
│                            ▼                                           │
│                      ┌─────────────┐                                   │
│                      │   REFLECT   │                                   │
│                      │  (Learn)    │                                   │
│                  …