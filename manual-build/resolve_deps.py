#!/usr/bin/env python3
"""Minimal Maven resolver with Gradle-style 'highest version wins':
traverses the full graph per exact version, then picks max version per module."""
import os, re, subprocess, sys
import xml.etree.ElementTree as ET

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "deps")
os.makedirs(OUT, exist_ok=True)
NS = {"m": "http://maven.apache.org/POM/4.0.0"}
GOOGLE = "https://dl.google.com/dl/android/maven2"
CENTRAL = "https://repo.maven.apache.org/maven2"

def fetch(url, dest=None):
    if dest and os.path.exists(dest) and os.path.getsize(dest) > 0:
        return open(dest, "rb").read() if dest.endswith(".pom") else b""
    cmd = ["curl", "-sfL", "--max-time", "120", url]
    if dest:
        cmd += ["-o", dest]
        r = subprocess.run(cmd, capture_output=True)
        if r.returncode != 0:
            return None
        return open(dest, "rb").read() if dest.endswith(".pom") else b""
    r = subprocess.run(cmd, capture_output=True)
    return r.stdout if r.returncode == 0 else None

def repo_for(group):
    return GOOGLE if (group.startswith("androidx.") or group.startswith("com.google.")) else CENTRAL

def pom_url(base, g, a, v):
    return f"{base}/{g.replace('.', '/')}/{a}/{v}/{a}-{v}.pom"

def artifact_url(base, g, a, v, ext):
    return f"{base}/{g.replace('.', '/')}/{a}/{v}/{a}-{v}.{ext}"

_pom_cache = {}
def get_pom(g, a, v):
    key = (g, a, v)
    if key in _pom_cache:
        return _pom_cache[key]
    dest = os.path.join(OUT, f"{g}_{a}_{v}.pom")
    data = fetch(pom_url(repo_for(g), g, a, v), dest)
    if data is None:
        other = CENTRAL if repo_for(g) == GOOGLE else GOOGLE
        data = fetch(pom_url(other, g, a, v), dest)
    root = None
    if data:
        try:
            root = ET.fromstring(data)
        except ET.ParseError:
            root = None
    _pom_cache[key] = root
    return root

def text(el, path):
    n = el.find(path, NS)
    return n.text.strip() if n is not None and n.text else None

def props_of(root):
    props = {}
    p = root.find("m:properties", NS)
    if p is not None:
        for child in p:
            props[child.tag.split("}")[-1]] = (child.text or "").strip()
    return props

def subst(s, props, root):
    if s is None:
        return None
    def rep(m):
        name = m.group(1)
        if name in props:
            return props[name]
        if name in ("project.version", "pom.version"):
            return text(root, "m:version") or text(root, "m:parent/m:version") or m.group(0)
        if name == "project.groupId":
            return text(root, "m:groupId") or text(root, "m:parent/m:groupId") or m.group(0)
        return m.group(0)
    return re.sub(r"\$\{([^}]+)\}", rep, s)

def dep_mgmt_versions(root, props):
    out = {}
    dm = root.find("m:dependencyManagement/m:dependencies", NS)
    if dm is not None:
        for d in dm.findall("m:dependency", NS):
            g, a, v = text(d, "m:groupId"), text(d, "m:artifactId"), text(d, "m:version")
            if g and a and v:
                out[(subst(g, props, root), subst(a, props, root))] = subst(v, props, root)
    parent = root.find("m:parent", NS)
    if parent is not None:
        pg, pa, pv = text(parent, "m:groupId"), text(parent, "m:artifactId"), text(parent, "m:version")
        if pg and pa and pv:
            proot = get_pom(pg, pa, pv)
            if proot is not None:
                for k, val in dep_mgmt_versions(proot, props_of(proot)).items():
                    out.setdefault(k, val)
    return out

def clean_version(v):
    if v is None:
        return None
    v = v.strip()
    if v.startswith("[") or v.startswith("("):
        inner = v.strip("[]()").split(",")[0].strip()
        return inner or None
    return v

def vkey(v):
    core = re.split(r"[-+]", v)[0]
    parts = []
    for p in core.split("."):
        parts.append(int(p) if p.isdigit() else 0)
    while len(parts) < 4:
        parts.append(0)
    return parts

candidates = {}   # (g,a) -> set of versions
packaging_of = {} # (g,a,v) -> packaging
visited = set()
def traverse(g, a, v):
    v = clean_version(v)
    if not v:
        return
    candidates.setdefault((g, a), set()).add(v)
    if (g, a, v) in visited:
        return
    visited.add((g, a, v))
    root = get_pom(g, a, v)
    if root is None:
        print(f"WARN: no POM for {g}:{a}:{v}", file=sys.stderr)
        return
    packaging_of[(g, a, v)] = text(root, "m:packaging") or "jar"
    props = props_of(root)
    mgmt = dep_mgmt_versions(root, props)
    deps = root.find("m:dependencies", NS)
    if deps is None:
        return
    for d in deps.findall("m:dependency", NS):
        dg = subst(text(d, "m:groupId"), props, root)
        da = subst(text(d, "m:artifactId"), props, root)
        dv = subst(text(d, "m:version"), props, root)
        scope = text(d, "m:scope") or "compile"
        optional = text(d, "m:optional")
        typ = text(d, "m:type") or "jar"
        if scope in ("test", "provided", "system", "import") or optional == "true" or typ == "pom":
            continue
        if not dv:
            dv = mgmt.get((dg, da))
        if dg and da and dv:
            traverse(dg, da, dv)

SEEDS = [
    ("androidx.appcompat", "appcompat", "1.7.1"),
    ("androidx.core", "core", "1.17.0"),
    ("androidx.core", "core-splashscreen", "1.0.1"),
    ("androidx.activity", "activity", "1.11.0"),
    ("androidx.fragment", "fragment", "1.8.9"),
    ("androidx.coordinatorlayout", "coordinatorlayout", "1.3.0"),
    ("androidx.webkit", "webkit", "1.14.0"),
    ("org.apache.cordova", "framework", "14.0.1"),
]
for g, a, v in SEEDS:
    traverse(g, a, v)

chosen = []
for (g, a), versions in sorted(candidates.items()):
    best = sorted(versions, key=vkey)[-1]
    chosen.append((g, a, best, packaging_of.get((g, a, best), "jar")))

print(f"chosen {len(chosen)} artifacts")
for g, a, v, packaging in chosen:
    ext = "aar" if packaging == "aar" else "jar"
    dest = os.path.join(OUT, f"{g}_{a}_{v}.{ext}")
    if not (os.path.exists(dest) and os.path.getsize(dest) > 0):
        ok = fetch(artifact_url(repo_for(g), g, a, v, ext), dest)
        if ok is None:
            other = CENTRAL if repo_for(g) == GOOGLE else GOOGLE
            ok = fetch(artifact_url(other, g, a, v, ext), dest)
        if ok is None:
            print(f"FAILED download: {g}:{a}:{v}.{ext}", file=sys.stderr)
    print(f"{g}:{a}:{v} ({ext}) -> {os.path.getsize(dest) if os.path.exists(dest) else 'MISSING'}")
with open(os.path.join(OUT, "chosen.txt"), "w") as f:
    for g, a, v, packaging in chosen:
        f.write(f"{g}:{a}:{v}:{packaging}\n")
