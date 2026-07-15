with open('/app/Meshtasticator/batchSim.py') as f:
    src = f.read()

src = src.replace(
    'repetitions = 3',
    'repetitions = int(os.environ.get("REPETITIONS", "3"))'
)
src = src.replace(
    'numberOfNodes = [3, 5, 10, 15, 30]',
    'numberOfNodes = [int(x) for x in os.environ.get("NR_NODES", "3,5,10,15,30").split(",")]'
)

src = src.replace(
    'plt.show()',
    """os.makedirs('/app/Meshtasticator/out', exist_ok=True)
for _i in plt.get_fignums():
    fig = plt.figure(_i)
    fig.savefig(f'/app/Meshtasticator/out/plot_{_i}.png', dpi=150, bbox_inches='tight')
    print(f'Saved: /app/Meshtasticator/out/plot_{_i}.png')"""
)

# Fix NodeConfig constructor: add tx_power and freq (new required args)
src = src.replace(
    'NodeConfig(nodeId, Point(x, y, routerTypeConf.HM), routerTypeConf.PERIOD, antenna_gain=routerTypeConf.GL, hop_limit=routerTypeConf.hopLimit)',
    'NodeConfig(nodeId, Point(x, y, routerTypeConf.HM), routerTypeConf.PERIOD, routerTypeConf.PTX, routerTypeConf.FREQ, antenna_gain=routerTypeConf.GL, hop_limit=routerTypeConf.hopLimit)'
)

# Switch from TkAgg to Agg (no display needed)
src = src.replace(
    '''try:
    matplotlib.use("TkAgg")
except ImportError:
    print('Tkinter is needed. Install python3-tk with your package manager.')
    exit(1)''',
    'matplotlib.use("Agg")'
)

src = src.replace('import random', 'import os, random')

with open('/app/Meshtasticator/batchSim.py', 'w') as f:
    f.write(src)
print('Patched batchSim.py')
