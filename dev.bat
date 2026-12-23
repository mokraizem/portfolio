@echo off
setlocal
cd /d "%~dp0"

set "CMD=%~1"
if not defined CMD goto menu
if /i "%CMD%"=="help" goto help

for %%C in (up start down restart logs status test preview add remove shell clean) do if /i "%CMD%"=="%%C" goto check
echo Unknown command: %CMD%
echo.
call :list
exit /b 1

:check
docker info >nul 2>&1
if errorlevel 1 (
  echo Docker is not running. Open Docker Desktop, wait until it says it is running, then try again.
  exit /b 1
)
goto %CMD%

:up
echo Starting the site at http://localhost:4321
echo Press Ctrl+C to stop it.
docker compose up --build dev
exit /b %errorlevel%

:start
docker compose up --build --detach --wait dev
if errorlevel 1 goto failed
echo.
echo The site is running in the background: http://localhost:4321
echo See its messages with "dev logs". Turn it off with "dev down".
exit /b 0

:down
docker compose --profile "*" down --remove-orphans
exit /b %errorlevel%

:restart
docker compose up --build --force-recreate --detach --wait dev
if errorlevel 1 goto failed
echo.
echo Restarted: http://localhost:4321
exit /b 0

:logs
docker compose logs --follow --tail 100 dev
exit /b %errorlevel%

:status
docker compose --profile "*" ps --all
exit /b %errorlevel%

:test
docker compose --profile preview build preview
if errorlevel 1 (
  echo.
  echo TEST FAILED. The reason is in the lines above.
  exit /b 1
)
echo.
echo TEST PASSED: the types are correct and the site builds.
exit /b 0

:preview
docker compose --profile preview up --build --detach preview
if errorlevel 1 goto failed
echo.
echo The finished site: http://localhost:4322
exit /b 0

:add
if "%~2"=="" (
  echo Name the package, for example: dev add lenis
  exit /b 1
)
docker compose run --rm npm install --package-lock-only %2 %3 %4 %5 %6 %7 %8 %9
if errorlevel 1 goto failed
echo.
echo Done. Run "dev restart" to use it.
exit /b 0

:remove
if "%~2"=="" (
  echo Name the package, for example: dev remove lenis
  exit /b 1
)
docker compose run --rm npm uninstall --package-lock-only %2 %3 %4 %5 %6 %7 %8 %9
if errorlevel 1 goto failed
echo.
echo Done. Run "dev restart" to apply it.
exit /b 0

:shell
docker compose exec dev bash
exit /b %errorlevel%

:clean
echo This deletes the project's containers, images and volumes to free disk space.
echo Your code is not touched. The next start will download and build again.
choice /c YN /m "Continue"
if errorlevel 2 exit /b 0
docker compose --profile "*" down --remove-orphans --volumes --rmi local
exit /b %errorlevel%

:failed
echo.
echo That did not work. The reason is in the lines above.
exit /b 1

:help
call :list
exit /b 0

:menu
call :list
rem Keep the window open when the file was double-clicked.
echo %cmdcmdline% | find /i "/c" >nul && pause
exit /b 0

:list
echo Usage: dev COMMAND      (in PowerShell: .\dev COMMAND)
echo.
echo   up         Start the site and show its messages here. Ctrl+C stops it.
echo   start      Start the site in the background and give the terminal back.
echo   down       Stop and delete the containers. Volumes are kept.
echo   restart    Start again with a fresh container.
echo   logs       Follow the messages of the running site. Ctrl+C leaves it running.
echo   status     Show which containers are running.
echo   test       Check the types and build the finished site.
echo   preview    Run the finished site at http://localhost:4322
echo   add        Add a package:     dev add lenis
echo   remove     Remove a package:  dev remove lenis
echo   shell      Open a terminal inside the running container.
echo   clean      Delete containers, images and volumes to free disk space.
echo   help       Show this list.
exit /b 0
