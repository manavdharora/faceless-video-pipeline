#!/usr/bin/env python3
"""Kaggle CLI for cloud sessions where the token is a network secret on api.kaggle.com (23 Dec 2026).
The proxy adds the real token to each request, so nothing secret is on this machine. The stock CLI first asks the server who owns
the token it holds; it only holds a placeholder, so this wrapper supplies the username. Kaggle still authenticates every call.
With a real token (KAGGLE_API_TOKEN or ~/.kaggle/access_token) it behaves exactly like the stock CLI.
Installed as ~/.local/bin/kaggle by setup/cloud-setup.sh."""
import os, sys
from pathlib import Path
USER = os.environ.get('KAGGLE_OWNER', 'YOUR_KAGGLE_USERNAME')
if not os.environ.get('KAGGLE_API_TOKEN') and not (Path.home() / '.kaggle/access_token').exists():
    os.environ['KAGGLE_API_TOKEN'] = 'proxy-injected'
if os.environ.get('KAGGLE_API_TOKEN') == 'proxy-injected':
    from kaggle.cli import main
    for m in list(sys.modules.values()):
        C = getattr(m, 'KaggleApi', None)
        if isinstance(C, type) and hasattr(C, '_introspect_token'): C._introspect_token = lambda self, token: (USER, None)
else:
    from kaggle.cli import main
sys.argv[0] = 'kaggle'
sys.exit(main())
