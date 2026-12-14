import secrets,json
from pathlib import Path
def setup(tmp,env):
    ctl=Path(tmp)/'external.json'
    ctl.write_text(json.dumps(dict(mode='isolated-open',generation=1,reconciled=True,current='test',keys={'test':secrets.token_hex(32)})))
    ctl.chmod(0o600)
    env['H_CONTROL']=str(ctl)
