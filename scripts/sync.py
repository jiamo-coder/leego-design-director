"""Check fixed GitHub origin. Stage and verify updates before replacing a clean install."""
import argparse, hashlib, json, os, pathlib, re, shutil, subprocess, tempfile, time
P=pathlib.Path
ROOT=P(__file__).resolve().parents[1]
ID="leego-design-director"
REMOTE="https://github.com/jiamo-coder/"+ID+".git"
URL="https://raw.githubusercontent.com/jiamo-coder/"+ID+"/main/latest.json"
def version(m):
    if m["id"]!=ID or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+",m["version"]): raise ValueError("unexpected release")
    return tuple(map(int,m["version"].split(".")))
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def verify(folder,m):
    if not {"SKILL.md","scripts/sync.py"} <= set(m["files"]): raise ValueError("incomplete")
    for k,h in m["files"].items():
        p=folder/k
        if p.is_symlink() or folder not in p.resolve().parents or digest(p)!=h: raise ValueError("modified: "+k)
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--apply",action="store_true")
    parser.add_argument("--verify",action="store_true")
    args=parser.parse_args()
    local=json.loads((ROOT/"latest.json").read_bytes())
    verify(ROOT,local)
    print("local",local["version"])
    if args.verify:return
    data=subprocess.check_output(["curl","-fsS","--max-time","12","--max-filesize","1000000",URL])
    m=json.loads(data)
    print("GitHub",m["version"])
    if version(m)<=version(local):
        if version(m)==version(local) and m!=local:raise ValueError("same version with different manifest")
        return
    if not args.apply:
        print("update available, review release before --apply");return
    if ROOT.name!=ID or (ROOT/".git").exists():raise ValueError("install directory required, keep source checkout separate")
    with tempfile.TemporaryDirectory(dir=ROOT.parent) as tmp:
        stage=P(tmp)/ID
        subprocess.run(["git","-c","core.hooksPath=/dev/null","clone","--depth=1","--branch","v"+m["version"],REMOTE,str(stage)],check=True,timeout=300)
        shutil.rmtree(stage/".git")
        if json.loads((stage/"latest.json").read_bytes())!=m:raise ValueError("tag mismatch")
        verify(stage,m)
        for p in stage.rglob("*"):
            if p.is_symlink() or (p.is_file() and p.name!="latest.json" and p.relative_to(stage).as_posix() not in m["files"]):raise ValueError("unexpected file")
        verify(ROOT,local)
        for p in ROOT.rglob("*"):
            if p.is_symlink():raise ValueError("symlink")
            k=p.relative_to(ROOT).as_posix()
            if p.is_file() and k not in local["files"] and k!="latest.json":
                dest=stage/k
                if dest.exists():raise ValueError("local conflict "+k)
                dest.parent.mkdir(exist_ok=True,parents=True)
                shutil.copy2(p,dest)
        backup=ROOT.parent.parent/"skill-backups"/(ID+"-"+str(time.time_ns()))
        backup.parent.mkdir(parents=True,exist_ok=True)
        ROOT.rename(backup)
        try: stage.rename(ROOT)
        except BaseException:
            backup.rename(ROOT)
            raise
        print("installed",m["version"],"backup",backup)
if __name__=="__main__":main()
