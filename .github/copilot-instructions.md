# GitHub Copilot Instructions for AI Debugger Workspace
instrction to agent: do not run into request or response limt error. do the execution in small chunks.

## 📍 Project Context

This is a multi-project workspace for building an **AI Debugging Agent System** in Python.

**Prompt Location**: `docs/prompts/`
**Master Index**: `docs/prompts/index.md`

## 🎯 How to Use This Workspace

### Starting a New Session

1. **Always read the master index first**: `docs/prompts/index.md`
2. **Check the MASTER COMPLETION CHECKLIST** to see which tasks are done
3. **Work on the NEXT uncompleted task** in order (Task 0 → Task 22)

### Task Execution Protocol

When asked to "continue" or "work on the next task":

1. Read `docs/prompts/index.md` to find the next uncompleted task
2. Read the specific task file (e.g., `docs/prompts/task_1_shared_config.md`)
3. Follow the task's checklist exactly
4. Create all files in the specified project folder
5. Mark the task complete in index.md when done

### Current Task Files

| Task | Prompt File | Project Folder |
|------|-------------|----------------|
| 0 | `task_0_workspace_setup.md` | `ai-debugger-workspace/` |
| 1 | `task_1_shared_config.md` | `shared-config/` |
| 2 | `task_2_mcp_base_server.md` | `mcp-base-server/` |
| 3 | `task_3_mcp_jira_server.md` | `mcp-jira-server/` |
| 4 | `task_4_mcp_git_server.md` | `mcp-git-server/` |
| 5 | `task_5_mcp_browser_server.md` | `mcp-browser-server/` |
| 6 | `task_6_mcp_filesystem_server.md` | `mcp-filesystem-server/` |
| 7 | `task_7_mcp_llm_server.md` | `mcp-llm-server/` |
| 8 | `task_8_mcp_knowledge_server.md` | `mcp-knowledge-server/` |
| 9 | `task_9_sensory_layer.md` | `layer-sensory/` |
| 10 | `task_10_brain_layer.md` | `layer-brain/` |
| 11 | `task_11_action_layer.md` | `layer-action/` |
| 12 | `task_12_test_runner.md` | `test-runner/` |
| 13 | `task_13_script_generator.md` | `script-generator/` |
| 14 | `task_14_workflow_orchestrator.md` | `workflow-orchestrator/` |
| 15 | `task_15_ai_sidecar_agent.md` | `ai-sidecar-agent/` |
| 16 | `task_16_reflex_layer.md` | `layer-reflex/` |
| 17 | `task_17_memory_layer.md` | `layer-memory/` |
| 18 | `task_18_healing_engine.md` | `healing-engine/` |
| 19 | `task_19_debugging_engine.md` | `debugging-engine/` |
| 20 | `task_20_debug_aware_agent.md` | `debug-aware-agent/` |
| 21 | `task_21_integration_hub.md` | `integration-hub/` |
| 22 | `task_22_testing_deployment.md` | `tests/` |

## 🔄 Workflow Commands

When user says:
- **"start"** or **"begin"** → Read index.md, start with Task 0
- **"continue"** → Find next uncompleted task, execute it
- **"implement task N"** → Read task_N_*.md, implement it
- **"verify task N"** → Run verification steps from task checklist
- **"status"** → Show completion status from index.md

## ✅ After Completing Each Task

1. Run the verification steps listed in the task
2. Update index.md: Change `- [ ]` to `- [x]` for completed items
3. Commit with message: `feat(task-N): Complete [task name]`

## 🚨 Important Rules

1. **Never skip tasks** - dependencies matter
2. **Always check pre-implementation checklist** before starting
3. **Create all files** listed in PROJECT STRUCTURE
4. **Follow folder naming** exactly (hyphen-case for folders)
5. **Use Python 3.11+** syntax and type hints
6. **Each project must be independently runnable**

## 📂 Workspace Locations

- **Prompts (current)**: `d:\projects\ai-agents-workspace\docs\prompts\`
- **Implementation target**: `d:\projects\ai-debugger-workspace\` (created by Task 0)

## 🏗️ After Task 0 is Complete

Once the workspace is set up at `ai-debugger-workspace/`:
1. Open `ai-debugger.code-workspace` in VS Code
2. The new workspace will have its own `.github/copilot-instructions.md`
3. Continue implementation there

