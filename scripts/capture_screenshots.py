"""可选：用 Playwright 为 examples/output 下的报告截图（README / docs/assets 使用）。
运行：python scripts/capture_screenshots.py   （需要 pip install playwright 与可用的 Chromium/Edge/Chrome）
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "assets"
TARGETS = [
    ("messy_field_samples", "report-messy.png"),
    ("amap_poi_gcj02", "report-amap.png"),
    ("mixed_sources", "report-mixed.png"),
]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        last_error = None
        for kwargs in ({}, {"channel": "msedge"}, {"channel": "chrome"}):
            try:
                browser = p.chromium.launch(**kwargs)
                break
            except Exception as exc:  # noqa: BLE001
                last_error = exc
        else:
            raise SystemExit(f"无法启动浏览器：{last_error}")
        page = browser.new_page(viewport={"width": 1180, "height": 900}, device_scale_factor=1.5)
        for folder, png in TARGETS:
            page.goto((ROOT / "examples" / "output" / folder / "report.html").as_uri())
            page.wait_for_timeout(300)
            page.screenshot(path=str(OUT / png), full_page=True)
            print("captured", png)
        browser.close()


if __name__ == "__main__":
    main()
