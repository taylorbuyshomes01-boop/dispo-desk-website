"""JV Dispo Partner cluster pages: /jv/how-it-works, /jv/splits, /jv/agreement, /jv/faq."""
from lib import cards, faq_html, callout, toc, cta_box, disclaimer

CRUMB_JV = ("JV Dispo Partner", "/jv")
SUBMIT = ("Submit Your Deal", "/jv")


def _cta(lead):
    return cta_box(lead, [SUBMIT, ("Run the JV Split Calculator", "/resources/jv-split-calculator")])


# =====================================================================
# 1. HOW IT WORKS
# =====================================================================
HOW_FAQS = [
    ("What should I have ready before I open the JV form?",
     "Have the signed purchase agreement, the property address, the seller&rsquo;s contact details, your contract price and estimated fee, your ARV and CMV, a few comps, photos if you have them, and a short note on why the seller is selling. "
     "The <a href=\"/resources/deal-submission-checklist\">deal submission checklist</a> walks through each item so the form takes minutes, not an afternoon."),
    ("Who talks to the seller once the deal is submitted?",
     "That is settled in your JV agreement, not left to chance. The rule of thumb is one voice to the seller so nobody gets mixed messages. Most partners stay the main contact for the seller relationship while we run buyers, marketing and closing; novations add a realtor and a transaction coordinator into the loop."),
    ("Can Dispo Desk change the exit I picked on the form?",
     "We can recommend a different exit after our review, for example a novation instead of a deep-discount cash assignment, but nothing changes without your agreement. The exit you choose and the structure we sign are documented before marketing starts."),
    ("Do I get paid at closing or after?",
     "Payout follows the signed JV agreement and the settlement statement. When the deal closes and funds disburse, the profit is divided as written. Timing for any specific deal depends on the title company or attorney and on how the agreement is drafted."),
    ("What if my buyer or seller backs out mid-process?",
     "Deals fall apart sometimes. If a buyer falls through we go back to the buyer network and the other offers; if a seller backs out, your contract and state law control what happens next. This is why the JV agreement covers default and unwind terms. See <a href=\"/jv/agreement\">what goes in a wholesale JV agreement</a>."),
]

HOW_BODY = (
    "<p>A JV dispo deal is a simple trade: you bring a property under contract, and we bring the buyers, the marketing, the structure and the closing process. "
    "This page goes one level deeper than the summary on our <a href=\"/jv\">JV dispo partner page</a>. It follows a single deal from the moment you prepare your submission to the moment the closing wire lands, so you know what to expect, what we need from you, and where deals tend to slow down.</p>"
    + toc([
        ("prep", "Step 1: Prepare before you submit"),
        ("form", "Step 2: The five-step submission form"),
        ("review", "Step 3: Our 24-hour review"),
        ("exit", "Step 4: Choosing the exit"),
        ("agreement", "Step 5: The JV agreement"),
        ("marketing", "Step 6: Marketing to the buyer network"),
        ("buyer", "Step 7: Buyer selection and proof of funds"),
        ("closing", "Step 8: Assignment or retail path, title and closing"),
        ("payout", "Step 9: Payout"),
        ("who", "Who does what"),
        ("timeline", "Honest timeline expectations"),
        ("slow", "What slows deals down"),
        ("faq", "FAQ"),
    ])
    + """
<h2 id="prep">Step 1: Prepare Before You Submit</h2>
<p>Most delays start before the form is opened. A little prep up front means we can evaluate your deal in a single pass instead of going back and forth for three days.</p>
<ul>
<li><strong>A valid, signed contract with the seller.</strong> Confirm the seller is the owner of record and that every required signer has signed. If you are unsure about assignment language or licensing rules in the property&rsquo;s state, check the <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> and your attorney first.</li>
<li><strong>Your numbers.</strong> Contract price, your target fee, the backend asking price, ARV and CMV. If you have not worked the ARV yet, use the <a href="/how-to-calculate-arv">ARV guide</a> and the free <a href="/calculators">calculators</a>.</li>
<li><strong>Comps and photos.</strong> Three comparable sales you trust and a link to photos. Weak or missing comps are the number one reason a review turns into a question list.</li>
<li><strong>The seller&rsquo;s story.</strong> Why they are selling, how fast they need to move, what they are asking, and what the house really needs. You are the only person who has talked to the seller, so this is your edge.</li>
</ul>
<p>The <a href="/resources/deal-submission-checklist">deal submission checklist</a> puts all of this on one page.</p>

<h2 id="form">Step 2: The Five-Step Submission Form</h2>
<p>The form on the <a href="/jv">JV page</a> is split into five steps so it never feels like one giant wall of fields. Here is what each step asks for and why we ask.</p>
<h3>Step 1 of 5: Your contact info and rep pick</h3>
<p>Your name, email, phone and an optional business or LLC name, plus the rep you want to work with: Taylor Ford, Moe S, Kevin Stevens or Dispo Joe. Picking a rep means your deal lands with someone you chose, and you have one person to text with questions instead of a general inbox.</p>
<h3>Step 2 of 5: Property and exit type</h3>
<p>The address, city, state, asset type and the exit you have in mind. Location tells us which buyers, agents and compliance rules apply. The asset type (single family, small or large multifamily, land, commercial, mobile home or RV park) tells us which buyers to reach. The exit you pick is a starting point; we confirm it in review.</p>
<h3>Step 3 of 5: Seller info and financials</h3>
<p>Seller name (so we can verify ownership), any seller LLC, seller contact details, and your numbers: contract price, estimated wholesale fee, backend asking price, ARV and CMV. These figures are how we judge whether the spread supports a split between us and a profitable result for the end buyer.</p>
<h3>Step 4 of 5: STAMP seller intelligence</h3>
<p>STAMP stands for the seller&rsquo;s Situation, Timeline, Asking price, Motivation and Property condition. We use it to understand how flexible the seller is and how quickly the deal has to move. A motivated seller with a firm deadline is sold differently than a seller with time and a high ask. This step also collects property details such as bedrooms, baths, living space, year built, lot size, systems condition and rehab notes, plus occupancy and access.</p>
<h3>Step 5 of 5: Documents and final details</h3>
<p>Comp links, your uploaded purchase agreement and, for novations, the separate Attorney in Fact document, the close of escrow date, a photo link, and your answer to the question that matters most: why is this a deal? A short, honest write-up here moves your file up the stack because it tells us what you see that we might miss.</p>
""" + callout("<p><strong>Tip:</strong> Uploads are optional on the form, but a signed contract speeds review. You can also email paperwork to dispo@lschomeinvestments.org or text 470-942-2958 if a file will not upload.</p>") + """

<h2 id="review">Step 3: Our 24-Hour Review</h2>
<p>A team member reviews every submission and reaches out within 24 hours. This is not a rubber stamp. The feedback typically covers:</p>
<ul>
<li>Whether the numbers support a deal for the end buyer, based on the comps, condition and your contract price.</li>
<li>Which exit looks strongest: cash assignment, novation, wholetail or a creative structure.</li>
<li>Gaps in the file, such as missing comps, unclear condition or paperwork we still need.</li>
<li>Any pricing or terms conversation you may need to have with the seller before we market.</li>
<li>Which split applies, based on the exit and whether you work with us exclusively. See <a href="/jv/splits">JV splits explained</a>.</li>
</ul>
<p>Sometimes the honest answer is that a deal does not work at the current price. We would rather tell you in 24 hours than let it sit.</p>

<h2 id="exit">Step 4: Choosing the Exit</h2>
<p>The exit decides the timeline, the paperwork and the split, so we settle it early.</p>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th scope="col">Exit</th><th scope="col">Best when</th><th scope="col">How it moves</th></tr></thead>
<tbody>
<tr><th scope="row">Cash assignment</th><td>Deep spread, a property cash buyers will take as-is</td><td>We sell your contract to a cash buyer; shortest path to closing</td></tr>
<tr><th scope="row">Novation</th><td>Seller needs more than a deep-discount price and has runway</td><td>Realtor-led retail sale with a disclosed arrangement; longer, usually higher payout potential. See <a href="/novations">novations</a></td></tr>
<tr><th scope="row">Wholetail</th><td>Solid home needing light cosmetic work</td><td>Light work, then a retail buyer</td></tr>
<tr><th scope="row">Creative finance</th><td>Existing financing or seller-finance terms are the asset</td><td>Subject-to, wraps, seller financing; more structuring and documents</td></tr>
</tbody></table></div>
<p>Not sure which fits? Our guide to <a href="/how-to-select-the-right-exit-for-your-deal">selecting the right exit</a> and the <a href="/novations/vs-wholesale">novation vs. wholesale comparison</a> explain the tradeoffs.</p>

<h2 id="agreement">Step 5: The JV Agreement</h2>
<p>Before marketing starts, we put the deal in writing. The JV agreement names the property, the structure (50/50 non-exclusive, 60/40 exclusive or 50/50 creative), each side&rsquo;s role, how the profit is calculated and when it is paid. It is the document both of us rely on if anything gets complicated. Read the breakdown of <a href="/jv/agreement">what goes in a wholesale JV agreement</a> and grab the <a href="/resources/jv-agreement-template">JV agreement template checklist</a> to compare against any draft you are handed.</p>
<p>For novations, the paperwork is heavier: the Attorney in Fact is its own separate document, digital and notarized, and the novation agreement and any affidavit of interest follow after acceptance. The full set is laid out in <a href="/how-to-jv-a-novation">how to JV a novation</a>.</p>

<h2 id="marketing">Step 6: Marketing to the Buyer Network</h2>
<p>Once the agreement is signed, we package the deal and put it in front of our nationwide buyer network. A good package includes the photos, the numbers and a clear story, which is why your submission notes matter. Buyers send questions, we answer them, and we coordinate access and showings with you. If you want to understand what a strong package looks like, read <a href="/how-to-package-a-deal-for-cash-buyers">how to package a deal for cash buyers</a>.</p>
<p>On novations, marketing runs through the listing: a novation-friendly realtor, MLS exposure and scheduled buyer showcase days, rather than a blast to cash buyers alone.</p>

<h2 id="buyer">Step 7: Buyer Selection and Proof of Funds</h2>
<p>Offers are not equal. We look at price, but also at proof of funds, closing timeline, earnest money and how cleanly the buyer has closed before. A slightly lower offer from a buyer who can verifiably close in two weeks can beat a higher offer from a buyer who cannot show funds. We review options with you, confirm the winning buyer and verify funds before anything is signed.</p>

<h2 id="closing">Step 8: Assignment or Retail Path, Then Title and Closing</h2>
<p>On a cash assignment, the buyer signs the assignment and the file goes to title or the closing attorney with a deposit in place. On a novation or wholetail, the sale runs through the retail path: listing, offers, buyer contract and then closing. In both cases our transaction coordination team keeps the file moving with title, the buyer and the seller. State requirements differ, so closing may be handled by a title company or an attorney depending on where the property sits. Check <a href="/state-wholesale-regulations-2026">the state regulations guide</a> and talk to a local attorney about your state.</p>

<h2 id="payout">Step 9: Payout</h2>
<p>The settlement statement is the source of truth. When the deal closes, the profit is divided the way your signed JV agreement says, after whatever costs the agreement lists come off first. We do not invent extra fee rules after the fact. If you want to see how the math works on different structures before you submit, run your numbers in the <a href="/resources/jv-split-calculator">JV split calculator</a> or read the worked examples on <a href="/jv/splits">the splits page</a>.</p>

<h2 id="who">Who Does What</h2>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th scope="col">Task</th><th scope="col">You (acquisition partner)</th><th scope="col">Dispo Desk</th></tr></thead>
<tbody>
<tr><th scope="row">Find and contract the seller</th><td>Yes</td><td>Advises on terms if asked</td></tr>
<tr><th scope="row">Accurate deal information and valid contract</th><td>Yes</td><td>Reviews and flags gaps</td></tr>
<tr><th scope="row">Submit the deal and documents</th><td>Yes</td><td>Reviews within 24 hours</td></tr>
<tr><th scope="row">Recommend the best exit</th><td>Shares seller context</td><td>Yes</td></tr>
<tr><th scope="row">Sign the JV agreement</th><td>Yes</td><td>Yes</td></tr>
<tr><th scope="row">Package and market the deal</th><td>Provides photos and access</td><td>Yes</td></tr>
<tr><th scope="row">Qualify buyers and verify proof of funds</th><td>Weighs in on offers</td><td>Yes</td></tr>
<tr><th scope="row">Seller communication</th><td>Usually lead, per agreement</td><td>Supports; one voice to the seller</td></tr>
<tr><th scope="row">Title, TC and closing coordination</th><td>Responds quickly to requests</td><td>Yes, with our TC partner</td></tr>
<tr><th scope="row">Get paid per the signed agreement</th><td>Receives your share</td><td>Receives its share</td></tr>
</tbody></table></div>

<h2 id="timeline">Honest Timeline Expectations</h2>
<p>We do not promise timelines because we do not control the seller, the buyer, title or the lender. What we can tell you is the general shape of each path:</p>
<ul>
<li><strong>Cash assignments</strong> are generally the quickest because the buyer is already funded and the deal does not need a retail sale.</li>
<li><strong>Novations and wholetail</strong> take longer. They involve a listing, repairs or prep, showings, offers and a retail buyer who may need financing. Plan on a longer runway and go in with a seller who has time. The playbook describes typical runway of 60 to 90 days as a planning assumption, not a guarantee.</li>
<li><strong>Creative finance</strong> depends on documents, lender and title review and the seller&rsquo;s comfort with the structure.</li>
</ul>
<p>Your contract&rsquo;s closing date matters. If the seller is only giving you two weeks, tell us at submission so we can be honest about whether a longer-runway exit is realistic.</p>

<h2 id="slow">What Slows Deals Down</h2>
<ul>
<li><strong>Weak numbers.</strong> A contract price too close to value leaves no room for the end buyer, and the deal sits.</li>
<li><strong>Missing or inconsistent paperwork.</strong> Unsigned pages, wrong entity names, or an Attorney in Fact that is not a standalone document.</li>
<li><strong>Seller surprises.</strong> A second owner, a lien nobody mentioned, or a tenant in the house.</li>
<li><strong>Slow responses.</strong> Questions that take days to answer lose buyer momentum.</li>
<li><strong>Unrealistic expectations on price.</strong> Holding out for a retail-level price on a cash-buyer exit.</li>
<li><strong>Access problems.</strong> A property no one can get into delays buyer inspections.</li>
</ul>
<p>Most of these are fixable up front. A tight submission and quick replies are the cheapest way to speed your own deal.</p>

<h2 id="related">Where to Go Next</h2>
""" + cards([
        ("JV splits explained", "50/50, 60/40 and creative splits with worked hypothetical math.", "/jv/splits"),
        ("JV agreement guide", "What belongs in a wholesale JV agreement and how it protects you.", "/jv/agreement"),
        ("JV dispo FAQ", "More than a dozen answers on pay, process and paperwork.", "/jv/faq"),
        ("JV split calculator", "Model your payout before you submit.", "/resources/jv-split-calculator"),
        ("Free calculators", "MAO, assignment fee and novation numbers.", "/calculators"),
        ("How to JV a novation", "The novation partner playbook.", "/how-to-jv-a-novation"),
    ]) + "\n" + faq_html(HOW_FAQS).replace("<h2>", '<h2 id="faq">', 1) + "\n"
    + _cta("Have a deal under contract? Submit it at /jv and a team member will review it and respond within 24 hours.")
    + disclaimer("Timelines described are general planning assumptions, not guarantees.")
)

# =====================================================================
# 2. SPLITS
# =====================================================================
SPLIT_FAQS = [
    ("Can I switch from non-exclusive to exclusive later?",
     "Exclusivity is a commitment about where you send your dispo flow, so it is set in the signed agreement. If you start non-exclusive and want to move to 60/40, talk to your rep. Any change is written down; we do not change splits on a deal already in progress."),
    ("Does the split apply to my gross assignment fee or my net profit?",
     "The split applies to the profit pool as defined in your signed JV agreement. We do not hide a separate formula here, because the agreement governs. Read it before signing and ask your rep to walk you through the definition if anything is unclear."),
    ("Why are creative deals always 50/50 even if I am exclusive?",
     "Novations, subject-to, creative finance and wholetail take more structuring, more coordination and a longer execution window, with more of our team&rsquo;s time on each file. That is why creative deals sit at 50/50 for everyone. Read how <a href=\"/novations/vs-wholesale\">novation compares with wholesale</a>."),
    ("What does exclusive actually require me to do?",
     "It means your dispo flow for the covered deals runs through Dispo Desk instead of being shopped to other dispo partners at the same time. The exact scope, such as which deals and for how long, is in the agreement. In return you get priority review and the 60% share on cash deals."),
    ("Is the split ever negotiable?",
     "The public structures are 50/50 non-exclusive, 60/40 exclusive and 50/50 creative. Those are what we publish and apply. If your situation is unusual, talk to your rep before you submit, and get any change in writing."),
]

SPLITS_BODY = (
    "<p>The first question most wholesalers ask a dispo partner is simple: what do I actually take home? "
    "Our JV dispo splits are public and easy to compare: <strong>50/50 non-exclusive</strong>, <strong>60/40 exclusive</strong> and <strong>50/50 on creative deals</strong>. "
    "This page explains each one, shows worked examples with the math, helps you pick the right structure for how you work and points out the split mistakes that cost wholesalers real money. For the summary, see the <a href=\"/jv\">JV dispo partner page</a>.</p>"
    + callout("<p><strong>All dollar figures on this page are hypothetical.</strong> They are illustrations of arithmetic, not results from real deals, and not a promise of any payout. What is split and which costs come off first are defined by your signed JV agreement.</p>")
    + toc([
        ("structures", "The three public structures"),
        ("pool", "What is the profit pool?"),
        ("compare", "Comparison table"),
        ("examples", "Worked examples"),
        ("breakeven", "When does 60/40 beat 50/50?"),
        ("exclusive", "What exclusive means in practice"),
        ("choose", "How to choose"),
        ("mistakes", "Common split mistakes"),
        ("faq", "FAQ"),
    ])
    + """
<h2 id="structures">The Three Public Structures</h2>
<h3>50/50 non-exclusive: cash deals and wholesale assignments</h3>
<p>You get 50% and Dispo Desk gets 50%. There is no commitment. You can bring us a deal and keep working with other dispo partners and your own buyers. This is the right starting point if you want to see how we work before committing.</p>
<h3>60/40 exclusive: you commit your dispo flow to us</h3>
<p>You get 60% and Dispo Desk gets 40%. In exchange for committing your dispo flow to Dispo Desk, you earn a bigger share on cash deals and priority review. This is built for wholesalers who have a steady stream of contracts and want one dependable disposition team.</p>
<h3>50/50 on all creative deals</h3>
<p>Novations, creative finance, subject-to and wholetail deals split 50/50. These deals take deeper structuring, more paperwork, more coordination with realtors and title, and more of our team&rsquo;s time on each file. The creative split applies whether you are exclusive or not. See <a href="/novations">our novations hub</a> and <a href="/how-to-jv-a-novation">how to JV a novation</a> for how those deals run.</p>

<h2 id="pool">What Is the Profit Pool?</h2>
<p>The profit pool is the amount that gets divided between you and us. It is defined in the signed JV agreement, and we want that to be clear: the agreement controls, not a blog post and not a verbal conversation. On a simple cash assignment, the pool is usually the spread between your contract price and the buyer&rsquo;s price, the assignment fee. On a novation, the pool usually sits after the retail sale price is reduced by the seller&rsquo;s agreed net, commissions, closing costs and any agreed repair costs. Which costs come off first, and who approves them, should be spelled out in writing. See <a href="/jv/agreement">what goes in a JV agreement</a>.</p>

<h2 id="compare">Comparison Table</h2>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th scope="col">Feature</th><th scope="col">Non-exclusive</th><th scope="col">Exclusive</th><th scope="col">Creative</th></tr></thead>
<tbody>
<tr><th scope="row">Your share</th><td>50%</td><td>60%</td><td>50%</td></tr>
<tr><th scope="row">Dispo Desk share</th><td>50%</td><td>40%</td><td>50%</td></tr>
<tr><th scope="row">Applies to</th><td>Cash deals, assignments</td><td>Cash deals, assignments</td><td>Novations, creative finance, sub-to, wholetail</td></tr>
<tr><th scope="row">Commitment</th><td>None</td><td>Dispo flow runs through Dispo Desk</td><td>Per deal</td></tr>
<tr><th scope="row">Priority review</th><td>Standard 24-hour review</td><td>Priority review</td><td>Standard 24-hour review</td></tr>
<tr><th scope="row">Other dispo partners</th><td>Allowed</td><td>Per agreement</td><td>Per deal</td></tr>
</tbody></table></div>

<h2 id="examples">Worked Examples (Hypothetical Numbers)</h2>
<h3>Example A: Small spread, cash assignment</h3>
<p>Hypothetical: contract price with the seller is $100,000 and the cash buyer pays $110,000. The spread is $10,000.</p>
<ul>
<li>50/50 non-exclusive: you receive $5,000, Dispo Desk receives $5,000.</li>
<li>60/40 exclusive: you receive $6,000, Dispo Desk receives $4,000.</li>
<li>Difference to you: $6,000 &minus; $5,000 = <strong>$1,000</strong>.</li>
</ul>
<h3>Example B: Larger spread, cash assignment</h3>
<p>Hypothetical: contract price is $120,000 and the cash buyer pays $150,000. The spread is $30,000.</p>
<ul>
<li>50/50 non-exclusive: you receive $15,000, Dispo Desk receives $15,000.</li>
<li>60/40 exclusive: you receive $18,000, Dispo Desk receives $12,000.</li>
<li>Difference to you: $18,000 &minus; $15,000 = <strong>$3,000</strong>.</li>
</ul>
<p>Notice the pattern: the exclusive split always adds 10% of the spread to your side. That is $1,000 on a $10,000 spread and $3,000 on a $30,000 spread. The bigger the deal, the bigger the exclusive premium.</p>
<h3>Example C: Novation at 50/50, with costs taken off first</h3>
<p>Hypothetical, and assuming the JV agreement takes these costs off first: the seller&rsquo;s agreed net is $210,000. The home sells at retail for $280,000. Assume commissions and closing costs are 8% of the sale price, which is $22,400, and agreed repairs are $12,000.</p>
<ul>
<li>$280,000 &minus; $210,000 = $70,000</li>
<li>$70,000 &minus; $22,400 = $47,600</li>
<li>$47,600 &minus; $12,000 = <strong>$35,600 profit pool</strong></li>
<li>At 50/50, you receive $17,800 and Dispo Desk receives $17,800.</li>
</ul>
<p>If the home sells for less, or repairs run over, the pool shrinks. Say the repairs come in at $18,000 instead: the pool becomes $47,600 &minus; $18,000 = $29,600, and each side receives $14,800. That is why the agreement should require written approval for expense changes. Compare novation and cash exits in <a href="/novations/vs-wholesale">novation vs. wholesale</a>, and for deeper creative-deal math see <a href="/how-to-select-the-right-exit-for-your-deal">how to select the right exit</a>.</p>
<p>You can plug in your own numbers in the <a href="/resources/jv-split-calculator">JV split calculator</a>.</p>

<h2 id="breakeven">When Does 60/40 Beat 50/50?</h2>
<p>On any single deal we both work, 60/40 pays you more than 50/50, by exactly 10% of the spread. The real question is what you give up by going exclusive: the ability to send some deals elsewhere. Here is simple arithmetic, not a promise, using a hypothetical $20,000 spread per deal.</p>
<ul>
<li>Non-exclusive: $20,000 &times; 50% = $10,000 per deal to you.</li>
<li>Exclusive: $20,000 &times; 60% = $12,000 per deal to you. That is $2,000 more per deal, or 20% more than the non-exclusive payout.</li>
</ul>
<p>Now suppose you have 5 deals in a year. Exclusive: 5 &times; $12,000 = $60,000 to you, all through Dispo Desk. Non-exclusive alternative: you send 3 deals to us at $10,000 each ($30,000) and you place the other 2 elsewhere. To match $60,000, those 2 other deals would need to net you $30,000 combined, which is <strong>$15,000 each</strong>. If you can reliably net more than $15,000 per deal on the ones you would send elsewhere, non-exclusive wins. If you cannot, exclusive wins.</p>
<p>Rule of thumb: exclusive tends to make sense when most of your cash deals would come to us anyway, when your volume is steady and when you value one team handling every deal. If your deal flow is occasional or you have your own strong buyers list, non-exclusive keeps your options open. Your numbers will differ, so run the comparison with your own spreads.</p>

<h2 id="exclusive">What &ldquo;Exclusive&rdquo; Means in Practice</h2>
<ul>
<li>You commit your cash dispo flow to Dispo Desk instead of shopping the same deals to other dispo partners.</li>
<li>You get priority review on submissions.</li>
<li>You earn 60% on the covered cash deals.</li>
<li>The scope and length of the commitment are written in the agreement, which also states what happens to deals already in progress.</li>
</ul>
<p>Exclusive does not mean you cannot sell your own deals directly to your own buyers if the agreement allows it. Read the scope carefully and ask for it in plain language.</p>

<h2 id="choose">How to Choose</h2>
<ol>
<li><strong>New to us, or testing the relationship?</strong> Start 50/50 non-exclusive.</li>
<li><strong>Consistent volume of cash deals, and you want a single dispo team?</strong> Look hard at 60/40 exclusive.</li>
<li><strong>Seller needs more than a cash discount, or the structure is creative?</strong> Creative deals are 50/50 either way. Pick the best exit first: <a href="/how-to-select-the-right-exit-for-your-deal">exit selection guide</a>.</li>
<li><strong>Not sure?</strong> Submit the deal at <a href="/jv">/jv</a> and ask your rep. The review covers both the exit and the split.</li>
</ol>

<h2 id="mistakes">Common Split Mistakes</h2>
<ul>
<li><strong>Comparing percentages and ignoring the pool.</strong> 60% of a small, loaded pool can be less than 50% of a clean one. Always ask how the pool is defined.</li>
<li><strong>Assuming costs are zero.</strong> Commissions, closing costs, repairs and carrying costs reduce creative-deal profit. Plan with conservative numbers.</li>
<li><strong>Verbal splits.</strong> If it is not in the signed agreement, it is not the deal.</li>
<li><strong>Going exclusive without the volume.</strong> The 60% only helps if you actually send us deals.</li>
<li><strong>Ignoring a tight spread.</strong> A great split on a $3,000 spread is still $3,000. Find the deal first; the split cannot fix a weak one.</li>
<li><strong>Not budgeting your own costs.</strong> Marketing, earnest money and your own time are costs the split does not cover. Check the <a href="/calculators">calculators</a> for your true margin.</li>
</ul>

<h2 id="more">Related Resources</h2>
""" + cards([
        ("JV split calculator", "Net payout at 50/50, 60/40 and creative splits.", "/resources/jv-split-calculator"),
        ("How the JV process works", "From contract upload to closing wire.", "/jv/how-it-works"),
        ("JV agreement guide", "What the signed document should cover.", "/jv/agreement"),
        ("JV dispo FAQ", "Answers on splits, pay and paperwork.", "/jv/faq"),
    ]) + "\n" + faq_html(SPLIT_FAQS).replace("<h2>", '<h2 id="faq">', 1) + "\n"
    + _cta("Ready to see which split fits your deal? Submit it at /jv and your rep will review it within 24 hours.")
    + disclaimer("All figures are hypothetical examples.")
)

# =====================================================================
# 3. AGREEMENT
# =====================================================================
AGREE_FAQS = [
    ("Should I sign a JV agreement before or after I submit a deal?",
     "You can submit a deal for review before anything is signed, since the review is how we decide whether and how to work together. The JV agreement should be signed before we market the property or take on any role in the deal."),
    ("Can I use my own JV agreement instead of yours?",
     "You can discuss it. Many wholesalers bring a standard form. What matters is that the document is written, complete and reviewed by a real estate attorney. The <a href=\"/resources/jv-agreement-template\">JV agreement template checklist</a> shows which clauses to compare."),
    ("Does a JV agreement make me or my partner a licensed broker?",
     "No agreement can change a licensing requirement. Whether brokering or marketing a contract requires a license depends on the state and the facts. Dispo Desk does not claim to be a licensed brokerage. Talk to an attorney where the property sits, and read the <a href=\"/state-wholesale-regulations-2026\">state regulations guide</a>."),
    ("What happens to the agreement if the deal does not close?",
     "That should be spelled out under default and unwind terms: who covers any expenses, how earnest money is handled and whether either side can walk away. If nothing closes, there is typically no profit to divide, so cost allocation must be clear before marketing begins."),
    ("Do novation deals need a different agreement?",
     "Yes, they involve more documents: the JV agreement, a standalone Attorney in Fact, the novation agreement and often an affidavit of interest. Read <a href=\"/novations/agreement\">the novation agreement guide</a> for the list."),
]

AGREEMENT_BODY = (
    "<p>A wholesale JV agreement is the document that turns a handshake into a deal you can rely on. "
    "If you are bringing a contract to a dispo partner, the agreement is the main thing that protects you as the acquisition partner: the one who found the seller and put the property under contract. "
    "This page explains what a solid wholesale JV agreement should contain, the specific protections to look for, what you owe in return and the questions to ask before you sign with anyone, including us. "
    "Start with our <a href=\"/jv/how-it-works\">JV process walkthrough</a> if you want the full path from submission to payout.</p>"
    + callout("<p><strong>Educational only.</strong> This is a general overview, not legal advice and not a form to sign. Have a real estate attorney licensed where the property sits review any JV agreement before you sign it.</p>")
    + toc([
        ("why", "Why a written agreement matters"),
        ("clauses", "What to include"),
        ("protect", "How it protects the acquisition partner"),
        ("owe", "What you owe as the wholesaler"),
        ("questions", "Questions to ask any dispo partner"),
        ("redflags", "Red flags"),
        ("novation", "Novation and creative deals"),
        ("faq", "FAQ"),
    ])
    + """
<h2 id="why">Why a Written Agreement Matters</h2>
<p>JV deals get disputed in the same few places: who is allowed to talk to the seller, what counts as profit, when the money moves and what happens if a deal changes after the buyer is found. A written agreement answers those questions while everyone is still friendly. A verbal split is only as strong as everyone&rsquo;s memory a few months later.</p>

<h2 id="clauses">What to Include in a Wholesale JV Agreement</h2>
<h3>1. Parties, property and contract</h3>
<p>Names of both parties, the property address, the purchase contract being disposed and its price and closing date. If the underlying contract changes, the agreement should say how that is handled.</p>
<h3>2. Split and profit pool definition</h3>
<p>The split (for example 50/50 non-exclusive, 60/40 exclusive or 50/50 creative) and, more importantly, a plain definition of the profit being split. It should say what is included, which costs come off first and who approves them. See the worked math on <a href="/jv/splits">JV splits</a>.</p>
<h3>3. Roles and responsibilities</h3>
<p>What each party does: you deliver accurate information and the contract; the dispo partner markets, qualifies buyers and coordinates closing. Spell out who handles the seller, buyer, title and any realtor.</p>
<h3>4. Seller communication</h3>
<p>Who controls contact with the seller, and whether the dispo partner may contact the seller directly. Our standard practice is one voice to the seller so nobody gets conflicting messages.</p>
<h3>5. Non-circumvention</h3>
<p>The dispo partner agrees not to go around you to the seller or the buyer to make a side deal. This is the single most important protection for the wholesaler, and it should cover both the current deal and the property for a stated period.</p>
<h3>6. Payout timing and the settlement statement</h3>
<p>Payment from the settlement statement at closing, with who is paid directly by title, in what order and how quickly. The settlement statement should be the source of truth for the final numbers.</p>
<h3>7. Assignment, earnest money and deposits</h3>
<p>How earnest money moves, who is responsible if a buyer defaults, and what happens to any deposit. On assignment deals, how the assignment document is handled and signed.</p>
<h3>8. Authority and attorney-in-fact limits</h3>
<p>If the partner needs authority to sign for you, as in a novation, it should be limited to the specific deal, in writing, and signed as its own document. On novations the Attorney in Fact is a standalone, notarized document, not buried in another agreement, and an LLC should not be named as the attorney-in-fact. See <a href="/how-to-jv-a-novation">how to JV a novation</a>.</p>
<h3>9. Confidentiality</h3>
<p>Your seller leads, buyer lists and deal details stay private. Neither side uses the other&rsquo;s information outside the deal.</p>
<h3>10. No side deals</h3>
<p>No separate arrangements with the seller, buyer, agent or title that change the economics without written consent from both sides.</p>
<h3>11. Written approval for expenses and price changes</h3>
<p>Any expense above an agreed level, and any change to price or terms, needs written approval. This protects the profit pool from surprises.</p>
<h3>12. Record keeping and updates</h3>
<p>The dispo partner keeps records and gives you regular updates on activity, offers and expenses, and gives you access to the settlement statement at closing.</p>
<h3>13. Default and unwind</h3>
<p>What happens if the buyer defaults, the seller backs out, the contract expires or either party stops performing. Who bears expenses and how the deal is unwound should be clear.</p>
<h3>14. Dispute resolution</h3>
<p>How disagreements are handled: written notice, good-faith discussion, then mediation or another method, and which state&rsquo;s law governs. Have an attorney review the chosen method.</p>

<h2 id="protect">How the Agreement Protects the Acquisition Partner</h2>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th scope="col">Risk to you</th><th scope="col">Clause that addresses it</th></tr></thead>
<tbody>
<tr><td>Partner goes around you to the seller or buyer</td><td>Non-circumvention</td></tr>
<tr><td>Disagreement about what counts as profit</td><td>Split and profit-pool definition</td></tr>
<tr><td>Delayed or reduced payment</td><td>Payout timing, settlement statement as the source of truth</td></tr>
<tr><td>Seller gets mixed messages or contacted without you</td><td>Seller communication control</td></tr>
<tr><td>Someone signs for you beyond the deal</td><td>Limited authority and attorney-in-fact terms</td></tr>
<tr><td>Costs pile up without your approval</td><td>Written approval for expenses and price changes</td></tr>
<tr><td>Your leads and buyer data get reused</td><td>Confidentiality and no side deals</td></tr>
<tr><td>Deal collapses and nobody knows who owes what</td><td>Default and unwind</td></tr>
</tbody></table></div>

<h2 id="owe">What You Owe as the Wholesaler</h2>
<p>Protection runs both ways. A fair agreement also expects you to:</p>
<ul>
<li><strong>Provide accurate deal information.</strong> Numbers, condition, liens, occupancy and the seller&rsquo;s situation, stated honestly.</li>
<li><strong>Hold a valid, signed contract</strong> with the owner of record and any required co-signers.</li>
<li><strong>Comply with licensing and disclosure rules</strong> in the property&rsquo;s state. Rules differ widely, so read the <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> and check with an attorney.</li>
<li><strong>Not interfere with the buyer</strong> or conduct side negotiations that bypass the partnership.</li>
<li><strong>Respond promptly</strong> to document and access requests so the deal does not stall.</li>
</ul>
<p>If you are unsure how to present a deal accurately, the <a href="/resources/deal-submission-checklist">deal submission checklist</a> is a good place to start.</p>

<h2 id="questions">Questions to Ask Any Dispo Partner Before Signing</h2>
<ol>
<li>Is everything in writing, and may I have it reviewed by my attorney first?</li>
<li>How exactly is the profit pool defined, and which costs come off first?</li>
<li>When and how am I paid, and do I see the settlement statement?</li>
<li>Who talks to the seller and the buyer?</li>
<li>Is there a non-circumvention clause, and how long does it last?</li>
<li>What authority will you hold on my behalf, and for how long?</li>
<li>What expenses can be incurred without my written approval?</li>
<li>What happens if the deal does not close?</li>
<li>How will you update me during the deal?</li>
</ol>

<h2 id="redflags">Red Flags</h2>
<ul>
<li><strong>Vague splits</strong> such as &ldquo;we will work it out at closing.&rdquo;</li>
<li><strong>Upfront fees</strong> charged before any buyer is found or any service is delivered.</li>
<li><strong>No written agreement</strong>, or pressure to start marketing before one is signed.</li>
<li><strong>Broad power of attorney</strong> that goes beyond the deal.</li>
<li><strong>No access to the settlement statement.</strong></li>
<li><strong>Refusing attorney review.</strong></li>
</ul>

<h2 id="novation">Novation and Creative Deals</h2>
<p>Novations add documents: the JV agreement is signed first, then a standalone digital and notarized Attorney in Fact, the novation agreement and, if needed, a notarized affidavit of interest. The seller&rsquo;s written consent is central, and a novation is a disclosed principal transaction, not a net listing. Read <a href="/novations/agreement">the novation agreement guide</a> and <a href="/how-to-jv-a-novation">how to JV a novation</a> for the full list, and compare with the <a href="/resources/jv-agreement-template">JV agreement template and checklist</a>.</p>

<h2 id="next">Related</h2>
""" + cards([
        ("JV agreement template", "Clause checklist and downloadable template to compare drafts.", "/resources/jv-agreement-template"),
        ("Novation agreement guide", "The documents a novation requires.", "/novations/agreement"),
        ("JV splits explained", "Worked math for each structure.", "/jv/splits"),
        ("State wholesale regulations", "Licensing and disclosure rules by state.", "/state-wholesale-regulations-2026"),
    ]) + "\n" + faq_html(AGREE_FAQS).replace("<h2>", '<h2 id="faq">', 1) + "\n"
    + _cta("Want to see how we structure a JV before you commit? Submit your deal at /jv or use the template checklist to review any agreement.")
    + disclaimer("This page is a general overview and not a form agreement.")
)

# =====================================================================
# 4. FAQ
# =====================================================================
G_START = [
    ("Who can partner with Dispo Desk on a JV?",
     "Wholesalers, acquisition reps, investors and agents who put properties under contract and want help selling them. New and experienced wholesalers are both welcome. The best way to find out whether your deal fits is to <a href=\"/jv\">submit it for review</a>. See also <a href=\"/jv/how-it-works\">how the process works</a>."),
    ("Do I need a company or LLC to submit a deal?",
     "No. The business or LLC name field on the form is optional. What matters is that the contract with the seller is valid and signed by the right parties. Check your state&rsquo;s requirements with an attorney."),
    ("Can new wholesalers submit their first deal?",
     "Yes. A first deal is welcome as long as it is under a valid contract with real numbers behind it. Use the <a href=\"/resources/deal-submission-checklist\">deal submission checklist</a> and the <a href=\"/calculators\">calculators</a> to prepare."),
    ("Which states do you work in?",
     "We run a nationwide JV network across all 50 states. Rules about wholesaling, licensing and disclosures differ by state, so read the <a href=\"/state-wholesale-regulations-2026\">state wholesale regulations guide</a> and speak with an attorney where the property sits."),
    ("How do I choose which rep to work with?",
     "The form lets you pick Taylor Ford, Moe S, Kevin Stevens or Dispo Joe. If you have no preference, pick anyone; the deal gets reviewed within 24 hours either way."),
    ("What should my numbers look like before I submit?",
     "The deal has to leave room for the end buyer and for both of us. On a cash assignment that means a contract price comfortably below what a cash buyer will pay for the property in its current condition, with a spread worth splitting. Work your ARV and CMV conservatively, back them with three comps you trust, and run the figures through the <a href=\"/calculators\">calculators</a> first. If the spread is thin, say so in your submission; an honest thin deal gets a faster, more useful answer than an optimistic one."),
]
G_SPLIT = [
    ("What exactly is the profit pool?",
     "It is the amount that gets divided, and it is defined in your signed JV agreement. On a cash assignment it is usually the assignment spread; on a novation it is what remains after the sale price covers the seller&rsquo;s agreed net and the agreed costs. Learn more on <a href=\"/jv/splits\">the splits page</a>."),
    ("Is 60/40 always better than 50/50?",
     "On the same deal, 60/40 pays you more by 10% of the spread. But 60/40 requires exclusivity, so it only helps if you would send us the deals anyway. The <a href=\"/jv/splits\">splits page</a> includes a breakeven example, and the <a href=\"/resources/jv-split-calculator\">calculator</a> lets you test your own numbers."),
    ("Are creative deals ever 60/40?",
     "No. Novations, creative finance, subject-to and wholetail are 50/50 because they take deeper structuring and more execution time."),
    ("Do I pay anything upfront?",
     "Our public JV structure is a profit split, and the terms are written in the JV agreement before work starts. Be careful with any dispo partner who asks for money before delivering a buyer; see the red flags in our <a href=\"/jv/agreement\">JV agreement guide</a>."),
    ("When do I actually get paid?",
     "From the settlement statement at closing, as defined in your agreement. The timing for each deal depends on title or the closing attorney."),
    ("Can I see how a split works out before I submit?",
     "Yes. The <a href=\"/resources/jv-split-calculator\">JV split calculator</a> shows net payout at 50/50 non-exclusive, 60/40 exclusive and 50/50 creative on any numbers you enter. Treat the output as arithmetic, not a promise, because the profit pool and any costs that come off first are defined in your signed agreement."),
]
G_PROCESS = [
    ("How long does the whole process take?",
     "No honest timeline can be guaranteed. Cash assignments are usually the fastest; novations, wholetail and creative deals take longer because they involve a retail sale, repairs or more documents. Details are on <a href=\"/jv/how-it-works\">the process page</a>."),
    ("What happens after the 24-hour review?",
     "Your rep tells you whether the deal fits, which exit makes sense and what is missing. If we move forward, we sign the JV agreement, then package and market the property."),
    ("Who handles buyers, showings and negotiations?",
     "We run the buyer network, qualify offers and verify proof of funds. You provide access and context. Seller communication is handled according to your agreement, with one voice to the seller."),
    ("What if I have a tight closing deadline on my contract?",
     "Tell us at submission. If the deadline is short, a cash assignment may be the only realistic route, and we will say so rather than push an exit that needs more time."),
    ("What if the seller changes their mind or the numbers change?",
     "Tell your rep right away. If the seller wants a different price, the contract may need to be amended, and the JV agreement should require written approval for price or expense changes. We would rather re-run the numbers with you than find out at the closing table. Deals that no longer work can be unwound under the default terms of the agreement."),
    ("What do you need from me while the deal is being marketed?",
     "Fast answers and access. Buyers ask about condition, occupancy, access and timeline, and every day a question sits unanswered costs momentum. Keep your phone on, send updated photos if anything changes and loop us in on any seller conversation that affects price or timing."),
]
G_EXITS = [
    ("What is the difference between a cash assignment and a novation?",
     "A cash assignment sells your contract to a buyer, usually with a faster close. A novation is a realtor-led retail sale with the seller&rsquo;s written consent and a longer runway. Compare in <a href=\"/novations/vs-wholesale\">novation vs. wholesale</a> or read the <a href=\"/novations\">novations hub</a>."),
    ("Do you take subject-to, wraps and seller finance deals?",
     "Yes, creative finance deals are part of what we do, at the 50/50 creative split. Start with <a href=\"/subject-to-explained\">subject-to explained</a> and then submit the deal."),
    ("Can you help me choose the best exit?",
     "That is part of the review. We look at the numbers, condition, seller motivation and timeline and recommend the strongest exit. Our <a href=\"/how-to-select-the-right-exit-for-your-deal\">exit selection guide</a> shows how we think about it."),
    ("Do you take mobile homes, land or multifamily?",
     "Yes, in addition to single family, we work small and large multifamily, land, commercial and mobile home or RV park assets. See <a href=\"/mobile-homes-on-rented-land\">mobile homes on rented land</a> for one niche."),
    ("Why would I choose a novation instead of a cash assignment?",
     "A novation can make sense when the seller needs more than a deep-discount cash price and has the time for a retail sale, so the property is marketed through a realtor at a higher price. It takes longer and involves more paperwork, and results depend on the sale price and costs. Walk through the tradeoffs in <a href=\"/novations/vs-wholesale\">novation vs. wholesale</a> and see the <a href=\"/novations/faq\">novation FAQ</a>."),
]
G_PAPER = [
    ("Do I need a signed contract before I submit?",
     "A signed purchase agreement speeds up the review and is expected before marketing. You can start the form and upload it, or email it to dispo@lschomeinvestments.org."),
    ("What is the Attorney in Fact and when is it required?",
     "On novations, the Attorney in Fact is its own separate document, digital and notarized, that authorizes the Dispo team or JV partner to sign for the transaction. No LLC should be named as the attorney-in-fact. See <a href=\"/how-to-jv-a-novation\">how to JV a novation</a>."),
    ("Does a JV agreement protect me from being cut out?",
     "A good one includes non-circumvention and no-side-deals clauses. Read <a href=\"/jv/agreement\">what goes in a wholesale JV agreement</a> and compare with the <a href=\"/resources/jv-agreement-template\">template checklist</a>."),
    ("Is wholesaling legal in my state?",
     "It depends on the state and how the deal is structured. Some states have disclosure, licensing or advertising rules. Dispo Desk does not give legal advice and is not a licensed brokerage; check the <a href=\"/state-wholesale-regulations-2026\">state regulations guide</a> and talk to a local attorney."),
    ("What records should I keep for every JV deal?",
     "Keep the signed purchase agreement, the signed JV agreement, every amendment, the assignment or novation documents, your photos and comps, written approvals for any expense or price change, and the final settlement statement. Good records protect both sides if a question comes up later, and an attorney can tell you how long your state expects you to keep them."),
]

FAQ_ALL = G_START + G_SPLIT + G_PROCESS + G_EXITS + G_PAPER

FAQ_BODY = (
    "<p>Here are the questions wholesalers ask most often before they partner with a JV dispo team. They are grouped by topic, and every answer points to a deeper page when you want the detail. "
    "If you do not see your question, <a href=\"/jv\">submit your deal</a> or text 470-942-2958 and a team member will help. For a quick summary see the <a href=\"/jv\">JV dispo partner page</a>; for a step-by-step walkthrough see <a href=\"/jv/how-it-works\">how the process works</a>.</p>"
    + toc([
        ("start", "Getting started"),
        ("splits", "Splits and pay"),
        ("process", "Process and timing"),
        ("exits", "Deals and exits"),
        ("paper", "Paperwork and compliance"),
    ])
    + "\n" + faq_html(G_START, heading="Getting Started").replace("<h2>", '<h2 id="start">', 1)
    + "\n" + faq_html(G_SPLIT, heading="Splits and Pay").replace("<h2>", '<h2 id="splits">', 1)
    + "\n" + faq_html(G_PROCESS, heading="Process and Timing").replace("<h2>", '<h2 id="process">', 1)
    + "\n" + faq_html(G_EXITS, heading="Deals and Exits").replace("<h2>", '<h2 id="exits">', 1)
    + "\n" + faq_html(G_PAPER, heading="Paperwork and Compliance").replace("<h2>", '<h2 id="paper">', 1)
    + """
<h2>Still Have Questions?</h2>
<p>These pages go deeper on the most common topics:</p>
""" + cards([
        ("How the JV process works", "From contract upload to the closing wire.", "/jv/how-it-works"),
        ("JV splits explained", "Worked math for 50/50, 60/40 and creative deals.", "/jv/splits"),
        ("JV agreement guide", "Clauses and protections for the acquisition partner.", "/jv/agreement"),
        ("Free resources", "Checklists, scripts and guides.", "/resources"),
        ("Novation FAQ", "Answers about novations and creative exits.", "/novations/faq"),
        ("Free calculators", "Check your numbers before you submit.", "/calculators"),
    ]) + "\n"
    + _cta("Ready to put a deal in front of us? Submit it at /jv and a team member will respond within 24 hours.")
    + disclaimer()
)

PAGES = [
    {
        "file": "jv/how-it-works.html", "path": "/jv/how-it-works",
        "title": "How JV Dispo Works: Contract Upload to Closing Wire | Dispo Desk",
        "meta": "See how our JV dispo process works, from prep and the 5-step deal form through 24-hour review, buyer selection, closing and payout. Who does what, and honest timelines.",
        "h1": "How Our JV Dispo Process Works: <span class=\"text-gold\">From Contract to Closing Wire</span>",
        "label": "JV Dispo Partner",
        "lead": "A step-by-step look at what happens after you submit a deal, who does what and where deals slow down.",
        "dek": "By Dispo Joe &middot; Dispo Desk &middot; <strong>Educational overview; no guaranteed timelines</strong>",
        "crumbs": [("Home", "/"), CRUMB_JV, ("How It Works", "/jv/how-it-works")],
        "schema": "Service", "service_name": "JV Dispo Partner Process", "service_type": "Wholesale joint venture disposition",
        "faqs": HOW_FAQS, "active": "jv", "body": HOW_BODY,
    },
    {
        "file": "jv/splits.html", "path": "/jv/splits",
        "title": "JV Dispo Splits Explained: 50/50, 60/40 & Creative | Dispo Desk",
        "meta": "JV dispo splits explained: 50/50 non-exclusive, 60/40 exclusive and 50/50 creative, with worked hypothetical math, a breakeven example and a comparison table.",
        "h1": "JV Dispo Splits: <span class=\"text-gold\">50/50, 60/40 and Creative Deals Explained</span>",
        "label": "JV Dispo Partner",
        "lead": "Three public structures, worked dollar examples and how to pick the one that fits the way you work.",
        "dek": "By Dispo Joe &middot; Dispo Desk &middot; <strong>All dollar examples are hypothetical</strong>",
        "crumbs": [("Home", "/"), CRUMB_JV, ("Splits", "/jv/splits")],
        "schema": "Service", "service_name": "JV Dispo Splits", "service_type": "Wholesale joint venture disposition",
        "faqs": SPLIT_FAQS, "active": "jv", "body": SPLITS_BODY,
    },
    {
        "file": "jv/agreement.html", "path": "/jv/agreement",
        "title": "Wholesale JV Agreement: What to Include & Protections | Dispo Desk",
        "meta": "What goes in a wholesale JV agreement: non-circumvention, profit pool, payout, authority limits, default terms and questions to ask any dispo partner before signing.",
        "h1": "What Goes in a <span class=\"text-gold\">Wholesale JV Agreement</span>",
        "label": "JV Dispo Partner",
        "lead": "The clauses that protect the wholesaler who brought the deal, what you owe in return and the red flags to watch for.",
        "dek": "By Dispo Joe &middot; Dispo Desk &middot; <strong>Educational only; have an attorney review</strong>",
        "crumbs": [("Home", "/"), CRUMB_JV, ("JV Agreement", "/jv/agreement")],
        "schema": "Service", "service_name": "Wholesale JV Agreement Guidance", "service_type": "Wholesale joint venture disposition",
        "faqs": AGREE_FAQS, "active": "jv", "body": AGREEMENT_BODY,
    },
    {
        "file": "jv/faq.html", "path": "/jv/faq",
        "title": "JV Dispo Partner FAQ: Splits, Process & Requirements | Dispo Desk",
        "meta": "Answers to common JV dispo partner questions: who can submit, splits and pay, timing, exits like novations and creative finance, paperwork and compliance.",
        "h1": "JV Dispo Partner <span class=\"text-gold\">Frequently Asked Questions</span>",
        "label": "JV Dispo Partner",
        "lead": "Straight answers on splits, process, deals and paperwork, grouped by topic with links to the deeper guides.",
        "dek": "By Dispo Joe &middot; Dispo Desk &middot; <strong>Educational; not legal advice</strong>",
        "crumbs": [("Home", "/"), CRUMB_JV, ("FAQ", "/jv/faq")],
        "schema": "Service", "service_name": "JV Dispo Partner FAQ", "service_type": "Wholesale joint venture disposition",
        "faqs": FAQ_ALL, "active": "jv", "body": FAQ_BODY,
    },
]
