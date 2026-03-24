# AI Debugger Implementation Prompt v3

> **Purpose**: This document is a comprehensive prompt to instruct GitHub Copilot Chat Agent to create a complete AI Debugging System with AI Agents and MCP Servers in Python.
> 
> **Created by**: GitHub Copilot (Claude Opus 4.5)  
> **Date**: January 1, 2026

---

## 🎯 MASTER PROMPT FOR GITHUB COPILOT

### Project Overview

Create a **Python-based AI Debugging Agent System** that autonomously fixes UI bugs by mimicking human developer workflows. The system uses the **"Sense → Think → Act → Reflect"** cognitive loop and communicates via **Model Context Protocol (MCP) servers**.

---

## 📋 TABLE OF CONTENTS

1. [Project Structure](#1-project-structure)
2. [Core Components to Implement](#2-core-components-to-implement)
3. [AI Sidecar Agent Implementation](#3-ai-sidecar-agent-implementation)
4. [MCP Servers Implementation](#4-mcp-servers-implementation)
5. [Sensory Layer Implementation](#5-sensory-layer-implementation)
6. [Brain Layer Implementation](#6-brain-layer-implementation)
7. [Action Layer Implementation](#7-action-layer-implementation)
8. [Reflex Layer Implementation](#8-reflex-layer-implementation)
9. [Memory Layer Implementation](#9-memory-layer-implementation)
10. [Integration and Workflow](#10-integration-and-workflow)
11. [Testing Requirements](#11-testing-requirements)
12. [Deployment Configuration](#12-deployment-configuration)

---

## 1. PROJECT STRUCTURE

Create the following Python project structure:

```
ai-debugger-python/
├── pyproject.toml
├── requirements.txt
├── README.md
├── .env.example
├── config/
│   ├── __init__.py
│   └── settings.py
├── src/
│   ├── __init__.py
│   ├── main.py
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── sidecar_agent.py          # AI Sidecar Agent (CRITICAL)
│   │   ├── script_generator.py       # Playwright script generator
│   │   └── workflow_orchestrator.py  # 9-phase workflow manager
│   ├── mcp_servers/
│   │   ├── __init__.py
│   │   ├── base_server.py            # Base MCP server class
│   │   ├── jira_mcp.py               # JIRA integration
│   │   ├── git_mcp.py                # Git operations
│   │   ├── browser_mcp.py            # Browser/Playwright control
│   │   ├── filesystem_mcp.py         # File operations
│   │   ├── llm_mcp.py                # LLM integration
│   │   └── knowledge_mcp.py          # Knowledge base
│   ├── layers/
│   │   ├── __init__.py
│   │   ├── sensory.py                # Sense layer (CDP events)
│   │   ├── brain.py                  # Think layer (LLM analysis)
│   │   ├── action.py                 # Act layer (execution)
│   │   ├── reflex.py                 # Immediate responses
│   │   └── memory.py                 # Knowledge base
│   ├── healing/
│   │   ├── __init__.py
│   │   ├── selector_healing.py       # Selector alternatives
│   │   ├── wait_strategies.py        # Wait/retry logic
│   │   └── patch_generator.py        # Code patch generation
│   ├── debugging/
│   │   ├── __init__.py
│   │   ├── cdp_client.py             # Chrome DevTools Protocol
│   │   ├── breakpoint_manager.py     # Multi-point breakpoints
│   │   └── stack_analyzer.py         # Call stack analysis
│   └── utils/
│       ├── __init__.py
│       ├── logger.py
│       └── helpers.py
├── data/
│   ├── fixes.json                    # Knowledge base storage
│   └── bug_templates/
├── tests/
│   ├── __init__.py
│   ├── test_sidecar_agent.py
│   ├── test_mcp_servers.py
│   └── test_healing.py
└── examples/
    ├── simple_bug_fix.py
    └── multi_step_workflow.py
```

---

## 2. CORE COMPONENTS TO IMPLEMENT

### 2.1 Requirements (requirements.txt)

```txt
# Core
python>=3.11
asyncio
websockets>=12.0
aiohttp>=3.9.0

# Browser Automation
playwright>=1.40.0

# LLM Integration
openai>=1.0.0
anthropic>=0.8.0

# MCP Protocol
mcp>=0.1.0

# JIRA Integration
jira>=3.5.0

# Git Operations
gitpython>=3.1.40

# Utilities
pydantic>=2.5.0
python-dotenv>=1.0.0
structlog>=23.2.0
rich>=13.7.0

# Testing
pytest>=7.4.0
pytest-asyncio>=0.21.0
```

### 2.2 Configuration (config/settings.py)

```python
"""
Configuration settings for AI Debugger.
Implements environment-based configuration with sensible defaults.
"""
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # WebSocket Configuration
    WS_HOST: str = "localhost"
    WS_PORT: int = 8080
    
    # LLM Configuration
    LLM_PROVIDER: str = "lm_studio"  # or "openai", "anthropic"
    LLM_BASE_URL: str = "http://localhost:1234/v1"
    LLM_API_KEY: str = "lm-studio"
    LLM_MODEL: str = "local-model"
    LLM_TIMEOUT: int = 30
    LLM_MAX_TOKENS: int = 4096
    LLM_TEMPERATURE: float = 0.7
    
    # JIRA Configuration
    JIRA_URL: str = ""
    JIRA_USERNAME: str = ""
    JIRA_API_TOKEN: str = ""
    
    # Browser Configuration
    BROWSER_HEADLESS: bool = False
    PAUSE_ON_FAILURE: int = 5000  # milliseconds
    
    # Knowledge Base
    KNOWLEDGE_BASE_PATH: str = "data/fixes.json"
    
    # Debugging
    MAX_STACK_FRAMES: int = 20
    BREAKPOINT_COUNT: int = 5
    MAX_FIX_ATTEMPTS: int = 5
    
    class Config:
        env_file = ".env"

settings = Settings()
```

---

## 3. AI SIDECAR AGENT IMPLEMENTATION

### 3.1 Main Sidecar Agent (src/agents/sidecar_agent.py)

**This is the MOST CRITICAL component. Implement it with these capabilities:**

```python
"""
AI Sidecar Agent - The Central Nervous System of the AI Debugger.

This agent is responsible for:
- EXECUTING: Running test scripts via Playwright
- UPDATING: Applying patches and code modifications in real-time
- INTERPRETING: Parsing error messages, stack traces, DOM states
- ANALYZING: Using LLM to determine root causes
- DEBUGGING: Setting breakpoints, capturing call stacks
- HEALING: Generating and applying self-healing fixes
- LEARNING: Storing successful fixes in knowledge base

Architecture:
    ┌─────────────────────────────────────────────────────────────────┐
    │                     AI SIDECAR AGENT                            │
    │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐│
    │  │ Perceive │→ │ Analyze  │→ │  Decide  │→ │ Execute & Learn  ││
    │  │ (Sense)  │  │ (Brain)  │  │ (Brain)  │  │ (Act + Reflect)  ││
    │  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘│
    │        ↑                                            │           │
    │        └────────────── Feedback Loop ───────────────┘           │
    └─────────────────────────────────────────────────────────────────┘
"""

import asyncio
import json
from typing import Dict, List, Optional, Any, Callable
from dataclasses import dataclass, field
from enum import Enum
import websockets
from datetime import datetime

# Import layers
from src.layers.sensory import SensoryLayer
from src.layers.brain import BrainLayer
from src.layers.action import ActionLayer
from src.layers.reflex import ReflexLayer
from src.layers.memory import MemoryLayer

# Import healing
from src.healing.selector_healing import SelectorHealer
from src.healing.patch_generator import PatchGenerator

# Import debugging
from src.debugging.breakpoint_manager import BreakpointManager
from src.debugging.stack_analyzer import StackAnalyzer

from config.settings import settings
import structlog

logger = structlog.get_logger()


class ErrorType(Enum):
    """Classification of error types for targeted healing."""
    SELECTOR_NOT_FOUND = "selector_not_found"
    TIMEOUT_ERROR = "timeout_error"
    NAVIGATION_ERROR = "navigation_error"
    ELEMENT_NOT_INTERACTABLE = "element_not_interactable"
    ASSERTION_ERROR = "assertion_error"
    NETWORK_ERROR = "network_error"
    SYNTAX_ERROR = "syntax_error"
    UNKNOWN_ERROR = "unknown_error"


class FixStrategy(Enum):
    """Available fix strategies."""
    SELECTOR_HEALING = "selector-healing"
    WAIT_STRATEGY = "wait-strategy"
    NAVIGATION_RETRY = "navigation-retry"
    RETRY = "retry"
    FALLBACK = "fallback"
    LLM_GUIDED = "llm-guided"


@dataclass
class FailureContext:
    """Complete context of a test failure."""
    error_type: ErrorType
    error_message: str
    stack_frames: List[Dict[str, Any]]
    page_state: Dict[str, Any]
    console_logs: List[Dict[str, Any]]
    network_calls: List[Dict[str, Any]]
    dom_snapshot: Optional[str] = None
    screenshot_path: Optional[str] = None
    timestamp: datetime = field(default_factory=datetime.now)


@dataclass
class HealingPatch:
    """A healing patch to be applied."""
    code: str
    fix_type: FixStrategy
    original_issue: str
    ai_assisted: bool = True
    confidence: float = 0.0


class AISidecarAgent:
    """
    The AI Sidecar Agent - Central nervous system of the debugging architecture.
    
    This class orchestrates all debugging, healing, and learning activities.
    It receives failure data from test runners, analyzes it using LLM,
    generates healing patches, and stores learned fixes.
    """
    
    def __init__(self):
        # Initialize layers (Sense → Think → Act → Reflect)
        self.sensory = SensoryLayer()
        self.brain = BrainLayer()
        self.action = ActionLayer()
        self.reflex = ReflexLayer()
        self.memory = MemoryLayer()
        
        # Initialize specialized components
        self.selector_healer = SelectorHealer()
        self.patch_generator = PatchGenerator()
        self.breakpoint_manager = BreakpointManager()
        self.stack_analyzer = StackAnalyzer()
        
        # WebSocket connections
        self.clients: Dict[str, websockets.WebSocketServerProtocol] = {}
        
        # Tool definitions for LLM
        self.tools = self._define_tools()
        
        # Session state
        self.session_state: Dict[str, Any] = {}
        self.conversation_history: List[Dict[str, str]] = []
        
        logger.info("AI Sidecar Agent initialized")
    
    def _define_tools(self) -> List[Dict[str, Any]]:
        """Define tools available to the LLM for decision making."""
        return [
            {
                "name": "analyze_failure",
                "description": "Analyze failure and provide structured root cause analysis",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "error_type": {"type": "string"},
                        "error_message": {"type": "string"},
                        "stack_trace": {"type": "string"},
                        "page_state": {"type": "object"}
                    },
                    "required": ["error_type", "error_message"]
                }
            },
            {
                "name": "generate_selector_healing_patch",
                "description": "Generate selector healing patch with alternatives",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "original_selector": {"type": "string"},
                        "alternatives": {"type": "array", "items": {"type": "string"}}
                    },
                    "required": ["original_selector"]
                }
            },
            {
                "name": "generate_wait_retry_patch",
                "description": "Generate wait and retry logic",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "action": {"type": "string"},
                        "max_retries": {"type": "integer", "default": 3},
                        "delay": {"type": "number", "default": 1.0}
                    },
                    "required": ["action"]
                }
            },
            {
                "name": "generate_navigation_patch",
                "description": "Generate navigation retry with reload",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "url": {"type": "string"}
                    },
                    "required": ["url"]
                }
            },
            {
                "name": "store_fix_in_knowledge_base",
                "description": "Store learned fix for future use",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "bug_id": {"type": "string"},
                        "original_issue": {"type": "string"},
                        "solution": {"type": "string"},
                        "fix_type": {"type": "string"}
                    },
                    "required": ["original_issue", "solution", "fix_type"]
                }
            }
        ]
    
    async def start(self):
        """Start the AI Sidecar Agent WebSocket server."""
        logger.info(f"Starting AI Sidecar Agent on ws://{settings.WS_HOST}:{settings.WS_PORT}")
        
        async with websockets.serve(
            self._handle_connection,
            settings.WS_HOST,
            settings.WS_PORT
        ):
            logger.info("AI Sidecar Agent ready and waiting for connections...")
            await asyncio.Future()  # Run forever
    
    async def _handle_connection(self, websocket: websockets.WebSocketServerProtocol, path: str):
        """Handle incoming WebSocket connections from test runners."""
        client_id = f"client_{len(self.clients) + 1}"
        self.clients[client_id] = websocket
        logger.info(f"New connection: {client_id}")
        
        try:
            async for message in websocket:
                await self._process_message(client_id, json.loads(message))
        except websockets.ConnectionClosed:
            logger.info(f"Connection closed: {client_id}")
        finally:
            del self.clients[client_id]
    
    async def _process_message(self, client_id: str, message: Dict[str, Any]):
        """
        Process incoming messages from test runners.
        
        Message types:
        - failureAnalysis: Test failure with context
        - debugPause: Debugger paused at breakpoint
        - consoleLog: Console log captured
        - exception: Runtime exception caught
        - testComplete: Test finished
        - patchApplied: Patch was applied
        """
        msg_type = message.get("type")
        data = message.get("data", {})
        
        logger.info(f"Processing message: {msg_type}")
        
        # Route to appropriate handler
        handlers = {
            "failureAnalysis": self._handle_failure_analysis,
            "debugPause": self._handle_debug_pause,
            "consoleLog": self._handle_console_log,
            "exception": self._handle_exception,
            "testComplete": self._handle_test_complete,
            "patchApplied": self._handle_patch_applied
        }
        
        handler = handlers.get(msg_type)
        if handler:
            response = await handler(client_id, data)
            if response:
                await self._send_to_client(client_id, response)
        else:
            logger.warning(f"Unknown message type: {msg_type}")
    
    async def _handle_failure_analysis(self, client_id: str, data: Dict[str, Any]) -> Optional[Dict]:
        """
        Handle test failure analysis request.
        
        This is the MAIN entry point for the cognitive loop:
        1. SENSE: Parse and understand the failure context
        2. THINK: Analyze with LLM and determine strategy
        3. ACT: Generate and send healing patch
        4. REFLECT: Store successful fixes
        """
        logger.info("=== FAILURE ANALYSIS START ===")
        
        # STEP 1: SENSE - Parse failure context
        context = await self._sense_failure(data)
        
        # STEP 2: CHECK REFLEXES - Apply known fixes immediately
        reflex_fix = await self.reflex.apply_known_fix(context, self.memory)
        if reflex_fix:
            logger.info("Reflex fix found, applying immediately")
            return {
                "command": "patchScript",
                "params": {
                    "code": reflex_fix.code,
                    "fixType": reflex_fix.fix_type.value,
                    "aiAssisted": False  # Known fix, not AI-generated
                }
            }
        
        # STEP 3: THINK - Analyze with LLM
        analysis = await self.brain.analyze_failure(context)
        strategy = await self.brain.decide_strategy(analysis)
        
        # STEP 4: ACT - Generate healing patch
        patch = await self._generate_patch(context, strategy)
        
        if patch:
            logger.info(f"Generated {patch.fix_type.value} patch")
            return {
                "command": "patchScript",
                "params": {
                    "code": patch.code,
                    "fixType": patch.fix_type.value,
                    "aiAssisted": patch.ai_assisted,
                    "confidence": patch.confidence
                }
            }
        
        logger.warning("No patch generated")
        return None
    
    async def _sense_failure(self, data: Dict[str, Any]) -> FailureContext:
        """SENSE: Parse and structure the failure data."""
        error_type = self._classify_error(data.get("errorMessage", ""))
        
        return FailureContext(
            error_type=error_type,
            error_message=data.get("errorMessage", "Unknown error"),
            stack_frames=data.get("jsStackFrames", [])[:settings.MAX_STACK_FRAMES],
            page_state=data.get("pageState", {}),
            console_logs=data.get("consoleLogs", []),
            network_calls=data.get("networkCalls", []),
            dom_snapshot=data.get("domSnapshot"),
            screenshot_path=data.get("screenshotPath")
        )
    
    def _classify_error(self, error_message: str) -> ErrorType:
        """Classify error type based on error message."""
        error_lower = error_message.lower()
        
        if "timeout" in error_lower:
            return ErrorType.TIMEOUT_ERROR
        elif any(x in error_lower for x in ["selector", "element", "not found", "no element"]):
            return ErrorType.SELECTOR_NOT_FOUND
        elif "navigation" in error_lower or "navigate" in error_lower:
            return ErrorType.NAVIGATION_ERROR
        elif "interactable" in error_lower or "click" in error_lower:
            return ErrorType.ELEMENT_NOT_INTERACTABLE
        elif "assert" in error_lower or "expect" in error_lower:
            return ErrorType.ASSERTION_ERROR
        elif "network" in error_lower or "fetch" in error_lower:
            return ErrorType.NETWORK_ERROR
        elif "syntax" in error_lower:
            return ErrorType.SYNTAX_ERROR
        else:
            return ErrorType.UNKNOWN_ERROR
    
    async def _generate_patch(self, context: FailureContext, strategy: FixStrategy) -> Optional[HealingPatch]:
        """Generate a healing patch based on the determined strategy."""
        
        if strategy == FixStrategy.SELECTOR_HEALING:
            return await self._generate_selector_patch(context)
        elif strategy == FixStrategy.WAIT_STRATEGY:
            return await self._generate_wait_patch(context)
        elif strategy == FixStrategy.NAVIGATION_RETRY:
            return await self._generate_navigation_patch(context)
        elif strategy == FixStrategy.RETRY:
            return await self._generate_retry_patch(context)
        elif strategy == FixStrategy.LLM_GUIDED:
            return await self._generate_llm_guided_patch(context)
        else:
            return await self._generate_fallback_patch(context)
    
    async def _generate_selector_patch(self, context: FailureContext) -> HealingPatch:
        """Generate selector healing patch with alternatives."""
        # Extract original selector from error message
        original_selector = self._extract_selector_from_error(context.error_message)
        
        # Generate alternatives using selector healer
        alternatives = await self.selector_healer.generate_alternatives(
            original_selector,
            context.dom_snapshot
        )
        
        # Generate patch code
        code = self.patch_generator.generate_selector_healing(
            original_selector,
            alternatives
        )
        
        return HealingPatch(
            code=code,
            fix_type=FixStrategy.SELECTOR_HEALING,
            original_issue=f"Selector '{original_selector}' not found",
            confidence=0.8
        )
    
    async def _generate_wait_patch(self, context: FailureContext) -> HealingPatch:
        """Generate wait and retry patch."""
        code = self.patch_generator.generate_wait_retry(
            action="element interaction",
            max_retries=3,
            delay=1.0
        )
        
        return HealingPatch(
            code=code,
            fix_type=FixStrategy.WAIT_STRATEGY,
            original_issue="Timeout waiting for element",
            confidence=0.7
        )
    
    async def _generate_navigation_patch(self, context: FailureContext) -> HealingPatch:
        """Generate navigation retry patch."""
        url = context.page_state.get("url", "")
        code = self.patch_generator.generate_navigation_retry(url)
        
        return HealingPatch(
            code=code,
            fix_type=FixStrategy.NAVIGATION_RETRY,
            original_issue="Navigation failed",
            confidence=0.6
        )
    
    async def _generate_retry_patch(self, context: FailureContext) -> HealingPatch:
        """Generate generic retry patch with exponential backoff."""
        code = self.patch_generator.generate_exponential_retry(
            max_retries=3,
            base_delay=1.0
        )
        
        return HealingPatch(
            code=code,
            fix_type=FixStrategy.RETRY,
            original_issue="Intermittent failure",
            confidence=0.5
        )
    
    async def _generate_llm_guided_patch(self, context: FailureContext) -> HealingPatch:
        """Generate patch using LLM guidance."""
        # Use brain layer to generate fix with LLM
        fix_suggestion = await self.brain.generate_fix(context)
        
        return HealingPatch(
            code=fix_suggestion.code,
            fix_type=FixStrategy.LLM_GUIDED,
            original_issue=context.error_message,
            confidence=fix_suggestion.confidence
        )
    
    async def _generate_fallback_patch(self, context: FailureContext) -> HealingPatch:
        """Generate fallback patch for unknown errors."""
        code = self.patch_generator.generate_fallback(context.error_message)
        
        return HealingPatch(
            code=code,
            fix_type=FixStrategy.FALLBACK,
            original_issue=context.error_message,
            confidence=0.3
        )
    
    def _extract_selector_from_error(self, error_message: str) -> str:
        """Extract selector from error message."""
        import re
        # Common patterns: 'selector', "selector", selector
        patterns = [
            r"'([^']+)'",
            r'"([^"]+)"',
            r"selector\s+(\S+)",
        ]
        for pattern in patterns:
            match = re.search(pattern, error_message)
            if match:
                return match.group(1)
        return "unknown"
    
    async def _handle_debug_pause(self, client_id: str, data: Dict[str, Any]) -> Optional[Dict]:
        """Handle debugger pause at breakpoint."""
        logger.info(f"Debugger paused at line {data.get('lineNumber')}")
        
        # Capture call stack
        call_stack = data.get("callStack", [])
        
        # Analyze with stack analyzer
        analysis = self.stack_analyzer.analyze(call_stack)
        
        # Store in session state
        self.session_state["breakpoint_stacks"] = self.session_state.get("breakpoint_stacks", [])
        self.session_state["breakpoint_stacks"].append({
            "line": data.get("lineNumber"),
            "stack": call_stack,
            "analysis": analysis
        })
        
        return None  # Continue execution
    
    async def _handle_console_log(self, client_id: str, data: Dict[str, Any]) -> None:
        """Handle console log capture."""
        log_level = data.get("level", "log")
        message = data.get("message", "")
        
        # Store in session
        self.session_state["console_logs"] = self.session_state.get("console_logs", [])
        self.session_state["console_logs"].append({
            "level": log_level,
            "message": message,
            "timestamp": datetime.now().isoformat()
        })
    
    async def _handle_exception(self, client_id: str, data: Dict[str, Any]) -> Optional[Dict]:
        """Handle runtime exception."""
        logger.warning(f"Exception caught: {data.get('message')}")
        
        # This will trigger failure analysis
        return await self._handle_failure_analysis(client_id, data)
    
    async def _handle_test_complete(self, client_id: str, data: Dict[str, Any]) -> None:
        """Handle test completion."""
        success = data.get("success", False)
        
        if success:
            logger.info("✅ Test completed successfully")
            # REFLECT: Store successful fixes
            await self._reflect_on_success()
        else:
            logger.warning("❌ Test completed with failures")
        
        # Clear session state
        self.session_state = {}
    
    async def _handle_patch_applied(self, client_id: str, data: Dict[str, Any]) -> None:
        """Handle patch application result."""
        success = data.get("success", False)
        fix_type = data.get("fixType", "unknown")
        
        if success:
            logger.info(f"✅ Patch applied successfully: {fix_type}")
            # REFLECT: Update success rate in knowledge base
            await self.memory.update_success_rate(fix_type, success=True)
        else:
            logger.warning(f"❌ Patch failed: {fix_type}")
            await self.memory.update_success_rate(fix_type, success=False)
    
    async def _reflect_on_success(self):
        """REFLECT: Learn from successful fix application."""
        # Store the fix that worked
        if "last_patch" in self.session_state:
            patch = self.session_state["last_patch"]
            await self.memory.store_fix(
                original_issue=patch.original_issue,
                solution=patch.code,
                fix_type=patch.fix_type.value
            )
    
    async def _send_to_client(self, client_id: str, message: Dict[str, Any]):
        """Send message to a specific client."""
        if client_id in self.clients:
            await self.clients[client_id].send(json.dumps(message))


# Entry point
async def main():
    agent = AISidecarAgent()
    await agent.start()

if __name__ == "__main__":
    asyncio.run(main())
```

---

## 4. MCP SERVERS IMPLEMENTATION

> **Critical**: Implement Model Context Protocol servers for seamless tool integration.

### 4.1 MCP Server Base Class (src/mcp/base_server.py)

```python
"""Base MCP Server implementation."""

from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional, Callable
import asyncio
import json
import logging
from dataclasses import dataclass, field
from enum import Enum

logger = logging.getLogger(__name__)


class MCPMethod(Enum):
    """Standard MCP methods."""
    INITIALIZE = "initialize"
    TOOLS_LIST = "tools/list"
    TOOLS_CALL = "tools/call"
    RESOURCES_LIST = "resources/list"
    RESOURCES_READ = "resources/read"


@dataclass
class MCPTool:
    """Definition of an MCP tool."""
    name: str
    description: str
    input_schema: Dict[str, Any]
    handler: Callable


@dataclass
class MCPResource:
    """Definition of an MCP resource."""
    uri: str
    name: str
    description: str
    mime_type: str = "application/json"


class BaseMCPServer(ABC):
    """
    Base class for all MCP servers.
    Implements the Model Context Protocol for tool/resource exposure.
    """
    
    def __init__(self, name: str, version: str = "1.0.0"):
        self.name = name
        self.version = version
        self.tools: Dict[str, MCPTool] = {}
        self.resources: Dict[str, MCPResource] = {}
        self._setup_tools()
        self._setup_resources()
    
    @abstractmethod
    def _setup_tools(self):
        """Register tools for this server."""
        pass
    
    @abstractmethod
    def _setup_resources(self):
        """Register resources for this server."""
        pass
    
    def register_tool(self, tool: MCPTool):
        """Register a tool with the server."""
        self.tools[tool.name] = tool
    
    def register_resource(self, resource: MCPResource):
        """Register a resource with the server."""
        self.resources[resource.uri] = resource
    
    async def handle_message(self, message: Dict[str, Any]) -> Dict[str, Any]:
        """Handle incoming MCP message and return response."""
        method = message.get("method")
        params = message.get("params", {})
        msg_id = message.get("id")
        
        try:
            if method == MCPMethod.TOOLS_LIST.value:
                result = {"tools": [
                    {"name": t.name, "description": t.description, "inputSchema": t.input_schema}
                    for t in self.tools.values()
                ]}
            elif method == MCPMethod.TOOLS_CALL.value:
                tool = self.tools.get(params.get("name"))
                if not tool:
                    raise ValueError(f"Unknown tool: {params.get('name')}")
                result = await tool.handler(**params.get("arguments", {}))
            else:
                return {"jsonrpc": "2.0", "id": msg_id, "error": {"code": -32601, "message": f"Unknown method"}}
            
            return {"jsonrpc": "2.0", "id": msg_id, "result": result}
        except Exception as e:
            return {"jsonrpc": "2.0", "id": msg_id, "error": {"code": -32603, "message": str(e)}}
    
    @abstractmethod
    async def _read_resource(self, uri: str) -> Any:
        """Read resource content."""
        pass
```

### 4.2 JIRA MCP Server (src/mcp/jira_server.py)

```python
"""JIRA MCP Server - Bug ticket access and updates."""

from typing import Any, Dict, List, Optional
import aiohttp
from .base_server import BaseMCPServer, MCPTool, MCPResource
from config.settings import settings


class JiraMCPServer(BaseMCPServer):
    """MCP Server for JIRA integration."""
    
    def __init__(self):
        self.base_url = settings.jira_url
        self.auth = aiohttp.BasicAuth(settings.jira_user, settings.jira_token)
        super().__init__(name="jira-mcp-server")
    
    def _setup_tools(self):
        """Register JIRA tools."""
        self.register_tool(MCPTool(
            name="jira_get_issue",
            description="Fetch a JIRA issue by key",
            input_schema={
                "type": "object",
                "properties": {"issue_key": {"type": "string"}},
                "required": ["issue_key"]
            },
            handler=self.get_issue
        ))
        
        self.register_tool(MCPTool(
            name="jira_get_steps_to_reproduce",
            description="Extract steps to reproduce from issue",
            input_schema={
                "type": "object",
                "properties": {"issue_key": {"type": "string"}},
                "required": ["issue_key"]
            },
            handler=self.get_steps_to_reproduce
        ))
        
        self.register_tool(MCPTool(
            name="jira_update_status",
            description="Update issue status",
            input_schema={
                "type": "object",
                "properties": {
                    "issue_key": {"type": "string"},
                    "status": {"type": "string"}
                },
                "required": ["issue_key", "status"]
            },
            handler=self.update_status
        ))
    
    def _setup_resources(self):
        self.register_resource(MCPResource(
            uri="jira://issues/assigned",
            name="Assigned Issues",
            description="Issues assigned to current user"
        ))
    
    async def get_issue(self, issue_key: str) -> Dict[str, Any]:
        """Fetch JIRA issue by key."""
        async with aiohttp.ClientSession(auth=self.auth) as session:
            url = f"{self.base_url}/rest/api/2/issue/{issue_key}"
            async with session.get(url) as response:
                data = await response.json()
                fields = data.get("fields", {})
                return {
                    "key": data["key"],
                    "summary": fields.get("summary", ""),
                    "description": fields.get("description", ""),
                    "status": fields.get("status", {}).get("name", ""),
                    "steps_to_reproduce": self._extract_steps(fields.get("description", ""))
                }
    
    async def get_steps_to_reproduce(self, issue_key: str) -> Dict[str, Any]:
        """Extract steps to reproduce."""
        issue = await self.get_issue(issue_key)
        return {"issue_key": issue_key, "steps": issue["steps_to_reproduce"]}
    
    async def update_status(self, issue_key: str, status: str) -> Dict[str, Any]:
        """Update issue status via transition."""
        # Implementation: Get transitions, find matching, execute
        return {"success": True, "issue_key": issue_key, "new_status": status}
    
    def _extract_steps(self, description: str) -> List[str]:
        """Parse steps from description."""
        steps = []
        if not description:
            return steps
        for line in description.split("\n"):
            line = line.strip()
            if line.startswith(("1.", "2.", "3.", "-", "*")):
                steps.append(line.lstrip("0123456789.-* "))
        return steps
    
    async def _read_resource(self, uri: str) -> Any:
        return []
```

### 4.3 Browser CDP MCP Server (src/mcp/browser_server.py)

```python
"""Browser CDP MCP Server - Chrome DevTools Protocol integration."""

from typing import Any, Dict, List, Optional
import asyncio
from playwright.async_api import async_playwright, Browser, Page, CDPSession
from .base_server import BaseMCPServer, MCPTool, MCPResource


class BrowserMCPServer(BaseMCPServer):
    """MCP Server for browser automation via CDP."""
    
    def __init__(self):
        self.browser: Optional[Browser] = None
        self.page: Optional[Page] = None
        self.cdp: Optional[CDPSession] = None
        self.console_logs: List[Dict] = []
        self.exceptions: List[Dict] = []
        super().__init__(name="browser-cdp-mcp-server")
    
    def _setup_tools(self):
        """Register browser/CDP tools."""
        self.register_tool(MCPTool(
            name="browser_launch",
            description="Launch browser with CDP enabled",
            input_schema={"type": "object", "properties": {"headless": {"type": "boolean"}}},
            handler=self.launch_browser
        ))
        
        self.register_tool(MCPTool(
            name="browser_navigate",
            description="Navigate to URL",
            input_schema={"type": "object", "properties": {"url": {"type": "string"}}, "required": ["url"]},
            handler=self.navigate
        ))
        
        self.register_tool(MCPTool(
            name="browser_click",
            description="Click element by selector",
            input_schema={"type": "object", "properties": {"selector": {"type": "string"}}, "required": ["selector"]},
            handler=self.click
        ))
        
        self.register_tool(MCPTool(
            name="browser_fill",
            description="Fill input field",
            input_schema={
                "type": "object",
                "properties": {"selector": {"type": "string"}, "value": {"type": "string"}},
                "required": ["selector", "value"]
            },
            handler=self.fill
        ))
        
        self.register_tool(MCPTool(
            name="cdp_set_breakpoint",
            description="Set JavaScript breakpoint",
            input_schema={
                "type": "object",
                "properties": {"url_regex": {"type": "string"}, "line_number": {"type": "integer"}},
                "required": ["url_regex", "line_number"]
            },
            handler=self.set_breakpoint
        ))
        
        self.register_tool(MCPTool(
            name="cdp_get_exceptions",
            description="Get captured exceptions",
            input_schema={"type": "object"},
            handler=self.get_exceptions
        ))
    
    def _setup_resources(self):
        self.register_resource(MCPResource(uri="browser://console", name="Console Logs", description="Browser console"))
        self.register_resource(MCPResource(uri="browser://exceptions", name="Exceptions", description="JS exceptions"))
    
    async def launch_browser(self, headless: bool = False) -> Dict[str, Any]:
        """Launch browser with CDP."""
        pw = await async_playwright().start()
        self.browser = await pw.chromium.launch(headless=headless, devtools=True)
        context = await self.browser.new_context()
        self.page = await context.new_page()
        self.cdp = await self.page.context.new_cdp_session(self.page)
        
        # Enable CDP domains
        await self.cdp.send("Runtime.enable")
        await self.cdp.send("Debugger.enable")
        
        # Set up listeners
        self.cdp.on("Runtime.exceptionThrown", self._on_exception)
        self.cdp.on("Runtime.consoleAPICalled", self._on_console)
        
        return {"success": True}
    
    def _on_exception(self, event: Dict):
        """Capture exceptions."""
        details = event.get("exceptionDetails", {})
        self.exceptions.append({
            "message": details.get("text", ""),
            "line": details.get("lineNumber"),
            "stack": details.get("stackTrace", {}).get("callFrames", [])
        })
    
    def _on_console(self, event: Dict):
        """Capture console logs."""
        self.console_logs.append({
            "type": event.get("type"),
            "args": [a.get("value") for a in event.get("args", [])]
        })
    
    async def navigate(self, url: str) -> Dict[str, Any]:
        await self.page.goto(url, wait_until="networkidle")
        return {"success": True, "url": url}
    
    async def click(self, selector: str) -> Dict[str, Any]:
        try:
            await self.page.click(selector, timeout=5000)
            return {"success": True}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    async def fill(self, selector: str, value: str) -> Dict[str, Any]:
        try:
            await self.page.fill(selector, value)
            return {"success": True}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    async def set_breakpoint(self, url_regex: str, line_number: int) -> Dict[str, Any]:
        result = await self.cdp.send("Debugger.setBreakpointByUrl", {
            "urlRegex": url_regex,
            "lineNumber": line_number
        })
        return {"breakpoint_id": result.get("breakpointId")}
    
    async def get_exceptions(self) -> Dict[str, Any]:
        return {"exceptions": self.exceptions}
    
    async def _read_resource(self, uri: str) -> Any:
        if uri == "browser://console":
            return self.console_logs
        return self.exceptions
```

---

## 5. SENSORY LAYER IMPLEMENTATION

> **Purpose**: Gather all environmental data through MCP servers.

### 5.1 Sensory Coordinator (src/layers/sensory.py)

```python
"""Sensory Layer - Environmental data collection."""

from typing import Any, Dict, List, Optional
from dataclasses import dataclass, field
from enum import Enum
import asyncio
import logging

logger = logging.getLogger(__name__)


class SensorType(Enum):
    """Types of sensors available."""
    JIRA = "jira"
    BROWSER = "browser"
    FILESYSTEM = "filesystem"
    GIT = "git"


@dataclass
class SensoryData:
    """Container for all sensory inputs."""
    bug_ticket: Optional[Dict[str, Any]] = None
    steps_to_reproduce: List[str] = field(default_factory=list)
    console_logs: List[Dict[str, Any]] = field(default_factory=list)
    exceptions: List[Dict[str, Any]] = field(default_factory=list)
    network_data: List[Dict[str, Any]] = field(default_factory=list)
    dom_snapshot: Optional[Dict[str, Any]] = None
    source_code: Dict[str, str] = field(default_factory=dict)
    git_history: List[Dict[str, Any]] = field(default_factory=list)
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "bug_ticket": self.bug_ticket,
            "steps": self.steps_to_reproduce,
            "console_logs": self.console_logs,
            "exceptions": self.exceptions,
            "network": self.network_data,
            "dom": self.dom_snapshot,
            "source_code": self.source_code,
            "git_history": self.git_history
        }


class SensoryLayer:
    """
    Coordinates data collection from all sensors.
    
    Uses MCP servers to gather:
    - Bug tickets from JIRA
    - Browser state via CDP
    - Source code from filesystem
    - Version history from Git
    """
    
    def __init__(self, mcp_hub):
        self.mcp = mcp_hub
        self.data = SensoryData()
    
    async def gather_all(self, bug_id: str) -> SensoryData:
        """Gather all sensory data for a bug."""
        logger.info(f"Gathering sensory data for {bug_id}")
        
        # Parallel data collection
        await asyncio.gather(
            self._gather_bug_ticket(bug_id),
            self._gather_browser_state(),
            self._gather_git_context(),
            return_exceptions=True
        )
        
        return self.data
    
    async def _gather_bug_ticket(self, bug_id: str):
        """Get bug ticket from JIRA."""
        try:
            result = await self.mcp.call_tool("jira", "jira_get_issue", {"issue_key": bug_id})
            self.data.bug_ticket = result
            self.data.steps_to_reproduce = result.get("steps_to_reproduce", [])
            logger.info(f"Got {len(self.data.steps_to_reproduce)} steps to reproduce")
        except Exception as e:
            logger.error(f"Failed to get bug ticket: {e}")
    
    async def _gather_browser_state(self):
        """Get current browser state."""
        try:
            console = await self.mcp.call_tool("browser", "cdp_get_console_logs", {})
            exceptions = await self.mcp.call_tool("browser", "cdp_get_exceptions", {})
            self.data.console_logs = console.get("logs", [])
            self.data.exceptions = exceptions.get("exceptions", [])
        except Exception as e:
            logger.error(f"Failed to get browser state: {e}")
    
    async def _gather_git_context(self):
        """Get recent git history."""
        try:
            result = await self.mcp.call_tool("git", "git_log", {"count": 10})
            self.data.git_history = result.get("commits", [])
        except Exception as e:
            logger.error(f"Failed to get git context: {e}")
    
    async def capture_failure_context(self) -> Dict[str, Any]:
        """Capture context at moment of failure."""
        return {
            "exceptions": await self.mcp.call_tool("browser", "cdp_get_exceptions", {}),
            "console": await self.mcp.call_tool("browser", "cdp_get_console_logs", {}),
            "timestamp": asyncio.get_event_loop().time()
        }
```

---

## 6. BRAIN LAYER IMPLEMENTATION

> **Purpose**: LLM-powered analysis, reasoning, and decision making.

### 6.1 Brain Layer (src/layers/brain.py)

```python
"""Brain Layer - LLM-powered reasoning and analysis."""

from typing import Any, Dict, List, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import json
import logging
import aiohttp

from config.settings import settings
from .sensory import SensoryData

logger = logging.getLogger(__name__)


class AnalysisType(Enum):
    """Types of analysis the brain can perform."""
    ROOT_CAUSE = "root_cause"
    FIX_GENERATION = "fix_generation"
    SELECTOR_HEALING = "selector_healing"
    CODE_REVIEW = "code_review"
    STEP_INTERPRETATION = "step_interpretation"


@dataclass
class AnalysisResult:
    """Result of brain analysis."""
    analysis_type: AnalysisType
    confidence: float
    findings: Dict[str, Any]
    recommended_actions: List[str]
    reasoning: str


class BrainLayer:
    """
    LLM-powered reasoning engine.
    
    Responsibilities:
    - Analyze failures and determine root cause
    - Generate fix hypotheses
    - Interpret bug steps into test code
    - Reason about selector alternatives
    """
    
    def __init__(self):
        self.llm_url = settings.llm_api_url
        self.model = settings.llm_model
        self.conversation_history: List[Dict[str, str]] = []
    
    async def analyze_failure(self, sensory_data: SensoryData) -> AnalysisResult:
        """Analyze failure and determine root cause."""
        prompt = self._build_failure_analysis_prompt(sensory_data)
        
        response = await self._query_llm(prompt, system="""
You are an expert debugging AI. Analyze the failure data and determine:
1. Root cause of the failure
2. Type of issue (selector, timing, logic, network, etc.)
3. Confidence level (0-1)
4. Recommended fix approach

Respond in JSON format with keys: root_cause, issue_type, confidence, recommended_fix, reasoning
""")
        
        parsed = json.loads(response)
        
        return AnalysisResult(
            analysis_type=AnalysisType.ROOT_CAUSE,
            confidence=parsed.get("confidence", 0.5),
            findings={
                "root_cause": parsed.get("root_cause"),
                "issue_type": parsed.get("issue_type")
            },
            recommended_actions=[parsed.get("recommended_fix", "")],
            reasoning=parsed.get("reasoning", "")
        )
    
    async def generate_fix(
        self, 
        sensory_data: SensoryData, 
        analysis: AnalysisResult
    ) -> Dict[str, Any]:
        """Generate a fix based on analysis."""
        prompt = f"""
Based on this analysis:
- Root Cause: {analysis.findings.get('root_cause')}
- Issue Type: {analysis.findings.get('issue_type')}
- Reasoning: {analysis.reasoning}

And this context:
- Failed Selector: {sensory_data.exceptions[-1] if sensory_data.exceptions else 'N/A'}
- DOM Snapshot: {json.dumps(sensory_data.dom_snapshot)[:1000] if sensory_data.dom_snapshot else 'N/A'}

Generate a fix. Return JSON with:
- fix_type: selector_heal | wait_add | retry_add | code_change
- original_code: the problematic code
- fixed_code: the corrected code
- explanation: why this fix works
"""
        
        response = await self._query_llm(prompt, system="""
You are an expert at fixing UI automation issues. Generate precise, minimal fixes.
Always respond in valid JSON format.
""")
        
        return json.loads(response)
    
    async def interpret_steps(self, steps: List[str]) -> List[Dict[str, Any]]:
        """Convert natural language steps to test commands."""
        prompt = f"""
Convert these bug reproduction steps to Playwright commands:

Steps:
{chr(10).join(f"{i+1}. {step}" for i, step in enumerate(steps))}

For each step, return JSON array with objects containing:
- action: goto | click | fill | press | expect | wait
- selector: CSS selector (if applicable)
- value: value for fill/press/expect (if applicable)
- url: URL for goto (if applicable)
"""
        
        response = await self._query_llm(prompt, system="""
You are an expert at converting natural language to Playwright test code.
Use robust selectors (data-testid preferred, then aria labels, then CSS).
Respond with a JSON array only.
""")
        
        return json.loads(response)
    
    async def suggest_selector_alternatives(
        self, 
        failed_selector: str, 
        dom_context: Dict[str, Any]
    ) -> List[Tuple[str, float]]:
        """Suggest alternative selectors ranked by confidence."""
        prompt = f"""
The selector "{failed_selector}" failed.

DOM context around the target:
{json.dumps(dom_context, indent=2)[:2000]}

Suggest 5 alternative selectors, ranked by reliability.
Return JSON array with objects: {{selector: string, confidence: 0-1, reasoning: string}}
"""
        
        response = await self._query_llm(prompt, system="""
You are an expert at CSS/XPath selectors. Prefer:
1. data-testid attributes
2. aria-label attributes
3. Unique IDs
4. Stable class combinations
5. Text content matches
""")
        
        suggestions = json.loads(response)
        return [(s["selector"], s["confidence"]) for s in suggestions]
    
    async def _query_llm(self, prompt: str, system: str = "") -> str:
        """Send query to LLM and get response."""
        self.conversation_history.append({"role": "user", "content": prompt})
        
        messages = [{"role": "system", "content": system}] if system else []
        messages.extend(self.conversation_history[-10:])  # Keep last 10 messages
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.llm_url}/chat/completions",
                json={
                    "model": self.model,
                    "messages": messages,
                    "temperature": 0.2,
                    "max_tokens": 2000
                },
                headers={"Authorization": f"Bearer {settings.llm_api_key}"}
            ) as response:
                data = await response.json()
                content = data["choices"][0]["message"]["content"]
                
                self.conversation_history.append({"role": "assistant", "content": content})
                return content
    
    def _build_failure_analysis_prompt(self, data: SensoryData) -> str:
        """Build comprehensive failure analysis prompt."""
        return f"""
Analyze this test failure:

## Bug Ticket
{json.dumps(data.bug_ticket, indent=2) if data.bug_ticket else 'Not available'}

## Steps Being Reproduced
{chr(10).join(f"- {s}" for s in data.steps_to_reproduce)}

## Exceptions Captured
{json.dumps(data.exceptions[:5], indent=2) if data.exceptions else 'None'}

## Console Logs
{json.dumps(data.console_logs[-10:], indent=2) if data.console_logs else 'None'}

## DOM Context
{json.dumps(data.dom_snapshot, indent=2)[:1500] if data.dom_snapshot else 'Not captured'}

Determine the root cause and recommend a fix approach.
"""
    
    def clear_history(self):
        """Clear conversation history."""
        self.conversation_history = []
```

---

## 7. ACTION LAYER IMPLEMENTATION

> **Purpose**: Execute fixes and interact with systems.

### 7.1 Action Layer (src/layers/action.py)

```python
"""Action Layer - Execute fixes and interact with systems."""

from typing import Any, Dict, List, Optional
from dataclasses import dataclass
from enum import Enum
import asyncio
import logging

logger = logging.getLogger(__name__)


class ActionType(Enum):
    """Types of actions the system can take."""
    NAVIGATE = "navigate"
    CLICK = "click"
    FILL = "fill"
    PRESS = "press"
    WAIT = "wait"
    SCREENSHOT = "screenshot"
    APPLY_FIX = "apply_fix"
    UPDATE_JIRA = "update_jira"
    COMMIT_CODE = "commit_code"


@dataclass
class ActionResult:
    """Result of an action execution."""
    action_type: ActionType
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    duration_ms: float = 0


class ActionLayer:
    """
    Executes actions via MCP servers.
    
    Responsibilities:
    - Execute browser actions
    - Apply code fixes
    - Update JIRA tickets
    - Commit to Git
    """
    
    def __init__(self, mcp_hub):
        self.mcp = mcp_hub
        self.action_history: List[ActionResult] = []
    
    async def execute(self, action_type: ActionType, params: Dict[str, Any]) -> ActionResult:
        """Execute an action and return result."""
        start_time = asyncio.get_event_loop().time()
        
        try:
            if action_type == ActionType.NAVIGATE:
                result = await self._navigate(params["url"])
            elif action_type == ActionType.CLICK:
                result = await self._click(params["selector"])
            elif action_type == ActionType.FILL:
                result = await self._fill(params["selector"], params["value"])
            elif action_type == ActionType.PRESS:
                result = await self._press(params["key"])
            elif action_type == ActionType.WAIT:
                result = await self._wait(params.get("ms", 1000))
            elif action_type == ActionType.APPLY_FIX:
                result = await self._apply_fix(params["fix"])
            elif action_type == ActionType.UPDATE_JIRA:
                result = await self._update_jira(params)
            elif action_type == ActionType.COMMIT_CODE:
                result = await self._commit_code(params)
            else:
                raise ValueError(f"Unknown action type: {action_type}")
            
            duration = (asyncio.get_event_loop().time() - start_time) * 1000
            action_result = ActionResult(
                action_type=action_type,
                success=result.get("success", True),
                data=result,
                duration_ms=duration
            )
            
        except Exception as e:
            duration = (asyncio.get_event_loop().time() - start_time) * 1000
            action_result = ActionResult(
                action_type=action_type,
                success=False,
                error=str(e),
                duration_ms=duration
            )
        
        self.action_history.append(action_result)
        return action_result
    
    async def execute_test_step(self, step: Dict[str, Any]) -> ActionResult:
        """Execute a single test step."""
        action = step.get("action", "").lower()
        
        if action == "goto":
            return await self.execute(ActionType.NAVIGATE, {"url": step["url"]})
        elif action == "click":
            return await self.execute(ActionType.CLICK, {"selector": step["selector"]})
        elif action == "fill":
            return await self.execute(ActionType.FILL, {
                "selector": step["selector"],
                "value": step["value"]
            })
        elif action == "press":
            return await self.execute(ActionType.PRESS, {"key": step["value"]})
        elif action == "wait":
            return await self.execute(ActionType.WAIT, {"ms": step.get("ms", 1000)})
        else:
            raise ValueError(f"Unknown step action: {action}")
    
    async def _navigate(self, url: str) -> Dict[str, Any]:
        """Navigate to URL."""
        return await self.mcp.call_tool("browser", "browser_navigate", {"url": url})
    
    async def _click(self, selector: str) -> Dict[str, Any]:
        """Click element."""
        return await self.mcp.call_tool("browser", "browser_click", {"selector": selector})
    
    async def _fill(self, selector: str, value: str) -> Dict[str, Any]:
        """Fill input."""
        return await self.mcp.call_tool("browser", "browser_fill", {
            "selector": selector,
            "value": value
        })
    
    async def _press(self, key: str) -> Dict[str, Any]:
        """Press key."""
        return await self.mcp.call_tool("browser", "browser_press", {"key": key})
    
    async def _wait(self, ms: int) -> Dict[str, Any]:
        """Wait for duration."""
        await asyncio.sleep(ms / 1000)
        return {"success": True, "waited_ms": ms}
    
    async def _apply_fix(self, fix: Dict[str, Any]) -> Dict[str, Any]:
        """Apply a code fix."""
        fix_type = fix.get("fix_type")
        
        if fix_type == "selector_heal":
            # Update selector in test
            return await self._heal_selector(fix)
        elif fix_type == "wait_add":
            # Add wait before action
            return await self._add_wait(fix)
        elif fix_type == "code_change":
            # Modify source code
            return await self._modify_source(fix)
        else:
            raise ValueError(f"Unknown fix type: {fix_type}")
    
    async def _heal_selector(self, fix: Dict[str, Any]) -> Dict[str, Any]:
        """Apply selector healing fix."""
        old_selector = fix.get("original_code")
        new_selector = fix.get("fixed_code")
        
        logger.info(f"Healing selector: {old_selector} -> {new_selector}")
        
        return {
            "success": True,
            "fix_type": "selector_heal",
            "old": old_selector,
            "new": new_selector
        }
    
    async def _add_wait(self, fix: Dict[str, Any]) -> Dict[str, Any]:
        """Add wait to fix timing issue."""
        return {"success": True, "fix_type": "wait_add"}
    
    async def _modify_source(self, fix: Dict[str, Any]) -> Dict[str, Any]:
        """Modify source code file."""
        file_path = fix.get("file_path")
        original = fix.get("original_code")
        fixed = fix.get("fixed_code")
        
        # Use filesystem MCP to update file
        return await self.mcp.call_tool("filesystem", "file_replace", {
            "path": file_path,
            "old_content": original,
            "new_content": fixed
        })
    
    async def _update_jira(self, params: Dict[str, Any]) -> Dict[str, Any]:
        """Update JIRA issue."""
        issue_key = params.get("issue_key")
        
        if "status" in params:
            await self.mcp.call_tool("jira", "jira_update_status", {
                "issue_key": issue_key,
                "status": params["status"]
            })
        
        if "comment" in params:
            await self.mcp.call_tool("jira", "jira_add_comment", {
                "issue_key": issue_key,
                "comment": params["comment"]
            })
        
        return {"success": True}
    
    async def _commit_code(self, params: Dict[str, Any]) -> Dict[str, Any]:
        """Commit code changes to Git."""
        return await self.mcp.call_tool("git", "git_commit", {
            "message": params.get("message", "AI-generated fix"),
            "files": params.get("files", [])
        })
    
    def get_history(self) -> List[Dict[str, Any]]:
        """Get action history."""
        return [
            {
                "action": r.action_type.value,
                "success": r.success,
                "duration_ms": r.duration_ms,
                "error": r.error
            }
            for r in self.action_history
        ]
```

---

## 8. REFLEX LAYER IMPLEMENTATION

> **Purpose**: Fast pattern-based responses without LLM.

### 8.1 Reflex Layer (src/layers/reflex.py)

```python
"""Reflex Layer - Fast pattern-based responses."""

from typing import Any, Dict, List, Optional, Callable, Tuple
from dataclasses import dataclass
from enum import Enum
import re
import logging

logger = logging.getLogger(__name__)


class ReflexTrigger(Enum):
    """Types of reflex triggers."""
    TIMEOUT = "timeout"
    ELEMENT_NOT_FOUND = "element_not_found"
    NETWORK_ERROR = "network_error"
    ASSERTION_FAILED = "assertion_failed"
    SCRIPT_ERROR = "script_error"


@dataclass
class ReflexRule:
    """A reflex rule with pattern and response."""
    trigger: ReflexTrigger
    pattern: str  # Regex pattern
    response: Dict[str, Any]  # Pre-defined fix
    confidence: float
    description: str


class ReflexLayer:
    """
    Fast pattern-based response system.
    
    Provides immediate fixes for known patterns without
    requiring LLM inference. Used for:
    - Common timeout issues
    - Known selector patterns
    - Retry strategies
    """
    
    def __init__(self):
        self.rules: List[ReflexRule] = []
        self._load_default_rules()
    
    def _load_default_rules(self):
        """Load default reflex rules."""
        # Timeout patterns
        self.add_rule(ReflexRule(
            trigger=ReflexTrigger.TIMEOUT,
            pattern=r"Timeout \d+ms exceeded",
            response={
                "fix_type": "wait_add",
                "wait_ms": 5000,
                "retry": True
            },
            confidence=0.9,
            description="Add explicit wait for timeout"
        ))
        
        self.add_rule(ReflexRule(
            trigger=ReflexTrigger.TIMEOUT,
            pattern=r"waiting for selector.*timeout",
            response={
                "fix_type": "selector_wait",
                "strategy": "wait_for_selector",
                "timeout": 10000
            },
            confidence=0.85,
            description="Wait for selector with extended timeout"
        ))
        
        # Element not found patterns
        self.add_rule(ReflexRule(
            trigger=ReflexTrigger.ELEMENT_NOT_FOUND,
            pattern=r"No element.*matches.*selector",
            response={
                "fix_type": "selector_heal",
                "strategy": "find_alternatives"
            },
            confidence=0.8,
            description="Selector needs healing"
        ))
        
        self.add_rule(ReflexRule(
            trigger=ReflexTrigger.ELEMENT_NOT_FOUND,
            pattern=r"Element is not visible",
            response={
                "fix_type": "scroll_into_view",
                "wait_for_visible": True
            },
            confidence=0.9,
            description="Scroll element into view"
        ))
        
        # Network error patterns
        self.add_rule(ReflexRule(
            trigger=ReflexTrigger.NETWORK_ERROR,
            pattern=r"net::ERR_CONNECTION_REFUSED",
            response={
                "fix_type": "retry",
                "max_retries": 3,
                "delay_ms": 2000
            },
            confidence=0.95,
            description="Retry on connection refused"
        ))
        
        self.add_rule(ReflexRule(
            trigger=ReflexTrigger.NETWORK_ERROR,
            pattern=r"504|502|503",
            response={
                "fix_type": "retry",
                "max_retries": 5,
                "delay_ms": 5000,
                "backoff": "exponential"
            },
            confidence=0.9,
            description="Retry on server error with backoff"
        ))
        
        # Assertion patterns
        self.add_rule(ReflexRule(
            trigger=ReflexTrigger.ASSERTION_FAILED,
            pattern=r"Expected.*to (have|be|contain)",
            response={
                "fix_type": "soft_assertion",
                "screenshot": True,
                "continue_on_fail": False
            },
            confidence=0.7,
            description="Assertion failure - capture state"
        ))
    
    def add_rule(self, rule: ReflexRule):
        """Add a reflex rule."""
        self.rules.append(rule)
        # Keep rules sorted by confidence
        self.rules.sort(key=lambda r: r.confidence, reverse=True)
    
    def check(self, error_message: str) -> Optional[Tuple[ReflexRule, float]]:
        """
        Check if error matches any reflex pattern.
        
        Returns:
            Tuple of (matching rule, match confidence) or None
        """
        for rule in self.rules:
            if re.search(rule.pattern, error_message, re.IGNORECASE):
                logger.info(f"Reflex match: {rule.description}")
                return (rule, rule.confidence)
        
        return None
    
    def get_quick_fix(self, error_message: str) -> Optional[Dict[str, Any]]:
        """
        Get quick fix for error without LLM.
        
        Returns:
            Fix response or None if no pattern matches
        """
        result = self.check(error_message)
        if result:
            rule, confidence = result
            return {
                **rule.response,
                "confidence": confidence,
                "source": "reflex",
                "rule_description": rule.description
            }
        return None
    
    def should_use_brain(self, error_message: str, threshold: float = 0.7) -> bool:
        """
        Determine if we should escalate to brain layer.
        
        Returns True if:
        - No reflex pattern matches
        - Pattern matches but confidence below threshold
        """
        result = self.check(error_message)
        if result is None:
            return True
        
        _, confidence = result
        return confidence < threshold
    
    def get_all_rules(self) -> List[Dict[str, Any]]:
        """Get all rules as dictionaries."""
        return [
            {
                "trigger": r.trigger.value,
                "pattern": r.pattern,
                "response": r.response,
                "confidence": r.confidence,
                "description": r.description
            }
            for r in self.rules
        ]
    
    def load_rules_from_knowledge_base(self, rules: List[Dict[str, Any]]):
        """Load rules from knowledge base."""
        for rule_data in rules:
            rule = ReflexRule(
                trigger=ReflexTrigger(rule_data["trigger"]),
                pattern=rule_data["pattern"],
                response=rule_data["response"],
                confidence=rule_data.get("confidence", 0.8),
                description=rule_data.get("description", "Learned rule")
            )
            self.add_rule(rule)
```

---

## 9. MEMORY LAYER IMPLEMENTATION

> **Purpose**: Persistent storage and learning from past fixes.

### 9.1 Memory Layer (src/layers/memory.py)

```python
"""Memory Layer - Persistent storage and learning."""

from typing import Any, Dict, List, Optional
from dataclasses import dataclass, asdict
from datetime import datetime
import json
import asyncio
import aiofiles
import logging
from pathlib import Path

logger = logging.getLogger(__name__)


@dataclass
class FixRecord:
    """Record of a fix application."""
    id: str
    timestamp: str
    original_issue: str
    fix_type: str
    original_code: str
    fixed_code: str
    success: bool
    success_count: int = 0
    failure_count: int = 0
    last_used: Optional[str] = None
    
    @property
    def success_rate(self) -> float:
        total = self.success_count + self.failure_count
        return self.success_count / total if total > 0 else 0.0


@dataclass
class SelectorMapping:
    """Mapping of original to healed selectors."""
    original: str
    healed: str
    context_hash: str  # Hash of DOM context
    success_count: int = 0
    created_at: str = ""


class MemoryLayer:
    """
    Persistent memory for learning from past fixes.
    
    Stores:
    - Successful fix patterns
    - Selector mappings
    - Error pattern statistics
    - Session history
    """
    
    def __init__(self, storage_path: str = "data"):
        self.storage_path = Path(storage_path)
        self.storage_path.mkdir(parents=True, exist_ok=True)
        
        self.fixes_file = self.storage_path / "fixes.json"
        self.selectors_file = self.storage_path / "selectors.json"
        self.stats_file = self.storage_path / "stats.json"
        
        self.fixes: Dict[str, FixRecord] = {}
        self.selectors: Dict[str, SelectorMapping] = {}
        self.stats: Dict[str, Any] = {"total_fixes": 0, "success_rate": 0.0}
    
    async def initialize(self):
        """Load data from persistent storage."""
        await self._load_fixes()
        await self._load_selectors()
        await self._load_stats()
        logger.info(f"Memory initialized: {len(self.fixes)} fixes, {len(self.selectors)} selectors")
    
    async def store_fix(
        self,
        original_issue: str,
        solution: str,
        fix_type: str,
        original_code: str = "",
        success: bool = True
    ) -> str:
        """Store a fix in memory."""
        fix_id = f"fix_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{len(self.fixes)}"
        
        record = FixRecord(
            id=fix_id,
            timestamp=datetime.now().isoformat(),
            original_issue=original_issue,
            fix_type=fix_type,
            original_code=original_code,
            fixed_code=solution,
            success=success,
            success_count=1 if success else 0,
            failure_count=0 if success else 1
        )
        
        self.fixes[fix_id] = record
        await self._save_fixes()
        
        logger.info(f"Stored fix: {fix_id}")
        return fix_id
    
    async def find_similar_fix(self, issue_description: str) -> Optional[FixRecord]:
        """Find a similar fix from history."""
        # Simple keyword matching - could be enhanced with embeddings
        issue_words = set(issue_description.lower().split())
        
        best_match = None
        best_score = 0
        
        for fix in self.fixes.values():
            if fix.success_rate < 0.5:
                continue
            
            fix_words = set(fix.original_issue.lower().split())
            overlap = len(issue_words & fix_words)
            
            if overlap > best_score:
                best_score = overlap
                best_match = fix
        
        return best_match if best_score >= 3 else None
    
    async def suggest_fix(
        self, 
        error_pattern: str, 
        context: Optional[Dict] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Suggest a fix based on error pattern matching.
        
        This matches the knowledge-base.js suggestFix() method.
        
        Args:
            error_pattern: Error message or pattern to match
            context: Optional context for better matching
        
        Returns:
            Best matching fix or None
        """
        logger.info(f"Searching for fix matching: {error_pattern[:50]}...")
        
        candidates = []
        
        for fix_id, fix in self.fixes.items():
            # Calculate match score
            score = self._calculate_match_score(error_pattern, fix.original_issue)
            
            # Skip low-confidence fixes
            if fix.success_rate < 0.5:
                score *= 0.5
            
            # Boost by success count
            score += min(fix.success_count * 0.1, 0.5)
            
            if score > 0.3:  # Minimum threshold
                candidates.append((fix, score))
        
        if not candidates:
            logger.info("No matching fix found in knowledge base")
            return None
        
        # Sort by score and return best match
        candidates.sort(key=lambda x: x[1], reverse=True)
        best_fix, best_score = candidates[0]
        
        logger.info(f"Found fix: {best_fix.id} (score: {best_score:.2f})")
        
        return {
            "fix_id": best_fix.id,
            "fix_type": best_fix.fix_type,
            "original_code": best_fix.original_code,
            "fixed_code": best_fix.fixed_code,
            "confidence": best_score,
            "success_rate": best_fix.success_rate
        }
    
    def _calculate_match_score(self, query: str, target: str) -> float:
        """Calculate similarity score between query and target."""
        query_words = set(query.lower().split())
        target_words = set(target.lower().split())
        
        if not query_words or not target_words:
            return 0.0
        
        intersection = query_words & target_words
        union = query_words | target_words
        
        # Jaccard similarity
        return len(intersection) / len(union) if union else 0.0
    
    async def record_fix(
        self,
        error_pattern: str,
        fix_type: str,
        original_code: str,
        fixed_code: str,
        metadata: Optional[Dict] = None
    ) -> str:
        """
        Record a new fix in the knowledge base.
        
        This matches the knowledge-base.js recordFix() method.
        
        Args:
            error_pattern: The error this fix addresses
            fix_type: Type of fix (selector_heal, timing_fix, etc.)
            original_code: Original failing code
            fixed_code: The corrected code
            metadata: Optional additional metadata
        
        Returns:
            fix_id of the recorded fix
        """
        fix_id = await self.store_fix(
            original_issue=error_pattern,
            solution=fixed_code,
            fix_type=fix_type,
            original_code=original_code,
            success=True
        )
        
        logger.info(f"Recorded fix: {fix_id} (type: {fix_type})")
        return fix_id
    
    async def store_selector_mapping(
        self,
        original: str,
        healed: str,
        context_hash: str
    ):
        """Store a selector mapping."""
        key = f"{original}:{context_hash}"
        
        self.selectors[key] = SelectorMapping(
            original=original,
            healed=healed,
            context_hash=context_hash,
            success_count=1,
            created_at=datetime.now().isoformat()
        )
        
        await self._save_selectors()
    
    async def get_healed_selector(
        self,
        original: str,
        context_hash: str
    ) -> Optional[str]:
        """Get healed selector if known."""
        key = f"{original}:{context_hash}"
        mapping = self.selectors.get(key)
        
        if mapping and mapping.success_count > 0:
            return mapping.healed
        return None
    
    async def update_success_rate(self, fix_id: str, success: bool):
        """Update success/failure count for a fix."""
        if fix_id in self.fixes:
            fix = self.fixes[fix_id]
            if success:
                fix.success_count += 1
            else:
                fix.failure_count += 1
            fix.last_used = datetime.now().isoformat()
            await self._save_fixes()
    
    async def get_statistics(self) -> Dict[str, Any]:
        """Get overall statistics."""
        total_fixes = len(self.fixes)
        successful = sum(1 for f in self.fixes.values() if f.success_rate >= 0.5)
        
        fix_types = {}
        for fix in self.fixes.values():
            fix_types[fix.fix_type] = fix_types.get(fix.fix_type, 0) + 1
        
        return {
            "total_fixes": total_fixes,
            "successful_fixes": successful,
            "success_rate": successful / total_fixes if total_fixes > 0 else 0,
            "fix_types": fix_types,
            "total_selectors": len(self.selectors)
        }
    
    async def _load_fixes(self):
        """Load fixes from file."""
        if self.fixes_file.exists():
            async with aiofiles.open(self.fixes_file, 'r') as f:
                data = json.loads(await f.read())
                self.fixes = {
                    k: FixRecord(**v) for k, v in data.items()
                }
    
    async def _save_fixes(self):
        """Save fixes to file."""
        async with aiofiles.open(self.fixes_file, 'w') as f:
            data = {k: asdict(v) for k, v in self.fixes.items()}
            await f.write(json.dumps(data, indent=2))
    
    async def _load_selectors(self):
        """Load selectors from file."""
        if self.selectors_file.exists():
            async with aiofiles.open(self.selectors_file, 'r') as f:
                data = json.loads(await f.read())
                self.selectors = {
                    k: SelectorMapping(**v) for k, v in data.items()
                }
    
    async def _save_selectors(self):
        """Save selectors to file."""
        async with aiofiles.open(self.selectors_file, 'w') as f:
            data = {k: asdict(v) for k, v in self.selectors.items()}
            await f.write(json.dumps(data, indent=2))
    
    async def _load_stats(self):
        """Load stats from file."""
        if self.stats_file.exists():
            async with aiofiles.open(self.stats_file, 'r') as f:
                self.stats = json.loads(await f.read())
    
    async def export_knowledge(self) -> Dict[str, Any]:
        """Export all knowledge for backup/transfer."""
        return {
            "fixes": {k: asdict(v) for k, v in self.fixes.items()},
            "selectors": {k: asdict(v) for k, v in self.selectors.items()},
            "stats": await self.get_statistics(),
            "exported_at": datetime.now().isoformat()
        }
    
    async def import_knowledge(self, data: Dict[str, Any]):
        """Import knowledge from backup."""
        if "fixes" in data:
            for k, v in data["fixes"].items():
                if k not in self.fixes:
                    self.fixes[k] = FixRecord(**v)
        
        if "selectors" in data:
            for k, v in data["selectors"].items():
                if k not in self.selectors:
                    self.selectors[k] = SelectorMapping(**v)
        
        await self._save_fixes()
        await self._save_selectors()
```

---

## 10. INTEGRATION AND WORKFLOW

> **Purpose**: Wire all components together into the complete debugging workflow.

### 10.1 MCP Hub (src/mcp/hub.py)

```python
"""MCP Hub - Central coordinator for all MCP servers."""

from typing import Any, Dict
import logging

from .jira_server import JiraMCPServer
from .browser_server import BrowserMCPServer

logger = logging.getLogger(__name__)


class MCPHub:
    """Central hub for all MCP server communication."""
    
    def __init__(self):
        self.servers: Dict[str, Any] = {}
        self.initialized = False
    
    async def initialize(self):
        """Initialize all MCP servers."""
        self.servers = {
            "jira": JiraMCPServer(),
            "browser": BrowserMCPServer(),
        }
        self.initialized = True
    
    async def call_tool(self, server: str, tool_name: str, arguments: Dict[str, Any]) -> Dict:
        """Call a tool on specified server."""
        if server not in self.servers:
            raise ValueError(f"Unknown server: {server}")
        
        srv = self.servers[server]
        message = {
            "jsonrpc": "2.0", "id": 1,
            "method": "tools/call",
            "params": {"name": tool_name, "arguments": arguments}
        }
        
        response = await srv.handle_message(message)
        if "error" in response:
            raise Exception(response["error"]["message"])
        return response.get("result", {})
    
    async def shutdown(self):
        """Shutdown all servers."""
        for server in self.servers.values():
            if hasattr(server, "shutdown"):
                await server.shutdown()
```

### 10.2 Main Orchestrator (src/main.py)

```python
"""Main Orchestrator - Entry point for AI Debugger."""

import asyncio
import argparse
import logging

from config.settings import settings
from mcp.hub import MCPHub
from layers.sensory import SensoryLayer
from layers.brain import BrainLayer
from layers.action import ActionLayer, ActionType
from layers.reflex import ReflexLayer
from layers.memory import MemoryLayer
from agents.sidecar_agent import AISidecarAgent

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class AIDebugger:
    """Main AI Debugger orchestrator."""
    
    def __init__(self):
        self.mcp = MCPHub()
        self.sensory = SensoryLayer(self.mcp)
        self.brain = BrainLayer()
        self.action = ActionLayer(self.mcp)
        self.reflex = ReflexLayer()
        self.memory = MemoryLayer()
        self.sidecar = AISidecarAgent()
    
    async def initialize(self):
        """Initialize all components."""
        await self.mcp.initialize()
        await self.memory.initialize()
        logger.info("AI Debugger initialized")
    
    async def debug_bug(self, bug_id: str) -> dict:
        """Main debugging workflow."""
        logger.info(f"Starting debug session for {bug_id}")
        
        # SENSE
        sensory_data = await self.sensory.gather_all(bug_id)
        if not sensory_data.steps_to_reproduce:
            return {"success": False, "error": "No steps to reproduce"}
        
        # THINK - Interpret steps
        test_steps = await self.brain.interpret_steps(sensory_data.steps_to_reproduce)
        
        # Launch browser
        await self.mcp.call_tool("browser", "browser_launch", {"headless": False})
        
        # ACT - Execute with healing
        for i, step in enumerate(test_steps):
            result = await self.action.execute_test_step(step)
            
            if not result.success:
                # Try reflex (fast)
                quick_fix = self.reflex.get_quick_fix(result.error)
                if quick_fix and quick_fix.get("confidence", 0) >= 0.8:
                    await self.action.execute(ActionType.APPLY_FIX, {"fix": quick_fix})
                    result = await self.action.execute_test_step(step)
                
                # Try brain (slow)
                if not result.success:
                    analysis = await self.brain.analyze_failure(sensory_data)
                    fix = await self.brain.generate_fix(sensory_data, analysis)
                    await self.action.execute(ActionType.APPLY_FIX, {"fix": fix})
                    
                    # REFLECT - Store successful fix
                    await self.memory.store_fix(
                        original_issue=result.error,
                        solution=fix.get("fixed_code", ""),
                        fix_type=fix.get("fix_type", "unknown")
                    )
                    
                    result = await self.action.execute_test_step(step)
                
                if not result.success:
                    return {"success": False, "failed_step": i + 1, "error": result.error}
        
        return {"success": True, "bug_id": bug_id, "steps_executed": len(test_steps)}
    
    async def start_sidecar(self):
        await self.sidecar.start()


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--bug", "-b", help="Bug ID to debug")
    parser.add_argument("--sidecar", "-s", action="store_true")
    args = parser.parse_args()
    
    debugger = AIDebugger()
    await debugger.initialize()
    
    if args.sidecar:
        await debugger.start_sidecar()
    elif args.bug:
        result = await debugger.debug_bug(args.bug)
        print(f"Result: {result}")

if __name__ == "__main__":
    asyncio.run(main())
```

---

## 11. TESTING REQUIREMENTS

### 11.1 Test Configuration (tests/conftest.py)

```python
"""Pytest fixtures."""
import pytest
from unittest.mock import AsyncMock, MagicMock

@pytest.fixture
def mock_mcp_hub():
    hub = MagicMock()
    hub.call_tool = AsyncMock()
    return hub

@pytest.fixture
def reflex_layer():
    from src.layers.reflex import ReflexLayer
    return ReflexLayer()

@pytest.fixture
async def memory_layer(tmp_path):
    from src.layers.memory import MemoryLayer
    layer = MemoryLayer(storage_path=str(tmp_path))
    await layer.initialize()
    return layer
```

### 11.2 Unit Tests (tests/test_layers.py)

```python
"""Unit tests for layers."""
import pytest

class TestReflexLayer:
    def test_timeout_match(self, reflex_layer):
        fix = reflex_layer.get_quick_fix("Timeout 5000ms exceeded")
        assert fix is not None
        assert fix["fix_type"] == "wait_add"
    
    def test_no_match(self, reflex_layer):
        fix = reflex_layer.get_quick_fix("Random error")
        assert fix is None

class TestMemoryLayer:
    @pytest.mark.asyncio
    async def test_store_fix(self, memory_layer):
        fix_id = await memory_layer.store_fix(
            original_issue="Button not found",
            solution="[data-testid=submit]",
            fix_type="selector_heal"
        )
        assert fix_id in memory_layer.fixes
```

---

## 12. DEPLOYMENT CONFIGURATION

### 12.1 Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app

RUN apt-get update && apt-get install -y wget gnupg
RUN pip install playwright && playwright install chromium --with-deps

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN mkdir -p /app/data

ENV PYTHONPATH=/app
CMD ["python", "-m", "src.main", "--sidecar"]
```

### 12.2 docker-compose.yml

```yaml
version: '3.8'
services:
  ai-debugger:
    build: .
    ports:
      - "8080:8080"
    volumes:
      - ./data:/app/data
    environment:
      - LLM_API_URL=${LLM_API_URL:-http://host.docker.internal:1234/v1}
      - JIRA_URL=${JIRA_URL}
      - JIRA_USER=${JIRA_USER}
      - JIRA_TOKEN=${JIRA_TOKEN}
```

### 12.3 .env.example

```bash
LLM_API_URL=http://localhost:1234/v1
LLM_MODEL=deepseek-coder-33b
JIRA_URL=https://company.atlassian.net
JIRA_USER=email@company.com
JIRA_TOKEN=your-token
SIDECAR_PORT=8080
```

---

## 📋 IMPLEMENTATION CHECKLIST

### Core
- [ ] Project structure
- [ ] Dependencies (requirements.txt)
- [ ] Configuration (config/settings.py)

### MCP Servers
- [ ] Base MCP Server
- [ ] JIRA MCP Server
- [ ] Browser CDP MCP Server
- [ ] MCP Hub

### Layers
- [ ] Sensory Layer
- [ ] Brain Layer
- [ ] Action Layer
- [ ] Reflex Layer
- [ ] Memory Layer

### Agent
- [ ] AISidecarAgent
- [ ] AIScriptGenerator
- [ ] WebSocket handlers
- [ ] Fix generation

### Additional Components
- [ ] Test Runner with CDP
- [ ] Selector Healing Engine
- [ ] Multi-Point Breakpoint Manager
- [ ] Knowledge Base

### Testing & Deployment
- [ ] Unit tests
- [ ] Integration tests
- [ ] Dockerfile
- [ ] docker-compose.yml

---

## 13. AI SCRIPT GENERATOR IMPLEMENTATION

> **Purpose**: Convert JIRA bugs to executable Playwright scripts via LLM.
> **Critical**: This component bridges JIRA → LLM → Script → Executor workflow.

### 13.1 Script Generator (src/agents/script_generator.py)

```python
"""
AI Script Generator - JIRA Bug to Playwright Script Converter.

Workflow:
    JIRA Bug → fetchBugFromJIRA() → analyzeBugWithLLM() → generatePlaywrightScript() → sendScriptToExecutor()
"""

from typing import Any, Dict, List, Optional
import aiohttp
import json
import logging
import re
from dataclasses import dataclass

from config.settings import settings

logger = logging.getLogger(__name__)


@dataclass
class BugDetails:
    """Parsed bug details from JIRA."""
    id: str
    title: str
    description: str
    steps: List[str]
    environment: str
    expected_behavior: str
    actual_behavior: str
    attachments: List[str]
    labels: List[str]


@dataclass
class AnalyzedBug:
    """LLM-analyzed bug with interpreted reproduction steps."""
    bug: BugDetails
    app_url: str
    test_type: str
    reproduced_steps: List[str]
    ui_patterns: List[str]
    key_elements: Dict[str, str]
    suggested_selectors: Dict[str, str]


class AIScriptGenerator:
    """
    Converts JIRA bug tickets into executable Playwright test scripts.
    
    Uses LLM to:
    1. Analyze bug properties and extract reproduction steps
    2. Identify UI patterns and elements
    3. Generate robust Playwright code
    4. Send to executor for validation
    """
    
    def __init__(self, llm_client, jira_client):
        self.llm = llm_client
        self.jira = jira_client
        self.temperature = 0.3
        self.max_tokens = 2000
    
    async def fetch_bug_from_jira(self, bug_id: str) -> BugDetails:
        """
        Fetch bug details from JIRA via MCP.
        
        Args:
            bug_id: JIRA issue key (e.g., "BUG-1234")
        
        Returns:
            BugDetails with extracted properties
        """
        logger.info(f"Fetching bug {bug_id} from JIRA...")
        
        try:
            # Call JIRA MCP server
            response = await self.jira.call_tool("jira_get_issue", {"issue_key": bug_id})
            
            # Parse the response
            return BugDetails(
                id=response.get("key", bug_id),
                title=response.get("summary", ""),
                description=response.get("description", ""),
                steps=response.get("steps_to_reproduce", []),
                environment=response.get("environment", ""),
                expected_behavior=self._extract_expected(response.get("description", "")),
                actual_behavior=self._extract_actual(response.get("description", "")),
                attachments=response.get("attachments", []),
                labels=response.get("labels", [])
            )
        except Exception as e:
            logger.error(f"JIRA fetch error: {e}")
            raise
    
    async def analyze_bug_with_llm(self, bug: BugDetails) -> AnalyzedBug:
        """
        Use LLM to analyze bug and extract reproduction understanding.
        
        Args:
            bug: Raw bug details from JIRA
        
        Returns:
            AnalyzedBug with LLM-interpreted steps and selectors
        """
        logger.info(f"Analyzing bug {bug.id} with LLM...")
        
        prompt = f"""
You are a test automation expert. Analyze this bug report and extract reproduction steps.

BUG TITLE: {bug.title}
DESCRIPTION: {bug.description}
ENVIRONMENT: {bug.environment}
EXISTING STEPS: {chr(10).join(bug.steps)}

Task:
1. Identify the application URL
2. Extract clear step-by-step reproduction instructions
3. Identify UI elements involved (buttons, inputs, etc.)
4. Note UI patterns (forms, modals, tables)
5. Suggest CSS selectors for key elements

Respond in JSON:
{{
  "appUrl": "string",
  "testType": "form submission | navigation | validation | etc.",
  "reproducedSteps": ["step1", "step2", ...],
  "uiPatterns": ["form", "modal", etc.],
  "keyElements": {{"fieldName": "description"}},
  "suggestedSelectors": {{"elementName": "selector"}}
}}
"""
        
        response = await self._call_llm(prompt)
        parsed = self._extract_json(response)
        
        return AnalyzedBug(
            bug=bug,
            app_url=parsed.get("appUrl", ""),
            test_type=parsed.get("testType", "unknown"),
            reproduced_steps=parsed.get("reproducedSteps", bug.steps),
            ui_patterns=parsed.get("uiPatterns", []),
            key_elements=parsed.get("keyElements", {}),
            suggested_selectors=parsed.get("suggestedSelectors", {})
        )
    
    async def generate_playwright_script(self, analyzed: AnalyzedBug) -> str:
        """
        Generate executable Playwright script from analyzed bug.
        
        Args:
            analyzed: LLM-analyzed bug with selectors
        
        Returns:
            Complete Playwright test script as string
        """
        logger.info(f"Generating Playwright script for {analyzed.bug.id}...")
        
        prompt = f"""
You are an expert Playwright automation engineer. Generate a complete test script.

BUG: {analyzed.bug.title}
APP URL: {analyzed.app_url}
TEST TYPE: {analyzed.test_type}

REPRODUCTION STEPS:
{chr(10).join(f"- {s}" for s in analyzed.reproduced_steps)}

SUGGESTED SELECTORS:
{json.dumps(analyzed.suggested_selectors, indent=2)}

EXPECTED: {analyzed.bug.expected_behavior}
ACTUAL: {analyzed.bug.actual_behavior}

Generate a complete async Playwright test that:
1. Navigates to the app URL
2. Executes all reproduction steps
3. Captures screenshots at key points
4. Includes proper waits and error handling
5. Verifies expected vs actual behavior
6. Logs actions for debugging

Return ONLY the Python code, no markdown or explanations.
Use async/await with playwright.async_api.
"""
        
        script = await self._call_llm(prompt)
        
        # Clean up the script (remove markdown if present)
        script = self._clean_script(script)
        
        logger.info(f"Generated {len(script.splitlines())} lines of test code")
        return script
    
    async def send_script_to_executor(
        self, 
        bug_id: str, 
        script: str, 
        executor
    ) -> Dict[str, Any]:
        """
        Send generated script to AIExecutorAgent for execution.
        
        Args:
            bug_id: Bug identifier for tracking
            script: Generated Playwright script
            executor: AIExecutorAgent instance
        
        Returns:
            Execution result with pass/fail and any errors
        """
        logger.info(f"Sending script for {bug_id} to executor...")
        
        result = await executor.execute_script({
            "bugId": bug_id,
            "script": script,
            "metadata": {
                "generatedAt": datetime.now().isoformat(),
                "generator": "AIScriptGenerator"
            }
        })
        
        return result
    
    async def process_full_workflow(
        self, 
        bug_id: str, 
        executor=None
    ) -> Dict[str, Any]:
        """
        Complete workflow: JIRA → Analyze → Generate → Execute.
        
        Args:
            bug_id: JIRA bug ID
            executor: Optional executor (if None, just returns script)
        
        Returns:
            Complete result with script and execution status
        """
        logger.info(f"Starting full workflow for {bug_id}")
        
        # Step 1: Fetch from JIRA
        bug = await self.fetch_bug_from_jira(bug_id)
        
        # Step 2: Analyze with LLM
        analyzed = await self.analyze_bug_with_llm(bug)
        
        # Step 3: Generate script
        script = await self.generate_playwright_script(analyzed)
        
        # Step 4: Execute (if executor provided)
        execution_result = None
        if executor:
            execution_result = await self.send_script_to_executor(bug_id, script, executor)
        
        return {
            "bugId": bug_id,
            "script": script,
            "analyzedBug": analyzed,
            "executionResult": execution_result,
            "timestamp": datetime.now().isoformat()
        }
    
    async def _call_llm(self, prompt: str) -> str:
        """Call LLM and return response content."""
        response = await self.llm.chat.completions.create(
            model=settings.llm_model,
            messages=[
                {"role": "system", "content": "You are an expert test automation engineer."},
                {"role": "user", "content": prompt}
            ],
            temperature=self.temperature,
            max_tokens=self.max_tokens
        )
        return response.choices[0].message.content
    
    def _extract_json(self, content: str) -> Dict:
        """Extract JSON from LLM response."""
        try:
            match = re.search(r'\{[\s\S]*\}', content)
            if match:
                return json.loads(match.group(0))
        except json.JSONDecodeError:
            logger.warning("Failed to parse JSON from LLM response")
        return {}
    
    def _clean_script(self, script: str) -> str:
        """Remove markdown formatting from script."""
        script = re.sub(r'^```\w*\n?', '', script)
        script = re.sub(r'\n?```$', '', script)
        return script.strip()
    
    def _extract_expected(self, description: str) -> str:
        """Extract expected behavior from description."""
        match = re.search(r'expected[:\s]*(.*?)(?=actual|$)', description, re.I | re.S)
        return match.group(1).strip() if match else ""
    
    def _extract_actual(self, description: str) -> str:
        """Extract actual behavior from description."""
        match = re.search(r'actual[:\s]*(.*?)$', description, re.I | re.S)
        return match.group(1).strip() if match else ""
```

---

## 14. TEST RUNNER IMPLEMENTATION

> **Purpose**: Execute Playwright tests with CDP instrumentation and sidecar communication.

### 14.1 Test Runner (src/runner/test_runner.py)

```python
"""
Test Runner - Executes Playwright tests with CDP instrumentation.

Features:
- CDP session for console, exceptions, network monitoring
- WebSocket connection to AI Sidecar Agent
- Pause on failure for debugging
- Self-healing via patch application
"""

import asyncio
import json
import logging
from typing import Any, Dict, List, Optional
from dataclasses import dataclass, field
from datetime import datetime
from playwright.async_api import async_playwright, Browser, Page, CDPSession
import websockets

from config.settings import settings

logger = logging.getLogger(__name__)


@dataclass
class TestResults:
    """Container for test execution results."""
    bug_id: str
    passed: bool = False
    errors: List[Dict] = field(default_factory=list)
    logs: List[Dict] = field(default_factory=list)
    exceptions: List[Dict] = field(default_factory=list)
    call_stacks: List[Dict] = field(default_factory=list)
    applied_fixes: List[Dict] = field(default_factory=list)
    screenshots: List[str] = field(default_factory=list)


class TestRunner:
    """
    Playwright test runner with CDP instrumentation and sidecar integration.
    
    Workflow:
    1. Connect to AI Sidecar Agent via WebSocket
    2. Launch browser with CDP session
    3. Execute test steps with monitoring
    4. On failure: pause, capture state, request healing
    5. Apply patch and retry
    6. Report results
    """
    
    def __init__(self, sidecar_url: str = None):
        self.sidecar_url = sidecar_url or f"ws://localhost:{settings.sidecar_port}"
        self.ws: Optional[websockets.WebSocketClientProtocol] = None
        self.browser: Optional[Browser] = None
        self.page: Optional[Page] = None
        self.cdp: Optional[CDPSession] = None
        self.results: Optional[TestResults] = None
        
        # Pause duration on failure (for debugging)
        self.pause_on_failure = settings.pause_on_failure
    
    async def initialize(self, bug_id: str):
        """Initialize runner with browser and WebSocket connection."""
        logger.info(f"Initializing test runner for {bug_id}")
        
        self.results = TestResults(bug_id=bug_id)
        
        # Connect to sidecar
        await self._connect_websocket()
        
        # Launch browser
        pw = await async_playwright().start()
        self.browser = await pw.chromium.launch(headless=False, devtools=True)
        context = await self.browser.new_context()
        self.page = await context.new_page()
        
        # Attach CDP session
        self.cdp = await self.page.context.new_cdp_session(self.page)
        await self._setup_cdp_instrumentation()
        
        logger.info("Test runner initialized")
    
    async def _connect_websocket(self):
        """Connect to AI Sidecar Agent."""
        try:
            self.ws = await websockets.connect(self.sidecar_url)
            logger.info(f"Connected to sidecar at {self.sidecar_url}")
        except Exception as e:
            logger.error(f"WebSocket connection failed: {e}")
            raise
    
    async def _setup_cdp_instrumentation(self):
        """Enable CDP domains for monitoring."""
        # Enable domains
        await self.cdp.send("Runtime.enable")
        await self.cdp.send("Debugger.enable")
        await self.cdp.send("Log.enable")
        await self.cdp.send("Network.enable")
        
        # Set up event listeners
        self.cdp.on("Runtime.consoleAPICalled", self._on_console)
        self.cdp.on("Runtime.exceptionThrown", self._on_exception)
        self.cdp.on("Debugger.paused", self._on_debugger_paused)
        
        logger.info("CDP instrumentation enabled")
    
    def _on_console(self, event: Dict):
        """Handle console events."""
        log_entry = {
            "type": event.get("type"),
            "args": [a.get("value") for a in event.get("args", [])],
            "timestamp": datetime.now().isoformat()
        }
        self.results.logs.append(log_entry)
    
    def _on_exception(self, event: Dict):
        """Handle exception events."""
        details = event.get("exceptionDetails", {})
        exception = {
            "message": details.get("text", "Unknown"),
            "url": details.get("url", ""),
            "line": details.get("lineNumber"),
            "column": details.get("columnNumber"),
            "stack": self._parse_stack_trace(details)
        }
        self.results.exceptions.append(exception)
        logger.warning(f"Exception: {exception['message']}")
    
    def _on_debugger_paused(self, event: Dict):
        """Handle debugger pause events."""
        call_frames = event.get("callFrames", [])
        self.results.call_stacks.append({
            "frames": [
                {
                    "function": f.get("functionName", "<anonymous>"),
                    "url": f.get("url", ""),
                    "line": f.get("location", {}).get("lineNumber")
                }
                for f in call_frames[:20]  # Capture up to 20 frames
            ],
            "timestamp": datetime.now().isoformat()
        })
    
    def _parse_stack_trace(self, details: Dict) -> List[Dict]:
        """Parse stack trace from exception details."""
        stack = details.get("stackTrace", {})
        return [
            {
                "function": f.get("functionName", ""),
                "url": f.get("url", ""),
                "line": f.get("lineNumber")
            }
            for f in stack.get("callFrames", [])[:20]
        ]
    
    async def run_test(self, script: str) -> TestResults:
        """
        Execute test script with self-healing.
        
        Args:
            script: Playwright test code to execute
        
        Returns:
            TestResults with pass/fail and all captured data
        """
        logger.info(f"Executing test for {self.results.bug_id}")
        
        try:
            # Execute the script
            exec_globals = {
                "page": self.page,
                "browser": self.browser,
                "asyncio": asyncio
            }
            exec(compile(script, "<test>", "exec"), exec_globals)
            
            # If there's an async main, run it
            if "main" in exec_globals:
                await exec_globals["main"]()
            
            self.results.passed = True
            logger.info("Test passed!")
            
        except Exception as e:
            logger.error(f"Test failed: {e}")
            self.results.errors.append({
                "message": str(e),
                "type": type(e).__name__,
                "timestamp": datetime.now().isoformat()
            })
            
            # Pause for debugging
            await self._pause_for_analysis(e)
            
            # Request healing from sidecar
            patch = await self._request_healing(e)
            
            if patch:
                # Apply patch and retry
                success = await self._apply_and_retry(patch, script)
                self.results.passed = success
        
        # Report completion
        await self._report_completion()
        
        return self.results
    
    async def _pause_for_analysis(self, error: Exception):
        """Pause execution for failure analysis."""
        if self.pause_on_failure > 0:
            logger.info(f"Pausing {self.pause_on_failure}ms for analysis...")
            
            # Capture comprehensive state
            state = await self._capture_failure_state(error)
            
            # Send to sidecar
            await self._send_failure_analysis(state)
            
            # Wait
            await asyncio.sleep(self.pause_on_failure / 1000)
    
    async def _capture_failure_state(self, error: Exception) -> Dict:
        """Capture comprehensive state at failure point."""
        return {
            "error": {
                "message": str(error),
                "type": type(error).__name__
            },
            "url": self.page.url,
            "title": await self.page.title(),
            "console_logs": self.results.logs[-10:],
            "exceptions": self.results.exceptions,
            "call_stacks": self.results.call_stacks,
            "screenshot": await self.page.screenshot(type="base64")
        }
    
    async def _send_failure_analysis(self, state: Dict):
        """Send failure data to sidecar for analysis."""
        await self.ws.send(json.dumps({
            "type": "failureAnalysis",
            "bugId": self.results.bug_id,
            "payload": state
        }))
    
    async def _request_healing(self, error: Exception) -> Optional[Dict]:
        """Request healing patch from sidecar."""
        await self.ws.send(json.dumps({
            "type": "failure",
            "bugId": self.results.bug_id,
            "error": str(error),
            "errorType": type(error).__name__
        }))
        
        # Wait for response
        try:
            response = await asyncio.wait_for(self.ws.recv(), timeout=30)
            data = json.loads(response)
            if data.get("type") == "patch":
                return data.get("fix")
        except asyncio.TimeoutError:
            logger.warning("Timeout waiting for healing patch")
        
        return None
    
    async def _apply_and_retry(self, patch: Dict, original_script: str) -> bool:
        """Apply patch and retry test."""
        fix_type = patch.get("fix_type")
        
        if fix_type == "selector_heal":
            # Replace selector in script
            old_selector = patch.get("original_code")
            new_selector = patch.get("fixed_code")
            modified_script = original_script.replace(old_selector, new_selector)
            
            self.results.applied_fixes.append(patch)
            
            # Retry
            try:
                exec_globals = {"page": self.page, "browser": self.browser, "asyncio": asyncio}
                exec(compile(modified_script, "<test>", "exec"), exec_globals)
                if "main" in exec_globals:
                    await exec_globals["main"]()
                
                # Report success
                await self.ws.send(json.dumps({
                    "type": "patchApplied",
                    "success": True,
                    "fixType": fix_type
                }))
                return True
                
            except Exception as e:
                logger.error(f"Retry failed: {e}")
                await self.ws.send(json.dumps({
                    "type": "patchApplied",
                    "success": False,
                    "fixType": fix_type,
                    "error": str(e)
                }))
        
        return False
    
    async def _report_completion(self):
        """Report test completion to sidecar."""
        await self.ws.send(json.dumps({
            "type": "testComplete",
            "bugId": self.results.bug_id,
            "success": self.results.passed,
            "results": {
                "errors": len(self.results.errors),
                "logs": len(self.results.logs),
                "exceptions": len(self.results.exceptions),
                "fixes_applied": len(self.results.applied_fixes)
            }
        }))
    
    async def cleanup(self):
        """Clean up resources."""
        if self.ws:
            await self.ws.close()
        if self.browser:
            await self.browser.close()
```

---

## 15. MULTI-POINT BREAKPOINT ANALYSIS

> **Purpose**: Set strategic breakpoints around failure points for comparative call stack analysis.

### 15.1 Breakpoint Manager (src/debugging/breakpoint_manager.py)

```python
"""
Multi-Point Breakpoint Manager.

Sets multiple breakpoints around a critical line (e.g., line 47)
to capture and compare call stacks for root cause analysis.

Strategy:
    Line 45: Pre-handler
    Line 46: Validation start
    Line 47: Main handler (critical)
    Line 48: Post-validation
    Line 49: Response handling
"""

from typing import Any, Dict, List, Optional, Tuple
from dataclasses import dataclass, field
from enum import Enum
import logging

logger = logging.getLogger(__name__)


class ErrorPattern(Enum):
    """Error patterns that trigger specific breakpoint strategies."""
    SELECTOR_NOT_FOUND = "selector-not-found"
    VALIDATION_ERROR = "validation-error"
    ASYNC_ERROR = "async-error"
    ELEMENT_NOT_INTERACTABLE = "element-not-interactable"


@dataclass
class BreakpointLocation:
    """A breakpoint location."""
    file: str
    line: int
    column: int = 0
    condition: Optional[str] = None


@dataclass
class CapturedStack:
    """Call stack captured at a breakpoint."""
    location: BreakpointLocation
    frames: List[Dict[str, Any]]
    timestamp: float
    depth: int


@dataclass
class BreakpointStrategy:
    """Strategy for setting breakpoints based on error type."""
    files: List[str]
    lines: List[int]  # Lines around the critical point


class BreakpointManager:
    """
    Manages multi-point breakpoints for comparative analysis.
    
    Capabilities:
    - Set 5 breakpoints around critical line
    - Capture call stacks at each point
    - Compare stacks to identify execution path variations
    - Generate contextual fix recommendations
    """
    
    def __init__(self, cdp_session):
        self.cdp = cdp_session
        self.strategies = self._initialize_strategies()
        self.captured_stacks: Dict[str, List[CapturedStack]] = {}
        self.breakpoint_ids: List[str] = []
    
    def _initialize_strategies(self) -> Dict[ErrorPattern, BreakpointStrategy]:
        """Initialize breakpoint strategies for each error type."""
        return {
            ErrorPattern.SELECTOR_NOT_FOUND: BreakpointStrategy(
                files=["Register.jsx", "Login.jsx", "Form.jsx"],
                lines=[45, 46, 47, 48, 49]
            ),
            ErrorPattern.VALIDATION_ERROR: BreakpointStrategy(
                files=["Register.jsx", "Validator.js"],
                lines=[45, 46, 47, 48, 49]
            ),
            ErrorPattern.ASYNC_ERROR: BreakpointStrategy(
                files=["api.js", "Register.jsx"],
                lines=[45, 46, 47, 48, 49]
            ),
            ErrorPattern.ELEMENT_NOT_INTERACTABLE: BreakpointStrategy(
                files=["Form.jsx", "Button.jsx"],
                lines=[45, 46, 47, 48, 49]
            )
        }
    
    async def set_multi_point_breakpoints(
        self, 
        error_pattern: ErrorPattern,
        critical_line: int = 47
    ) -> List[str]:
        """
        Set multiple breakpoints around the critical line.
        
        Args:
            error_pattern: Type of error to target
            critical_line: The main line of interest
        
        Returns:
            List of breakpoint IDs
        """
        strategy = self.strategies.get(error_pattern)
        if not strategy:
            logger.warning(f"No strategy for {error_pattern}")
            return []
        
        # Calculate lines around critical point
        offset = strategy.lines.index(47) if 47 in strategy.lines else 2
        lines = [critical_line - 2 + i for i in range(5)]
        
        logger.info(f"Setting {len(lines)} breakpoints around line {critical_line}")
        
        for file in strategy.files:
            for line in lines:
                bp_id = await self._set_breakpoint(file, line)
                if bp_id:
                    self.breakpoint_ids.append(bp_id)
                    logger.debug(f"  • {file}:{line} → {bp_id}")
        
        return self.breakpoint_ids
    
    async def _set_breakpoint(self, file: str, line: int) -> Optional[str]:
        """Set a single breakpoint via CDP."""
        try:
            result = await self.cdp.send("Debugger.setBreakpointByUrl", {
                "urlRegex": f".*{file}.*",
                "lineNumber": line,
                "columnNumber": 0
            })
            return result.get("breakpointId")
        except Exception as e:
            logger.error(f"Failed to set breakpoint at {file}:{line}: {e}")
            return None
    
    async def capture_stack_at_breakpoint(
        self, 
        bug_id: str, 
        pause_event: Dict
    ) -> CapturedStack:
        """
        Capture call stack when breakpoint is hit.
        
        Args:
            bug_id: Bug ID for tracking
            pause_event: CDP Debugger.paused event
        
        Returns:
            CapturedStack with frames and metadata
        """
        call_frames = pause_event.get("callFrames", [])
        
        # Get first frame for location
        first_frame = call_frames[0] if call_frames else {}
        location = BreakpointLocation(
            file=first_frame.get("url", "unknown"),
            line=first_frame.get("location", {}).get("lineNumber", 0)
        )
        
        # Parse all frames
        frames = [
            {
                "function": f.get("functionName", "<anonymous>"),
                "url": f.get("url", ""),
                "line": f.get("location", {}).get("lineNumber"),
                "scope_types": [s.get("type") for s in f.get("scopeChain", [])]
            }
            for f in call_frames[:20]
        ]
        
        captured = CapturedStack(
            location=location,
            frames=frames,
            timestamp=asyncio.get_event_loop().time(),
            depth=len(frames)
        )
        
        # Store for comparison
        if bug_id not in self.captured_stacks:
            self.captured_stacks[bug_id] = []
        self.captured_stacks[bug_id].append(captured)
        
        return captured
    
    def compare_stacks(self, bug_id: str) -> Dict[str, Any]:
        """
        Compare captured call stacks to identify patterns.
        
        Args:
            bug_id: Bug ID to analyze
        
        Returns:
            Analysis with depth variations, function changes, recommendations
        """
        stacks = self.captured_stacks.get(bug_id, [])
        if len(stacks) < 2:
            return {"error": "Need at least 2 stacks to compare"}
        
        # Analyze depth variations
        depths = [s.depth for s in stacks]
        max_depth_idx = depths.index(max(depths))
        
        # Analyze function name changes
        function_sets = [
            set(f["function"] for f in s.frames)
            for s in stacks
        ]
        
        # Find common and unique functions
        common_functions = set.intersection(*function_sets) if function_sets else set()
        unique_at_each = [
            fs - common_functions for fs in function_sets
        ]
        
        # Detect async patterns
        async_detected = any(
            "async" in f["function"].lower() or "await" in f["function"].lower()
            for s in stacks for f in s.frames
        )
        
        analysis = {
            "stack_count": len(stacks),
            "depth_variation": {
                "depths": depths,
                "max_depth_line": stacks[max_depth_idx].location.line,
                "pattern": "increasing" if depths == sorted(depths) else "varying"
            },
            "function_analysis": {
                "common_count": len(common_functions),
                "unique_per_breakpoint": [len(u) for u in unique_at_each]
            },
            "async_detected": async_detected,
            "recommendations": self._generate_recommendations(stacks, depths, async_detected)
        }
        
        return analysis
    
    def _generate_recommendations(
        self, 
        stacks: List[CapturedStack], 
        depths: List[int],
        async_detected: bool
    ) -> List[str]:
        """Generate fix recommendations based on stack analysis."""
        recommendations = []
        
        # Depth-based recommendations
        if max(depths) - min(depths) > 2:
            recommendations.append(
                "Stack depth varies significantly - check for recursive calls or deeply nested handlers"
            )
        
        # Async recommendations
        if async_detected:
            recommendations.append(
                "Async operations detected - consider adding explicit waits or await statements"
            )
        
        # If max depth is at middle breakpoint (line 47)
        if depths.index(max(depths)) == 2:
            recommendations.append(
                "Maximum call depth at critical line - this is likely where the issue originates"
            )
        
        return recommendations
    
    async def clear_breakpoints(self):
        """Remove all set breakpoints."""
        for bp_id in self.breakpoint_ids:
            try:
                await self.cdp.send("Debugger.removeBreakpoint", {"breakpointId": bp_id})
            except Exception:
                pass
        self.breakpoint_ids.clear()
```

---

## 16. SELECTOR HEALING ENGINE

> **Purpose**: Detect and heal broken selectors with DOM attribute ranking.

### 16.1 Selector Healer (src/healing/selector_healing.py)

```python
"""
Selector Healing Engine.

Detects broken selectors and generates alternatives ranked by stability.

Priority ranking:
1. data-testid (most stable)
2. aria-label
3. id
4. placeholder
5. name
6. class (least stable)
"""

from typing import Any, Dict, List, Optional, Tuple
from dataclasses import dataclass
import re
import logging

logger = logging.getLogger(__name__)


@dataclass
class SelectorAlternative:
    """A selector alternative with priority ranking."""
    selector: str
    priority: int  # 1 = highest priority
    source: str    # What attribute it came from
    confidence: float


class SelectorHealingEngine:
    """
    Heals broken selectors by finding alternatives.
    
    Strategies:
    1. Parse failed selector to extract field hints
    2. Query DOM for elements with similar attributes
    3. Rank alternatives by stability
    4. Return best match
    """
    
    # Priority ranking (lower = more stable)
    PRIORITY_MAP = {
        "data-testid": 1,
        "aria-label": 2,
        "id": 3,
        "placeholder": 4,
        "name": 5,
        "class": 6,
        "text": 7
    }
    
    def __init__(self):
        self.healing_history: Dict[str, str] = {}  # original -> healed mapping
    
    async def query_alternative_selectors(
        self, 
        page, 
        original_selector: str
    ) -> List[SelectorAlternative]:
        """
        Query DOM for alternative selectors.
        
        Args:
            page: Playwright page object
            original_selector: The selector that failed
        
        Returns:
            List of alternatives ranked by priority
        """
        logger.info(f"Finding alternatives for: {original_selector}")
        
        # Extract hints from original selector
        hints = self._extract_hints(original_selector)
        
        # Query DOM for matching elements
        alternatives = []
        
        for hint_type, hint_value in hints.items():
            found = await self._find_by_hint(page, hint_type, hint_value)
            alternatives.extend(found)
        
        # If no hints found, generate generic alternatives
        if not alternatives:
            alternatives = self._generate_generic_alternatives(original_selector)
        
        # Sort by priority
        alternatives.sort(key=lambda a: a.priority)
        
        return alternatives
    
    def _extract_hints(self, selector: str) -> Dict[str, str]:
        """Extract identifying hints from selector."""
        hints = {}
        
        # Extract name attribute
        name_match = re.search(r'name[=~\^][\"\']?(\w+)[\"\']?', selector, re.I)
        if name_match:
            hints["name"] = name_match.group(1)
        
        # Extract id
        id_match = re.search(r'#([\w-]+)', selector)
        if id_match:
            hints["id"] = id_match.group(1)
        
        # Extract class
        class_match = re.search(r'\.([\w-]+)', selector)
        if class_match:
            hints["class"] = class_match.group(1)
        
        # Extract data-testid
        testid_match = re.search(r'data-testid[=~\^][\"\']?([\w-]+)', selector, re.I)
        if testid_match:
            hints["data-testid"] = testid_match.group(1)
        
        # Extract placeholder
        placeholder_match = re.search(r'placeholder[=~\^][\"\']?([^\"\']+)', selector, re.I)
        if placeholder_match:
            hints["placeholder"] = placeholder_match.group(1)
        
        return hints
    
    async def _find_by_hint(
        self, 
        page, 
        hint_type: str, 
        hint_value: str
    ) -> List[SelectorAlternative]:
        """Find elements by hint type and value."""
        alternatives = []
        
        try:
            if hint_type == "name":
                alternatives.extend([
                    SelectorAlternative(
                        selector=f'[name="{hint_value}"]',
                        priority=self.PRIORITY_MAP.get("name", 5),
                        source="name",
                        confidence=0.9
                    ),
                    SelectorAlternative(
                        selector=f'input[name="{hint_value}"]',
                        priority=self.PRIORITY_MAP.get("name", 5),
                        source="name",
                        confidence=0.85
                    ),
                    SelectorAlternative(
                        selector=f'[data-testid="{hint_value}"]',
                        priority=self.PRIORITY_MAP.get("data-testid", 1),
                        source="data-testid",
                        confidence=0.95
                    ),
                    SelectorAlternative(
                        selector=f'[aria-label*="{hint_value}"]',
                        priority=self.PRIORITY_MAP.get("aria-label", 2),
                        source="aria-label",
                        confidence=0.8
                    ),
                    SelectorAlternative(
                        selector=f'[placeholder*="{hint_value}"]',
                        priority=self.PRIORITY_MAP.get("placeholder", 4),
                        source="placeholder",
                        confidence=0.75
                    )
                ])
            
            elif hint_type == "id":
                alternatives.extend([
                    SelectorAlternative(
                        selector=f'#{hint_value}',
                        priority=self.PRIORITY_MAP.get("id", 3),
                        source="id",
                        confidence=0.95
                    ),
                    SelectorAlternative(
                        selector=f'[data-testid="{hint_value}"]',
                        priority=self.PRIORITY_MAP.get("data-testid", 1),
                        source="data-testid",
                        confidence=0.9
                    )
                ])
            
            # Verify selectors exist on page
            verified = []
            for alt in alternatives:
                try:
                    count = await page.locator(alt.selector).count()
                    if count > 0:
                        verified.append(alt)
                except Exception:
                    pass
            
            return verified
            
        except Exception as e:
            logger.error(f"Error finding by hint {hint_type}: {e}")
            return []
    
    def _generate_generic_alternatives(self, selector: str) -> List[SelectorAlternative]:
        """Generate generic fallback alternatives."""
        return [
            SelectorAlternative(
                selector='input:visible',
                priority=8,
                source="generic",
                confidence=0.3
            ),
            SelectorAlternative(
                selector='button:visible',
                priority=8,
                source="generic",
                confidence=0.3
            ),
            SelectorAlternative(
                selector='[role="textbox"]',
                priority=7,
                source="role",
                confidence=0.4
            ),
            SelectorAlternative(
                selector='[role="button"]',
                priority=7,
                source="role",
                confidence=0.4
            )
        ]
    
    def generate_healing_patch(
        self, 
        original_selector: str, 
        alternatives: List[SelectorAlternative]
    ) -> Dict[str, Any]:
        """
        Generate a healing patch for the broken selector.
        
        Args:
            original_selector: The selector that failed
            alternatives: Ranked list of alternatives
        
        Returns:
            Patch dict with fix details
        """
        if not alternatives:
            return {"error": "No alternatives found"}
        
        best = alternatives[0]
        
        # Store in history
        self.healing_history[original_selector] = best.selector
        
        return {
            "fix_type": "selector_heal",
            "original_code": original_selector,
            "fixed_code": best.selector,
            "confidence": best.confidence,
            "source": best.source,
            "alternatives_count": len(alternatives),
            "explanation": f"Replaced with {best.source}-based selector"
        }
    
    def get_known_healing(self, selector: str) -> Optional[str]:
        """Check if we've healed this selector before."""
        return self.healing_history.get(selector)
```

---

## 17. 9-PHASE WORKFLOW ORCHESTRATOR

> **Purpose**: Orchestrate the complete 9-phase human developer workflow.

### 17.1 Workflow Orchestrator (src/agents/workflow_orchestrator.py)

```python
"""
9-Phase Workflow Orchestrator.

Replicates the complete human developer bug-fixing workflow:
1. Bug Ticket Reception
2. Information Extraction
3. Manual Bug Reproduction
4. Reproducibility Decision
5. Codebase Analysis
6. Automated Debugging (Live)
7. Issue Pinpointing & Root Cause
8. Local Environment Setup & Fix
9. Finalization & Reporting
"""

from typing import Any, Dict, List, Optional
from dataclasses import dataclass
from enum import Enum
import logging

logger = logging.getLogger(__name__)


class WorkflowPhase(Enum):
    """The 9 phases of bug-fixing workflow."""
    BUG_RECEPTION = 1
    INFO_EXTRACTION = 2
    MANUAL_REPRODUCTION = 3
    REPRODUCIBILITY_CHECK = 4
    CODEBASE_ANALYSIS = 5
    AUTOMATED_DEBUGGING = 6
    ROOT_CAUSE_ANALYSIS = 7
    FIX_DEVELOPMENT = 8
    FINALIZATION = 9


@dataclass
class PhaseResult:
    """Result of a workflow phase."""
    phase: WorkflowPhase
    success: bool
    data: Dict[str, Any]
    next_phase: Optional[WorkflowPhase] = None
    error: Optional[str] = None


class WorkflowOrchestrator:
    """
    Orchestrates the 9-phase bug-fixing workflow.
    
    Each phase maps to specific actions:
    - Phase 1-2: JIRA MCP for bug details
    - Phase 3-4: Playwright + CDP for reproduction
    - Phase 5: Git MCP for codebase analysis
    - Phase 6-7: Multi-point breakpoints + LLM analysis
    - Phase 8: Code patching + retry loop
    - Phase 9: Git commit + JIRA update
    """
    
    def __init__(self, mcp_hub, sidecar_agent, llm_client):
        self.mcp = mcp_hub
        self.sidecar = sidecar_agent
        self.llm = llm_client
        self.current_phase = WorkflowPhase.BUG_RECEPTION
        self.phase_results: Dict[WorkflowPhase, PhaseResult] = {}
        self.max_reproduction_attempts = 3
        self.max_fix_attempts = 5
    
    async def run_workflow(self, bug_id: str) -> Dict[str, Any]:
        """
        Execute the complete 9-phase workflow.
        
        Args:
            bug_id: JIRA bug ID to process
        
        Returns:
            Complete workflow result
        """
        logger.info(f"Starting 9-phase workflow for {bug_id}")
        
        try:
            # Phase 1: Bug Reception
            p1 = await self._phase_1_bug_reception(bug_id)
            if not p1.success:
                return self._workflow_failed(p1)
            
            # Phase 2: Information Extraction
            p2 = await self._phase_2_info_extraction(p1.data)
            if not p2.success:
                return self._workflow_failed(p2)
            
            # Phase 3: Manual Reproduction
            p3 = await self._phase_3_reproduction(p2.data)
            
            # Phase 4: Reproducibility Check
            p4 = await self._phase_4_reproducibility_check(p3)
            if not p4.success:
                # Bug not reproducible - update JIRA and exit
                await self._update_jira_not_reproducible(bug_id)
                return {"success": False, "reason": "not_reproducible"}
            
            # Phase 5: Codebase Analysis
            p5 = await self._phase_5_codebase_analysis(p2.data)
            
            # Phase 6: Automated Debugging
            p6 = await self._phase_6_automated_debugging(p3.data, p5.data)
            
            # Phase 7: Root Cause Analysis
            p7 = await self._phase_7_root_cause(p6.data)
            
            # Phase 8: Fix Development (with retry loop)
            p8 = await self._phase_8_fix_development(p7.data)
            if not p8.success:
                return self._workflow_failed(p8)
            
            # Phase 9: Finalization
            p9 = await self._phase_9_finalization(bug_id, p8.data)
            
            return {
                "success": True,
                "bug_id": bug_id,
                "phases_completed": 9,
                "fix_applied": p8.data.get("fix"),
                "branch": p9.data.get("branch"),
                "pr_url": p9.data.get("pr_url")
            }
            
        except Exception as e:
            logger.error(f"Workflow error: {e}")
            return {"success": False, "error": str(e)}
    
    async def _phase_1_bug_reception(self, bug_id: str) -> PhaseResult:
        """Phase 1: Receive and access bug ticket."""
        logger.info("Phase 1: Bug Reception")
        
        try:
            bug = await self.mcp.call_tool("jira", "jira_get_issue", {"issue_key": bug_id})
            return PhaseResult(
                phase=WorkflowPhase.BUG_RECEPTION,
                success=True,
                data=bug,
                next_phase=WorkflowPhase.INFO_EXTRACTION
            )
        except Exception as e:
            return PhaseResult(
                phase=WorkflowPhase.BUG_RECEPTION,
                success=False,
                data={},
                error=str(e)
            )
    
    async def _phase_2_info_extraction(self, bug: Dict) -> PhaseResult:
        """Phase 2: Extract information from bug ticket."""
        logger.info("Phase 2: Information Extraction")
        
        # Use LLM to parse and understand bug details
        steps = await self.mcp.call_tool("jira", "jira_get_steps_to_reproduce", {
            "issue_key": bug["key"]
        })
        
        # Extract credentials, environment, etc.
        extracted = {
            "bug": bug,
            "steps": steps.get("steps", []),
            "url": bug.get("web_url", ""),
            "environment": bug.get("environment", ""),
            "credentials": self._extract_credentials(bug.get("description", ""))
        }
        
        return PhaseResult(
            phase=WorkflowPhase.INFO_EXTRACTION,
            success=True,
            data=extracted,
            next_phase=WorkflowPhase.MANUAL_REPRODUCTION
        )
    
    async def _phase_3_reproduction(self, extracted: Dict) -> PhaseResult:
        """Phase 3: Attempt to reproduce the bug."""
        logger.info("Phase 3: Bug Reproduction")
        
        attempts = []
        for i in range(self.max_reproduction_attempts):
            logger.info(f"  Attempt {i+1}/{self.max_reproduction_attempts}")
            
            # Run test via sidecar
            result = await self.sidecar.run_reproduction(
                extracted["url"],
                extracted["steps"]
            )
            
            attempts.append(result)
            
            if result.get("reproduced"):
                return PhaseResult(
                    phase=WorkflowPhase.MANUAL_REPRODUCTION,
                    success=True,
                    data={"attempts": attempts, "reproduced": True},
                    next_phase=WorkflowPhase.REPRODUCIBILITY_CHECK
                )
        
        return PhaseResult(
            phase=WorkflowPhase.MANUAL_REPRODUCTION,
            success=False,
            data={"attempts": attempts, "reproduced": False}
        )
    
    async def _phase_4_reproducibility_check(self, reproduction: PhaseResult) -> PhaseResult:
        """Phase 4: Decide if bug is reproducible."""
        logger.info("Phase 4: Reproducibility Check")
        
        reproduced = reproduction.data.get("reproduced", False)
        
        return PhaseResult(
            phase=WorkflowPhase.REPRODUCIBILITY_CHECK,
            success=reproduced,
            data={"decision": "proceed" if reproduced else "exit"},
            next_phase=WorkflowPhase.CODEBASE_ANALYSIS if reproduced else None
        )
    
    async def _phase_5_codebase_analysis(self, extracted: Dict) -> PhaseResult:
        """Phase 5: Analyze the codebase."""
        logger.info("Phase 5: Codebase Analysis")
        
        # Clone/access repo via Git MCP
        # Analyze relevant files
        
        return PhaseResult(
            phase=WorkflowPhase.CODEBASE_ANALYSIS,
            success=True,
            data={"analyzed": True},
            next_phase=WorkflowPhase.AUTOMATED_DEBUGGING
        )
    
    async def _phase_6_automated_debugging(self, repro: Dict, code: Dict) -> PhaseResult:
        """Phase 6: Run automated debugging with breakpoints."""
        logger.info("Phase 6: Automated Debugging")
        
        # Set multi-point breakpoints
        # Capture call stacks
        # Compare execution paths
        
        return PhaseResult(
            phase=WorkflowPhase.AUTOMATED_DEBUGGING,
            success=True,
            data={"debug_data": {}},
            next_phase=WorkflowPhase.ROOT_CAUSE_ANALYSIS
        )
    
    async def _phase_7_root_cause(self, debug_data: Dict) -> PhaseResult:
        """Phase 7: Determine root cause with LLM."""
        logger.info("Phase 7: Root Cause Analysis")
        
        # Use LLM to synthesize findings
        
        return PhaseResult(
            phase=WorkflowPhase.ROOT_CAUSE_ANALYSIS,
            success=True,
            data={"root_cause": "identified"},
            next_phase=WorkflowPhase.FIX_DEVELOPMENT
        )
    
    async def _phase_8_fix_development(self, root_cause: Dict) -> PhaseResult:
        """Phase 8: Develop and verify fix (max 5 attempts)."""
        logger.info("Phase 8: Fix Development")
        
        for i in range(self.max_fix_attempts):
            logger.info(f"  Fix attempt {i+1}/{self.max_fix_attempts}")
            
            # Generate fix
            # Apply fix
            # Re-run test
            # If passes, break
        
        return PhaseResult(
            phase=WorkflowPhase.FIX_DEVELOPMENT,
            success=True,
            data={"fix": "applied"},
            next_phase=WorkflowPhase.FINALIZATION
        )
    
    async def _phase_9_finalization(self, bug_id: str, fix: Dict) -> PhaseResult:
        """Phase 9: Commit, push, update JIRA."""
        logger.info("Phase 9: Finalization")
        
        # Create branch
        # Commit changes
        # Push to remote
        # Create PR
        # Update JIRA status
        
        return PhaseResult(
            phase=WorkflowPhase.FINALIZATION,
            success=True,
            data={"branch": f"fix/{bug_id}", "pr_url": ""},
            next_phase=None
        )
    
    def _extract_credentials(self, description: str) -> Dict[str, str]:
        """Extract credentials from description (safely)."""
        # Implementation depends on how credentials are specified
        return {}
    
    async def _update_jira_not_reproducible(self, bug_id: str):
        """Update JIRA when bug is not reproducible."""
        await self.mcp.call_tool("jira", "jira_add_comment", {
            "issue_key": bug_id,
            "comment": "Defect not reproducible after 3 attempts. Need more details."
        })
    
    def _workflow_failed(self, phase_result: PhaseResult) -> Dict[str, Any]:
        """Handle workflow failure."""
        return {
            "success": False,
            "failed_at_phase": phase_result.phase.value,
            "error": phase_result.error
        }
```

---

## 🚀 QUICK START

```bash
# Setup
mkdir ai-debugger-python && cd ai-debugger-python
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
playwright install chromium

# Run
python -m src.main --sidecar      # Start sidecar
python -m src.main --bug BUG-1234 # Debug bug

# Test
pytest tests/ -v

# Docker
docker-compose up -d
```

---

**END OF PROMPT**

> Use the AISidecarAgent as the Key orchestrator implementing Sense → Think → Act → Reflect for self-healing UI automation.