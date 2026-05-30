#!/bin/sh

set -u

cleanup() {
  if [ "${API_PID:-}" ]; then
    kill "$API_PID" 2>/dev/null || true
  fi
}

free_port() {
  PORT="$1"
  PIDS="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"

  if [ "$PIDS" ]; then
    echo "Freeing port $PORT"
    echo "$PIDS" | xargs kill 2>/dev/null || true
    sleep 1
  fi
}

trap cleanup INT TERM EXIT

free_port 3001
free_port 5173
free_port 5174

node server.js &
API_PID="$!"

npm run dev:client -- --host 127.0.0.1 --strictPort
