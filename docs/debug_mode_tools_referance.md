# debug mode, all button or function referance for development
## debug mode, all button or function names as :
### Core Debug Toolbar Buttons
- ▶️ Connect / Start Remote Debugging
- ⏯️ Continue / Resume
- ⏸️ Pause
- ⏹️ Stop
- 🔄 Restart
- ⏭️ Step Over
- ⏬ Step Into
- ⏪ Step Out
- ⏩ Run to Cursor
- ⏹️ Disconnect (for remote sessions)
### Additional functions:
- Variables View → Inspect local/global variables
- Watch Expressions → Track custom expressions
- Call Stack → See function/method call hierarchy
- Breakpoints→ Enable/disable breakpoints, conditions, hit counts
- Add Breakpoints
- Remove Breakpoints
- Debug Console → Evaluate expressions, run commands
- Add Conditional Breakpoint
- Edit Breakpoint
- Log point (print messages without stopping execution)
- Inline Values (show variable values inline in editor)
- Evaluate Expression in Debug Console
- Exception Breakpoints (pause on thrown exceptions)
### Setup Functions
- Attach to Remote → Configure host/port
- Debug Configuration → Configure remote system info to debug
- Transport → Socket or shared memory (usually socket in VS Code)
- Port → Default 5005 (can be customized)

## And decision-making:

###  Core "Brain" Functions
These represent the thinking, reasoning, and decision-making parts:
- perceive_input() → brain receives signals from senses
- analyze_context() → brain interprets what’s happening
- decide_action() → brain chooses the response
- signal_body() → brain sends instructions to body parts/tools
- reflect_memory() → recall past experiences to guide decisions
- learn_experience() → update knowledge from outcomes

### Sensory Functions (Inputs)
These mimic human senses:
- eye_detect_light() → vision detects brightness/flash
- eye_detect_motion() → vision detects movement/dust wave
- ear_detect_sound() → hearing detects signals/noise
- nose_detect_smell() → smell detects environment changes
- skin_detect_touch() → touch detects pressure/heat
- sense_environment() → general sensory aggregator

### Body / Action Functions (Outputs)
These mimic body responses:
- close_eyes() → protect vision from light/dust
- raise_hand_shield() → hand acts as shield
- move_away() → legs reposition body
- speak_response() → mouth communicates decision
- request_help() → brain signals external support

###  Coordination / Reflex Functions
These represent fast reactions and coordination:
- reflex_blink() → instant eye closure
- reflex_cough() → reaction to dust/smoke
- reflex_withdraw() → hand pulls back from danger
- coordinate_multi_action() → combine eyes + hands + legs

### Suggested Naming Convention
To keep it human-like yet structured, you could prefix functions with:
- sense_ for inputs (e.g., sense_light, sense_dust)
- think_ for brain processes (e.g., think_decision, think_reflection)
- act_ for outputs (e.g., act_closeEyes, act_raiseHand)
- reflex_ for automatic responses (e.g., reflex_blink)

### Example Flow (like your flashlight case)
- sense_light() → detects flashlight
- think_decision() → brain decides protection needed
- act_closeEyes() → eyes shut
- reflex_blink() → automatic reinforcement

This way, your AI agent mirrors human intelligence loops:
Sense → Think → Act → Reflect.