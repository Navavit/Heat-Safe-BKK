"""ดึงข้อมูลจากแหล่งเปิด: CKAN (data.bangkok.go.th, data.go.th), ArcGIS REST (cpudgiportal), ไฟล์ทั่วไป

ทุกฟังก์ชันเก็บไฟล์ดิบไว้ใน data/raw และถ้ามีไฟล์อยู่แล้วจะไม่โหลดซ้ำ (idempotent)
ส่ง refresh=True เพื่อบังคับโหลดใหม่
"""
import io
import json
import time

import pandas as pd
import requests
import urllib3

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

BMA_CKAN = "https://data.bangkok.go.th/api/3/action"
GO_TH_CKAN = "https://data.go.th/api/3/action"
BMA_GIS = "https://cpudgiportal.bangkok.go.th/arcgis/rest/services"

SESSION = requests.Session()
SESSION.headers["User-Agent"] = "Mozilla/5.0 (HEAT-SAFE Bangkok baseline)"


def _get(url, params=None, timeout=120, retries=3, verify=True):
    for i in range(retries):
        try:
            r = SESSION.get(url, params=params, timeout=timeout, verify=verify)
            r.raise_for_status()
            return r
        except requests.exceptions.SSLError:
            verify = False                     # บางเว็บราชการส่ง certificate chain ไม่ครบ
        except requests.RequestException:
            if i == retries - 1:
                raise
            time.sleep(3 * (i + 1))
    raise RuntimeError(f"โหลดไม่สำเร็จ: {url}")


def download(url, dest, refresh=False, **kw):
    """โหลด url ลงไฟล์ dest (Path) ถ้ายังไม่มี คืนค่า dest"""
    if dest.exists() and dest.stat().st_size > 0 and not refresh:
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(_get(url, **kw).content)
    return dest


def decode(b):
    """ถอดรหัสข้อความภาษาไทย: ลอง utf-8 ก่อน แล้ว cp874 (Windows Thai)"""
    for enc in ("utf-8-sig", "cp874"):
        try:
            return b.decode(enc)
        except UnicodeDecodeError:
            pass
    return b.decode("utf-8", errors="replace")


def read_csv_th(path, **kw):
    """อ่าน CSV ภาษาไทยที่ encoding ไม่แน่นอน"""
    from pathlib import Path
    path = Path(path)
    return pd.read_csv(io.StringIO(decode(path.read_bytes())), **kw)


# ---------- CKAN ----------
def ckan_package(pkg_id, api=BMA_CKAN):
    return _get(f"{api}/package_show", params={"id": pkg_id}).json()["result"]


def ckan_search(q, rows=20, api=BMA_CKAN):
    res = _get(f"{api}/package_search", params={"q": q, "rows": rows}).json()["result"]
    return pd.DataFrame([{
        "id": p["name"], "title": p["title"],
        "org": (p.get("organization") or {}).get("title"),
        "modified": p.get("metadata_modified", "")[:10],
        "formats": ",".join(sorted({(r.get("format") or "") for r in p["resources"]})),
    } for p in res["results"]])


def ckan_resources(pkg_id, api=BMA_CKAN):
    p = ckan_package(pkg_id, api)
    return pd.DataFrame([{
        "pkg": pkg_id, "name": r.get("name"), "format": (r.get("format") or "").lower(),
        "url": r.get("url"), "modified": (r.get("last_modified") or r.get("created") or "")[:10],
    } for r in p["resources"]])


def ckan_download_all(pkg_id, folder, fmt="csv", refresh=False, api=BMA_CKAN):
    """โหลดทุก resource ของ package ที่ตรง format ลง data/raw/<folder>/ คืน DataFrame รายการไฟล์"""
    res = ckan_resources(pkg_id, api)
    res = res[res["format"].str.startswith(fmt) | res["url"].str.lower().str.endswith("." + fmt)]
    out = []
    for i, r in enumerate(res.itertuples()):
        fname = r.url.rstrip("/").split("/")[-1] or f"{pkg_id}_{i}.{fmt}"
        dest = folder / f"{pkg_id}__{fname}"
        download(r.url, dest, refresh=refresh)
        out.append({**r._asdict(), "path": dest})
    return pd.DataFrame(out)


# ---------- ArcGIS REST ----------
def arcgis_layer_info(layer_url):
    return _get(layer_url, params={"f": "json"}).json()


def arcgis_query(layer_url, where="1=1", out_fields="*", geometry=True, out_sr=4326,
                 max_offset=None, page=1000):
    """ดึง feature ทั้งหมดของ layer เป็น GeoDataFrame (หรือ DataFrame ถ้า geometry=False) แบบแบ่งหน้า"""
    import geopandas as gpd

    feats, offset = [], 0
    while True:
        params = {"where": where, "outFields": out_fields, "returnGeometry": str(geometry).lower(),
                  "outSR": out_sr, "resultOffset": offset, "resultRecordCount": page,
                  "f": "geojson" if geometry else "json"}
        if max_offset:
            params["maxAllowableOffset"] = max_offset
        js = _get(f"{layer_url}/query", params=params, timeout=180).json()
        if "error" in js:
            raise RuntimeError(js["error"])
        batch = js.get("features", [])
        feats += batch
        exceeded = js.get("exceededTransferLimit") or js.get("properties", {}).get("exceededTransferLimit")
        if not batch or (len(batch) < page and not exceeded):
            break
        offset += len(batch)
    if geometry:
        if not feats:
            return gpd.GeoDataFrame(geometry=[], crs=f"EPSG:{out_sr}")
        return gpd.GeoDataFrame.from_features(feats, crs=f"EPSG:{out_sr}")
    return pd.DataFrame([f["attributes"] for f in feats])


def arcgis_stats(layer_url, group_by, stat_field="OBJECTID", stat="count", out_name="n", where="1=1"):
    """สรุปค่าฝั่ง server (groupBy) — ใช้กับชั้นข้อมูลรายบุคคลเพื่อไม่ต้องดึงข้อมูลส่วนบุคคลลงเครื่อง"""
    stats = [{"statisticType": stat, "onStatisticField": stat_field, "outStatisticFieldName": out_name}]
    js = _get(f"{layer_url}/query", params={
        "where": where, "groupByFieldsForStatistics": ",".join(group_by),
        "outStatistics": json.dumps(stats), "f": "json"}, timeout=180).json()
    if "error" in js:
        raise RuntimeError(js["error"])
    df = pd.DataFrame([f["attributes"] for f in js.get("features", [])])
    # บาง server คืนชื่อฟิลด์สถิติเป็นตัวพิมพ์ใหญ่ (n → N)
    return df.rename(columns={c: out_name for c in df.columns if c.lower() == out_name.lower()})


def cached_layer(layer_url, dest, refresh=False, **kw):
    """ดึง layer แล้วเก็บเป็น GeoPackage/GeoJSON ใน data/raw ถ้ามีไฟล์แล้วอ่านจากไฟล์"""
    import geopandas as gpd

    if dest.exists() and not refresh:
        return gpd.read_file(dest)
    gdf = arcgis_query(layer_url, **kw)
    dest.parent.mkdir(parents=True, exist_ok=True)
    gdf.to_file(dest, driver="GPKG" if dest.suffix == ".gpkg" else "GeoJSON")
    return gdf
