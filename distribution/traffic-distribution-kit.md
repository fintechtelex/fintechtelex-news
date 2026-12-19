# Fintech Telex Traffic Distribution Kit

Prefilled text for every platform. Copy the block under each field and paste it. Checked on December 19, 2026.

## 1. Brand basics (reuse everywhere)

| Field | Paste this |
|---|---|
| Publication name | Fintech Telex |
| Website | https://fintechtelex.com |
| Contact email | editor@fintechtelex.com |
| Language | English |
| Country / HQ | United States (Inglewood, California), covering Africa and the diaspora |
| Primary topics | Business, Finance, Fintech, Crypto, Technology, Artificial Intelligence, Security, Nigeria News, Nigeria Politics, Diaspora, Sports, Entertainment |
| Editor | Damilare Famuyiwa, Editor |
| Authors | Adeluola Abiola, Pamela Aghedo |
| Publishing frequency | 12+ original articles daily, 7 days a week, plus one evergreen guide daily |
| Logo | Square logo, at least 512 x 512 px PNG (site icon: https://fintechtelex.com/wp-content/uploads/2023/11/favicon-1.png) |

**Tagline (60 characters)**
```
African fintech, business and diaspora news, every day.
```

**Short description (160 characters)**
```
Fintech Telex reports daily on African fintech, business, crypto, technology, Nigerian news and politics, and the global African diaspora.
```

**Long description (about 600 characters)**
```
Fintech Telex is an independent digital news publisher focused on Africa, its diaspora and emerging markets. We publish more than a dozen original, sourced articles every day across fintech, finance, business, crypto, technology, artificial intelligence, cybersecurity, Nigerian news and politics, sports and entertainment, plus practical evergreen guides for Africans abroad. Every story links to its primary sources, political coverage attributes every claim and includes the other side, and sponsored content is always labelled. Fintech Telex and OduwaCoin have a common affiliation; any coverage of OduwaCoin carries a disclosure.
```

**Feeds**
| Feed | URL |
|---|---|
| All news (main) | https://fintechtelex.com/feed/ |
| Google News sitemap | https://fintechtelex.com/news-sitemap.xml |
| Full sitemap | https://fintechtelex.com/sitemap_index.xml |
| Business | https://fintechtelex.com/category/business/feed/ |
| Finance | https://fintechtelex.com/category/finance/feed/ |
| FinTech | https://fintechtelex.com/category/fintech/feed/ |
| Crypto News | https://fintechtelex.com/category/crypto-news/feed/ |
| Tech News | https://fintechtelex.com/category/tech-news/feed/ |
| Artificial Intelligence | https://fintechtelex.com/category/artificial-intelligence/feed/ |
| Security News | https://fintechtelex.com/category/security-news/feed/ |
| Diaspora Voice | https://fintechtelex.com/category/diaspora/feed/ |
| Nigeria News | https://fintechtelex.com/category/news/feed/ |
| Nigeria Politics | https://fintechtelex.com/category/politics/feed/ |
| Sports | https://fintechtelex.com/category/sports/feed/ |
| Entertainment | https://fintechtelex.com/category/entertainment/feed/ |

## 2. Site fixes before applying

Done 2026-12-19: Site Title is now "Fintech Telex", the feed shows 30 items with full text, and featured images are in the feed (WPCode snippet 6086). Rank Math Instant Indexing (IndexNow) is on for posts and pages, key file https://fintechtelex.com/f30e584f3b5444079b6bf7ece967ae9e.txt; the 37 posts from Dec 17-19 were submitted manually (HTTP 200). Rank Math sitemap cache was rebuilt (was frozen since Dec 17). Editorial Policy, Corrections and Ownership page published 2026-12-19 (id 6087, https://fintechtelex.com/editorial-policy/, no AI sentence per owner); it appears in the auto-generated footer page list.

| Fix | Why | Where |
|---|---|---|
| Change WordPress Site Title from "Latest news about Africa" to "Fintech Telex" (keep "Latest news about Africa" as Tagline) | The RSS feed and some aggregators show the Site Title as your publication name | Settings > General |
| Raise "Syndication feeds show the most recent" from 10 to 30 items | Flipboard requires at least 30 items in the feed | Settings > Reading |
| Add featured images to the RSS feed (media:content) | Flipboard and SmartNews use them for thumbnails; the feed currently has none | WPCode snippet (below) |
| Publish an Editorial Policy, Corrections and Ownership page and link it in the footer | Google News transparency guidance, NewsNow and SmartNews reviewers look for it | Draft: distribution/editorial-policy-page.html |
| Turn on Rank Math Instant Indexing (IndexNow) | New posts are pushed to Bing, Yandex and others in seconds | Rank Math > Dashboard > Instant Indexing |

**WPCode snippet: featured images in RSS** (PHP snippet, "Run everywhere")
```php
add_action('rss2_ns', function () {
    echo 'xmlns:media="http://search.yahoo.com/mrss/" ' . "\n";
}, 1);
add_action('rss2_item', function () {
    if (!has_post_thumbnail()) return;
    $id  = get_post_thumbnail_id();
    $img = wp_get_attachment_image_src($id, 'full');
    if (!$img) return;
    $type = get_post_mime_type($id) ?: 'image/png';
    printf('<media:content url="%s" medium="image" type="%s" width="%d" height="%d" />' . "\n",
        esc_url($img[0]), esc_attr($type), (int) $img[1], (int) $img[2]);
});
```
Note: the feed already declares the media namespace, so if the feed shows an XML error after saving, delete the first `add_action('rss2_ns', ...)` block.

## 3. Google Search Console

Status: the domain is already verified by a DNS TXT record (google-site-verification=oelebt...).

1. Open https://search.google.com/search-console and select the fintechtelex.com property.
2. Sitemaps > Add a new sitemap: paste each line, then click Submit.
```
sitemap_index.xml
```
```
news-sitemap.xml
```
3. Pages report: note any "Crawled - currently not indexed" spikes from the December casino spam and use Removals > New request > "Remove all URLs with this prefix" only for spam URLs that still return content.
4. Settings > Users and permissions: add editor@fintechtelex.com as Full user (optional).

## 4. Bing Webmaster Tools

1. Open https://www.bing.com/webmasters/ and sign in with the same Google account.
2. Choose **Import** under "Import your sites from GSC", allow access, tick fintechtelex.com and its sitemaps, click **Import**. Bing verifies it automatically.
3. Settings: confirm both sitemaps are listed; add `https://fintechtelex.com/news-sitemap.xml` if not.
4. Turn on Rank Math IndexNow (section 2) so Bing gets each new article instantly.

## 5. Google Publisher Center (optional but useful)

Google News now builds publisher pages automatically from the news sitemap and article markup, so this mainly sets your name, logo and contact details.

1. Open https://publishercenter.google.com/ > Add publication.
2. Publication name: `Fintech Telex`
3. Primary website property URL: `https://fintechtelex.com` (it verifies through Search Console)
4. Location: United States. Primary language: English.
5. Contact email: `editor@fintechtelex.com`
6. Visual styles: upload the square logo and a rectangular wordmark (at least 1200 px wide) if you have one.
7. Publication description: paste the short description from section 1.

## 6. Flipboard

Requirements: original content, regular publishing, bylines, contact info, presence elsewhere, full-text feed with images of at least 400 px and at least 30 items. Do section 2 first.

1. Create or upgrade to a Publisher Account at https://flipboard.com (Settings > upgrade to publisher).
2. Profile name: `Fintech Telex`  Username: `fintechtelex`
3. Profile bio (paste the tagline). Website: `https://fintechtelex.com`
4. Create magazines and attach an RSS feed to each:

| Magazine title | Description | RSS feed |
|---|---|---|
| Fintech Telex: Top Stories | Daily African fintech, business and diaspora news. | https://fintechtelex.com/feed/ |
| African Fintech & Business | Payments, banking, startups and deals across Africa. | https://fintechtelex.com/category/business/feed/ |
| Crypto in Africa | Crypto regulation, adoption and markets across Africa. | https://fintechtelex.com/category/crypto-news/feed/ |
| Nigeria News & Politics | Neutral, sourced coverage of Nigeria. | https://fintechtelex.com/category/news/feed/ |
| Diaspora Voice | News and guides for Africans abroad. | https://fintechtelex.com/category/diaspora/feed/ |

## 7. SmartNews

SmartNews takes applications through its partner portal and asks for a validated SmartFormat feed.

1. Open https://about.smartnews.com/en/press/publishers.html > Apply Now.
2. Publisher name: `Fintech Telex`  Website: `https://fintechtelex.com`
3. Contact: `editor@fintechtelex.com`
4. Description: paste the long description.
5. Feed URL: use `https://fintechtelex.com/feed/` for the first review; if SmartNews asks for SmartFormat, install the free "SmartFormat feed for SmartNews" plugin (feed becomes `https://fintechtelex.com/?feed=smartformat`). Install it only after the security cleanup, while HackGuardian is briefly off.
6. Audience: US and UK readers of African descent, investors and professionals following Africa.

## 8. NewsNow

Requirements: six months of consistently high-quality content, unique URLs and headlines, og:image on every article (all met), and compliance with their publisher standards.

1. Open https://www.newsnow.co.uk/publishers/ > Apply.
2. Site name: `Fintech Telex`  URL: `https://fintechtelex.com`
3. Topics to request: `Africa`, `Nigeria`, `Fintech`, `Cryptocurrency`, `Remittances`, `African Diaspora`
4. Why include us (paste):
```
Fintech Telex publishes 12+ original, sourced articles daily on African fintech, business, crypto, technology and Nigerian news and politics, plus guides for the African diaspora. We cover regulators such as the Central Bank of Nigeria and SEC Nigeria in depth, link every story to primary sources, label all sponsored content and publish neutral, attributed political coverage. This fills a gap for UK and international readers following Africa's digital economy.
```
5. Expect a decision by email; NewsNow says inclusion is an editorial choice.

## 9. LinkedIn newsletter

A LinkedIn Page needs 150+ followers and recent original posts to unlock newsletters; any personal profile can start one today and switch to the Page later.

- Newsletter name: `Fintech Telex Weekly`
- Publishing frequency: Weekly
- Description (paste):
```
The week's most important African fintech, business, crypto and diaspora stories, with links to the full reporting on fintechtelex.com.
```
- Edition template (paste each Monday, then swap the links):
```
This week on Fintech Telex

1. [Headline] — one-line why it matters. Read: [link]
2. [Headline] — one-line why it matters. Read: [link]
3. [Headline] — one-line why it matters. Read: [link]
4. [Headline] — one-line why it matters. Read: [link]
5. [Headline] — one-line why it matters. Read: [link]

Evergreen guide of the week: [title] — [link]

Follow Fintech Telex for daily African fintech and diaspora news: https://fintechtelex.com
```

## 10. Facebook Page and WhatsApp Channel

**Facebook Page**
- Page name: `Fintech Telex`  Category: `News & media website`
- Bio (101 characters max):
```
Daily African fintech, business, crypto and diaspora news. Sourced, neutral, independent.
```
- Website: `https://fintechtelex.com`  Email: `editor@fintechtelex.com`
- Post format: headline + one sentence + link + 2-3 hashtags (#Africa #Fintech #Nigeria).

**WhatsApp Channel** (WhatsApp > Updates > + > Create channel)
- Channel name: `Fintech Telex`
- Description (paste):
```
Daily African fintech, business, crypto, Nigeria and diaspora headlines from Fintech Telex. Tap a link to read the full story. No spam, no paid tips. https://fintechtelex.com
```
- Daily post template:
```
Fintech Telex | Today's top stories

• [Headline 1] [link]
• [Headline 2] [link]
• [Headline 3] [link]

More: https://fintechtelex.com
```
- Add the channel link to the site footer and to every Facebook post.

## 11. Order of work

1. Site fixes (section 2), done by the assistant once approved.
2. Search Console sitemaps, then Bing import (10 minutes total).
3. Facebook Page and WhatsApp Channel (they feed LinkedIn and Flipboard "presence elsewhere" checks).
4. Flipboard magazines.
5. Publisher Center.
6. SmartNews and NewsNow applications.
7. LinkedIn newsletter (personal now, Page once it passes 150 followers).
