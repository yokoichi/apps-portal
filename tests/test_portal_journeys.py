from __future__ import annotations

import hashlib
import json
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://apps.yokoichi.jp'
DETAILS = ['yorishiro/index.html', 'yorishiro/en/index.html',
         'tozankinen/index.html', 'ichikeshi/index.html', 'ichikeshi/en/index.html',
         'realtime-search-shortcut/index.html', 'x-bookmark-exporter/index.html']
PAGES = ['index.html', 'en/index.html'] + DETAILS
AILR_PAGES = ['ai-label-remover/index.html', 'ai-label-remover/en/index.html']
KOKOMEMO_PAGES = ['kokomemo/index.html', 'kokomemo/privacy/index.html', 'kokomemo/support/index.html',
                  'kokomemo/en/index.html', 'kokomemo/en/privacy/index.html', 'kokomemo/en/support/index.html']


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.elements = []
        self.anchor_depth = 0
        self.nested_controls = []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.elements.append((tag, a))
        if tag in ('a', 'button') and self.anchor_depth:
            self.nested_controls.append((tag, a))
        if tag == 'a':
            self.anchor_depth += 1

    def handle_endtag(self, tag):
        if tag == 'a':
            self.anchor_depth -= 1

    def by_tag(self, tag):
        return [a for t, a in self.elements if t == tag]


class PortalJourneyTests(unittest.TestCase):
    def test_root_offers_twelve_named_single_detail_links(self):
        d = Document(ROOT / 'index.html')
        rows = [a for a in d.by_tag('a') if 'portal-row' in a.get('class', '').split()]
        self.assertEqual([urlsplit(urljoin(ORIGIN + '/', a['href'])).path for a in rows],
                         ['/yorishiro/', '/tozankinen/', '/ichikeshi/', '/kokomemo/', '/realtime-search-shortcut/', '/x-bookmark-exporter/', '/matomete-hihyoji/', '/video-fixer/', '/ai-label-remover/', '/face-mosaic/', '/photo-collage/', '/yakushima-walk/'])
        for a, name in zip(rows, ['Yorishiro', '登山記念', '位置消し', 'kokomemo', 'リアルタイム検索', 'Xブックマークエクスポーター', 'まとめて非表示 for メルカリ', 'Google Pixel to mac Video Fixer', 'AI Label Remover', '顔モザイク加工', 'フォトコラージュ作成', '白谷雲水峡']):
            self.assertIn(name, a.get('aria-label', ''))
        self.assertEqual(d.nested_controls, [])

    def test_yakushima_walk_entry_on_both_portal_languages(self):
        for page, label in [('index.html', '白谷雲水峡'), ('en/index.html', 'Yakushima')]:
            d = Document(ROOT / page)
            base = ORIGIN + '/' + page.removesuffix('index.html')
            rows = [a for a in d.by_tag('a') if 'portal-row' in a.get('class', '').split()]
            hits = [a for a in rows if urlsplit(urljoin(base, a['href'])).path == '/yakushima-walk/']
            self.assertEqual(len(hits), 1, page)
            self.assertIn(label, hits[0]['aria-label'])
            if page.startswith('en/'):
                self.assertEqual(hits[0].get('hreflang'), 'ja')
            icons = [a for a in d.by_tag('img') if urlsplit(urljoin(base, a['src'])).path == '/yakushima-walk/icon.svg']
            self.assertEqual(len(icons), 1, page)

    def test_home_pages_omit_support_and_legal_links(self):
        for page in ['index.html', 'en/index.html']:
            d = Document(ROOT / page)
            self.assertFalse(any(a.get('id') == 'support' for _, a in d.elements))
            for a in d.by_tag('a'):
                self.assertNotRegex(a.get('href', ''), r'support|privacy|terms|legal-notice|mailto:')

    def test_product_pages_keep_their_support_and_legal_links(self):
        for page, targets in {
            'yorishiro': ['./support/', './privacy/', './terms/', './legal-notice/'],
            'tozankinen': ['./support/', './privacy/', './terms/'],
            'ichikeshi': ['./support/', './privacy/'],
            'kokomemo': ['./support/', './privacy/'],
            'realtime-search-shortcut': ['./privacy/'],
            'x-bookmark-exporter': ['./privacy/', 'mailto:main@yokoichi.jp'],
            'matomete-hihyoji': ['./privacy/', 'mailto:main@yokoichi.jp'],
            'ai-label-remover': ['#privacy', 'mailto:main@yokoichi.jp'],
        }.items():
            with self.subTest(page=page):
                hrefs = [a.get('href') for a in Document(ROOT / page / 'index.html').by_tag('a')]
                for target in targets:
                    self.assertIn(target, hrefs)

    def test_web_tools_link_back_to_the_home_page(self):
        for page in ['video-fixer/index.html', 'face-mosaic/index.html', 'photo-collage/index.html']:
            with self.subTest(page=page):
                self.assertIn('../', [a.get('href') for a in Document(ROOT / page).by_tag('a')])

    def test_existing_extension_fragment_still_identifies_its_product(self):
        d = Document(ROOT / 'index.html')
        self.assertTrue(any(a.get('id') == 'extensions' for _, a in d.elements))

    def test_ichikeshi_switches_language_at_the_same_page_depth(self):
        for page, target in [('ichikeshi/index.html', '/ichikeshi/en/'),
                             ('ichikeshi/en/index.html', '/ichikeshi/')]:
            d = Document(ROOT / page)
            switches = [a for a in d.by_tag('a') if 'locale-switch' in a.get('class', '').split()]
            self.assertEqual(len(switches), 1)
            self.assertEqual(urlsplit(urljoin(ORIGIN + '/' + page, switches[0]['href'])).path, target)
            self.assertTrue(switches[0].get('aria-label'))
            if '/en/' in page:
                back = [a for a in d.by_tag('a') if a.get('href') == '../../en/']
                self.assertEqual(len(back), 1)
                self.assertIn('All apps', (ROOT / page).read_text())

    def test_each_product_has_a_text_store_link(self):
        ids = {'yorishiro': '6764608171', 'tozankinen': '6797188526',
               'ichikeshi': '6816470389', 'realtime-search-shortcut': 'cbaakfanbmegjclflbbdgiegibfaoflo',
               'x-bookmark-exporter': 'kpcmcipljmfiinbmlgajcjcagmimhjna'}
        for page in DETAILS:
            with self.subTest(page=page):
                d = Document(ROOT / page)
                links = [a for a in d.by_tag('a') if 'portal-store' in a.get('class', '').split()]
                self.assertEqual(len(links), 1)
                self.assertIn(ids[page.split('/')[0]], links[0]['href'])
                self.assertIn('Chrome Web Store' if page.split('/')[0] in ('realtime-search-shortcut', 'x-bookmark-exporter') else 'App Store', (ROOT / page).read_text())
                self.assertNotIn('近日公開', (ROOT / page).read_text())

    def test_every_local_navigation_media_and_fragment_resolves(self):
        for page in PAGES + ['x-bookmark-exporter/privacy/index.html', 'matomete-hihyoji/index.html',
                             'matomete-hihyoji/privacy/index.html'] + KOKOMEMO_PAGES + AILR_PAGES:
            d = Document(ROOT / page)
            base = ORIGIN + '/' + page.removesuffix('index.html')
            for tag, a in d.elements:
                attr = 'src' if tag in ('img', 'script') else 'href' if tag in ('a', 'link') else None
                if not attr or attr not in a:
                    continue
                u = urlsplit(urljoin(base, a[attr]))
                if u.netloc != 'apps.yokoichi.jp':
                    continue
                target = ROOT / unquote(u.path).lstrip('/')
                if target.is_dir():
                    target /= 'index.html'
                with self.subTest(page=page, url=a[attr]):
                    self.assertTrue(target.is_file(), str(target))
                    if u.fragment:
                        ids = [x.get('id') for _, x in Document(target).elements]
                        self.assertIn(u.fragment, ids)

    def test_product_screens_have_verified_sources_and_dimensions(self):
        ledger = json.loads((ROOT / 'assets/portal-media.json').read_text())
        screens = {a['path']: a for a in ledger if a.get('kind') == 'screenshot'}
        for page in DETAILS:
            images = [a for a in Document(ROOT / page).by_tag('img') if 'portal-screen' in a.get('class', '').split()]
            self.assertGreaterEqual(len(images), 1, page)
            self.assertLessEqual(len(images), 2 if 'realtime' in page else 3)
            for i, a in enumerate(images):
                path = urlsplit(urljoin(ORIGIN + '/' + page, a['src'])).path.lstrip('/')
                source = screens[path]
                self.assertTrue(source['owner_verified'])
                self.assertEqual(int(a['width']), source['width'])
                self.assertEqual(int(a['height']), source['height'])
                self.assertTrue(a.get('alt'))
                self.assertNotIn('generated', source['source'])
                if i == 0:
                    self.assertNotEqual(a.get('loading'), 'lazy')

    def test_marketing_styles_are_isolated_and_no_new_executable_dependencies(self):
        for page in PAGES:
            d = Document(ROOT / page)
            self.assertIn('portal-marketing', d.by_tag('body')[0].get('class', '').split())
            scripts = d.by_tag('script')
            if page in ('index.html', 'en/index.html'):
                self.assertEqual(len(scripts), 1)
                self.assertTrue(scripts[0].get('src', '').endswith('assets/portal-locale.js'))
            else:
                self.assertEqual(scripts, [])
            sheets = [a['href'] for a in d.by_tag('link') if a.get('rel') == 'stylesheet']
            self.assertEqual(len(sheets), 1)
            self.assertTrue(sheets[0].endswith('/assets/portal.css') or sheets[0] == 'assets/portal.css')
            self.assertFalse(any('fonts.googleapis' in str(a) for _, a in d.elements))

    def test_exporter_store_status_price_and_local_archive_features(self):
        page = ROOT / 'x-bookmark-exporter/index.html'
        text, document = page.read_text(), Document(page)
        self.assertTrue(any('chromewebstore.google.com/detail/' in a.get('href', '') and a['href'].endswith('/kpcmcipljmfiinbmlgajcjcagmimhjna') for a in document.by_tag('a')))
        self.assertNotIn('公開準備中', text)
        for phrase in ['Chrome Web Storeで開く', 'USD3.99', '1,000', '1〜50GB', '5GB',
                       'CSV', 'JSON', 'Excel', 'GIF', 'MP4', 'index.html', '全件', '差分',
                       'データ同期', '非公式', '保存画面の例（サンプルデータ）']:
            self.assertIn(phrase, text)
        for filename in ['index.html', 'en/index.html']:
            d = Document(ROOT / filename)
            rows = [a for a in d.by_tag('a') if 'portal-row' in a.get('class', '').split()]
            self.assertEqual(len(rows), 12)
            self.assertTrue(rows[9]['href'].endswith('face-mosaic/en/' if filename.startswith('en/') else 'face-mosaic/'))
            self.assertTrue(rows[7]['href'].endswith('video-fixer/'))
            self.assertTrue(rows[8]['href'].endswith('ai-label-remover/en/' if filename.startswith('en/') else 'ai-label-remover/'))
            self.assertTrue(rows[5]['href'].endswith('x-bookmark-exporter/'))
            if filename.startswith('en/'):
                self.assertEqual(rows[5]['hreflang'], 'ja')

    def test_exporter_privacy_discloses_local_and_billing_data_separately(self):
        path = ROOT / 'x-bookmark-exporter/privacy/index.html'
        text, document = path.read_text(), Document(path)
        for phrase in ['2026年11月14日', '横田裕市', 'webRequest', '数値アカウントID', '診断', '一時メモリ',
                       'pbs.twimg.com', 'video.twimg.com', 'HEAD', 'Range', 'Cookie', 'オフライン',
                       'Cloudflare', 'D1', 'HMAC', 'SHA-256', '30日', '20分', '5回', 'Resend',
                       'Stripe', 'CVC', '権利確認', '物理削除', 'アンインストール', 'GitHub Pages']:
            self.assertIn(phrase, text)
        self.assertIn('mailto:main@yokoichi.jp', [a.get('href') for a in document.by_tag('a')])
        self.assertEqual(document.by_tag('script'), [])
        self.assertIn('../../assets/styles.css', [a.get('href') for a in document.by_tag('link')])
        self.assertNotIn('workers.dev', text)
        self.assertNotIn('情報を一切収集しません', text)

    def test_exporter_screenshot_bytes_and_ledger_match_actual_jpeg_dimensions(self):
        import struct
        ledger = json.loads((ROOT / 'assets/portal-media.json').read_text())
        entry = next(item for item in ledger if item['path'] == 'assets/portal-screens/x-bookmark-exporter.jpg')
        data = (ROOT / entry['path']).read_bytes()
        self.assertEqual(hashlib.sha256(data).hexdigest(), entry['sha256'])
        self.assertEqual(data[:2], b'\xff\xd8')
        offset = 2
        while offset < len(data):
            self.assertEqual(data[offset], 255)
            marker = data[offset + 1]
            length = struct.unpack('>H', data[offset + 2:offset + 4])[0]
            if marker in (0xc0, 0xc1, 0xc2):
                height, width = struct.unpack('>HH', data[offset + 5:offset + 9])
                break
            offset += 2 + length
        else:
            self.fail('JPEG dimensions not found')
        self.assertEqual((width, height), (1265, 889))
        self.assertEqual((entry['width'], entry['height']), (width, height))
        self.assertIn('synthetic data', entry['source'])
        self.assertIn('implemented extension UI', entry['source'])

    def test_protected_legal_support_original_assets_and_routing_bytes_unchanged(self):
        baseline = json.loads((ROOT / 'tests/protected-baseline.json').read_text())
        for path, sha in baseline['files'].items():
            with self.subTest(path=path):
                self.assertEqual(hashlib.sha256((ROOT / path).read_bytes()).hexdigest(), sha)

    def test_kokomemo_pages_pair_languages_and_link_the_store(self):
        for page in KOKOMEMO_PAGES:
            with self.subTest(page=page):
                d = Document(ROOT / page)
                text = (ROOT / page).read_text()
                en = '/en/' in page
                self.assertEqual(d.by_tag('html')[0].get('lang'), 'en' if en else 'ja')
                self.assertEqual(d.by_tag('script'), [])
                switches = [a for a in d.by_tag('a') if 'locale-switch' in a.get('class', '').split()]
                self.assertEqual(len(switches), 1)
                counterpart = page.replace('kokomemo/en/', 'kokomemo/') if en else page.replace('kokomemo/', 'kokomemo/en/')
                target = urlsplit(urljoin(ORIGIN + '/' + page, switches[0]['href'])).path
                self.assertEqual(target, '/' + counterpart.removesuffix('index.html'))
                alternates = {a.get('hreflang'): a.get('href') for a in d.by_tag('link') if a.get('rel') == 'alternate'}
                self.assertEqual(set(alternates), {'ja', 'en', 'x-default'})
                if '/privacy/' in page or '/support/' in page:
                    self.assertIn('https://forms.gle/goCZw6N4XcjatVv88', text)
                    self.assertNotIn('https://forms.gle/NJ1tqL46KGdKBHGN7', text)
        for page in ['kokomemo/index.html', 'kokomemo/en/index.html']:
            stores = [a for a in Document(ROOT / page).by_tag('a') if 'store-link' in a.get('class', '').split()]
            self.assertEqual(len(stores), 1)
            self.assertTrue(stores[0]['href'].startswith('https://apps.apple.com/'))
            self.assertIn('id6836916493', stores[0]['href'])

    def test_kokomemo_privacy_discloses_storage_location_and_apple_services(self):
        for page, phrases in [
            ('kokomemo/privacy/index.html', ['2026年11月20日', '横田裕市', 'CloudKit', 'プライベートデータベース',
                                             '領域監視', '常に', '位置の履歴を記録しません', 'MapKit', 'ジオコーディング',
                                             '写真選択画面', 'JPEG', 'メタデータ', 'ローカル通知', 'StoreKit',
                                             'SDK', '30日', 'ストレージ管理', '日本デザインセンター／EXPERIENCE JAPAN PICTOGRAMS']),
            ('kokomemo/en/privacy/index.html', ['November 20, 2026', 'Yuichi Yokota', 'CloudKit', 'private database',
                                                'region monitoring', 'Always', 'does not record a history', 'MapKit', 'geocoding',
                                                'photo picker', 'JPEG', 'Metadata', 'local notifications', 'StoreKit',
                                                'SDK', '30 days', 'iCloud storage', 'Nippon Design Center / EXPERIENCE JAPAN PICTOGRAMS'])]:
            text = (ROOT / page).read_text()
            for phrase in phrases:
                with self.subTest(page=page, phrase=phrase):
                    self.assertIn(phrase, text)
            self.assertFalse(any('ndc.co.jp' in a.get('href', '') for a in Document(ROOT / page).by_tag('a')))

    def test_ai_label_remover_runs_only_local_module_scripts_and_offers_the_plugin(self):
        for page, phrases in [
            ('ai-label-remover/index.html', ['画像はこのブラウザの中だけで処理され、どこにも送信されません',
                                             'AI に関する項目だけを選んで消すものではありません',
                                             '撮影した写真だと偽る', '申告', 'Lightroom Classic', 'MIT']),
            ('ai-label-remover/en/index.html', ['processed only in this browser and never sent anywhere',
                                                'does not pick out only the AI-related',
                                                'pass off', 'disclose', 'Lightroom Classic', 'MIT'])]:
            with self.subTest(page=page):
                d = Document(ROOT / page)
                text = (ROOT / page).read_text()
                base = ORIGIN + '/' + page.removesuffix('index.html')
                self.assertEqual(d.by_tag('html')[0].get('lang'), 'en' if '/en/' in page else 'ja')
                scripts = d.by_tag('script')
                self.assertGreaterEqual(len(scripts), 1)
                for s in scripts:
                    self.assertEqual(s.get('type'), 'module')
                    u = urlsplit(urljoin(base, s['src']))
                    self.assertEqual(u.netloc, 'apps.yokoichi.jp')
                    self.assertTrue(u.path.startswith('/ai-label-remover/assets/'), u.path)
                for tag, a in d.elements:
                    attr = 'src' if tag in ('img', 'script') else 'href' if tag == 'link' else None
                    if attr and attr in a:
                        self.assertEqual(urlsplit(urljoin(base, a[attr])).netloc, 'apps.yokoichi.jp', a[attr])
                zips = [urlsplit(urljoin(base, a['href'])).path for a in d.by_tag('a') if a.get('href', '').endswith('.zip')]
                self.assertEqual(set(zips), {'/ai-label-remover/downloads/AILabelRemover-1.1.0.zip'})
                self.assertEqual((ROOT / zips[0].lstrip('/')).read_bytes()[:4], b'PK\x03\x04')
                self.assertTrue(any(a.get('id') == 'privacy' for _, a in d.elements))
                self.assertIn('mailto:main@yokoichi.jp', [a.get('href') for a in d.by_tag('a')])
                switches = [a for a in d.by_tag('a') if 'locale-switch' in a.get('class', '').split()]
                self.assertEqual(len(switches), 1)
                target = urlsplit(urljoin(base, switches[0]['href'])).path
                self.assertEqual(target, '/ai-label-remover/' if '/en/' in page else '/ai-label-remover/en/')
                for phrase in phrases:
                    self.assertIn(phrase, text)
        for name in ['app.js', 'c2pa.js']:
            source = (ROOT / 'ai-label-remover/assets' / name).read_text()
            for banned in ['fetch(', 'XMLHttpRequest', 'navigator.sendBeacon', 'innerHTML']:
                self.assertNotIn(banned, source, name)
        ledger = json.loads((ROOT / 'assets/portal-media.json').read_text())
        entry = next(item for item in ledger if item['path'] == 'assets/portal-icons/ai-label-remover.svg')
        self.assertEqual(hashlib.sha256((ROOT / entry['path']).read_bytes()).hexdigest(), entry['sha256'])
        self.assertTrue(entry['owner_verified'])
        self.assertEqual(entry['kind'], 'icon')

    def test_ichikeshi_copy_explains_processing_and_advertising_separately(self):
        ja = (ROOT / 'ichikeshi/index.html').read_text()
        en = (ROOT / 'ichikeshi/en/index.html').read_text()
        for text, copy, ads in [(ja, 'コピー', 'AdMob'), (en, 'copy', 'AdMob')]:
            self.assertIn(copy, text)
            self.assertIn(ads, text)
        self.assertNotIn('通信しない', ja)


if __name__ == '__main__':
    unittest.main()
