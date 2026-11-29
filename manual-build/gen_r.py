#!/usr/bin/env python3
"""Generate R.java for library packages from aapt2 link's final symbol table.

Usage: gen_r.py <symbols.txt> <out_dir> <package> <r.txt|ALL> 
- With an AAR's R.txt: emit exactly the entries the library expects, with
  final values from the linked symbol table.
- With ALL: emit every symbol (used for the Capacitor library, which ships
  as source without an R.txt)."""
import os, re, sys

def parse_symbols(path):
    ints = {}    # (type, name) -> hex string
    arrays = {}  # name -> [hex strings]
    with open(path, encoding="utf-8", errors="ignore") as f:
        for line in f:
            line = line.strip()
            m = re.match(r"int\s+(\S+)\s+(\S+)\s+(0x[0-9a-fA-F]+|[0-9]+)$", line)
            if m:
                ints[(m.group(1), m.group(2))] = m.group(3)
                continue
            m = re.match(r"int\[\]\s+(\S+)\s+(\S+)\s*\{(.*)\}$", line)
            if m:
                vals = [v.strip() for v in m.group(3).split(",") if v.strip()]
                arrays[m.group(2)] = vals
    return ints, arrays

def main():
    symbols_path, out_dir, package = sys.argv[1], sys.argv[2], sys.argv[3]
    rtxt = sys.argv[4] if len(sys.argv) > 4 else "ALL"
    ints, arrays = parse_symbols(symbols_path)
    wanted_ints = []   # (type, name)
    wanted_arrays = [] # name
    if rtxt == "ALL":
        wanted_ints = sorted(ints.keys())
        wanted_arrays = sorted(arrays.keys())
    else:
        with open(rtxt, encoding="utf-8", errors="ignore") as f:
            for line in f:
                line = line.strip()
                m = re.match(r"int\s+(\S+)\s+(\S+)\s+", line)
                if m:
                    wanted_ints.append((m.group(1), m.group(2)))
                    continue
                m = re.match(r"int\[\]\s+(\S+)\s+(\S+)\s*\{", line)
                if m:
                    wanted_arrays.append(m.group(2))
    by_type = {}
    missing = 0
    for typ, name in wanted_ints:
        val = ints.get((typ, name))
        if val is None:
            missing += 1
            continue
        by_type.setdefault(typ, []).append((name, val))
    arr_by_type = {}
    for name in wanted_arrays:
        vals = arrays.get(name)
        if vals is None:
            missing += 1
            continue
        arr_by_type.setdefault("styleable", []).append((name, vals))
    pkg_dir = os.path.join(out_dir, *package.split("."))
    os.makedirs(pkg_dir, exist_ok=True)
    out = [f"package {package};", "", "public final class R {"]
    for typ in sorted(set(list(by_type.keys()) + list(arr_by_type.keys()))):
        out.append(f"  public static final class {typ} {{")
        for name, val in sorted(by_type.get(typ, [])):
            out.append(f"    public static final int {name} = {val};")
        for name, vals in sorted(arr_by_type.get(typ, [])):
            out.append(f"    public static final int[] {name} = {{ {', '.join(vals)} }};")
        out.append("  }")
    out.append("}")
    with open(os.path.join(pkg_dir, "R.java"), "w") as f:
        f.write("\n".join(out) + "\n")
    print(f"{package}: {sum(len(v) for v in by_type.values())} ints, "
          f"{sum(len(v) for v in arr_by_type.values())} arrays, {missing} missing")

if __name__ == "__main__":
    main()
