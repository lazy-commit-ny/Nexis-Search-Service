import json
import os
import re
import time
from collections import deque
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse, urldefrag
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError
from urllib.robotparser import RobotFileParser


SEEDS_FILE = "seeds.txt"
OUTPUT_FILE = "index-data.json"
MAX_PAGES_PER_RUN = 150
REQUEST_TIMEOUT = 10
REQUEST_DELAY_SEC = 0.6
USER_AGENT = "NexisCrawler/1.0 (+https://lazy-commit-ny.github.io/Nexis-Search-Service/)"


class PageParser(HTMLParser):
    def __init__(self, base_url):
        super().__init__()
        self.base_url = base_url
        self.in_title = False
        self.in_ignore_tag = 0
        self.title_parts = []
        self.body_parts = []
        self.meta_description = ""
        self.links = []

    def handle_starttag(self, tag, attrs):
        t = tag.lower()
        attr_map = {k.lower(): v for k, v in attrs if v is not None}

        if t == "title":
            self.in_title = True
        elif t in ("script", "style", "noscript", "svg"):
            self.in_ignore_tag += 1
        elif t == "meta":
            name = attr_map.get("name", "").lower()
            prop = attr_map.get("property", "").lower()
            content = attr_map.get("content", "").strip()
            if (name == "description" or prop == "og:description") and content and not self.meta_description:
                self.meta_description = content
        elif t == "a":
            href = attr_map.get("href", "").strip()
            if href and not href.startswith(("javascript:", "mailto:", "tel:")):
                abs_url, _ = urldefrag(urljoin(self.base_url, href))
                parsed = urlparse(abs_url)
                if parsed.scheme in ("http", "https"):
                    self.links.append(abs_url)

    def handle_endtag(self, tag):
        t = tag.lower()
        if t == "title":
            self.in_title = False
        elif t in ("script", "style", "noscript", "svg") and self.in_ignore_tag > 0:
            self.in_ignore_tag -= 1

    def handle_data(self, data):
        text = re.sub(r"\s+", " ", data).strip()
        if not text:
            return
        if self.in_title:
            self.title_parts.append(text)
        elif self.in_ignore_tag == 0:
            self.body_parts.append(text)


def load_seeds(filepath):
    if not os.path.exists(filepath):
        return []
    seeds = []
    with open(filepath, "r", encoding="utf-8") as f:
        for line in f:
            u = line.strip()
            if u and not u.startswith("#"):
                seeds.append(u)
    return seeds


def load_existing_index(filepath):
    if not os.path.exists(filepath):
        return []
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception:
        return []


def is_allowed_by_robots(url, robots_cache):
    parsed = urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    if origin not in robots_cache:
        rp = RobotFileParser()
        rp.set_url(f"{origin}/robots.txt")
        try:
            rp.read()
        except Exception:
            rp = None
        robots_cache[origin] = rp
    rp = robots_cache[origin]
    if rp is None:
        return True
    try:
        return rp.can_fetch(USER_AGENT, url)
    except Exception:
        return True


def fetch_html(url):
    req = Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "ja,en-US;q=0.7,en;q=0.5",
        },
    )
    with urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
        content_type = resp.headers.get("Content-Type", "").lower()
        if "text/html" not in content_type and "application/xhtml+xml" not in content_type:
            return None
        raw = resp.read(1_500_000)
        charset_match = re.search(r"charset=([^\s;]+)", content_type)
        encoding = charset_match.group(1).strip("\"'") if charset_match else "utf-8"
        try:
            return raw.decode(encoding, errors="replace")
        except LookupError:
            return raw.decode("utf-8", errors="replace")


def build_display_url(url):
    parsed = urlparse(url)
    path_parts = [p for p in parsed.path.split("/") if p]
    if not path_parts:
        return parsed.netloc
    preview = " › ".join(path_parts[:3])
    return f"{parsed.netloc} › {preview}"


def run_crawler():
    seeds = load_seeds(SEEDS_FILE)
    if not seeds:
        print("seeds.txt に巡回対象URLがありません。")
        return

    existing_list = load_existing_index(OUTPUT_FILE)
    records_by_url = {}
    for item in existing_list:
        if isinstance(item, dict) and item.get("url"):
            records_by_url[item["url"]] = item

    queue = deque(seeds)
    visited = set()
    robots_cache = {}
    crawled_count = 0

    while queue and crawled_count < MAX_PAGES_PER_RUN:
        url = queue.popleft()
        if url in visited:
            continue
        visited.add(url)

        if not is_allowed_by_robots(url, robots_cache):
            continue

        try:
            html = fetch_html(url)
        except (URLError, HTTPError, TimeoutError, ValueError, Exception):
            continue

        if not html:
            continue

        parser = PageParser(url)
        try:
            parser.feed(html)
        except Exception:
            continue

        title = " ".join(parser.title_parts).strip()
        if not title:
            continue

        body_text = " ".join(parser.body_parts).strip()
        snippet = parser.meta_description.strip() or body_text[:160]
        if not snippet:
            snippet = f"{title} のWebページです。"

        parsed = urlparse(url)
        keywords = [parsed.netloc] + [p for p in parsed.path.split("/") if p and len(p) <= 24][:5]

        records_by_url[url] = {
            "title": title[:120],
            "url": url,
            "displayUrl": build_display_url(url),
            "snippet": snippet[:200],
            "keywords": keywords,
            "source": parsed.netloc,
        }
        crawled_count += 1

        # 同一ドメイン内のリンクを中心にキューへ追加
        for link in parser.links:
            if link not in visited:
                link_parsed = urlparse(link)
                if link_parsed.netloc == parsed.netloc:
                    queue.append(link)

        time.sleep(REQUEST_DELAY_SEC)

    output_items = list(records_by_url.values())
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(output_items, f, ensure_ascii=False, indent=2)

    print(f"巡回完了: 今回 {crawled_count} ページ処理 / 合計 {len(output_items)} 件保存 -> {OUTPUT_FILE}")


if __name__ == "__main__":
    run_crawler()
