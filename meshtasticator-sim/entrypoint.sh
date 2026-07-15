#!/bin/bash
set -e

case "${1:-batch}" in
  batch)
    exec python3 /app/Meshtasticator/batchSim.py
    ;;
  interactive)
    shift
    NR="${1:-3}"
    exec python3 /app/Meshtasticator/interactiveSim.py "$NR" -d
    ;;
  shell)
    exec /bin/bash
    ;;
  *)
    echo "Usage:"
    echo "  docker compose run batch              # batch simulation"
    echo "  docker compose run interactive [N]     # interactive with N nodes"
    echo "  docker compose run shell               # bash shell"
    exit 1
    ;;
esac
