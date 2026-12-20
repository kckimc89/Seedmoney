"""Optional GitHub Actions updater: append validated public CSV results only.
Data source: https://cashlogy.kr (CC BY 4.0); derived from dhlottery.co.kr.
Does not read any user's localStorage, research commitments or financial records."""
import csv, datetime as dt, io, os, re, sys, tempfile, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent
SOURCES = {
    "L": ("cashlogy-lotto-all.csv", "https://cashlogy.kr/lotto/excel.csv"),
    "P": ("cashlogy-pension720-all.csv", "https://cashlogy.kr/lotto/pension/excel.csv"),
}
KST = dt.timezone(dt.timedelta(hours=9))
def number(s):
    if not isinstance(s, str) or not re.fullmatch(r"[0-9]+", s):
        raise ValueError("invalid number")
    return int(s)
def parse(raw, kind, today=None):
    today = today or dt.datetime.now(KST).date()
    reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
    header = reader.fieldnames
    if not header or len(set(header)) != len(header):
        raise ValueError("invalid CSV header")
    out = {}
    for r in reader:
        if None in r or any(v is None for v in r.values()):
            raise ValueError("malformed CSV row")
        if kind == "L":
            n, date = number(r["drwNo"]), dt.date.fromisoformat(r["drwNoDate"])
            nums = tuple(number(r[f"n{i}"]) for i in range(1, 7))
            bonus = number(r["bonus"])
            extra = tuple(number(r[x+"Winamnt"]) for x in ("first","second","third","fourth","fifth"))
            if len(set((*nums,bonus))) != 7 or not all(1<=x<=45 for x in (*nums,bonus)) or any(x>9007199254740991 for x in extra):
                raise ValueError(f"invalid lotto draw {n}")
        else:
            n, date = number(r["round"]), dt.date.fromisoformat(r["date"])
            nums, bonus, extra = r["number"], r["bonus"], number(r["group"])
            if not re.fullmatch(r"[0-9]{6}",nums) or not re.fullmatch(r"[0-9]{6}",bonus) or not 1<=extra<=5:
                raise ValueError(f"invalid pension draw {n}")
        if n<1 or n in out or date>today:
            raise ValueError(f"duplicate or future draw {n}")
        out[n] = ((date, nums, bonus, extra), r)
    ns=sorted(out)
    if not ns or ns[0]!=1 or ns[-1]!=len(ns):
        raise ValueError("missing draw")
    for a,b in zip(ns,ns[1:]):
        if out[b][0][0]-out[a][0][0] != dt.timedelta(days=7):
            raise ValueError("inconsistent draw dates")
    return header, out
def merge_bytes(old, downloaded, kind, today=None):
    fields, a=parse(old,kind,today); fields2,b=parse(downloaded,kind,today)
    if not set(fields).issubset(fields2):
        raise ValueError("source columns changed")
    for n in set(a)&set(b):
        if a[n][0]!=b[n][0]:
            raise ValueError(f"existing draw conflict {n}")
    if len(b)<=len(a): return old, 0
    # Retain all existing historical fields, adding just new draw rows.
    out=io.StringIO(newline="")
    w=csv.DictWriter(out,fields,extrasaction="ignore",lineterminator="\r\n")
    for n in range(len(b), len(a), -1): w.writerow(b[n][1])
    old_text=old.decode("utf-8-sig")
    split=old_text.splitlines(keepends=True)
    text=split[0]+out.getvalue()+''.join(split[1:])
    result=text.encode("utf-8-sig")
    parse(result,kind,today)
    return result,len(b)-len(a)
def update(kind):
    file,url=SOURCES[kind]
    path=ROOT/file
    req=urllib.request.Request(url,headers={"User-Agent":"SeedMoney-Research-Data/3.0","Accept":"text/csv,*/*;q=0.1"})
    with urllib.request.urlopen(req,timeout=25) as res:
        downloaded=res.read(5_000_001)
    if len(downloaded)>5_000_000: raise ValueError("source too large")
    data,n=merge_bytes(path.read_bytes(),downloaded,kind)
    if n:
        with tempfile.NamedTemporaryFile(dir=ROOT,delete=False) as tmp:
            tmp.write(data);tmpname=tmp.name
        os.replace(tmpname,path)
    print(f"{kind}: {n} new draws")
def main():
    failed=False
    for kind in SOURCES:
        try: update(kind)
        except Exception as e:
            failed=True;print(f"{kind}: unchanged; {e}",file=sys.stderr)
    return int(failed)
if __name__=="__main__": sys.exit(main())
