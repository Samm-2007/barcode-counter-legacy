#!/bin/bash
cd "$(dirname "$0")"
PORT=8765
(sleep 1; open -a "Google Chrome" "http://localhost:$PORT" || open "http://localhost:$PORT") &
python3 -m http.server $PORT --bind 127.0.0.1
