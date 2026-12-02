import http.server
import json
import os
import shutil
import socketserver
import subprocess
import sys
import threading
import time
import urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DEPLOY_DIR = ROOT / "deploy_ready"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

if not DEPLOY_DIR.exists():
    print(f"ERROR: {DEPLOY_DIR} does not exist. Run prepare-deploy first.")
    sys.exit(1)


class StaticCleanUrlHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DEPLOY_DIR), **kwargs)

    def log_message(self, format, *args):
        pass  # Quiet server logs

    def translate_path(self, path):
        parsed = urllib.parse.urlsplit(path).path
        rel = parsed.lstrip("/")
        candidate = DEPLOY_DIR / rel
        if rel == "":
            return str(DEPLOY_DIR / "index.html")
        if candidate.is_file():
            return str(candidate)
        html_candidate = DEPLOY_DIR / f"{rel}.html"
        if html_candidate.is_file():
            return str(html_candidate)
        index_candidate = candidate / "index.html"
        if index_candidate.is_file():
            return str(index_candidate)
        return str(candidate)


def start_server():
    class ThreadingServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
        daemon_threads = True
    httpd = ThreadingServer(("127.0.0.1", 0), StaticCleanUrlHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def make_synthetic_candles(count=120):
    base_ts = int(time.time()) - count * 900
    base_ts = base_ts - (base_ts % 900)
    candles = []
    price = 1.0850
    for i in range(count):
        delta = ((i % 7) - 3) * 0.0004
        o = round(price, 5)
        c = round(price + delta, 5)
        h = round(max(o, c) + 0.0006, 5)
        l = round(min(o, c) - 0.0005, 5)
        ts_sec = base_ts + i * 900
        candles.append({
            "openTime": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(ts_sec)),
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(ts_sec)),
            "open": o,
            "high": h,
            "low": l,
            "close": c,
            "volume": 1000 + i * 15,
            "tickVolume": 120 + i,
            "isOpen": i == count - 1,
        })
        price = c
    return candles


def attach_biquote_mocks(page):
    candles = make_synthetic_candles(120)

    def handle_biquote(route):
        url = route.request.url
        if "/api/symbols" in url:
            body = {
                "symbols": [
                    {"name": "EURUSD", "description": "Euro vs US Dollar", "category": "FOREX", "digits": 5, "tickSize": 0.00001, "tickValue": 1, "contractSize": 100000, "exchange": "FOREX", "source": "MockBiQuote", "hasData": True},
                    {"name": "XAUUSD", "description": "Gold vs US Dollar", "category": "METALS", "digits": 2, "tickSize": 0.01, "tickValue": 1, "contractSize": 100, "exchange": "OTC", "source": "MockBiQuote", "hasData": True},
                    {"name": "BTCUSD", "description": "Bitcoin vs US Dollar", "category": "CRYPTO", "digits": 2, "tickSize": 0.01, "tickValue": 1, "contractSize": 1, "exchange": "CRYPTO", "source": "MockBiQuote", "hasData": True},
                ]
            }
            route.fulfill(status=200, content_type="application/json", body=json.dumps(body))
        elif "/ohlc" in url or "/api/candles" in url or "/api/history" in url:
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps({"symbol": "EURUSD", "interval": "15m", "bars": candles, "candles": candles, "hasMore": False}),
            )
        elif "/api/latest" in url:
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps({
                    "quotes": [
                        {"symbol": "EURUSD", "bid": 1.0861, "ask": 1.0863, "mid": 1.0862, "spread": 0.0002, "change": 0.0012, "changePercent": 0.11, "high": 1.0880, "low": 1.0830, "volume": 2500, "timestamp": candles[-1]["timestamp"], "source": "MockBiQuote", "marketState": "open"}
                    ]
                }),
            )
        elif "/hubs/tick" in url:
            route.abort()
        else:
            route.fulfill(status=200, content_type="application/json", body="{}")

    page.route("**://biquote.io/**", handle_biquote)


def run():
    httpd, port = start_server()
    base_url = f"http://127.0.0.1:{port}"
    print(f"Serving deploy_ready/ at {base_url}")

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME_PATH, headless=True)

        # ── 1. Desktop Route Health, Console Errors, OG Tags & SW Script ─
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        attach_biquote_mocks(page)

        console_errors = []
        page_errors = []
        failed_local_requests = []

        def on_console(msg):
            if msg.type == "error":
                txt = msg.text
                loc_url = (msg.location or {}).get("url", "")
                if (
                    "biquote.io" in loc_url
                    or "biquote.io" in txt
                    or "SignalR" in txt
                    or "Failed to complete negotiation with the server" in txt
                    or "Failed to start the connection" in txt
                ):
                    return
                console_errors.append(f"{txt} ({loc_url})")

        page.on("console", on_console)
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on(
            "response",
            lambda res: failed_local_requests.append((res.status, res.url))
            if res.url.startswith(base_url) and res.status >= 400
            else None,
        )

        for route_path in ["/", "/features", "/indicators", "/journal", "/pricing", "/terminal", "/dashboard/terminal", "/dashboard/journal", "/dashboard/settings", "/login", "/register", "/admin"]:
            page.goto(f"{base_url}{route_path}", wait_until="networkidle")
            html = page.content()
            assert "/_next/" not in html, f"Found leftover /_next/ on {route_path}"
            if route_path in ("/", "/features", "/indicators", "/journal", "/pricing", "/terminal"):
                og_img = page.locator('meta[property="og:image"]').first.get_attribute("content")
                assert og_img and "og-image" in og_img, f"Missing OG image meta on {route_path}: {og_img}"
            if route_path == "/":
                assert "serviceWorker" in html, "Missing SW cleanup script in HTML head"
            print(f"PASS: Route {route_path} rendered cleanly with /next_assets/")

        assert len(failed_local_requests) == 0, f"Failed local requests: {failed_local_requests}"
        assert len(page_errors) == 0, f"Uncaught page errors: {page_errors}"
        assert len(console_errors) == 0, f"Console errors: {console_errors}"

        # ── 2. Stacked Non-Overlapping Sub-Panes Verification ───────────
        page.goto(f"{base_url}/dashboard/terminal", wait_until="networkidle")
        page.wait_for_selector('[data-testid="chart-drawing-svg"]', timeout=10000)
        # Wait for candles to finish loading
        page.wait_for_timeout(1200)

        # Open Indicators modal and enable RSI, MACD, ATR, Stochastic
        page.get_by_role("button", name="Indicators").click()
        for label in ["RSI (14)", "MACD (12, 26, 9)", "ATR (14)", "Stochastic (14, 3)"]:
            row = page.locator("div.p-2\\.5", has_text=label).first
            btn = row.locator("button").first
            cls = btn.get_attribute("class") or ""
            if "bg-accent" not in cls:
                btn.click()
        # Close modal
        page.locator("div.fixed button").filter(has=page.locator("svg")).first.click()
        page.wait_for_timeout(400)

        bands = page.locator('[data-testid="chart-subpanes-overlay"] [data-pane-band]')
        band_count = bands.count()
        assert band_count == 5, f"Expected 5 sub-pane bands (volume + 4 oscillators), got {band_count}"

        prev_end = 0.0
        for i in range(band_count):
            el = bands.nth(i)
            name = el.get_attribute("data-pane-band")
            top = float(el.get_attribute("data-scale-top"))
            bottom = float(el.get_attribute("data-scale-bottom"))
            end = 1.0 - bottom
            assert top > prev_end, f"Sub-pane overlap at {name}: top={top} <= prev_end={prev_end}"
            assert end > top, f"Sub-pane invalid height at {name}: {top}..{end}"
            prev_end = end
        print("PASS: All 5 stacked sub-panes (VOL + RSI + MACD + ATR + STOCH) are strictly non-overlapping")

        # Disable oscillators again so full canvas height is available for drawing tools audit
        page.get_by_role("button", name="Indicators").click()
        for label in ["RSI (14)", "MACD (12, 26, 9)", "ATR (14)", "Stochastic (14, 3)"]:
            row = page.locator("div.p-2\\.5", has_text=label).first
            btn = row.locator("button").first
            cls = btn.get_attribute("class") or ""
            if "bg-accent" in cls:
                btn.click()
        page.locator("div.fixed button").filter(has=page.locator("svg")).first.click()
        page.wait_for_timeout(300)

        # ── 3. All 20 Drawing Tools Audit ───────────────────────────────
        svg_box = page.locator('[data-testid="chart-drawing-svg"]').bounding_box()
        assert svg_box and svg_box["width"] > 200 and svg_box["height"] > 200
        cx = svg_box["x"] + svg_box["width"] * 0.45
        cy = svg_box["y"] + svg_box["height"] * 0.45

        # Test crosshair cursor mode
        page.locator('button[title="Crosshair"]').click()
        assert "cursor-crosshair" in (page.locator('[data-testid="chart-drawing-svg"]').locator("..").get_attribute("class") or "")

        # Single-click tools: horizontal, vertical, text
        page.locator('button[title="Horizontal Line"]').click()
        page.mouse.click(cx, cy - 40)
        assert page.locator('[data-drawing-type="horizontal"]').count() == 1

        page.locator('button[title="Vertical Line"]').click()
        page.mouse.click(cx + 40, cy)
        assert page.locator('[data-drawing-type="vertical"]').count() == 1

        page.locator('button[title="Text Note"]').click()
        page.mouse.click(cx - 80, cy - 60)
        page.locator('input[placeholder="Enter annotation text..."]').fill("OB Level")
        page.get_by_role("button", name="Save", exact=True).click()
        assert page.locator('[data-drawing-type="text"]').count() == 1

        # Brush tool (drag)
        page.locator('button[title="Brush"]').click()
        page.mouse.move(cx - 60, cy + 20)
        page.mouse.down()
        page.mouse.move(cx - 20, cy + 40, steps=5)
        page.mouse.move(cx + 20, cy + 25, steps=5)
        page.mouse.up()
        assert page.locator('[data-drawing-type="brush"]').count() == 1

        # All 14 two-point tools
        two_point_tools = [
            ("Trend Line", "trendline"),
            ("Ray", "ray"),
            ("Extended Line", "extended_line"),
            ("Parallel Channel", "parallel_channel"),
            ("Fibonacci Retracement", "fib_retracement"),
            ("Fibonacci Extension", "fib_extension"),
            ("Rectangle (ICT Zone)", "rectangle"),
            ("Circle", "circle"),
            ("Arrow", "arrow"),
            ("Long Position (R:R)", "long_position"),
            ("Short Position (R:R)", "short_position"),
            ("Price Range", "price_range"),
            ("Date Range", "date_range"),
            ("Measure Tool", "measure"),
        ]

        for idx, (title, dtype) in enumerate(two_point_tools):
            off_y = ((idx % 4) - 1.5) * 28
            off_x = ((idx // 4) - 1.5) * 75
            page.locator(f'button[title="{title}"]').click()
            page.mouse.click(cx - 45 + off_x, cy + off_y)
            page.mouse.move(cx + 20 + off_x, cy + off_y + 24, steps=3)
            page.mouse.click(cx + 20 + off_x, cy + off_y + 24)
            assert page.locator(f'[data-drawing-type="{dtype}"]').count() >= 1, f"Failed to create {dtype}"

        print("PASS: All 20 drawing tools created and rendered in SVG")

        # Verify selection, handle drag, lock, hide, delete, undo/redo on price_range (previously broken!) & trendline
        page.locator('button[title="Cursor"]').click()
        page.locator('[data-drawing-type="price_range"] rect').first.click()
        assert page.locator('[data-testid="selected-drawing-toolbar"]').is_visible(), "price_range selection failed!"

        page.locator('[data-drawing-type="long_position"] rect').first.click()
        assert page.locator('[data-testid="selected-drawing-toolbar"]').is_visible(), "long_position selection failed!"
        assert page.locator('[data-drawing-type="long_position"] circle').count() == 4, "Expected 4 edit handles on long_position"

        # Lock drawing -> handles must disappear
        page.locator('[data-testid="selected-drawing-toolbar"] button[title="Lock Drawing"]').click()
        assert page.locator('[data-drawing-type="long_position"] circle').count() == 0, "Handles still visible when locked!"
        # Unlock drawing
        page.locator('[data-testid="selected-drawing-toolbar"] button[title="Unlock Drawing"]').click()
        assert page.locator('[data-drawing-type="long_position"] circle').count() == 4

        # Hide individual drawing & restore
        before_lp = page.locator('[data-drawing-type="long_position"]').count()
        page.locator('[data-testid="selected-drawing-toolbar"] button[title="Hide Drawing"]').click()
        assert page.locator('[data-drawing-type="long_position"]').count() == before_lp - 1
        page.get_by_role("button", name="1 hidden · Show").click()
        assert page.locator('[data-drawing-type="long_position"]').count() == before_lp

        # Drag handle on trendline & release outside SVG to verify window mouseup cleanup
        page.locator('[data-drawing-type="trendline"] line').last.click()
        handle = page.locator('[data-drawing-type="trendline"] circle').first
        hbox = handle.bounding_box()
        assert hbox
        page.mouse.move(hbox["x"] + 5, hbox["y"] + 5)
        page.mouse.down()
        page.mouse.move(hbox["x"] + 35, hbox["y"] - 25, steps=5)
        page.mouse.up()

        # Also test dragging and releasing outside the SVG bounds (must not leave dragState stuck)
        handle2 = page.locator('[data-drawing-type="trendline"] circle').first
        hbox2 = handle2.bounding_box()
        assert hbox2
        page.mouse.move(hbox2["x"] + 5, hbox2["y"] + 5)
        page.mouse.down()
        page.mouse.move(5, 5, steps=3)
        page.mouse.up()
        assert "pointer-events-none" in (page.locator('[data-testid="chart-drawing-svg"]').get_attribute("class") or ""), "SVG remained pointer-events-auto after outside-SVG mouseup!"

        # Verify dragging did not swallow the very next single-click tool placement
        page.locator('button[title="Horizontal Line"]').click()
        before_h = page.locator('[data-drawing-type="horizontal"]').count()
        page.mouse.click(cx, cy + 50)
        assert page.locator('[data-drawing-type="horizontal"]').count() == before_h + 1, "Click swallowed after drag!"

        # Delete trendline & test Undo / Redo
        page.locator('[data-drawing-type="trendline"] line').last.click()
        page.locator('[data-testid="selected-drawing-toolbar"] button[title="Delete Drawing (Del)"]').click()
        assert page.locator('[data-drawing-type="trendline"]').count() == 0

        page.locator('button[title="Undo Drawing (Ctrl+Z)"]').click()
        assert page.locator('[data-drawing-type="trendline"]').count() == 1, "Undo failed!"
        page.locator('button[title="Redo Drawing (Ctrl+Y)"]').click()
        assert page.locator('[data-drawing-type="trendline"]').count() == 0, "Redo failed!"

        # Magnet toggle & Global Hide/Lock
        page.locator('button[title*="Magnet Mode"]').click()
        assert "Magnet Mode (Snap to OHLC): ON" in (page.locator('button[title*="Magnet Mode"]').get_attribute("title") or "")
        page.locator('button[title="Hide All Drawings"]').click()
        assert "hidden" in (page.locator('[data-testid="chart-drawing-svg"]').get_attribute("class") or "")
        page.locator('button[title="Show Drawings"]').click()
        print("PASS: Drawing selection, handles, magnet, lock, hide, delete, undo/redo verified")

        # ── 4. Journal Before/After Screenshot Comparison Verification ──
        page.goto(f"{base_url}/dashboard/journal", wait_until="networkidle")
        page.get_by_role("button", name="Log Trade").click()
        tiny_png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC"
        url_inputs = page.locator('input[placeholder="Or paste screenshot URL..."]')
        url_inputs.nth(0).fill(tiny_png)
        url_inputs.nth(1).fill(tiny_png)
        page.get_by_role("button", name="Save Entry").click()
        page.get_by_role("button", name="2/2 Charts").first.click()
        assert page.get_by_text("Before / After Chart Audit").is_visible()
        page.get_by_role("button", name="Split Slider").click()
        slider = page.locator('input[aria-label="Before and After Comparison Slider"]')
        assert slider.is_visible()
        slider.fill("75")
        page.keyboard.press("Escape")
        print("PASS: Journal before/after screenshot upload & split slider comparison verified")

        # ── 5. Settings API Key Lifecycle & Admin RBAC Gate ─────────────
        page.goto(f"{base_url}/dashboard/settings", wait_until="networkidle")
        page.get_by_role("button", name="Generate Key").click()
        page.get_by_role("button", name="Confirm & Generate").click()
        page.wait_for_timeout(200)
        page.get_by_role("button", name="Verify Key").click()
        page.wait_for_timeout(200)
        assert page.get_by_text("Verified (OFFLINE)").is_visible(), "Offline API key SHA-256 verification failed"
        page.get_by_role("button", name="Revoke").click()
        page.get_by_role("button", name="Confirm Revocation").click()
        assert page.get_by_text("NO ACTIVE KEY / REVOKED").is_visible()

        page.goto(f"{base_url}/admin", wait_until="networkidle")
        assert page.get_by_text("Admin Console Restricted").is_visible()
        assert page.get_by_text("Backend Worker Not Connected").is_visible()
        print("PASS: Settings SHA-256 API key lifecycle & Admin RBAC gate verified")

        # ── 5b. Offline Login Flow & THIRU AI Fallback Notice ───────────
        page.goto(f"{base_url}/login", wait_until="networkidle")
        page.get_by_role("button", name="Authenticate & Enter").click()
        page.wait_for_url("**/dashboard**", timeout=10000)

        page.get_by_role("button", name="THIRU AI", exact=True).click()
        ai_input = page.locator('input[placeholder*="Ask THIRU AI"]')
        assert ai_input.is_visible()
        ai_input.fill("Calculate lot size for 1% risk")
        ai_input.press("Enter")
        page.wait_for_timeout(300)
        assert page.get_by_text("Local Risk Sizing").is_visible()
        assert page.get_by_text("not configured").first.is_visible()
        print("PASS: Offline login flow & THIRU AI fallback notice verified")

        # ── 6. Mobile Ergonomics & Zero Horizontal Overflow (375x812) ──
        m_ctx = browser.new_context(viewport={"width": 375, "height": 812})
        mpage = m_ctx.new_page()
        attach_biquote_mocks(mpage)

        for mroute in ["/", "/dashboard/terminal", "/dashboard/journal"]:
            mpage.goto(f"{base_url}{mroute}", wait_until="networkidle")
            overflow = mpage.evaluate("document.documentElement.scrollWidth > window.innerWidth")
            assert not overflow, f"Horizontal overflow detected on mobile {mroute}!"

        # Test Mobile Terminal Dock panel switching
        dock = mpage.locator('[data-testid="mobile-terminal-dock"]')
        mpage.goto(f"{base_url}/dashboard/terminal", wait_until="networkidle")
        assert dock.is_visible()
        dock.get_by_role("button", name="Watch").click()
        assert mpage.locator('input[placeholder="Filter watchlist..."]').last.is_visible()
        dock.get_by_role("button", name="Order").click()
        assert mpage.get_by_text("Order Ticket").first.is_visible() or mpage.locator("button", has_text="BUY").first.is_visible()
        dock.get_by_role("button", name="Desk").click()
        assert mpage.get_by_text("Positions").first.is_visible()
        dock.get_by_role("button", name="Chart").click()
        assert not mpage.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        print("PASS: Mobile 375x812 terminal ergonomics & zero horizontal overflow verified")

        # ── 7. Live Browser <-> Worker HTTP + SQLite D1 Cloud Sync E2E ──
        worker_proc = subprocess.Popen(
            ["node", str(ROOT / "tests" / "worker-dev-server.mjs"), "0"],
            cwd=str(ROOT),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        try:
            worker_url = None
            deadline = time.time() + 20
            while time.time() < deadline:
                line = worker_proc.stdout.readline()
                if line.startswith("WORKER_READY "):
                    worker_url = line.strip().split(" ", 1)[1]
                    break
            assert worker_url, "Failed to start local Worker dev server"
            print(f"Started local Worker + SQLite D1 at {worker_url}")

            c_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            cpage = c_ctx.new_page()
            attach_biquote_mocks(cpage)
            c_errors = []
            c_console_errors = []
            cpage.on("pageerror", lambda err: c_errors.append(str(err)))
            def on_c_console(msg):
                if msg.type == "error":
                    txt = msg.text
                    loc_url = (msg.location or {}).get("url", "")
                    if (
                        "biquote.io" in loc_url
                        or "biquote.io" in txt
                        or "SignalR" in txt
                        or "Failed to complete negotiation with the server" in txt
                        or "Failed to start the connection" in txt
                        or ("status of 403" in txt and "/api/auth/admin-elevate" in loc_url)
                    ):
                        return
                    c_console_errors.append(f"{txt} ({loc_url})")
            cpage.on("console", on_c_console)

            # Point Settings at live Worker URL
            cpage.goto(f"{base_url}/dashboard/settings", wait_until="networkidle")
            cpage.locator('input[placeholder*="workers.dev"]').fill(worker_url)
            cpage.get_by_role("button", name="Save & Sync").click()
            cpage.wait_for_timeout(200)

            # Register real user in D1 via /register
            cpage.goto(f"{base_url}/register", wait_until="networkidle")
            assert cpage.get_by_text("PBKDF2-SHA256").is_visible()
            cpage.locator('input[type="text"]').first.fill("Cloud E2E Trader")
            cpage.locator('input[type="email"]').fill("cloud_e2e@thirufx.site")
            cpage.locator('input[type="password"]').fill("CloudPass!2026")
            cpage.get_by_role("button", name="Create Account & Start").click()
            cpage.wait_for_url("**/dashboard**", timeout=10000)

            # Confirm CLOUD D1 SYNCED in Settings & real SHA-256 API key lifecycle against Worker
            cpage.goto(f"{base_url}/dashboard/settings", wait_until="networkidle")
            assert cpage.get_by_text("CLOUD D1 SYNCED").is_visible(), "Expected CLOUD D1 SYNCED status!"
            cpage.get_by_role("button", name="Generate Key").click()
            cpage.get_by_role("button", name="Confirm & Generate").click()
            cpage.wait_for_timeout(300)
            cpage.get_by_role("button", name="Verify Key").click()
            cpage.wait_for_timeout(300)
            assert cpage.get_by_text("Verified (CLOUD)").is_visible(), "Cloud API key verification failed!"
            cpage.get_by_role("button", name="Revoke").click()
            cpage.get_by_role("button", name="Confirm Revocation").click()
            cpage.wait_for_timeout(300)
            assert cpage.get_by_text("NO ACTIVE KEY / REVOKED").is_visible()

            # Create Journal entry with Before/After screenshots & confirm D1 persistence after clearing local cache
            cpage.goto(f"{base_url}/dashboard/journal", wait_until="networkidle")
            assert cpage.get_by_text("0").first.is_visible()
            cpage.get_by_role("button", name="Log Trade").click()
            tiny_png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC"
            u_inputs = cpage.locator('input[placeholder="Or paste screenshot URL..."]')
            u_inputs.nth(0).fill(tiny_png)
            u_inputs.nth(1).fill(tiny_png)
            cpage.locator('form input[type="text"]').first.fill("XAUUSD")
            cpage.get_by_role("button", name="Save Entry").click()
            cpage.wait_for_timeout(400)
            cpage.evaluate("localStorage.removeItem('thirufx_journal_v1')")
            cpage.reload(wait_until="networkidle")
            cpage.wait_for_timeout(500)
            assert cpage.locator("td", has_text="XAUUSD").first.is_visible(), "Journal trade did not hydrate from D1!"

            # Create Chart Drawing in Terminal & confirm D1 persistence after clearing local drawing cache
            cpage.goto(f"{base_url}/dashboard/terminal", wait_until="networkidle")
            cpage.wait_for_selector('[data-testid="chart-drawing-svg"]', timeout=10000)
            cpage.wait_for_timeout(800)
            svg_b = cpage.locator('[data-testid="chart-drawing-svg"]').bounding_box()
            assert svg_b
            cpage.locator('button[title="Horizontal Line"]').click()
            cpage.mouse.click(svg_b["x"] + svg_b["width"] * 0.5, svg_b["y"] + svg_b["height"] * 0.4)
            cpage.wait_for_timeout(400)
            assert cpage.locator('[data-drawing-type="horizontal"]').count() == 1
            cpage.evaluate("localStorage.removeItem('thirufx_drawings_EURUSD')")
            cpage.reload(wait_until="networkidle")
            cpage.wait_for_timeout(900)
            assert cpage.locator('[data-drawing-type="horizontal"]').count() == 1, "Drawing did not hydrate from D1!"

            # Test THIRU AI via live Worker /api/ai
            cpage.get_by_role("button", name="THIRU AI", exact=True).click()
            ai_in = cpage.locator('input[placeholder*="Ask THIRU AI"]')
            ai_in.fill("Calculate lot size for 1% risk")
            ai_in.press("Enter")
            cpage.wait_for_timeout(400)
            assert cpage.get_by_text("Deterministic Risk Model").is_visible(), "Worker /api/ai response not rendered!"
            assert cpage.get_by_text("OPENAI_API_KEY or GEMINI_API_KEY").first.is_visible()

            # Test Server-Enforced RBAC on /admin (pro rejected -> bootstrap key elevates -> /admin/users shows D1 user)
            cpage.goto(f"{base_url}/admin", wait_until="networkidle")
            assert cpage.get_by_text("Admin Console Restricted").is_visible()
            cpage.locator('input[type="password"]').fill("wrong-bootstrap")
            cpage.get_by_role("button", name="Verify Server RBAC & Unlock").click()
            cpage.wait_for_timeout(300)
            assert cpage.get_by_text("Invalid server admin bootstrap key").is_visible()

            cpage.locator('input[type="password"]').fill("e2e_admin_bootstrap_2026")
            cpage.get_by_role("button", name="Verify Server RBAC & Unlock").click()
            cpage.wait_for_timeout(400)
            assert cpage.get_by_text("VERIFIED ADMIN SESSION").is_visible()

            cpage.goto(f"{base_url}/admin/users", wait_until="networkidle")
            cpage.wait_for_timeout(400)
            assert cpage.get_by_text("c***@thirufx.site").is_visible(), "Real D1 user missing in /admin/users!"

            # Lock / Logout via AdminSidebar button & verify reload does NOT leak admin/pro state
            cpage.get_by_role("complementary").get_by_role("button", name="Lock Admin Session").click()
            cpage.wait_for_timeout(500)
            assert cpage.get_by_text("Admin Console Restricted").is_visible()
            cpage.goto(f"{base_url}/dashboard", wait_until="networkidle")
            cpage.wait_for_timeout(300)
            assert cpage.get_by_text("Guest Visitor").first.is_visible(), "Logged-out reload leaked previous user role!"
            assert len(c_errors) == 0, f"Cloud E2E uncaught errors: {c_errors}"
            assert len(c_console_errors) == 0, f"Cloud E2E console errors: {c_console_errors}"
            print("PASS: Live Browser <-> Worker HTTP + SQLite D1 Cloud Sync & RBAC E2E verified")
        finally:
            worker_proc.terminate()
            try:
                worker_proc.wait(timeout=5)
            except Exception:
                worker_proc.kill()
            shutil.rmtree(ROOT / ".tmp-worker-srv", ignore_errors=True)

        browser.close()

    httpd.shutdown()
    print("\nALL HEADLESS CHROME PLAYWRIGHT VERIFICATIONS PASSED!")


if __name__ == "__main__":
    run()
