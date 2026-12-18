# The Periodic Table import

This directory is a source handoff for adding The Periodic Table to TimSyS. Principal'Ed and the existing TimSyS applications and services are unchanged.

The Apps Script source is split into server and frontend modules. Code.gs, Index.html and StudioIndex.html are generated bundles. Run the build-server.cjs and build-frontend.cjs checks and tests/timetable-hard-rules-check.cjs from this directory with Node.

The solver directory contains the MiniSAT C++ adapter and build scripts and the OR-Tools CP-SAT Python service with its pinned dependency. TimetableSolverWorker.html includes the compiled MiniSAT WebAssembly payload and upstream licence. OR-Tools is installed from requirements.txt or built with the included Dockerfile. See solver/README.md for the current interfaces.

For TimSyS integration, move storage, permissions, solver execution and audit ownership to the TimSyS backend. The imported Apps Script code still uses Google services. This branch is a code handoff, with no school-data export or live deployment. Neither solver has passed the full blank staging acceptance test.
