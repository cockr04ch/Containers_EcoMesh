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
  hub)
    SIMTIME_MIN="${SIMTIME_MIN:-30}"
    {
        printf "broadcast 0 hello from hub\n"
        printf "broadcast 1 mesh network is live\n"
        printf "ping 0 1\n"
        printf "ping 1 0\n"
        sleep "${SIMTIME_MIN}m"
        printf "exit\n"
    } | exec python3 -u /app/Meshtasticator/interactiveSim.py --compose
    ;;
  shell)
    exec /bin/bash
    ;;
  *)
    echo "Usage:"
    echo "  docker compose run batch              # batch simulation"
    echo "  docker compose run interactive [N]     # interactive with N nodes"
    echo "  docker compose up hub node-0 node-1   # compose mode (multi-container mesh)"
    echo "  docker compose run shell               # bash shell"
    exit 1
    ;;
esac
