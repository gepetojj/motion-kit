# Like linefit_s7.py but with a grid search of the tracking (the size is derived from the ink width). Same usage + a list of tracks.
import sys, numpy as np, importlib.util
from scipy.optimize import minimize
argv = sys.argv; tracks = [float(t) for t in argv[9].split(',')] if len(argv) > 9 else list(np.arange(-0.04, 0.021, 0.005))
sys.argv = argv[:9]
spec = importlib.util.spec_from_file_location('lf', __file__.replace('linegrid_s7', 'linefit_s7_lib'))
lf = importlib.util.module_from_spec(spec); spec.loader.exec_module(lf)
for tr in tracks:
    def l3(q): return lf.loss([q[0], tr, q[1], q[2]])
    r = minimize(l3, [lf.s0, lf.x00, lf.b00], method='Nelder-Mead', options={'xatol': 0.02, 'fatol': 1e-6, 'maxfev': 600, 'initial_simplex': [[lf.s0, lf.x00, lf.b00], [lf.s0 + 1.5, lf.x00, lf.b00], [lf.s0, lf.x00 + 2, lf.b00], [lf.s0, lf.x00, lf.b00 + 2]]})
    print(f'track {tr:+.4f} corr {1 - r.fun:.4f} size {r.x[0]:.2f} x0 {r.x[1]:.2f} base {r.x[2]:.2f}', flush=True)
