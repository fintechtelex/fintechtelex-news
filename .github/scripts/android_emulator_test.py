"""Drives the installed Fintech Telex release build on an emulator and saves a screenshot at every step."""
import subprocess, re, time, os, sys
import xml.etree.ElementTree as ET
P = "com.fintechtelex.app"; os.makedirs("shots", exist_ok=True); bad = []
def sh(*a, **k): return subprocess.run(["adb", "shell", *a], capture_output=True, text=True, **k).stdout
def shot(n):
    open(f"shots/{n}.png", "wb").write(subprocess.run(["adb", "exec-out", "screencap", "-p"], capture_output=True).stdout)
def nodes():
    sh("uiautomator", "dump", "/sdcard/u.xml"); x = sh("cat", "/sdcard/u.xml")
    try: root = ET.fromstring(x)
    except ET.ParseError: return []
    r = []
    for n in root.iter("node"):
        t = n.get("text") or n.get("content-desc") or ""; b = list(map(int, re.findall(r"-?\d+", n.get("bounds"))))
        r.append((t.strip(), b, n.get("package"), n.get("class")))
    return r
def tap(b): sh("input", "tap", str((b[0]+b[2])//2), str((b[1]+b[3])//2))
def find(rx, tries=8):
    for _ in range(tries):
        for n in nodes():
            if re.search(rx, n[0]) and n[1][3] > n[1][1]: return n
        time.sleep(2)
def step(name, ok): print(("PASS " if ok else "FAIL ") + name, flush=True); ok or bad.append(name)
sh("logcat", "-c"); sh("monkey", "-p", P, "-c", "android.intent.category.LAUNCHER", "1"); time.sleep(12); shot("01_start")
api = int(sh("getprop", "ro.build.version.sdk"))
if api >= 33:
    n = find(r"^Allow$|^ALLOW$", 6); step("notification prompt", bool(n)); n and tap(n[1])
time.sleep(12); shot("02_home")
for x in nodes(): 
    if x[0]: print("   ", x[0][:90], x[1], x[2])
home = [x for x in nodes() if re.search(r"20\d\d", x[0]) and x[2] == P]; step("stories loaded", len(home) > 1)
if home:
    tap(home[0][1]); time.sleep(7); shot("03_article"); s = find(r"^Share$"); step("article opened", bool(s))
    if s:
        v = find(r"^Save for offline$"); v and tap(v[1]); time.sleep(1); step("save", bool(find(r"^Saved$", 3)))
        tap(s[1]); time.sleep(4); shot("04_share"); step("share sheet", any(x[2] in ("android", "com.android.intentresolver") for x in nodes())); sh("input", "keyevent", "4"); time.sleep(2)
    if not find(r"Data", 1): sh("input", "keyevent", "4"); time.sleep(2)
for tab in ("Sections", "Data", "Saved", "Settings"):
    n = None
    for x in nodes():
        if re.search(tab + "$", x[0]) and x[1][1] > 1500: n = x
    step("tab " + tab, bool(n)); n and tap(n[1]); time.sleep(3); shot("05_" + tab)
step("ad settings row", bool(find(r"^Ad privacy choices", 2)))
b = find(r"^Terms$", 2); b and tap(b[1]); time.sleep(8); shot("05b_browser")
step("in-app browser", any(x[2] == "com.android.chrome" for x in nodes())); sh("input", "keyevent", "4"); time.sleep(2)
sh("svc", "wifi", "disable"); sh("svc", "data", "disable"); time.sleep(3)
sh("am", "force-stop", P); sh("monkey", "-p", P, "-c", "android.intent.category.LAUNCHER", "1"); time.sleep(12); shot("06_offline")
step("offline list", bool(find(r"20\d\d", 4)) and bool(find("offline", 2)))
sh("svc", "wifi", "enable"); sh("svc", "data", "enable"); time.sleep(8)
sh("am", "force-stop", P); sh("monkey", "-p", P, "-c", "android.intent.category.LAUNCHER", "1"); time.sleep(15)
# News alert: pretend an older story was the last one seen and let the background check run afresh
subprocess.run(["adb", "root"]); time.sleep(4); sh("am", "force-stop", P); D = f"/data/data/{P}"
print("saved switch:", "notify" in sh(f"cat {D}/shared_prefs/CapacitorStorage.xml"))
x = sh(f"cat {D}/shared_prefs/ft_news.xml"); x = re.sub(r'(name="last_id" value=")\d+', r"\g<1>1", x)
subprocess.run(["adb", "shell", f"cat > {D}/shared_prefs/ft_news.xml"], input=x, text=True)
sh(f"rm -f {D}/no_backup/androidx.work.workdb*"); sh("monkey", "-p", P, "-c", "android.intent.category.LAUNCHER", "1"); time.sleep(20)
step("news alert posted", f"pkg={P}" in sh("dumpsys", "notification", "--noredact"))
sh("input", "keyevent", "3"); sh("cmd", "statusbar", "expand-notifications"); time.sleep(3); shot("08_alert")
n = next((x for x in nodes() if x[2] == "com.android.systemui" and x[0] == "Fintech Telex"), None)
if n: tap([n[1][0], n[1][3] + 20, n[1][2], n[1][3] + 60]); time.sleep(10); shot("09_alert_story")
step("alert opens story", bool(n) and bool(find(r"^Share$", 4)))
log = sh("logcat", "-d"); open("shots/log.txt", "w").write(log)
step("no crash", "FATAL EXCEPTION" not in log)
print("\n".join(l for l in log.splitlines() if re.search(r"FATAL|WM-Worker|Ads  |AdMob|Capacitor/Console.*(rror)|ClassNotFound|NoSuchMethod", l))[-6000:])
shot("07_end"); print("FAILED:", bad)
sys.exit(bool(bad))
