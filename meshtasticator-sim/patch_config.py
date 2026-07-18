with open('/app/Meshtasticator/lib/config.py') as f:
    src = f.read()

marker = 'self.CHANNEL_UTILIZATION_PERIODS = 6'
patch = '''
    def _apply_env_overrides(self):
        import os as _os
        _v = _os.environ.get("HOP_LIMIT")
        if _v: self.hopLimit = int(_v)
        _v = _os.environ.get("MODEM_PRESET")
        if _v: self.MODEM_PRESET = _v
        _v = _os.environ.get("XSIZE")
        if _v: self.XSIZE = float(_v)
        _v = _os.environ.get("YSIZE")
        if _v: self.YSIZE = float(_v)
        _v = _os.environ.get("PATHLOSS_MODEL")
        if _v: self.MODEL = int(_v)
        _v = _os.environ.get("SIMTIME_MIN")
        if _v: self.SIMTIME = int(float(_v) * 60 * 1000)
        _v = _os.environ.get("REGION")
        if _v and _v in getattr(self, 'regions', {}):
            self.REGION = self.regions[_v]
            self.PTX = self.REGION["power_limit"]
            _p = self.MODEM_PRESETS[self.MODEM_PRESET]
            self.FREQ = self.REGION["freq_start"] + _p["bw"] * self.CHANNEL_NUM
'''

src = src.replace(marker, marker + patch)
with open('/app/Meshtasticator/lib/config.py', 'w') as f:
    f.write(src)
print('Patched lib/config.py')

# Also patch lib/gui.py to use Agg instead of TkAgg
with open('/app/Meshtasticator/lib/gui.py') as f:
    src = f.read()

src = src.replace(
    '''try:
    matplotlib.use("TkAgg")
except ImportError:
    print('Tkinter is needed. Install python3-tk with your package manager.')
    exit(1)''',
    'matplotlib.use("Agg")'
)

# make move_figure a no-op when using Agg (no Tk window)
src = src.replace(
    '    fig.canvas.manager.window.wm_geometry("+%d+%d" % (x, y))',
    '    try:\n        fig.canvas.manager.window.wm_geometry("+%d+%d" % (x, y))\n    except AttributeError:\n        pass'
)

with open('/app/Meshtasticator/lib/gui.py', 'w') as f:
    f.write(src)
print('Patched lib/gui.py')
