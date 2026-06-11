#!/bin/bash
# CRISPO — double-click this file in Finder to launch the website locally.
# It starts a local web server and opens the site in your browser.
# Keep this Terminal window open while you browse. Close it to stop the server.

cd "$(dirname "$0")"

PORT=8000
# If 8000 is busy, find the next free port up to 8010
while lsof -i :$PORT >/dev/null 2>&1; do
  PORT=$((PORT+1))
  if [ $PORT -gt 8010 ]; then break; fi
done

URL="http://localhost:$PORT"
echo ""
echo "  ╭───────────────────────────────────────────╮"
echo "  │   CRISPO Wafers — local preview running    │"
echo "  ╰───────────────────────────────────────────╯"
echo ""
echo "  Open this in your browser:  $URL"
echo "  (it should open automatically in a second)"
echo ""
echo "  Keep this window open while browsing."
echo "  Press Ctrl+C or close this window to stop."
echo ""

# open the browser shortly after the server starts
( sleep 1; open "$URL" ) &

# start the server (this keeps running until you close the window)
python3 -m http.server $PORT
