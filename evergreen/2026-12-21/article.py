"""Fintech Telex evergreen guide, 21 December 2026."""
A = 'target="_blank" rel="noopener"'
NIA = "<p><em>This guide is for information only and is not financial or legal advice. Being on a CBN list is not an endorsement by Fintech Telex, and no company paid to be included.</em></p>"
CBN_PSP = "https://www.cbn.gov.ng/PaymentsSystem/PSPs.html"
CBN_IMTO = "https://www.cbn.gov.ng/PaymentsSystem/InternationalMoneyTransferOperators.html"
CBN_PSB = "https://www.cbn.gov.ng/Supervision/Inst-PSB.html"
CBN_FI = "https://www.cbn.gov.ng/supervision/Inst-DM.html"
NDIC_MMO = "https://ndic.gov.ng/list-of-insured-institutions/list-of-mobile-money-operators/"
DIR = "https://fintechtelex.com/data/nigeria-licensed-fintech-directory/"
JSON = "https://github.com/fintechtelex/fintechtelex-news/blob/main/data-center/data/nigeria-licensed-fintechs.json"

MMO = ["Abeg Technologies Limited", "Chams Mobile", "eTranzact International Limited", "Fortis Mobile Money Limited", "Funds And Electronic Transfer (FETS) Limited", "Hedonmark Management Services Limited", "KongaPay Technologies Limited (formerly Zinternet Limited)", "Mkudi Limited", "NowNow Digital Systems Limited (formerly Contec Global Infotech Limited)", "Opay Digital Services Limited (formerly Paycom Nigeria Limited)", "Pagatech Limited", "PalmPay Limited", "Parkway Projects Limited", "Teasy International Company Ltd", "Visual ICT Limited", "VTNetwork Limited", "Xpress MTS Limited"]
SW = ["Arca Payments Company Limited", "Belema Financial Technology Limited", "Chamswitch Limited", "Coralpay Technology Nigeria Limited", "eTranzact International Limited", "Flutterwave Technology Solutions Limited", "Habaripay Limited", "Hydrogen Payment Services Limited", "Interswitch Limited", "Network International", "Paystack Payment Limited", "Remita Payment Service Limited", "Say Switch Limited", "Teamapt Limited", "Terra Switching & Processing Company Limited", "Unified Payment Services Limited", "Uniswitch Technology Limited", "Xpress Payments Solution Limited", "Zone Payment Network Limited (formerly Appzone Limited)"]
PSB = ["9 PSB Ltd", "Hope PSB Ltd", "MoMo Payment Service Bank", "Moneymaster PSB Ltd", "SmartCash PSB Limited"]

def two_col(names):
    half = (len(names) + 1) // 2
    rows = []
    for i in range(half):
        a = f"{i+1}. {names[i]}"
        b = f"{i+1+half}. {names[i+half]}" if i + half < len(names) else ""
        rows.append(f"<tr><td>{a}</td><td>{b}</td></tr>")
    return "<table><tbody>" + "".join(rows) + "</tbody></table>"

ARTICLES = [dict(
slot="Evergreen FinTech", label="FINTECH", cats=[644, 163], author=157,
slug="list-of-cbn-licensed-fintech-companies-in-nigeria",
title="List of CBN-Licensed Fintech Companies in Nigeria (2027 Guide)",
excerpt="Which fintechs does the Central Bank of Nigeria actually license? We explain every CBN licence category, list the mobile money operators, switches and payment service banks, and show how to check any app in two minutes.",
kw="list of licensed fintech companies in Nigeria, CBN licensed fintech companies, CBN licensed payment service providers, licensed mobile money operators in Nigeria, how to check if a fintech is licensed by CBN",
seo_title="List of CBN-Licensed Fintech Companies in Nigeria (2027)",
desc="Every CBN fintech licence category explained, with the full lists of mobile money operators, switches and payment service banks, plus how to verify any app.",
tags=["CBN Licensed Fintech", "Licensed Fintech Companies in Nigeria", "Central Bank of Nigeria", "Payment Service Providers", "Mobile Money Operators", "Payment Service Banks", "IMTO", "Switching and Processing", "PSSP", "Super-Agents", "Nigeria Fintech", "Fintech Regulation", "Consumer Protection"],
html=f"""
<p>"Is this app licensed by the CBN?" is one of the most common questions Nigerians ask before sending money, opening a wallet or taking a POS terminal. It is the right question. A licence from the Central Bank of Nigeria (CBN) means a company has been vetted, must meet capital and conduct rules, and can be sanctioned if it breaks them. An app that cannot point to one is a risk.</p>

<p>But "licensed fintech" covers many different permissions. A mobile money operator, a payment switch, a POS terminal provider and an international money transfer operator are all licensed by the CBN, yet each is allowed to do very different things. This guide explains every category on the CBN's published lists, gives the full list for the smaller categories, and shows you how to check any company yourself.</p>

<p><strong>Last checked:</strong> December 21, 2026, against the CBN's <a href="{CBN_PSP}" {A}>Payment Service Providers page</a>, its <a href="{CBN_IMTO}" {A}>International Money Transfer Operators page</a> and its <a href="{CBN_PSB}" {A}>Payment Service Banks list</a>. The CBN updates these pages without notice, so always confirm a company on the CBN site before you rely on it.</p>

<h2>Quick answer</h2>
<p>The CBN publishes its licensed payment companies in two places. The Payment Service Providers page lists card schemes, mobile money operators, switching and processing companies, payment solution service providers (PSSPs), payment terminal service providers (PTSPs), super-agents, a payment service holding company and terminal service aggregators. The IMTO page lists the companies allowed to pay out money sent to Nigeria from abroad. Payment service banks, microfinance banks and commercial banks are licensed as banks and appear on the CBN's separate financial institutions pages.</p>
<p>Our free <a href="{DIR}" {A}>Nigeria Licensed Fintech Directory</a> puts the payment and IMTO lists into one searchable table, with a <a href="{JSON}" {A}>downloadable data file</a>.</p>

<h2>Methodology</h2>
<p>Every name in this guide is copied from the CBN's own web pages, keeping the CBN's spelling and "formerly" notes, and was checked on the date above. We list a company only under the licence the CBN shows for it. Some companies hold more than one authorisation, so they appear in more than one category. We do not rank companies, and we do not include firms that say they are licensed unless the CBN list confirms it. Counts are as shown on the CBN pages on the day we checked.</p>

<h2>CBN fintech licence categories at a glance</h2>
<table>
<thead><tr><th>Category</th><th>What it allows, in plain terms</th><th>Examples on the CBN list</th><th>Number listed</th></tr></thead>
<tbody>
<tr><td>Card/payment schemes</td><td>Run a card or payment network that banks and fintechs plug into</td><td>Verve International, Visa, Mastercard, American Express, UnionPay, Afrigo</td><td>8</td></tr>
<tr><td>Mobile money operators (MMOs)</td><td>Hold customer money in e-wallets and offer transfers and payments</td><td>Opay Digital Services, PalmPay, Pagatech, KongaPay</td><td>17</td></tr>
<tr><td>Switching and processing</td><td>Route and process transactions between banks, merchants and other providers</td><td>Interswitch, Paystack Payment, Flutterwave Technology Solutions, Remita</td><td>19</td></tr>
<tr><td>Payment solution service providers (PSSPs)</td><td>Build payment gateways and collection tools for businesses, without holding customer deposits</td><td>Cellulant, Kora, Fincra, Nomba, Okra (among others)</td><td>More than 100</td></tr>
<tr><td>Payment terminal service providers (PTSPs)</td><td>Deploy and manage POS terminals for merchants</td><td>See the CBN list</td><td>More than 40</td></tr>
<tr><td>Super-agents</td><td>Recruit and manage networks of agents who offer cash-in, cash-out and payments</td><td>Airtel Mobile Commerce, Nomba Financial Services, NIPOST, Y'ello Digital Financial Services</td><td>61</td></tr>
<tr><td>Payment service holding company</td><td>Hold several payment licences in one group</td><td>Interswitch PSHC Nigeria</td><td>1</td></tr>
<tr><td>Payment terminal service aggregators</td><td>Connect and oversee POS terminal providers</td><td>NIBSS, Unified Payment Services</td><td>2</td></tr>
<tr><td>International money transfer operators (IMTOs)</td><td>Bring money into Nigeria from abroad and pay it out to recipients</td><td>Western Union, MoneyGram, Remitly, WorldRemit, LemFi (Rightcard Payment Services), Afriex, Nala, Taptap Send</td><td>108</td></tr>
<tr><td>Payment service banks (PSBs)</td><td>Take small deposits and offer payments, but not lend</td><td>9 PSB, MoMo PSB, SmartCash PSB</td><td>5</td></tr>
</tbody>
</table>
<p>The plain-terms descriptions are our summaries. The legal scope of each licence is set by CBN guidelines and circulars, which are linked from the bottom of the CBN's Payment Service Providers page.</p>

<h2>Full list: CBN-licensed mobile money operators</h2>
<p>Mobile money operators are the category most consumers deal with directly, because they hold your wallet balance. These are the 17 companies on the CBN list:</p>
{two_col(MMO)}
<p>Some well-known consumer apps are not on this list because they hold a different licence. Kuda, Moniepoint and FairMoney, for example, operate as microfinance banks, which are licensed and listed separately. Our <a href="https://fintechtelex.com/best-digital-banks-in-nigeria/" {A}>guide to the best digital banks in Nigeria</a> shows which licence each major app uses.</p>

<h2>Full list: CBN-licensed switching and processing companies</h2>
<p>Switches sit behind the scenes. When you pay by card online or a business collects through a payment gateway, a licensed switch usually routes the transaction. The 19 companies on the CBN list are:</p>
{two_col(SW)}

<h2>Full list: payment service banks</h2>
<p>Payment service banks were created to reach people without bank accounts, often through telecom and retail agent networks. They can take deposits and offer transfers and payments but cannot give loans. The CBN's <a href="{CBN_PSB}" {A}>payment service banks list</a> shows five:</p>
{two_col(PSB)}

<h2>International money transfer operators</h2>
<p>If you receive money from relatives abroad, the company paying it out in Nigeria should be on the CBN's <a href="{CBN_IMTO}" {A}>IMTO list</a>. It showed 108 operators when we checked, including global names such as Western Union, MoneyGram, WorldRemit and Remitly, and diaspora-focused apps such as Afriex, Nala Payments, Taptap Send, Chime Inc (Sendwave) and Rightcard Payment Services (listed as "a LemFi brand company"). Our <a href="https://fintechtelex.com/best-money-transfer-apps-usa-to-nigeria/" {A}>guide to the best money transfer apps from the USA to Nigeria</a> compares the most popular ones.</p>

<h2>How to check if a fintech is licensed by the CBN</h2>
<ol>
<li><strong>Find the legal entity name.</strong> Apps often use a brand name that differs from the licensed company. Look in the app's footer, "About" or "Legal" page, or its app store listing for a line such as "licensed by the CBN" and a company name ending in "Limited".</li>
<li><strong>Search the right CBN page.</strong> For wallets, gateways, POS and agents, open the CBN <a href="{CBN_PSP}" {A}>Payment Service Providers page</a> and use your browser's find function (Ctrl+F or "Find in page"). For money from abroad, use the <a href="{CBN_IMTO}" {A}>IMTO page</a>. For banks, microfinance banks and payment service banks, use the CBN's <a href="{CBN_FI}" {A}>financial institutions pages</a>.</li>
<li><strong>Check the licence matches the service.</strong> A company licensed as a payment solution service provider should not be holding your savings. If an app takes deposits, it should be a bank, microfinance bank, payment service bank or mobile money operator.</li>
<li><strong>Check deposit insurance for wallets.</strong> The NDIC publishes a <a href="{NDIC_MMO}" {A}>list of mobile money operators</a> among its insured institutions. Banks and microfinance banks are covered as deposit-taking institutions.</li>
<li><strong>Use other regulators for other products.</strong> Investment, trading and crypto platforms are registered by the Securities and Exchange Commission (SEC) Nigeria, not the CBN. See our report on <a href="https://fintechtelex.com/bitcoin-10-week-losing-streak-nigeria-sec-registers-quidax-luno-blockchain-com/" {A}>the SEC's registration of crypto exchanges</a>. Loan apps are overseen by the Federal Competition and Consumer Protection Commission (FCCPC).</li>
<li><strong>Be wary of screenshots.</strong> Fraudsters often share fake licence certificates. Only the regulator's own website counts.</li>
</ol>

<h2>What a CBN licence does and does not mean</h2>
<ul>
<li><strong>It does mean</strong> the company was authorised for that activity when the list was published and is supervised by the CBN.</li>
<li><strong>It does not mean</strong> the company is the cheapest, the safest or the best for you. Fees, limits and service quality vary widely.</li>
<li><strong>It does not cover</strong> every product a company offers. A licensed payment company may also offer an investment or crypto feature that sits under a different regulator, or none at all.</li>
<li><strong>It can change.</strong> The CBN can suspend or revoke licences, and companies merge or rename. Re-check before large transactions.</li>
</ul>

<h2>Frequently asked questions</h2>
<h3>How many fintech companies are licensed by the CBN?</h3>
<p>There is no single official total, because the CBN publishes separate lists and some companies appear in several categories. When we checked, the Payment Service Providers page and the IMTO page together listed 384 licence entries, according to our <a href="{DIR}" {A}>directory</a> built from those pages.</p>
<h3>Is OPay licensed by the CBN?</h3>
<p>Yes. Opay Digital Services Limited (formerly Paycom Nigeria Limited) appears on the CBN's list of mobile money operators.</p>
<h3>Is PalmPay licensed by the CBN?</h3>
<p>Yes. PalmPay Limited appears on the CBN's list of mobile money operators.</p>
<h3>Are Paystack and Flutterwave licensed?</h3>
<p>Both appear in the CBN's switching and processing category as Paystack Payment Limited and Flutterwave Technology Solutions Limited. Flutterwave Tech Payments Limited also appears on the IMTO list.</p>
<h3>Why can't I find Kuda or Moniepoint on the payment list?</h3>
<p>They operate as microfinance banks, so they are licensed as banks rather than as payment service providers. Check the CBN's financial institutions pages instead.</p>
<h3>What should I do if a company is not on any list?</h3>
<p>Do not send it money until it shows you a licence you can confirm on a regulator's website. You can report suspected unlicensed operators to the CBN's Consumer Protection Department through the CBN website.</p>

<h2>Related on Fintech Telex</h2>
<ul>
<li><a href="{DIR}" {A}>Nigeria Licensed Fintech Directory (searchable)</a></li>
<li><a href="https://fintechtelex.com/best-digital-banks-in-nigeria/" {A}>Best Digital Banks in Nigeria: 2027 Guide to Licensed Apps</a></li>
<li><a href="https://fintechtelex.com/best-money-transfer-apps-usa-to-nigeria/" {A}>Best Money Transfer Apps From the USA to Nigeria</a></li>
<li><a href="https://fintechtelex.com/data/remittance-cost-calculator/" {A}>Remittance Cost Calculator</a></li>
</ul>

{NIA}
""")]
