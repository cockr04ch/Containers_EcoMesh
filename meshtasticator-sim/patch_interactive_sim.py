with open('/app/Meshtasticator/interactiveSim.py') as f:
    src = f.read()

# 1. Remove choices restriction for nrNodes (limit 0-10)
src = src.replace(
    "parser.add_argument('nrNodes', type=int, nargs='?', choices=range(0, 11), default=0)",
    "parser.add_argument('nrNodes', type=int, nargs='?', default=0)"
)

# 2. Add --compose argument after --verbose
src = src.replace(
    "parser.add_argument('-v', '--verbose', action='store_true', help='enable debug logging')",
    "parser.add_argument('-v', '--verbose', action='store_true', help='enable debug logging')\n"
    "parser.add_argument('--compose', action='store_true', default=False, help='run in Docker Compose mode (nodes are separate containers)')"
)

with open('/app/Meshtasticator/interactiveSim.py', 'w') as f:
    f.write(src)
print('Patched interactiveSim.py')
