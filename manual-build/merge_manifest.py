#!/usr/bin/env python3
"""Merge the app AndroidManifest with library manifests' contributions:
<uses-permission> elements and <application> children (providers, receivers,
meta-data), substituting ${applicationId}. Mirrors what AGP's manifest
merger would do for this dependency set, minus uses-sdk (supplied to
aapt2 link via flags)."""
import glob, os
import xml.etree.ElementTree as ET

MB = os.path.expanduser("~/workspace/quran-apk/manual-build")
CAP = os.path.expanduser("~/workspace/quran-apk/cap")
APP_ID = "com.bmo.quranapp"
ANDROID = "http://schemas.android.com/apk/res/android"
ET.register_namespace("android", ANDROID)

def aname(el, attr):
    return el.get(f"{{{ANDROID}}}{attr}")

app = ET.parse(os.path.join(CAP, "android/app/src/main/AndroidManifest.xml"))
root = app.getroot()
root.set("package", APP_ID)  # Gradle normally injects this from the namespace
app_el = root.find("application")

seen_perm = {aname(p, "name") for p in root.findall("uses-permission")}
seen_app_children = set()
app_child_elements = {}
for child in app_el:
    n = aname(child, "name")
    if n:
        seen_app_children.add((child.tag, n))
        app_child_elements[(child.tag, n)] = child

# v3 fix (proven by Saif's MIUI crash report): several AARs declare the
# SAME <provider android:name="androidx.startup.InitializationProvider">
# and contribute their initializer as a <meta-data> CHILD of it
# (emoji2 -> EmojiCompatInitializer, lifecycle-process ->
# ProcessLifecycleInitializer, profileinstaller ->
# ProfileInstallerInitializer). Deduping application children by
# (tag, name) alone kept only the first library's provider element and
# silently dropped every other library's meta-data — so
# ProcessLifecycleInitializer was never registered and AppInitializer
# threw IllegalStateException ("cannot be initialized lazily") at
# process start, before MainActivity. Gradle's manifest merger instead
# merges the children of same-named elements; merge_children() below
# does exactly that, generically, for any duplicated application child.
def merge_children(existing, incoming):
    have = {(gc.tag, aname(gc, "name")) for gc in existing}
    for gc in list(incoming):
        gkey = (gc.tag, aname(gc, "name"))
        if gkey not in have:
            have.add(gkey)
            existing.append(gc)

def add_from(path):
    try:
        lib = ET.parse(path).getroot()
    except Exception:
        return
    for p in lib.findall("uses-permission"):
        n = aname(p, "name")
        if n and n not in seen_perm:
            seen_perm.add(n)
            root.append(p)
    lib_app = lib.find("application")
    if lib_app is not None:
        for child in list(lib_app):
            key = (child.tag, aname(child, "name"))
            if key not in seen_app_children:
                seen_app_children.add(key)
                app_child_elements[key] = child
                app_el.append(child)
            elif key in app_child_elements:
                # Same-named element from another library (e.g. the
                # androidx.startup InitializationProvider): merge its
                # children (meta-data initializers) into the kept one.
                merge_children(app_child_elements[key], child)

for f in sorted(glob.glob(os.path.join(MB, "aars", "*", "AndroidManifest.xml"))):
    add_from(f)
add_from(os.path.join(CAP, "node_modules/@capacitor/android/capacitor/src/main/AndroidManifest.xml"))

# substitute ${applicationId} everywhere
def fix(el):
    for k, v in list(el.attrib.items()):
        if "${applicationId}" in v:
            el.set(k, v.replace("${applicationId}", APP_ID))
    for c in el:
        fix(c)
fix(root)

out = os.path.join(MB, "AndroidManifest.merged.xml")
app.write(out, encoding="utf-8", xml_declaration=True)
print(f"merged manifest written: {len(seen_perm)} permissions, {len(seen_app_children)} app children")
