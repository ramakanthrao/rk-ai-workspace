@echo off
SET REGISTRY_PORT=3000
SET NLP_PORT=4000
SET GATEWAY_PORT=5000
SET AGGREGATOR_PORT=6000

echo Starting Microservice/Agent Demonstration Script...

REM --- Helper function to verify service status using curl ---
:VerifyService
SET URL=%1
SET SERVICE_NAME=%2
SET RETRIES=20
SET DELAY=1

echo.
echo Attempting to start %SERVICE_NAME%...
START "Service: %SERVICE_NAME%" node %3.mjs
echo.
echo Verifying status of %SERVICE_NAME% at %URL%...

:CheckLoop
IF %RETRIES% == 0 (
    echo [ERROR] Failed to start %SERVICE_NAME% after attempts. Aborting.
    GOTO :End
)

curl -s --fail %URL% > NUL
IF %ERRORLEVEL% == 0 (
    echo [SUCCESS] %SERVICE_NAME% is online.
    echo ------------------------------------------
    GOTO :EndVerify
) ELSE (
    echo [WAIT] Waiting for %SERVICE_NAME% (Retries left: %RETRIES%)...
    TIMEOUT /T %DELAY% > NUL
    SET /A RETRIES=%RETRIES%-1
    GOTO :CheckLoop
)
:EndVerify


REM --- Run the services sequentially ---

REM 1. Start Registry Server
CALL :VerifyService http://localhost:%REGISTRY_PORT%/ui server

REM 2. Start NLP Agent (will find a port >= 4000)
CALL :VerifyService http://localhost:%NLP_PORT%/health my-nlp-agent

REM 3. Start API Gateway Agent (will find a port >= 5000)
CALL :VerifyService http://localhost:%GATEWAY_PORT%/health api-gateway-agent

REM 4. Start Data Aggregator Agent (will find a port >= 6000)
CALL :VerifyService http://localhost:%AGGREGATOR_PORT%/health data-aggregator-agent


echo.
echo =================================================================
echo ALL AGENTS AND REGISTRY SERVER ARE RUNNING.
echo -----------------------------------------------------------------
echo You can now test the system:
echo 1. View Registry UI: http://localhost:%REGISTRY_PORT%/ui
echo 2. Test Gateway Agent (POST request): http://localhost:%GATEWAY_PORT%/route-to-nlp
echo 3. Test Aggregator Agent (POST request): http://localhost:%AGGREGATOR_PORT%/trigger-analysis
echo =================================================================
pause
GOTO :End


:End
echo Script finished.
