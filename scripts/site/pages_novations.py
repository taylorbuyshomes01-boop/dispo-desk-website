"""Novations hub pillar + novations FAQ."""
from lib import cards, faq_html, callout, toc, cta_box, disclaimer

DEK = "By Dispo Joe &middot; Dispo Desk &middot; <strong>Educational guide, not legal advice</strong>"

# ------------------------------------------------------------------ /novations
HUB_FAQS = [
    ("What is a real estate novation in simple terms?",
     "A real estate novation is a way to sell a house where the investor never takes title. The seller signs a purchase agreement with the investor or JV team, then a licensed agent lists the home, usually on the MLS, and a retail buyer closes directly with the seller. Everyone&rsquo;s role and pay are written down before the listing goes live, and the seller&rsquo;s agreed net comes out of the closing."),
    ("Does the investor or wholesaler ever own the property in a novation?",
     "No. The investor holds equitable interest through the contract, not title. The seller stays on title until the retail buyer closes, which is why the structure is disclosed to everyone involved and why the paperwork, including the attorney-in-fact and any affidavit of interest, has to be clean."),
    ("Who pays the real estate agent in a novation?",
     "Agent compensation is agreed up front and normally paid from the closing proceeds, the same way a regular listing pays. The exact amount, and who bears it, is written into the listing agreement and the novation paperwork. Since the 2024 NAR settlement, offers of buyer-agent compensation can no longer be advertised in the MLS, so how buyer-side compensation is handled is negotiated separately and varies by market."),
    ("How much does the seller net in a novation?",
     "The seller&rsquo;s net is a number agreed in writing before the home is listed. If the sale clears that number plus costs, the remainder is the investor and JV partner spread. If it does not, the parties have to follow the contract terms, which is why a conservative CMV matters so much. Nothing is guaranteed, and results depend on the market and the agreement."),
    ("How long does a novation take?",
     "Plan for 60 to 90 days of runway from listing prep to closing. That covers the walkthrough and CMA, repairs if needed, MLS listing, buyer showcases, the offer deadline, the buyer&rsquo;s inspection and financing, and closing. Faster is possible, but build your seller conversation around the longer window."),
    ("Is a novation the same as a wholesale assignment?",
     "No. An assignment transfers the investor&rsquo;s contract rights to another investor for a fee, and the end buyer usually pays cash. A novation sells to a retail buyer through an agent while the seller stays on title. Read the full comparison in our <a href=\"/novations/vs-wholesale\">novation vs. wholesale</a> guide."),
    ("Is a novation legal in every state?",
     "The structure is used in many states, but licensing, disclosure, advertising and contract rules differ by state and sometimes by county. Some states restrict marketing of equitable interest or require specific disclosures. Review our <a href=\"/state-wholesale-regulations-2026\">state wholesale regulations overview</a> and have an attorney licensed where the property sits review your paperwork."),
    ("How do I bring a novation deal to Dispo Desk?",
     "Sign the JV agreement, set up the deal using the nine-step checklist in <a href=\"/how-to-jv-a-novation\">How to JV a Novation</a>, email your paperwork to dispo@lschomeinvestments.org with the subject &ldquo;NOVATION (property address)&rdquo;, text 470-942-2958, and submit it at <a href=\"/jv\">/jv</a>. Submitted deals are reviewed within 24 hours."),
]

HUB_BODY = (
"""<p>A real estate novation is a way to sell a home at or near its retail value without the investor ever buying it. The seller signs a purchase agreement with an investor team, a licensed agent lists the property, and a retail buyer closes directly with the seller. This guide explains how real estate novations work for wholesalers and realtors, who gets paid and how, when the structure makes sense, and where the compliance traps are.</p>
<p>We built this page as the starting point for everything we publish on the topic. Use the table of contents to jump around, then follow the links to the deeper pages on the agreement, commissions and MLS rules, and wholesaling comparisons.</p>
""" + toc([
    ("what-is-a-novation", "What a novation is"),
    ("how-it-works", "How a novation works, step by step"),
    ("who-gets-paid", "Who gets paid and how"),
    ("worked-example", "Worked example (hypothetical numbers)"),
    ("comparison", "Novation vs. assignment vs. listing"),
    ("when-it-works", "When a novation works and when it does not"),
    ("compliance", "Compliance and disclosures"),
    ("mistakes", "Common mistakes"),
    ("which-path", "Which path are you on?"),
    ("faq", "FAQ"),
    ("related", "Go deeper"),
]) + """
<h2 id="what-is-a-novation">What Is a Real Estate Novation?</h2>
<p><strong>A novation is a disclosed, three-party arrangement where an investor contracts with a seller, a licensed agent markets the home to retail buyers, and the seller closes directly with the end buyer.</strong> The investor never takes title. The investor&rsquo;s role is to control the deal by contract, fund or coordinate what the house needs to sell, run the marketing and transaction process, and earn the spread between what the seller agreed to net and what the house actually sells for, less the agreed costs.</p>
<p>The word &ldquo;novation&rdquo; has a technical legal meaning: replacing one party or obligation in a contract with another. In everyday real estate investing it has become shorthand for this retail-exit structure. Because the legal mechanics and the vocabulary vary by state, treat our description as the operating model we use at Dispo Desk, then confirm the specifics with your attorney.</p>
<p>Think of it as the seller getting the benefit of a retail sale without having to manage the repairs, the showings or the listing strategy. The investor team handles the work and takes a spread. It is not a net listing, and it is not a secret. Everyone in the transaction knows who has an interest in the property and how everyone is paid.</p>

<h2 id="how-it-works">How a Novation Works, Step by Step</h2>
<p>Every team runs this a little differently. This is the sequence we use with JV partners and realtors, and it matches the playbook in <a href="/how-to-jv-a-novation">How to JV a Novation</a>.</p>
<h3>1. Seller agreement and the JV agreement</h3>
<p>The seller signs a purchase agreement that includes the buyer&rsquo;s agency disclosure and a seller default disclosure. On the investor side, the JV agreement is signed first so the split, roles and cost responsibilities are defined before any money moves. The seller&rsquo;s agreed net price is the most important number in the whole file.</p>
<h3>2. Authority: attorney-in-fact</h3>
<p>In our process the attorney-in-fact is its own separate document, both digital and notarized, with the Dispo Team or the JV partner as authorized signor. It lets the team handle listing and transaction tasks on the seller&rsquo;s behalf where the paperwork allows. We do not use an LLC as the attorney-in-fact. Whether an attorney-in-fact is appropriate or enforceable in your situation is a question for your local attorney. See <a href="/novations/agreement">the novation agreement guide</a> for what these documents are meant to do.</p>
<h3>3. Realtor walkthrough and CMA</h3>
<p>A licensed realtor from our network walks the property and produces a CMA, a comparative market analysis. We ask agents to turn a walkthrough and CMA around in 24 to 48 hours. The agent&rsquo;s read on condition and local demand is what keeps the pricing honest.</p>
<h3>4. Repairs and pricing</h3>
<p>The team decides whether the home is market-ready or needs agreed repairs first. On opportunities we approve together, we may fund the agreed repairs. The list price is set from conservative comps, not the highest sale on the street. Our <a href="/how-to-calculate-arv">ARV guide</a> and <a href="/calculators#novation">novation calculator</a> help you pressure-test the number.</p>
<h3>5. MLS listing</h3>
<p>The agent lists the home. Many MLSs require the listing to disclose that the listing party holds an equitable interest or contract rather than title, and rules differ by board, so follow your local MLS rules and keep the disclosure accurate. Photos, description and condition notes go up with the listing.</p>
<h3>6. Buyer showcase and offers</h3>
<p>Our roadmap schedules the first Buyer Showcase on the first or second Saturday after the listing goes live. Offers are due by a highest-and-best deadline of 4 PM local time the following Monday. If the first campaign does not produce a workable offer, we run a second campaign and adjust the price or terms with the seller&rsquo;s input.</p>
<h3>7. Retail buyer under contract</h3>
<p>The accepted offer goes under contract with the retail buyer. From there it behaves like any other retail transaction: inspection, appraisal if the buyer is financing, title work and closing preparation. This is also where condition matters most, because a financed buyer&rsquo;s appraisal and lender requirements decide whether the deal holds together.</p>
<h3>8. Closing</h3>
<p>The retail buyer closes with the seller at a novation-friendly title company or attorney office. The closing statement shows everything: the sale price, the agent commissions, the closing costs, the repairs or costs being reimbursed, the seller&rsquo;s net, and the investor spread.</p>
<h3>9. Who gets paid at closing</h3>
<p>Funds are disbursed according to the closing statement. The seller receives the agreed net, the agents receive their agreed compensation, third-party costs are paid, and the remainder goes to the investor side, where it is split between Dispo Desk and the JV partner under the signed JV agreement. We also send a weekly progress update to the JV partner and keep one voice with the seller so nobody gets conflicting messages.</p>

<h2 id="who-gets-paid">Who Gets Paid and How</h2>
<p>A novation closing statement pays several parties out of one sale price. The numbers are specific to each deal, but the categories are consistent.</p>
<ul>
<li><strong>The seller</strong> receives the net amount agreed in the seller agreement. This is a fixed number written before the listing, not a hope.</li>
<li><strong>The listing agent and buyer&rsquo;s agent</strong> are paid under their listing and buyer-representation agreements. Compensation is negotiated, documented up front, and typically paid at closing. See our guide to <a href="/novations/realtor-commission-and-mls">realtor commission and MLS rules in a novation</a>.</li>
<li><strong>Third parties</strong> such as the title company or closing attorney, recording fees, transfer taxes where applicable, and any liens or payoffs are paid first from proceeds.</li>
<li><strong>Repair, holding and marketing costs</strong> that the investor side funded are reimbursed at closing if the agreements say so.</li>
<li><strong>The investor spread</strong> is what remains after all of the above. It is the profit pool the JV partner and Dispo Desk share.</li>
</ul>
<p>On the Dispo Desk side, creative deals, which include novations, are split 50/50 between the JV partner and Dispo Desk. The profit pool being split and which deal costs come off first are defined by the signed JV agreement, so read it before you commit a deal. See <a href="/jv/splits">JV splits explained</a> for how 50/50 non-exclusive, 60/40 exclusive and creative splits compare.</p>

<h2 id="worked-example">Worked Example (Hypothetical Numbers)</h2>
<p>This example is illustrative only. It does not describe a real deal, and your costs, commissions and splits will differ.</p>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th>Line item</th><th>Amount</th></tr></thead>
<tbody>
<tr><td>Retail sale price</td><td>$300,000</td></tr>
<tr><td>Agent commissions (5% of sale price, combined)</td><td>&minus;$15,000</td></tr>
<tr><td>Title, closing and recording costs</td><td>&minus;$4,500</td></tr>
<tr><td>Agreed repairs, holding and marketing costs reimbursed</td><td>&minus;$20,500</td></tr>
<tr><td><strong>Net after costs</strong></td><td><strong>$260,000</strong></td></tr>
<tr><td>Seller&rsquo;s agreed net (written before listing)</td><td>&minus;$230,000</td></tr>
<tr><td><strong>Investor spread (profit pool)</strong></td><td><strong>$30,000</strong></td></tr>
<tr><td>JV partner share at 50/50 creative split</td><td>$15,000</td></tr>
<tr><td>Dispo Desk share at 50/50 creative split</td><td>$15,000</td></tr>
</tbody></table></div>
<p>The math: $15,000 + $4,500 + $20,500 = $40,000 in costs. $300,000 minus $40,000 is $260,000. Subtract the seller&rsquo;s $230,000 net and $30,000 is left to split, which is $15,000 each.</p>
<p>Now see how fragile it is. If the home sells for $285,000 instead, and commissions stay at 5%, that is $14,250 in commissions. Costs become $14,250 + $4,500 + $20,500 = $39,250. Net after costs is $245,750, and the spread falls to $15,750. A $15,000 price drop erased almost half the profit pool. That is why novations depend on a realistic, conservative CMV and a seller net that leaves enough room.</p>
""" + callout("<strong>Run your own deal:</strong> plug your numbers into the <a href=\"/calculators#novation\">novation calculator</a> before you submit, then use the <a href=\"/resources/jv-split-calculator\">JV split calculator</a> to see each side&rsquo;s payout under the structures we offer.") + """

<h2 id="comparison">Novation vs. Assignment vs. Listing</h2>
<p>The three exits get confused constantly. Here is how they differ in the ways that matter to an operator.</p>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th></th><th>Novation</th><th>Wholesale assignment</th><th>Traditional listing</th></tr></thead>
<tbody>
<tr><td>Who closes with the seller</td><td>Retail buyer</td><td>Cash investor buyer</td><td>Retail buyer</td></tr>
<tr><td>Investor takes title</td><td>No</td><td>No (assigns contract rights)</td><td>No investor involved</td></tr>
<tr><td>Realtor involved</td><td>Yes, lists the home</td><td>Usually no</td><td>Yes</td></tr>
<tr><td>Investor profit comes from</td><td>Spread above the seller&rsquo;s agreed net</td><td>Assignment fee</td><td>None</td></tr>
<tr><td>Seller proceeds</td><td>Agreed net, in writing</td><td>Contract price</td><td>Market outcome minus costs</td></tr>
<tr><td>Typical speed</td><td>60 to 90 days of runway</td><td>Often faster</td><td>Varies by market</td></tr>
<tr><td>Best fit</td><td>Fixable homes with meaningful retail upside</td><td>Discounted deals buyers want as-is</td><td>Sellers who can wait and fund repairs themselves</td></tr>
</tbody></table></div>
<p>For a longer treatment, including wholetail, read <a href="/novations/vs-wholesale">novation vs. wholesale</a>. If you are still choosing an exit for a specific property, <a href="/how-to-select-the-right-exit-for-your-deal">how to select the right exit for your deal</a> walks through the decision.</p>

<h2 id="when-it-works">When a Novation Works and When It Does Not</h2>
<p>Not every lead deserves a novation. Before you submit, check four things.</p>
<h3>Enough spread</h3>
<p>Agent commissions, closing costs, repairs, holding and marketing all come out before the profit pool. If the gap between a conservative resale price and the seller&rsquo;s net is thin, one price reduction wipes it out, as the worked example shows. A deal that only works at the top of the comp range does not work.</p>
<h3>Financeable condition</h3>
<p>Retail buyers usually use mortgages. Homes with major defects may not appraise or meet lender requirements. FHA and VA appraisals apply minimum property standards, so heavy-repair homes often do not qualify without repairs or a renovation loan. If the house can only sell to cash buyers, a wholesale assignment may fit better.</p>
<h3>A realistic CMV</h3>
<p>Use a conservative current market value built from recent, similar sales, not a hopeful list price. Our <a href="/how-to-calculate-arv">ARV guide</a> and <a href="/how-to-comp-a-rental-property">rental comping guide</a> cover the discipline. Photos and a local agent&rsquo;s CMA keep everybody honest.</p>
<h3>Enough runway</h3>
<p>Plan for 60 to 90 days. A seller who needs to close in three weeks is a poor novation candidate, and so is one who cannot tolerate showings. Be direct about timing on the first call.</p>
<p>A novation tends to fit best when the seller has equity, wants a retail-level price, cannot or will not manage repairs, and is willing to wait for a clean sale. It tends to fail when the seller is over-leveraged, the house has serious title or condition problems, or the seller&rsquo;s expectations sit above what the market supports.</p>

<h2 id="compliance">Compliance and Disclosures</h2>
<p>Novations live or die on transparency. These are the principles we follow. They are not a substitute for legal advice.</p>
<ul>
<li><strong>Disclosed principal transaction.</strong> The investor is a principal, not an agent for the seller. The seller must understand that the investor has an interest and expects to earn a spread.</li>
<li><strong>Seller written consent.</strong> The seller agrees in writing to the structure, the net amount, the listing and any attorney-in-fact authority. Verbal understandings are not enough.</li>
<li><strong>Agent disclosure of interest.</strong> The listing agent must disclose any ownership or financial interest and follow the brokerage&rsquo;s and state&rsquo;s requirements. We do not operate as a brokerage, so the listing is handled by licensed agents.</li>
<li><strong>MLS rules vary.</strong> Many boards require the listing to show that the listing party holds an equitable interest or contract instead of title. Follow your board&rsquo;s rules exactly.</li>
<li><strong>State rules vary.</strong> Some states regulate marketing equitable interest, require specific disclosures, or limit who may negotiate on a seller&rsquo;s behalf. Check our <a href="/state-wholesale-regulations-2026">state wholesale regulations overview</a> and our free <a href="/resources/state-wholesale-compliance-guide">state wholesale compliance guide</a> as a starting point.</li>
<li><strong>Attorney review.</strong> Have a real estate attorney licensed where the property sits review the seller agreement, the attorney-in-fact and the closing process before you rely on them.</li>
</ul>
<p>If a structure only works when something is hidden from the seller, the agent, the buyer or the title company, it is not a structure to use.</p>

<h2 id="mistakes">Common Mistakes</h2>
<ul>
<li><strong>Overstating the CMV.</strong> The most common cause of failed novations. Build from conservative comps and a local agent&rsquo;s view.</li>
<li><strong>Skipping the seller net conversation.</strong> The net is a number, not a vibe. Agree it in writing before listing.</li>
<li><strong>Weak paperwork.</strong> Missing disclosures, an attorney-in-fact that is not notarized, or one that names an LLC cause delays at closing. Follow the checklist in <a href="/how-to-jv-a-novation">our JV novation playbook</a>.</li>
<li><strong>Ignoring financeability.</strong> A house that cannot appraise for a mortgage shrinks the buyer pool and stalls the deal.</li>
<li><strong>No runway.</strong> Promising the seller a fast close and then discovering the campaign needs 60 to 90 days.</li>
<li><strong>Multiple voices.</strong> Sellers get confused and distrustful when the wholesaler, agent and investor all message them differently. Pick one voice.</li>
<li><strong>Choosing an agent who has not done one.</strong> A novation-friendly agent understands the disclosure and the investor&rsquo;s role. Our <a href="/realtors">realtor network</a> exists for that reason.</li>
</ul>

<h2 id="which-path">Which Path Are You On?</h2>
<p>Novations work because agents and wholesalers each do what they do best. Pick your lane.</p>
<div class="dual-track">
<div class="dual-card"><h3>I am a realtor or agent</h3><p>Learn how novations create potential listings, how compensation is documented up front, and how our market-ready and repair novation partnerships work.</p><a href="/novations/for-realtors" class="btn btn-primary">Novations for Realtors</a></div>
<div class="dual-card"><h3>I am a wholesaler or investor</h3><p>See how to bring a deal, what a JV partner brings to the table, and how the 50/50 creative split works when we run it to closing together.</p><a href="/novations/for-wholesalers" class="btn btn-primary">Novations for Wholesalers</a></div>
</div>
<p>Ready to move? Wholesalers can <a href="/jv">submit a deal on our JV page</a>, and agents can <a href="/realtors">join the Realtor Network</a>. We review submitted deals within 24 hours.</p>

""" + faq_html(HUB_FAQS, heading="Real Estate Novation FAQ").replace("<h2>", '<h2 id="faq">', 1) + """
<p>More questions? Our full <a href="/novations/faq">novation FAQ for realtors and wholesalers</a> goes deeper.</p>

<h2 id="related">Go Deeper</h2>
""" + cards([
    ("Novation Agreement", "What goes into the seller agreement, the attorney-in-fact and the closing paperwork.", "/novations/agreement"),
    ("Novation vs. Wholesale", "How the exits compare on speed, profit and seller outcomes.", "/novations/vs-wholesale"),
    ("Commission and MLS Rules", "How agent compensation and MLS disclosure work in a novation.", "/novations/realtor-commission-and-mls"),
    ("Novation FAQ", "Sixteen answers for realtors, wholesalers and JV partners.", "/novations/faq"),
    ("How to JV a Novation", "The nine setup steps and seven-phase roadmap from contract to closing.", "/how-to-jv-a-novation"),
    ("Novation Calculator", "Model price, costs, seller net and spread before you submit.", "/calculators#novation", "Open calculator &rarr;"),
    ("Free Resources", "Guides, calculators, checklists and downloadable PDFs.", "/resources", "Browse resources &rarr;"),
]) + """
<h3>Free download</h3>
<p>Grab the free JV Novation Partner Guide: a five-page PDF with the setup steps, deal-fit checks and roadmap. <a href="/documents/Dispo-Desk-JV-Novation-Partner-Guide.pdf">Download the PDF</a> or read the summary on its <a href="/resources/jv-novation-partner-guide">landing page</a>.</p>
<p>We have closed 40+ novations and assigned deals, and we run a minimum of 10 novations every month, nationwide, with JV partners and novation-friendly agents. Dispo Desk is not a brokerage. Listings are handled by licensed agents.</p>
""" + cta_box("Wholesalers: bring us your novation deal and we run it from contract to closing. Agents: tell us your markets and we will talk about the opportunities that fit.",
              [("Submit a Deal at /jv", "/jv"), ("Join the Realtor Network", "/realtors")]) + disclaimer()
)

# ------------------------------------------------------------------ /novations/faq
GROUPS = [
 ("Basics", "basics", [
  ("What is a novation in real estate?",
   "In real estate investing, a novation is a disclosed arrangement where an investor contracts with a seller and a licensed agent lists the home so a retail buyer can close with the seller. The investor never takes title and earns a spread above the seller&rsquo;s agreed net. See the full <a href=\"/novations\">novation guide</a> for the step-by-step."),
  ("How is a novation different from a regular listing?",
   "In a regular listing the seller hires an agent and carries the repair, pricing and marketing risk. In a novation, an investor team contracts with the seller first, funds or coordinates agreed preparation, and shares in the upside above the seller&rsquo;s agreed net. The seller trades some upside for certainty about their number and less work."),
  ("Does the investor ever take title?",
   "No. The investor holds contractual, equitable interest only. The seller stays on title until the retail buyer closes, which is why the interest must be disclosed to the agent, the buyer and the title company, and why many MLSs require it on the listing."),
  ("What kinds of homes are best suited to a novation?",
   "Homes with real retail upside: dated but structurally sound houses, properties with deferred maintenance that a modest repair budget fixes, and homes where the seller has equity but cannot or will not manage a renovation. Heavily damaged houses that cannot be financed, and homes with serious title problems, usually fit a cash exit better. Our guide on <a href=\"/how-to-select-the-right-exit-for-your-deal\">selecting the right exit</a> helps you decide before you spend time on a listing."),
  ("How long does a novation take from signed contract to closing?",
   "Plan for 60 to 90 days. Walkthrough and CMA come first, then any repairs, MLS listing, showcase, offers and the buyer&rsquo;s inspection, financing and closing. Shorter timelines happen, but telling sellers 60 to 90 days protects the relationship."),
 ]),
 ("For realtors", "realtors", [
  ("Why would a realtor partner on a novation?",
   "Novations can create listings that would otherwise go to a cash buyer or never come to market, and can pay a normal commission when agreed repairs and strategy lift the sale price. Compensation, listing role and repair scope are documented up front. See <a href=\"/novations/for-realtors\">novations for realtors</a> and our <a href=\"/realtors\">Realtor Network</a>."),
  ("What does the agent have to disclose?",
   "Agents must disclose any ownership or financial interest in a transaction, and many MLSs require the listing to show that the listing party holds an equitable interest or contract rather than title. Rules vary by board and state, so follow your brokerage and MLS requirements. Our <a href=\"/novations/realtor-commission-and-mls\">commission and MLS guide</a> covers this in more detail."),
  ("What does the agent do in a Dispo Desk novation?",
   "The agent walks the property, produces a CMA (we ask for 24 to 48 hours), advises on pricing and repairs, lists on the MLS, hosts the showcase and negotiates offers. Dispo Desk and the JV partner handle seller communication, vendors through the TC team, marketing support and the transaction process."),
  ("Is Dispo Desk a brokerage? Do you take part of the commission?",
   "No. Dispo Desk is not a brokerage and we do not claim to be. Licensed agents do the listing and earn the compensation agreed in their listing agreement. Dispo Desk&rsquo;s earnings come from the investor spread defined in the novation and JV agreements."),
 ]),
 ("For wholesalers and JV partners", "wholesalers", [
  ("How do I JV a novation with Dispo Desk?",
   "Sign the JV agreement, confirm the deal with photos and a conservative CMV, get the purchase agreement and a notarized attorney-in-fact signed, email the paperwork to dispo@lschomeinvestments.org with the subject &ldquo;NOVATION (property address)&rdquo;, text 470-942-2958 and submit at <a href=\"/jv\">/jv</a>. The full checklist lives in <a href=\"/how-to-jv-a-novation\">How to JV a Novation</a>."),
  ("What is the JV split on a novation?",
   "Creative deals, including novations, are split 50/50 between the JV partner and Dispo Desk. The profit pool and which costs come off first are defined by the signed JV agreement. See <a href=\"/jv/splits\">JV splits explained</a> for the full structure."),
  ("What makes a deal a good novation candidate?",
   "Enough spread after commissions and costs, a home in financeable condition, a conservative and realistic CMV, and a seller who can give the process 60 to 90 days. If the house can only sell to cash, a wholesale assignment may fit better. Compare in <a href=\"/novations/vs-wholesale\">novation vs. wholesale</a>."),
  ("What should I send when I submit a novation deal?",
   "Send the seller photos, your conservative CMV, the signed purchase agreement, the notarized attorney-in-fact and the property address. Email the paperwork to dispo@lschomeinvestments.org, text 470-942-2958 and use the form at <a href=\"/jv\">/jv</a>, where you also pick your rep. Our team follows up within 24 hours. The <a href=\"/resources/deal-submission-checklist\">deal submission checklist</a> lists everything in one place."),
  ("Do I stay involved after I submit the deal?",
   "You stay informed, not buried. Our team drives the process, you receive a weekly progress update, and we use one voice with the seller so they are not getting mixed messages. You remain part of the JV and are paid under the signed agreement when the deal closes."),
 ]),
 ("Money and commissions", "money", [
  ("Who pays the agent commission in a novation?",
   "Commission is documented in the listing agreement and paid from closing proceeds, as in any listing. How it is structured affects the spread, so we model it before agreeing to a deal. Details are in our <a href=\"/novations/realtor-commission-and-mls\">commission and MLS guide</a>."),
  ("How do I know what the investor spread will be?",
   "Subtract commissions, closing costs and reimbursed repair, holding and marketing costs from the expected sale price, then subtract the seller&rsquo;s agreed net. Run the numbers in the <a href=\"/calculators#novation\">novation calculator</a>, then check payouts with the <a href=\"/resources/jv-split-calculator\">JV split calculator</a>. Always use a conservative price."),
  ("What happens if the home sells for less than expected?",
   "The spread shrinks, and if the price falls far enough it can disappear. The seller&rsquo;s net is agreed in writing, so the investor side absorbs the shortfall in line with the contract and JV terms. That is why we insist on conservative comps and a realistic runway."),
  ("Can a novation lose money?",
   "Yes. Any real estate transaction carries risk, and nothing is guaranteed. Overstated comps, unexpected repair costs, a longer holding period or a price reduction can shrink or erase the spread. The best protection is a conservative CMV, a written scope for repairs, enough spread to absorb surprises and a signed JV agreement that spells out who bears which costs."),
  ("Are repairs paid by the seller?",
   "Not necessarily. On opportunities we approve together, Dispo Desk may fund agreed repairs and be reimbursed at closing from proceeds as the agreements describe. The scope, funding and reimbursement are written down before work begins."),
 ]),
 ("Paperwork and compliance", "paperwork", [
  ("What paperwork does a novation need?",
   "At minimum, a JV agreement between investor partners, a purchase agreement with the seller including the buyer&rsquo;s agency disclosure and seller default disclosure, a digital and notarized attorney-in-fact where appropriate, and the novation agreement or indemnification form. Our <a href=\"/novations/agreement\">novation agreement guide</a> explains each document."),
  ("Is a novation legal in my state?",
   "The structure is used in many states, but licensing, disclosure and advertising rules differ and change. See our <a href=\"/state-wholesale-regulations-2026\">state wholesale regulations overview</a> for a starting point, and have an attorney licensed where the property sits review your paperwork."),
  ("Should I use a title company or an attorney to close a novation?",
   "Use whichever is customary and permitted where the property sits, and make sure they have handled this structure before. Some states close through attorneys, and some title companies are uncomfortable with an investor&rsquo;s equitable interest. We work with a vetted novation-friendly title company or attorney on each transaction. Tell them about the structure early, before the listing goes live, not at the closing table."),
  ("Does the seller have to agree in writing?",
   "Yes. We treat seller written consent as non-negotiable, including the structure, the agreed net and any authority granted through an attorney-in-fact. A disclosed principal transaction depends on the seller understanding who has an interest and how everyone is paid."),
 ]),
]
ALL_FAQS = [qa for _, _, items in GROUPS for qa in items]

faq_body = (
"""<p>These real estate novation FAQs answer the questions realtors, wholesalers and JV partners ask us most, grouped by topic. Each answer is short and links to the deeper page when you want the full picture. If you are brand new, start with our <a href="/novations">complete novation guide</a>, then come back here for specifics.</p>
""" + toc([(i, t) for t, i, _ in GROUPS]) + "\n"
)
for title, ident, items in GROUPS:
    h = faq_html(items, heading=title + " Questions" if False else title).replace("<h2>", '<h2 id="%s">' % ident, 1)
    faq_body += h + "\n"
faq_body += (
"""<h2 id="more">Still Have Questions?</h2>
<p>Read <a href="/how-to-jv-a-novation">How to JV a Novation</a> for the operational playbook, check the <a href="/resources/jv-novation-partner-guide">free JV Novation Partner Guide</a>, or browse <a href="/resources">all resources</a>. We have closed 40+ novations and assigned deals and run a minimum of 10 novations every month, nationwide, so we hear the same questions repeatedly and update this page as the answers evolve. Rules differ by state and by MLS, so treat every answer here as a starting point and confirm specifics with a local attorney. If you want to talk it through, call or text 470-942-2958 or <a href="https://calendly.com/thedispojoe/30min" target="_blank" rel="noopener noreferrer">book a call</a>.</p>
""" + cta_box("Wholesalers: submit your novation deal and get a response within 24 hours. Agents: join the network and tell us where you work.",
              [("Submit a Deal at /jv", "/jv"), ("Join the Realtor Network", "/realtors")]) + disclaimer()
)

PAGES = [
 dict(file="novations.html", path="/novations",
  title="Real Estate Novations: The Complete Guide for Wholesalers & Realtors | Dispo Desk",
  meta="How real estate novations work: the step-by-step flow, who gets paid, a worked example, compliance basics and when to use one. A guide for wholesalers and realtors.",
  h1='Real Estate Novations: How They Work for <span class="text-gold">Wholesalers and Realtors</span>',
  label="Novations",
  lead="The plain-English guide to novations: how the deal flows, who gets paid, when it works, and what to disclose. Written for wholesalers, realtors and investors.",
  dek=DEK,
  crumbs=[("Home", "/"), ("Novations", "/novations")],
  schema="Article", faqs=HUB_FAQS, active="novations", body=HUB_BODY),
 dict(file="novations/faq.html", path="/novations/faq",
  title="Real Estate Novation FAQ for Realtors & Wholesalers | Dispo Desk",
  meta="Straight answers to real estate novation questions from realtors, wholesalers and JV partners: process, commissions, splits, paperwork, disclosures and timelines.",
  h1="Real Estate Novation <span class=\"text-gold\">Frequently Asked Questions</span>",
  label="Novations",
  lead="Answers on how novations work, who gets paid, what paperwork you need and how to partner with Dispo Desk.",
  dek=DEK,
  crumbs=[("Home", "/"), ("Novations", "/novations"), ("Novation FAQ", "/novations/faq")],
  schema="Article", faqs=ALL_FAQS, active="novations", body=faq_body),
]
