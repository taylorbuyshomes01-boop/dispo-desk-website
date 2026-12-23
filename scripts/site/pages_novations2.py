"""Novation cluster pages, part 2: for-realtors, for-wholesalers, agreement, vs-wholesale, realtor-commission-and-mls."""
from lib import cards, callout, toc, cta_box, disclaimer, faq_html

PAGES = []

DEK = 'By Dispo Joe &middot; Dispo Desk &middot; '

# ====================================================================== 1. FOR REALTORS
fa_realtors = [
    ("Will I still get paid if the investor is involved?",
     'Your compensation is set in the listing agreement you sign, and it is normally paid at closing from the sale proceeds like any other listing. Get the amount and who owes it in writing before you list. The mechanics are covered in <a href="/novations/realtor-commission-and-mls">how realtor commissions and MLS listings work on a novation</a>.'),
    ("Does a novation put my license at risk?",
     'It should not when the structure is disclosed, the seller consents in writing and your managing broker approves the file. The risk comes from skipped disclosures, so treat your broker and a local real estate attorney as part of the deal team. Rules vary by state, and we are not a substitute for that review.'),
    ("Can a buyer use FHA or VA financing on a novation listing?",
     'Possibly, if the home meets the lender&rsquo;s minimum property standards and appraises. A house that is heavy on deferred repairs often will not qualify as it sits, which is exactly why some homes are better as repair novations. Ask your lender partners early and price for the buyers who can actually close.'),
    ("What if the house does not sell?",
     'Then the agreement should say what happens: how long the listing runs, who decides on price reductions, and how the deal unwinds or ends. Those terms belong in writing at the start. There are no guarantees on price or timing, and anyone who promises them is selling you something.'),
    ("Do I have to be in a specific state or market to join?",
     'No fixed list. Tell us the states you are licensed in, your home county and the counties where you can do a walkthrough and CMA in 24 to 48 hours. We review fit market by market on the <a href="/realtors">Realtor Network page</a>.'),
    ("Who talks to the seller during the deal?",
     'One voice. The listing agent runs the listing and the showings, and our team handles the investor-side coordination so the seller is not getting mixed messages. The seller should always have a clear contact and a plain explanation of where the sale stands.'),
]

body = '''
<p>You get a call from an investor who wants to &ldquo;partner&rdquo; on a house, and your first thought is probably that your commission just got cut or your listing just walked away. That is a fair reaction, so this page answers the objections head on. <strong>Novations for realtors</strong> are built around the idea that the agent keeps the listing and the commission, because a novation only works if the house sells on the open market through a licensed agent.</p>
''' + toc([
    ("commission", "Commission protection"), ("mls", "MLS listing rules"), ("disclosure", "Seller disclosures and your own"),
    ("financing", "Financing: FHA, VA and conventional"), ("license", "Risk to your license"), ("roles", "What we do vs what you do"),
    ("types", "Market-ready vs repair novations"), ("timeline", "First call to closing"), ("faq", "FAQ")]) + '''
<h2 id="commission">Objection 1: &ldquo;Will my commission get cut?&rdquo;</h2>
<p>On a properly structured novation, the commission is paid out of the sale proceeds at closing under the listing agreement, the same place it comes from on any listing. The investor does not take the listing from you and does not earn a commission as your replacement. The investor&rsquo;s upside comes from the spread between the seller&rsquo;s agreed net and the retail sale price, after costs.</p>
<p>Protect yourself the way you would on any file:</p>
<ul>
<li>Get the listing-side compensation in the signed listing agreement, with the percentage or flat amount spelled out.</li>
<li>Confirm that closing instructions with the title company or attorney show your brokerage as a payee.</li>
<li>Decide up front how buyer-side compensation will be handled and put that in writing as well.</li>
<li>If repairs are part of the plan, agree on whether and how the list price is expected to change, without promising a commission increase that depends on a future sale price.</li>
</ul>
<p>We walk through that checklist in detail on our page about <a href="/novations/realtor-commission-and-mls">realtor commissions and MLS rules on a novation</a>. This is not a net listing: the seller&rsquo;s agreed net is a number in the agreement, the list price is set from your CMA, and your commission comes from the listing agreement.</p>

<h2 id="mls">Objection 2: &ldquo;Can I even list it on the MLS?&rdquo;</h2>
<p>In most cases yes, but MLS rules differ by market and your broker has the final word. Many MLSs and brokerages expect a disclosure on the listing when the party arranging the sale holds a contractual or equitable interest instead of title. Some require specific language in the remarks or on a separate form. Ask your managing broker for the local rule before you enter the listing, and follow it exactly.</p>
<p>The seller remains the owner of record until closing. The investor never takes title in a novation, so the listing is for the seller&rsquo;s property under a listing agreement the agent and the seller (or someone properly authorized to sign for the seller) sign. If an attorney-in-fact is used, that authority is its own notarized document and should be in your file.</p>

<h2 id="disclosure">Objection 3: &ldquo;What about disclosures?&rdquo;</h2>
<p>There are two layers, and both matter.</p>
<h3>The seller&rsquo;s disclosures</h3>
<p>The seller still owes the buyer whatever property disclosures state law requires. Nothing about a novation removes that duty. The seller should also understand, in plain language, who the investor is, what the investor&rsquo;s contractual interest is, how net proceeds work and what happens if the house sells for less than hoped.</p>
<h3>Your disclosure of the investor&rsquo;s interest</h3>
<p>If an investor has a contractual interest in the sale, a buyer, a buyer&rsquo;s agent and the other side of the transaction should not be surprised by it. The usual approach is disclosure in the listing, in the contract addenda and in any agency disclosures your state requires. Our own process includes a notarized affidavit of interest where it is needed. What exactly must be disclosed, where and in what words is a question for your managing broker and a local attorney, and we will not guess at it for you.</p>
<p>The mindset that keeps agents safe: assume everyone gets to know everything that is material, in writing, early.</p>

<h2 id="financing">Objection 4: &ldquo;Will buyers be able to get financing?&rdquo;</h2>
<p>Novation listings are retail listings, so retail buyers are the target: conventional, FHA, VA and sometimes cash. What matters is condition. FHA and VA appraisals apply minimum property standards, so a home with major defects may not qualify until those items are repaired, and some conventional lenders will flag the same issues. A home that is move-in ready has the widest buyer pool, and a house with heavy deferred maintenance often does best after the repairs are done.</p>
<p>That is why we look at condition before we look at anything else, and why the choice between market-ready and repair novations (below) comes first. Run your own local lender conversation, ask which loan types are realistic for the specific house and price for the buyers who can close, not for the buyers you wish existed.</p>

<h2 id="license">Objection 5: &ldquo;Is my license at risk?&rdquo;</h2>
<p>Real estate agents get into trouble over nondisclosure, misrepresentation and working outside their authority, not over working with investors. A novation is a disclosed principal transaction: everyone knows who has what interest. Your safeguards:</p>
<ul>
<li>Your managing broker reviews and approves the file, the listing agreement and the disclosures.</li>
<li>A real estate attorney licensed where the property sits reviews the structure. Our <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> is a starting point for questions, not an answer.</li>
<li>The seller consents to the structure in writing and understands it.</li>
<li>You do not advertise or represent anything you cannot back up, including price or timing promises.</li>
</ul>
<p>If a deal asks you to hide the investor&rsquo;s interest, skip a disclosure or sign something your broker has not seen, walk away. Dispo Desk will not ask you to do that.</p>

<h2 id="roles">Objection 6: &ldquo;Who does what?&rdquo;</h2>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th>Dispo Desk and our JV network</th><th>You, the listing agent</th></tr></thead>
<tbody>
<tr><td>Sources and coordinates the seller relationship and the investor side</td><td>Walkthrough, CMA and pricing recommendation</td></tr>
<tr><td>Handles buyer marketing outreach and our buyer showcase events</td><td>Signs the listing agreement and enters the MLS listing with required disclosures</td></tr>
<tr><td>Coordinates vendors and repairs through the transaction coordination team on repair deals</td><td>Photos, showings, offers, negotiations and keeping the seller informed</td></tr>
<tr><td>Works with a novation-friendly title company or attorney and keeps the closing on track</td><td>Compliance with your brokerage&rsquo;s policies and local rules</td></tr>
</tbody></table></div>
<p>We are not a brokerage and we do not list the home. Your license and your listing are what make the sale happen.</p>

<h2 id="types">Market-ready vs repair novations</h2>
<p><strong>Market-ready novations</strong> are homes that can go on the market without major work. The deal is mostly about pricing, marketing and a clean paper trail. <strong>Repair novations</strong> are homes that need work before they will show or finance well. On opportunities approved together, we may fund agreed repairs, and the scope, budget, funding and who approves changes are written down before work starts.</p>
<p>For agents, repair novations can create listings that would not exist otherwise, because the seller cannot or will not manage repairs. They can also affect the final price a home reaches, which may in turn affect commission, but that is a possibility and not a promise. Read more on the <a href="/realtors">Realtor Network page</a> and in the full <a href="/novations">novation guide</a>.</p>

<h2 id="timeline">What to expect from the first call to closing</h2>
<ol>
<li><strong>First conversation.</strong> You share your licensed states, home county and where you can do a walkthrough and CMA within 24 to 48 hours.</li>
<li><strong>Opportunity review.</strong> When there is a fit, we discuss the property, your availability, the proposed terms and each party&rsquo;s role.</li>
<li><strong>Walkthrough and CMA.</strong> You tell us what you see and what the home should list for.</li>
<li><strong>Agreement and listing paperwork.</strong> The listing agreement, any repair scope and funding, and the disclosures are signed before marketing starts.</li>
<li><strong>Listing and showcase.</strong> The home goes live. We aim for meaningful marketing within 30 days and a sale within 90 days or less. Those are goals, not guarantees.</li>
<li><strong>Offers and closing.</strong> Offers are reviewed with the seller, a retail buyer goes under contract, and closing runs through the vetted title company or attorney.</li>
</ol>
<p>The investor side of that process is spelled out in <a href="/how-to-jv-a-novation">How to JV a Novation</a>, and the paperwork checklist is on the <a href="/novations/agreement">novation agreement page</a>.</p>

''' + faq_html(fa_realtors, "Novations for Realtors: Common Questions", anchor=True) + '''
<p>More questions? Browse the full <a href="/novations/faq">novation FAQ</a>.</p>
''' + cta_box("Ready to see whether your market fits? Share your counties and the way you like to work, and we will review it with you.",
              [("Join the Realtor Network", "/realtors"), ("Submit a Deal to Dispo Desk", "/jv")]) + disclaimer()

PAGES.append(dict(
    file="novations/for-realtors.html", path="/novations/for-realtors",
    title="Novations for Realtors: Commissions, MLS Listings & Compliance | Dispo Desk",
    meta="Novations for realtors: how commission, MLS listing rules, disclosures, financing and license risk work, and what you do versus what Dispo Desk does.",
    h1='Novations for Realtors: <span class="text-gold">Keep the Listing and the Commission</span>',
    label="Novations",
    lead="Straight answers to the questions agents ask before partnering with an investor on a novation.",
    dek=DEK + "<strong>For listing agents and brokers</strong>",
    crumbs=[("Home", "/"), ("Novations", "/novations"), ("Novations for Realtors", "/novations/for-realtors")],
    schema="Service", service_name="Novations for Realtors", service_type="Novation partnership for real estate agents",
    faqs=fa_realtors, active="novations", body=body))

# ====================================================================== 2. FOR WHOLESALERS
fa_whole = [
    ("Do I need to be licensed to do a novation as a wholesaler?",
     'Rules differ by state, and some states regulate who may market or negotiate on a seller&rsquo;s behalf. In our model the listing is done by a licensed agent, and the structure is disclosed to everyone. Check your state in our <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> and confirm with a local attorney.'),
    ("What if the seller needs cash fast?",
     'Then a novation is probably the wrong tool. A retail sale takes as long as it takes, and the agreement should assume 60 to 90 days of runway at minimum. Sellers who need to close in days are usually better served by a cash assignment or another exit.'),
    ("How do I get paid on a novation JV?",
     'Through the JV agreement. Creative deals, including novations, are split 50/50 on the profit pool the signed agreement defines, and payout happens at closing after the retail sale. See the <a href="/jv/splits">JV splits page</a> for the structure and the <a href="/resources/jv-split-calculator">JV split calculator</a> for the math.'),
    ("What spread do I need for a novation to work?",
     'There is no magic number, because it depends on the market and the repairs. You need room between the seller&rsquo;s net and a conservative retail value to cover repairs, commissions, closing costs and holding costs, and still leave profit for both sides of the JV. Run it through the <a href="/calculators#novation">novation calculator</a> before you promise the seller anything.'),
    ("Can I submit a deal if I am not sure it is a novation deal?",
     'Yes. Send the contract and photos through the <a href="/jv">JV submission page</a> and our team reviews within 24 hours and tells you which exit fits, whether that is novation, assignment, wholetail or a creative finance structure.'),
    ("Do I get my money if the house sells for less than the plan?",
     'Your payout is whatever the profit pool is after the actual costs and actual sale price, as defined in the signed agreement. A lower price shrinks the pool for both sides of the JV, which is why we want conservative comps from the start.'),
]

body = '''
<p>You have a seller who will not take your cash number and a buyer list that will not pay the seller&rsquo;s. That gap is where a deal usually dies, and it is also the sweet spot for a novation. <strong>Novations for wholesalers</strong> turn a house that does not pencil as an assignment into a retail sale, as long as the house, the seller and the paperwork all line up.</p>
''' + toc([("when", "When a novation beats an assignment"), ("fit", "The equity and condition sweet spot"), ("seller", "Structuring the seller conversation"),
          ("profit", "How profit and the JV split work"), ("brings", "What Dispo Desk brings"), ("setup", "Setup checklist"),
          ("mistakes", "Mistakes that kill novation deals"), ("faq", "FAQ")]) + '''
<h2 id="when">When a novation beats a cash assignment</h2>
<p>Neither exit is better in general. They solve different problems. Use this as a first filter.</p>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th>Situation</th><th>Cash assignment</th><th>Novation</th></tr></thead>
<tbody>
<tr><td>Seller needs to close in days</td><td>Better fit</td><td>Poor fit</td></tr>
<tr><td>Seller wants close to retail and can wait 60 to 90 days</td><td>Seller usually walks</td><td>Better fit</td></tr>
<tr><td>Heavy rehab, deep discount for the end buyer</td><td>Better fit</td><td>Rarely works</td></tr>
<tr><td>Light to moderate repairs, financeable condition</td><td>Spread may be thin</td><td>Better fit</td></tr>
<tr><td>Low-rate loan, tight equity</td><td>Often no spread</td><td>Consider <a href="/subject-to-explained">subject-to</a></td></tr>
<tr><td>Strong retail market with active buyers</td><td>Works</td><td>Works well</td></tr>
<tr><td>Slow retail market</td><td>Works</td><td>Higher risk</td></tr>
</tbody></table></div>
<p>If you are still deciding, our guide to <a href="/how-to-select-the-right-exit-for-your-deal">selecting the right exit for your deal</a> and the full <a href="/novations/vs-wholesale">novation vs wholesale vs wholetail comparison</a> go deeper.</p>

<h2 id="fit">The equity and condition sweet spot</h2>
<p>Novations tend to work when three things are true at the same time.</p>
<h3>1. Financeable condition</h3>
<p>The house needs to appeal to a retail buyer with a lender, either as is or after agreed repairs. Think cosmetic and light to moderate work, not foundation failures, active leaks and condemned systems that kill FHA and VA appraisals.</p>
<h3>2. Enough spread</h3>
<p>The distance between what the seller needs to net and what the house can realistically sell for has to cover repairs, commissions, closing costs and holding costs, with money left over. Thin spreads leave no room for a price reduction, and price reductions happen.</p>
<h3>3. A realistic, conservative CMV</h3>
<p>Underwrite to a conservative current market value (CMV), not the best comp on the street. Our guides on <a href="/how-to-calculate-arv">how to calculate ARV</a> and our <a href="/resources/arv-comping-workbook">ARV comping workbook</a> help keep that number honest. If the deal only works at the most optimistic comp, it does not work.</p>
<p>Add runway to that list. We plan on 60 to 90 days from listing to closing, so the seller cannot be in a position where a delay causes a foreclosure sale, a missed move or a bigger problem.</p>

<h2 id="seller">How to structure the seller conversation</h2>
<p>A novation needs a seller who understands and agrees to it. Never use urgency, vagueness or pressure here. The seller is trusting you with their house and their equity, and the whole structure depends on informed written consent. In the conversation, cover:</p>
<ul>
<li><strong>The goal.</strong> &ldquo;You told me you want more than a cash offer would give you. Here is a way to try to get there, with some trade-offs.&rdquo;</li>
<li><strong>The agreed net.</strong> Explain the number the seller receives at closing, after the mortgage payoff and the seller&rsquo;s share of closing costs, and how that number is set in the agreement.</li>
<li><strong>How proceeds work.</strong> The home is listed with a licensed agent, the sale proceeds go to the title company or attorney, the seller is paid their agreed net, and the remainder covers costs and the investor group&rsquo;s profit. That is a plain-language version of a disclosed principal transaction.</li>
<li><strong>Your role and the investor&rsquo;s interest.</strong> Say who you are, what you stand to earn and who else is involved.</li>
<li><strong>The risks.</strong> It could take longer than hoped, the price could come in lower, repairs could cost more, and the seller is still the owner until closing.</li>
<li><strong>The exit.</strong> What happens if the home does not sell, and the seller&rsquo;s right to cancel under the contract terms.</li>
<li><strong>Attorney and agent roles.</strong> The seller is welcome to have their own attorney review the paperwork.</li>
</ul>
<p>Write down the seller&rsquo;s questions and your answers. If you cannot comfortably explain the deal to the seller&rsquo;s family, do not do the deal.</p>

<h2 id="profit">How profit and the 50/50 creative JV split work</h2>
<p>Dispo Desk&rsquo;s public JV structure is simple: <strong>50/50 on all creative deals</strong>, including novations, creative finance, subject-to and wholetail. What counts in the profit pool, and which costs come off first, is defined by the signed JV agreement. The example below is illustrative so you can see the mechanics.</p>
<p><strong>Example (hypothetical numbers, not a real deal):</strong></p>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th>Line item</th><th>Amount</th></tr></thead>
<tbody>
<tr><td>Retail sale price</td><td>$255,000</td></tr>
<tr><td>Agreed seller net</td><td>&minus;$200,000</td></tr>
<tr><td>Realtor commissions (5% of price)</td><td>&minus;$12,750</td></tr>
<tr><td>Closing costs paid from proceeds</td><td>&minus;$4,000</td></tr>
<tr><td>Agreed repairs</td><td>&minus;$15,000</td></tr>
<tr><td>Marketing, utilities and holding costs</td><td>&minus;$2,000</td></tr>
<tr><td><strong>Profit pool</strong></td><td><strong>$21,250</strong></td></tr>
<tr><td>Your half (50%)</td><td>$10,625</td></tr>
<tr><td>Dispo Desk half (50%)</td><td>$10,625</td></tr>
</tbody></table></div>
<p>Check the math: $255,000 &minus; $200,000 = $55,000; minus $12,750 = $42,250; minus $4,000 = $38,250; minus $15,000 = $23,250; minus $2,000 = $21,250. Half of $21,250 is $10,625. Every $1,000 the sale price drops comes straight out of the pool, which is why conservative comps matter. Play with your own numbers in the <a href="/resources/jv-split-calculator">JV split calculator</a> and read the full breakdown on the <a href="/jv/splits">JV splits page</a>. The matching legal structure is covered in <a href="/jv/agreement">what goes in a JV agreement</a>.</p>

<h2 id="brings">What Dispo Desk brings</h2>
<p>We run a minimum of 10 novations every month, nationwide, and have closed and assigned 40+ novations. On your deal that means:</p>
<ul>
<li>Deal review within 24 hours of submission.</li>
<li>A <a href="/realtors">realtor network</a> that is used to novation listings, plus MLS coordination.</li>
<li>Buyer showcases, buyer marketing and a nationwide investor network.</li>
<li>Vendor and repair coordination through our transaction coordination partners.</li>
<li>Title company or attorney coordination from contract to closing.</li>
<li>One voice to the seller and a weekly progress update to you.</li>
</ul>

<h2 id="setup">Your novation setup checklist</h2>
<ul class="article-checklist">
<li>Sign the JV agreement before anything else.</li>
<li>Confirm the deal with seller photos and a conservative CMV.</li>
<li>Execute the right purchase agreement, including the buyer&rsquo;s agency and seller default disclosures.</li>
<li>Get a separate, digital and notarized attorney-in-fact document with an authorized individual signor, not an LLC.</li>
<li>Set the seller&rsquo;s expectations about the realtor, the marketing and the timeline.</li>
<li>Email the paperwork to dispo@lschomeinvestments.org with the subject &ldquo;NOVATION (property address)&rdquo;, text 470-942-2958 and submit at <a href="/jv">/jv</a>.</li>
<li>After acceptance, complete the indemnification form and, if needed, a notarized affidavit of interest.</li>
</ul>
<p>The full nine-step walkthrough is in <a href="/how-to-jv-a-novation">How to JV a Novation</a>, and the clause-level view is in our <a href="/novations/agreement">novation agreement checklist</a>.</p>

<h2 id="mistakes">Mistakes that kill novation deals</h2>
<ul>
<li><strong>Chasing the best comp.</strong> Pricing off the highest sale instead of a conservative CMV leaves no margin when buyers push back.</li>
<li><strong>Ignoring condition.</strong> A house that cannot get financed shrinks the buyer pool and drags the timeline.</li>
<li><strong>Promising the seller a price.</strong> The agreed net is a number you can stand behind. A retail price is a forecast.</li>
<li><strong>Skipping runway.</strong> Sellers with a hard deadline and a novation do not mix.</li>
<li><strong>Thin or no disclosure.</strong> Hidden interest invites cancellations and trouble with agents and regulators.</li>
<li><strong>Messy authority paperwork.</strong> The attorney-in-fact must be separate and notarized, and signed by the right party.</li>
<li><strong>Too many voices.</strong> Sellers should hear from one person, not three.</li>
<li><strong>Underestimating repairs.</strong> Budget creep eats the pool. Get real quotes.</li>
</ul>
<p>For a bigger-picture explanation of the strategy, start at the <a href="/novations">novation guide</a> and look at how agents see the structure on <a href="/novations/for-realtors">novations for realtors</a>.</p>

''' + faq_html(fa_whole, "Novations for Wholesalers: FAQ", anchor=True) + '''
''' + cta_box("Have a seller who needs more than a cash number? Submit the deal and we will tell you within 24 hours which exit fits.",
              [("Submit a Deal to Dispo Desk", "/jv"), ("Run the Novation Calculator", "/calculators#novation")]) + disclaimer()

PAGES.append(dict(
    file="novations/for-wholesalers.html", path="/novations/for-wholesalers",
    title="Novations for Wholesalers: Structure, Profit & JV Options | Dispo Desk",
    meta="Learn when a novation beats a cash assignment, what condition and spread to look for, how the seller talk works, and how the 50/50 JV split pays out.",
    h1='Novations for Wholesalers: <span class="text-gold">Structure the Deal and Get Paid</span>',
    label="Novations",
    lead="When to novate instead of assign, how to explain it honestly to the seller, and how the 50/50 creative JV pays out.",
    dek=DEK + "<strong>For wholesalers and acquisition partners</strong>",
    crumbs=[("Home", "/"), ("Novations", "/novations"), ("Novations for Wholesalers", "/novations/for-wholesalers")],
    schema="Service", service_name="Novations for Wholesalers", service_type="Novation JV partnership for wholesalers",
    faqs=fa_whole, active="novations", body=body))

# ====================================================================== 3. AGREEMENT
fa_agree = [
    ("Is this checklist a novation agreement template?",
     'No. It is an educational list of topics a novation agreement should address so you can ask better questions of your attorney. Do not sign a document because it looks like this list. For the partner-side paperwork see our <a href="/resources/jv-agreement-template">JV agreement template overview</a>.'),
    ("What is the difference between a novation agreement and a JV agreement?",
     'A novation agreement governs the deal between the seller and the investor group, including price, term, marketing and closing. A JV agreement governs how the investor-side partners split profit and who does what, as covered on the <a href="/jv/agreement">JV agreement page</a>. A deal typically needs both.'),
    ("Why is the attorney-in-fact its own document?",
     'Because it gives someone authority to act for the seller and should be reviewed, signed and notarized separately from the price and terms. Keeping it distinct makes the scope of authority clearer to the seller, the title company and the MLS. Whether and how it is used depends on your state and attorney.'),
    ("Who should draft the novation agreement?",
     'A real estate attorney licensed where the property sits. State rules differ on contracts, disclosures and who may negotiate for a seller, so the document should not come from a template alone.'),
    ("What happens if the house does not sell before the term ends?",
     'The agreement should answer that in advance: whether the term can be extended, who decides, what the seller owes, if anything, and how the listing and any authority end. A clear cancellation or unwind clause beats a negotiation after the deadline.'),
]

body = '''
<p>A novation is only as safe as its paperwork. The seller, the agent, the title company and the investor all rely on the same documents, so a <strong>real estate novation agreement</strong> needs to answer the hard questions before the first showing, not after the first offer. Use this as a checklist of what to cover, then hand the drafting to your attorney.</p>
''' + callout('<p><strong>Read this first.</strong> This page is an educational checklist. It is not a template to sign, it is not legal advice, and it does not replace an attorney licensed in the state where the property is located. Requirements for disclosures, authority and licensing vary by state.</p>') + toc([
    ("overview", "How the documents fit"), ("clauses", "Key clauses checklist"), ("gaps", "Where agreements most often fall short"),
    ("use", "How to use this checklist"), ("faq", "FAQ")]) + '''
<h2 id="overview">How the documents fit together</h2>
<p>On our novations the paperwork is layered. A JV agreement is signed first between the partners. The seller signs a purchase agreement with the right disclosures, plus a separate notarized attorney-in-fact document where it is used. After JV acceptance an indemnification form (the novation agreement) and, where needed, a notarized affidavit of interest follow. The nine-step sequence is in <a href="/how-to-jv-a-novation">How to JV a Novation</a>. Below, we break the content into clauses so you can see what each piece is meant to protect.</p>

<h2 id="clauses">Key clauses checklist</h2>
<ul class="article-checklist">
<li><strong>Parties and capacity.</strong> Full legal names, who signs, and in what capacity (owner, co-owner, trustee, estate representative). It matters because an agreement signed by the wrong person can be void or unenforceable and can derail closing.</li>
<li><strong>Property description.</strong> The address and legal description. This avoids ambiguity at title and ties every other clause to the right parcel.</li>
<li><strong>Agreed seller net price.</strong> The amount the seller is to receive at closing and what it is net of (mortgage payoffs, liens, the seller&rsquo;s share of costs). This is the heart of the deal, and vague wording here causes the most disputes.</li>
<li><strong>Term, expiration and extension.</strong> How long the agreement and the marketing period run, and how they can be extended and by whom. A defined window protects the seller from being tied up indefinitely and gives the buyer side a fair runway.</li>
<li><strong>Repair rights, scope, approval and funding.</strong> Whether repairs will happen, what they include, who approves changes and who funds them and gets reimbursed. Spelling this out prevents scope creep and disagreements about whose money was spent.</li>
<li><strong>Authority to market and sign.</strong> What the investor group may do on the seller&rsquo;s behalf, including coordinating the listing, accepting offers or signing documents. If an attorney-in-fact is used, keep it as its own separate, notarized document with a clearly named individual signor (no LLC), and limit its scope.</li>
<li><strong>MLS marketing authorization and listing agreement.</strong> Written permission to list, the brokerage and agent, the term, and the listing price method. Every listing needs a signed listing agreement, which should be in the file before the home goes live.</li>
<li><strong>Commissions, listing and buyer side.</strong> Who owes which compensation and when it is paid, in the listing agreement and the contract. Clarity protects the agent and prevents surprise deductions at closing. See <a href="/novations/realtor-commission-and-mls">realtor commissions on a novation</a>.</li>
<li><strong>Who pays closing costs.</strong> A short list of which party pays title, escrow, transfer taxes, prorations and any seller concessions. It matters because the seller&rsquo;s net depends on these numbers.</li>
<li><strong>Price-reduction authority and decision rules.</strong> Who can approve a price change, how often it is reviewed and what the floor is. It protects the seller from unilateral cuts and keeps the listing from stalling because no one can decide.</li>
<li><strong>Seller occupancy, access and possession.</strong> Whether the seller stays in the home, move-out date, showing access, utilities and condition at closing. Unclear possession terms cause missed showings and last-minute closing delays.</li>
<li><strong>Disclosure of the investor&rsquo;s interest.</strong> A written statement that the investor group holds a contractual interest, carried through to the listing, the buyer contract and any required agency disclosures. Hidden interests are the biggest compliance risk in this strategy.</li>
<li><strong>Closing timeline.</strong> Target dates and the title company or attorney handling the closing. It keeps all parties pointed at the same finish line.</li>
<li><strong>Earnest money.</strong> How much, who holds it and what happens to it on default or cancellation. Clear handling avoids disputes over a few thousand dollars at the worst time.</li>
<li><strong>Default, cancellation and unwind.</strong> What each side can do if the other defaults, if the seller changes their mind, or if the house does not sell, including what is reimbursed. A clean exit protects everyone when the deal does not go as planned.</li>
<li><strong>Indemnification and affidavit of interest.</strong> In our playbook, an indemnification form (the novation agreement) and a notarized affidavit of interest where needed are completed after JV acceptance. They document each party&rsquo;s responsibilities and the investor&rsquo;s disclosed interest.</li>
<li><strong>Dispute resolution.</strong> Governing law, venue, and whether mediation or arbitration comes first. A defined path is faster and cheaper than an improvised one.</li>
<li><strong>Attorney-review disclaimer.</strong> A clear statement that each party was encouraged to consult an attorney. It supports informed consent, which is the principle the whole structure rests on.</li>
</ul>

<h2 id="gaps">Where novation agreements most often fall short</h2>
<h3>Vague money terms</h3>
<p>If the document does not say exactly what is deducted from the sale before the seller&rsquo;s net is paid, the seller and the investor will remember it differently. Name each item.</p>
<h3>Authority that is too broad or too hidden</h3>
<p>Authority to sign for the seller should be narrow, visible and notarized. Broad language buried in the purchase agreement is a risk for the seller and for the investor.</p>
<h3>No plan for &ldquo;what if it does not sell&rdquo;</h3>
<p>Every novation should say how it ends, with or without a sale. Ending in silence leaves the seller stuck and the investor exposed.</p>
<h3>Commission terms left to a handshake</h3>
<p>If the agent is not sure how and when they are paid, you will lose the agent. Both listing and buyer-side compensation belong in writing.</p>

<h2 id="use">How to use this checklist</h2>
<ol>
<li>Print it and mark each clause as covered, partially covered or missing in your draft.</li>
<li>Bring the gaps, and your state&rsquo;s rules, to a real estate attorney licensed where the property sits. Our <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> can help frame the questions.</li>
<li>Check the partner-side terms against the <a href="/jv/agreement">JV agreement overview</a> and the downloadable <a href="/resources/jv-agreement-template">JV agreement template overview</a>.</li>
<li>Confirm everything with the seller in plain language before it is signed.</li>
<li>Use the novation <a href="/novations">guide</a> and the <a href="/novations/faq">FAQ</a> for the bigger picture.</li>
</ol>
<p>Bringing a deal to us? Complete the steps in our playbook and <a href="/jv">submit it for 24-hour review</a>.</p>

''' + faq_html(fa_agree, "Novation Agreement: Common Questions", anchor=True) + '''
''' + cta_box("Have a novation deal and want a second set of eyes on the setup? Submit it and our team will review it within 24 hours.",
              [("Submit a Deal to Dispo Desk", "/jv")]) + disclaimer()

PAGES.append(dict(
    file="novations/agreement.html", path="/novations/agreement",
    title="Real Estate Novation Agreement: What to Include (Checklist) | Dispo Desk",
    meta="A plain-English checklist of the clauses a real estate novation agreement should cover, from seller net and repairs to commissions, authority and unwind.",
    h1='What Goes in a <span class="text-gold">Real Estate Novation Agreement</span>',
    label="Novations",
    lead="An educational clause-by-clause checklist so you know what to ask your attorney before anything is signed.",
    dek=DEK + "<strong>Checklist, not a template</strong>",
    crumbs=[("Home", "/"), ("Novations", "/novations"), ("Novation Agreement", "/novations/agreement")],
    schema="Article", faqs=fa_agree, active="novations", body=body))

# ====================================================================== 4. VS WHOLESALE
fa_vs = [
    ("Which exit makes the most money?",
     'It depends on the house, the seller and your capital. Novation often leaves more room on a house that can be sold at retail, wholesale is faster and needs no capital, and wholetail can pay the most per deal but needs cash and carries market risk. Run all three in the <a href="/calculators">calculators</a> before you choose.'),
    ("Is a novation just a wholesale with extra steps?",
     'No. A wholesale assignment transfers a buyer&rsquo;s contract rights to a cash buyer, while a novation markets the seller&rsquo;s house to retail buyers under a disclosed structure and the investor never takes title. The sale is to a different type of buyer at a different price, on a different timeline.'),
    ("What does a seller give up by choosing a novation over a cash offer?",
     'Speed and certainty. The seller may net more, but the sale depends on a retail buyer, and the price and closing date are not guaranteed. If certainty matters most to the seller, a cash offer may be the better option.'),
    ("When is subject-to better than any of these?",
     'When the seller has a low-rate loan and tight equity, so no exit leaves a real spread. Taking over payments on the existing loan can work where a cash purchase or a novation does not. Start with our <a href="/subject-to-explained">subject-to explanation</a>, and note the risks, including the due-on-sale clause.'),
    ("Do all three exits have licensing and disclosure rules?",
     'Yes, and they differ by state. Assignments, marketing a contract and representing a seller are each regulated in different ways. Check the <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> and ask a local attorney.'),
    ("Can I switch exits after I am under contract?",
     'Sometimes. It depends on how your contract is written. A purchase agreement with the right language lets you pursue an assignment, a novation or a purchase of your own, while a poorly drafted one can lock you into a single path. Plan for flexibility before you sign.'),
]

body = '''
<p>The same house can be a wholesale, a novation or a wholetail, and the difference in the seller&rsquo;s check and your profit can be tens of thousands of dollars. <strong>Novation vs wholesale vs wholetail</strong> is really a question about condition, equity, timeline, retail demand and your capital. This guide defines each exit, compares them side by side, and runs one hypothetical house through all three.</p>
''' + toc([("defs", "Definitions"), ("table", "Side-by-side comparison"), ("example", "One hypothetical house, three exits"),
          ("pick", "How to pick"), ("creative", "When creative finance is better"), ("guide", "Quick decision guide"), ("faq", "FAQ")]) + '''
<h2 id="defs">What each exit means</h2>
<h3>Wholesale</h3>
<p>You put the property under contract and assign that contract (or double close) to a cash buyer for a fee. You usually do not take title or fund repairs. It is fast and capital-light, and state rules on marketing and assigning contracts apply.</p>
<h3>Novation</h3>
<p>You agree a net price with the seller, and the property is marketed on the open market through a licensed agent, often after agreed repairs. The investor does not take title. The investor group earns the spread after costs, and the structure is disclosed to everyone. Our <a href="/novations">novation guide</a> covers the mechanics.</p>
<h3>Wholetail</h3>
<p>You buy the property, make light cosmetic updates like paint, flooring, cleaning and landscaping, and sell it to a retail buyer without a full renovation. You carry the purchase, the repairs and the holding costs yourself.</p>

<h2 id="table">Side-by-side comparison</h2>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th></th><th>Wholesale</th><th>Novation</th><th>Wholetail</th></tr></thead>
<tbody>
<tr><td><strong>Who is the buyer</strong></td><td>Cash investor</td><td>Retail buyer (financed or cash)</td><td>Retail buyer</td></tr>
<tr><td><strong>Typical price to seller</strong></td><td>Lowest of the three</td><td>Often higher than a cash offer, not guaranteed</td><td>Mid-range, paid at closing</td></tr>
<tr><td><strong>Speed</strong></td><td>Fastest, often a few weeks</td><td>Slower, depends on a retail sale; plan on 60 to 90 days</td><td>Moderate: buy, prep, list, sell</td></tr>
<tr><td><strong>Capital needed</strong></td><td>Little to none</td><td>Little to none from the acquisition partner; repairs may be funded by the investor group</td><td>High: purchase, repairs and carrying costs</td></tr>
<tr><td><strong>Who pays what</strong></td><td>Buyer pays purchase price and your fee</td><td>Costs come from sale proceeds per the agreements</td><td>You pay everything up front and recoup at sale</td></tr>
<tr><td><strong>Main risk</strong></td><td>Deal fails if the buyer backs out</td><td>Market and price risk; the seller waits</td><td>Market, repair and holding risk on your own money</td></tr>
<tr><td><strong>Effort</strong></td><td>Low to moderate</td><td>Moderate: agent, repairs, showings</td><td>High: you run the project</td></tr>
<tr><td><strong>Licensing and disclosure (general)</strong></td><td>Assignment and marketing rules vary by state</td><td>Listing by a licensed agent; interest disclosed; state rules apply</td><td>Buyer-and-seller rules; seller disclosures on resale</td></tr>
</tbody></table></div>
<p>Wholesale is best for homes that need significant work, with enough discount for both you and the end buyer. Novation fits sellers who want more than a deep-discount cash offer and have time to wait for a retail sale. Wholetail fits homes in solid shape that need cosmetic updates in a strong market.</p>

<h2 id="example">One hypothetical house, three exits</h2>
<p><strong>Illustrative only. These are made-up numbers, not a real deal, and real results vary with the market, repairs, timing and contracts.</strong> Assume a house that would sell for about $300,000 fully repaired, needs about $20,000 of repairs to get there and could sell for about $270,000 with only light cosmetic work.</p>
<h3>Exit 1: Wholesale</h3>
<ul>
<li>Contract with the seller: $190,000.</li>
<li>Assigned to a cash buyer for $205,000.</li>
<li>Your assignment fee: $205,000 &minus; $190,000 = <strong>$15,000</strong>.</li>
<li>Seller receives $190,000 (before their payoffs and closing costs). Timeline: often a few weeks.</li>
</ul>
<h3>Exit 2: Novation (50/50 creative JV)</h3>
<ul>
<li>Agreed seller net: $215,000. Retail sale price after repairs: $300,000.</li>
<li>Commissions at 5%: $15,000. Closing costs: $4,000. Repairs: $20,000. Marketing and holding: $5,000.</li>
<li>Profit pool: $300,000 &minus; $215,000 = $85,000; minus $15,000 = $70,000; minus $4,000 = $66,000; minus $20,000 = $46,000; minus $5,000 = <strong>$41,000</strong>.</li>
<li>50/50 JV split: <strong>$20,500</strong> to you and $20,500 to Dispo Desk. Seller receives $215,000, which is $25,000 more than in the wholesale case.</li>
<li>Timeline: plan on 60 to 90 days or more, and the result depends on the final sale price.</li>
</ul>
<h3>Exit 3: Wholetail</h3>
<ul>
<li>You buy for $200,000, with $3,000 of buying costs and $10,000 of cosmetic work. Cash out the door before listing: $213,000.</li>
<li>Holding costs (taxes, insurance, utilities, interest) of $6,000. Sale price: $270,000. Commission at 5%: $13,500. Seller-side closing costs: $4,000.</li>
<li>Total costs: $200,000 + $3,000 + $10,000 + $6,000 + $13,500 + $4,000 = $236,500.</li>
<li>Gross profit: $270,000 &minus; $236,500 = <strong>$33,500</strong>, before income taxes, and all of it yours. It also required $213,000 of your capital and carried the full risk of a market change.</li>
</ul>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th>Exit</th><th>Seller receives</th><th>Your gross</th><th>Capital you need</th><th>Speed</th></tr></thead>
<tbody>
<tr><td>Wholesale</td><td>$190,000</td><td>$15,000</td><td>Minimal</td><td>Fastest</td></tr>
<tr><td>Novation</td><td>$215,000</td><td>$20,500 (half of $41,000)</td><td>Minimal on your side</td><td>Slowest to cash out</td></tr>
<tr><td>Wholetail</td><td>$200,000</td><td>$33,500 (all yours)</td><td>About $213,000 plus carry</td><td>Moderate</td></tr>
</tbody></table></div>
<p>The lesson is not that one exit wins. It is that the seller, the buyer pool and your balance sheet decide which exit fits. If the retail market softens by $15,000, the novation and wholetail results shrink while the wholesale fee is already locked.</p>

<h2 id="risk">What the example leaves out</h2>
<p>Any single example hides the things that move real results. A wholesale fee depends on a buyer actually closing. A novation depends on how the retail market responds during the listing period, on the repair budget holding, and on a price reduction not being needed. A wholetail depends on your financing costs and your ability to sell before holding costs pile up. Rerun each exit with a pessimistic case (a lower sale price, higher repairs, a longer hold) and only move forward if the deal still works. If you need help with the repair side, our <a href="/house-flipping-profit-roi-wholesaler-underwriting">flip profit and ROI underwriting guide</a> covers the math.</p>
<h2 id="pick">How to pick the right exit</h2>
<ul>
<li><strong>Condition.</strong> Heavy rehab points to wholesale. Light to moderate work with a financeable result points to novation. Mostly cosmetic work points to wholetail.</li>
<li><strong>Equity and spread.</strong> If there is plenty of margin between what the seller wants and a conservative retail value, novation and wholetail get interesting. Thin margin favors wholesale or a creative structure.</li>
<li><strong>Seller timeline.</strong> A seller who needs a closing in days needs a cash exit. A seller who can wait 60 to 90 days has more options.</li>
<li><strong>Retail market strength.</strong> Strong demand rewards the retail exits. Slow markets favor the speed of wholesale.</li>
<li><strong>Your capital and risk appetite.</strong> If you do not want to put money into a deal, wholesale and novation JV are the available exits. Wholetail needs your own funds.</li>
</ul>
<p>Our guide to <a href="/how-to-select-the-right-exit-for-your-deal">selecting the right exit for your deal</a> goes deeper on this, and the <a href="/how-to-calculate-arv">ARV guide</a> helps with the value side.</p>

<h2 id="creative">When creative finance (subject-to) is better</h2>
<p>Sometimes none of the three leaves enough money, usually because the seller has a very low interest rate and little equity. Cash buyers cannot see the spread, and a retail sale after costs leaves nothing. In those cases taking the property subject to the existing mortgage can create value that the other exits cannot. It carries real risks, including the due-on-sale clause and the need for clear agreements, so learn it properly in <a href="/subject-to-explained">subject-to explained</a>. We treat creative structures, including subject-to and wholetail, as 50/50 JV deals.</p>

<h2 id="guide">Quick decision guide</h2>
<ul class="article-checklist">
<li>Heavy rehab, big discount: wholesale.</li>
<li>Seller wants top dollar and has time: novation.</li>
<li>Light repairs, strong retail market, and you have the capital: wholetail.</li>
<li>Low-rate loan, tight equity: consider subject-to or another creative structure.</li>
<li>Not sure: run the <a href="/calculators">calculators</a> and submit the deal.</li>
</ul>
<p>Looking at the novation path specifically? See how it works for <a href="/novations/for-wholesalers">wholesalers</a> and how the <a href="/jv/splits">JV splits</a> are structured.</p>

''' + faq_html(fa_vs, "Exit Strategy Questions", anchor=True) + '''
''' + cta_box("Have a deal and not sure which exit fits? Submit it. We review within 24 hours and help you pick the strongest path.",
              [("Submit a Deal to Dispo Desk", "/jv"), ("Open the Calculators", "/calculators")]) + disclaimer("All dollar figures on this page are hypothetical and for illustration only.")

PAGES.append(dict(
    file="novations/vs-wholesale.html", path="/novations/vs-wholesale",
    title="Novation vs Wholesale vs Wholetail: Which Exit Nets More? | Dispo Desk",
    meta="Compare novation, wholesale and wholetail side by side with a hypothetical example run three ways, plus how to pick the right exit for each deal.",
    h1='Novation vs Wholesale <span class="text-gold">vs Wholetail</span>',
    label="Exit Strategy",
    lead="Same house, three exits. See how price, speed, capital and risk change, and how to choose.",
    dek=DEK + "<strong>Hypothetical examples, results vary</strong>",
    crumbs=[("Home", "/"), ("Novations", "/novations"), ("Novation vs Wholesale vs Wholetail", "/novations/vs-wholesale")],
    schema="Article", faqs=fa_vs, active="novations", body=body))

# ====================================================================== 5. COMMISSION & MLS
fa_comm = [
    ("Who pays the agent on a novation?",
     'Compensation is set in the listing agreement and is normally paid at closing from the sale proceeds. Neither the seller nor the investor should be surprised by the amount, because it should be in writing before the home is listed.'),
    ("Is a novation the same as a net listing?",
     'No. In a net listing the agent&rsquo;s pay is whatever is left above a number the seller names. On a novation, the seller&rsquo;s net is a fixed price in the agreement, the list price is set from the agent&rsquo;s CMA, and the agent&rsquo;s commission is stated in the listing agreement. Many states restrict net listings, so get your broker&rsquo;s view.'),
    ("What changed with buyer-agent compensation after the NAR settlement?",
     'Generally, offers of compensation to buyer brokers can no longer be advertised in the MLS, and buyer-broker agreements are required in writing before touring a home. How this plays out depends on your MLS, brokerage policy and state, so follow your managing broker&rsquo;s guidance.'),
    ("Do I have to disclose the investor on the MLS listing?",
     'Many MLSs and brokerages require some disclosure when the listing party has a contractual or equitable interest instead of title. The wording and location vary, so ask your managing broker for the local rule and follow it. When in doubt, disclose clearly.'),
    ("Will repairs raise my commission?",
     'They might. Repairs can support a higher list price, and a commission based on a percentage moves with the price. That is conditional on the market and on the home actually selling, so do not treat it as a promise.'),
]

body = '''
<p>Commission is the first question every agent asks about a novation, and it deserves a clear answer. In short, <strong>realtor commissions on a novation</strong> come from the sale proceeds at closing under a signed listing agreement, and the home is listed on the MLS by a licensed agent like any other listing. The details are where deals go right or wrong, so this page walks through them.</p>
''' + toc([("source", "Where commission comes from"), ("nar", "Listing-side and buyer-side compensation"), ("disclose", "What must be disclosed"),
          ("agreement", "Listing agreement mechanics"), ("repairs", "Repairs, list price and commission"),
          ("example", "Settlement-style example"), ("checklist", "Commission protection checklist"), ("broker", "Questions for your managing broker"), ("faq", "FAQ")]) + '''
<h2 id="source">Where commission comes from on a novation</h2>
<p>The seller owns the home until closing and signs the listing agreement (or gives properly documented authority to someone who does). When a retail buyer closes, the title company or attorney pays the agent&rsquo;s compensation out of the proceeds, as shown on the settlement statement. The seller then receives the agreed net, and what remains covers repairs, other costs and the investor group&rsquo;s profit.</p>
<p>Three clarifications keep things clean:</p>
<ul>
<li><strong>The seller&rsquo;s net is a number, not a leftover.</strong> The agreed net is set in the agreement before the home is listed.</li>
<li><strong>The list price comes from the agent&rsquo;s CMA.</strong> The agent recommends a price based on comps and condition. This is not a net listing, where an agent keeps whatever is above a number.</li>
<li><strong>The investor does not replace the agent.</strong> A licensed agent is needed to list and sell. See <a href="/novations/for-realtors">novations for realtors</a> for the whole agent-side picture.</li>
</ul>

<h2 id="nar">Listing-side and buyer-side compensation after the 2024 NAR settlement</h2>
<p>Stated generally: since the 2024 NAR settlement changes, offers of compensation to buyer brokers cannot be advertised in the MLS, and buyer-broker agreements are required in writing before a buyer tours a home. Compensation is negotiable, and the listing agreement is where the seller and the listing brokerage set the listing-side amount and decide whether the seller will offer anything toward the buyer&rsquo;s broker, outside the MLS.</p>
<p>What that means on a novation:</p>
<ul>
<li>Listing-side compensation goes in the listing agreement.</li>
<li>Whether the seller side will offer buyer-side compensation, and how, should be decided and documented before the home is marketed, because it changes the net to the group.</li>
<li>Details depend on your MLS, your brokerage&rsquo;s policies and state law. Defer to your local MLS rules and your managing broker, and ask for current guidance in writing.</li>
</ul>

<h2 id="disclose">What must be disclosed on the listing and to buyers</h2>
<p>The investor&rsquo;s contractual interest is a material fact in this structure. Plan to disclose it clearly at every stage:</p>
<ul>
<li><strong>On the MLS.</strong> Many MLSs require a disclosure when the party arranging the sale holds an equitable or contractual interest instead of title. Use your MLS&rsquo;s required language and fields.</li>
<li><strong>To the seller.</strong> In plain language, in writing, before the listing is signed.</li>
<li><strong>To buyers and buyer agents.</strong> In the contract and addenda, in line with your state&rsquo;s rules.</li>
<li><strong>In the agent&rsquo;s own agency disclosures.</strong> Anything your state or brokerage requires about interests held by the agent or related parties.</li>
</ul>
<p>The seller still provides the usual property disclosures required in the state. The novation does not change that.</p>

<h2 id="agreement">Listing agreement mechanics</h2>
<p>A few points deserve extra care:</p>
<h3>Who signs</h3>
<p>The seller signs the listing agreement unless a notarized attorney-in-fact document gives someone else the authority. Our playbook keeps that authority as its own separate notarized document, signed by an authorized individual, never an LLC. Your broker should be comfortable with that authority before you list.</p>
<h3>What the agent should insist on in writing</h3>
<ul>
<li>The compensation amount, who owes it and when it is paid.</li>
<li>The term of the listing and what happens if it expires.</li>
<li>Who can approve price changes and how that decision is made.</li>
<li>What happens if the novation agreement ends or is cancelled while the listing is active.</li>
<li>Protection period terms, if any, and how they apply.</li>
<li>That the agent&rsquo;s broker has approved the file.</li>
</ul>
<p>For clause-by-clause coverage of the other paperwork, use the <a href="/novations/agreement">novation agreement checklist</a>.</p>

<h2 id="repairs">How repairs can affect list price and commission</h2>
<p>On repair novations, agreed repairs may help a home appeal to more buyers and may support a higher list price. Commission based on a percentage can move with the price, so a repaired house may carry a higher commission than the same house sold as is. That depends on the market, the actual repairs and the actual sale, and nobody can promise it. Hypothetically: a $20,000 increase in sale price at a 2.5% listing-side rate adds $500 of listing-side compensation, and at a combined 5% adds $1,000. The bigger value to many agents is the listing itself, since it may not have existed without the repairs.</p>

<h2 id="example">Settlement-style example</h2>
<p><strong>Example (hypothetical numbers, not a real transaction).</strong> Retail sale at $300,000 on a repair novation with a 2.5% listing-side and a 2.5% buyer-side compensation, set by agreement.</p>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th>Settlement line</th><th>Amount</th></tr></thead>
<tbody>
<tr><td>Contract sale price</td><td>$300,000</td></tr>
<tr><td>Listing brokerage compensation (2.5%)</td><td>&minus;$7,500</td></tr>
<tr><td>Buyer broker compensation (2.5%)</td><td>&minus;$7,500</td></tr>
<tr><td>Seller-side closing costs (title, escrow, transfer)</td><td>&minus;$4,000</td></tr>
<tr><td><strong>Net proceeds available for distribution</strong></td><td><strong>$281,000</strong></td></tr>
<tr><td>Agreed seller net (paid first, includes the seller&rsquo;s payoffs)</td><td>&minus;$215,000</td></tr>
<tr><td>Reimbursement of agreed repairs</td><td>&minus;$20,000</td></tr>
<tr><td>Marketing and holding costs</td><td>&minus;$5,000</td></tr>
<tr><td><strong>Remaining profit pool, split per the JV agreement</strong></td><td><strong>$41,000</strong></td></tr>
</tbody></table></div>
<p>Math check: 2.5% of $300,000 is $7,500, so commissions total $15,000. $300,000 &minus; $15,000 &minus; $4,000 = $281,000. $281,000 &minus; $215,000 = $66,000; minus $20,000 = $46,000; minus $5,000 = $41,000. The agent&rsquo;s compensation comes off the top, before the investor group sees a dollar. Real settlement statements vary by state and contract.</p>

<h2 id="checklist">Commission protection checklist for agents</h2>
<ul class="article-checklist">
<li>Signed listing agreement with compensation stated.</li>
<li>Buyer-side compensation approach decided and written down.</li>
<li>Your broker has reviewed the file and the investor&rsquo;s role.</li>
<li>Investor interest disclosed on the listing and to the seller in writing.</li>
<li>Closing instructions with the title company or attorney list your brokerage as a payee.</li>
<li>Price-reduction authority and approval process are written down.</li>
<li>The agreement says what happens to the listing if the novation ends early.</li>
<li>Repair scope, funding and timeline are agreed before work starts.</li>
</ul>

<h2 id="broker">Questions to ask your managing broker</h2>
<ul>
<li>Does our MLS require a specific disclosure when the listing party has a contractual interest?</li>
<li>Does our brokerage allow listings where an investor has an interest, and what documents do you need?</li>
<li>How should buyer-broker compensation be handled under our current policy?</li>
<li>Do we have any restrictions on listings involving an attorney-in-fact?</li>
<li>What are our rules on compensation to unlicensed parties, and do any apply here?</li>
<li>Who reviews the file before the home goes live?</li>
</ul>
<p>Start with the agent overview on <a href="/novations/for-realtors">novations for realtors</a>, read the <a href="/how-to-jv-a-novation">How to JV a Novation</a> playbook, and see the <a href="/novations">novation hub</a> for the rest. Agents who want to work with us can join the <a href="/realtors">Realtor Network</a>.</p>

''' + faq_html(fa_comm, "Commission and MLS Questions", anchor=True) + '''
''' + cta_box("Want to list novation opportunities in your market? Tell us where you work, or submit a deal if you are an investor.",
              [("Join the Realtor Network", "/realtors"), ("Submit a Deal to Dispo Desk", "/jv")]) + disclaimer("Commission figures on this page are hypothetical. Compensation is negotiable and set in your signed agreements.")

PAGES.append(dict(
    file="novations/realtor-commission-and-mls.html", path="/novations/realtor-commission-and-mls",
    title="Novation Realtor Commissions & MLS Listing Rules Explained | Dispo Desk",
    meta="How realtor commission, listing agreements, MLS disclosure and buyer-side compensation work on a novation, with a hypothetical settlement example.",
    h1='How Realtor Commissions and MLS Listings <span class="text-gold">Work on a Novation</span>',
    label="Novations",
    lead="Where the commission comes from, what to disclose, and what an agent should get in writing before listing.",
    dek=DEK + "<strong>For agents, brokers and investors</strong>",
    crumbs=[("Home", "/"), ("Novations", "/novations"), ("Realtor Commissions and MLS", "/novations/realtor-commission-and-mls")],
    schema="Article", faqs=fa_comm, active="novations", body=body))
