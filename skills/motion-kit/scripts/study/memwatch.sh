#!/usr/bin/env bash
# Memory guard for long studies: logs free memory every 10 s and, below 5% free, stops the largest Python process of the
# study venv (its owner sees the failure and reruns it smaller). Run in the background during fits; stop it when done.
# Usage: bash memwatch.sh [log_file=./memwatch.log] [venv_pattern=.venv/bin/python]
LOG=${1:-./memwatch.log}; PAT=${2:-.venv/bin/python}
while true; do
  FREE=$(memory_pressure -Q 2>/dev/null | awk -F': ' '/free percentage/ {gsub("%","",$2); print $2}') # macOS
  [[ -z "$FREE" && -r /proc/meminfo ]] && FREE=$(awk '/MemTotal/ {t=$2} /MemAvailable/ {a=$2} END {printf "%d", 100*a/t}' /proc/meminfo) # Linux
  echo "$(date '+%H:%M:%S') free=${FREE}%" >> $LOG
  if [[ -n "$FREE" && $FREE -lt 5 ]]; then
    VICTIM=$(ps -axo pid,rss,command | grep "$PAT" | grep -v grep | sort -k2 -nr | head -1)
    PID=$(echo $VICTIM | awk '{print $1}')
    if [[ -n "$PID" ]]; then kill $PID; echo "$(date '+%H:%M:%S') LOW MEMORY: stopped $VICTIM" >> $LOG; fi
  fi
  sleep 10
done
