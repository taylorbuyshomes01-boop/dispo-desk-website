"""Resource tool pages: JV split calculator, checklists, JV agreement template, wholesale scripts."""
from lib import cards, faq_html, callout, toc, cta_box, disclaimer

CRUMB_HOME = ("Home", "/")
CRUMB_RES = ("Resources", "/resources")

# ---------------------------------------------------------------- 1. JV split calculator
CALC_FAQS = [
    ("Does this calculator give me a guaranteed payout?",
     "No. It is an illustration. The profit pool, the costs that come off first and the final payout are defined by the JV agreement you sign for the specific deal, "
     "and actual numbers depend on the real sale price and real costs. Treat the output as a planning estimate, then read the <a href=\"/jv/agreement\">JV agreement guide</a>."),
    ("Why do the two 50/50 cards show the same numbers?",
     "Because the split percentage is the same. What differs is the type of deal and the work involved. The cash 50/50 card is for cash assignments under the $10,000 minimum. "
     "The novation and Sub2 50/50 card covers novations and creative finance, where the end price is usually a retail or structured price and the cost list is longer."),
    ("What should I put in the deal costs field?",
     "Add up the costs that your JV agreement says come off before the split: for example closing costs, agreed repairs, commissions and marketing. "
     "If you are not sure which costs are included on a deal, ask your rep before you sign. The <a href=\"/jv/splits\">split breakdown</a> explains how we think about it."),
    ("What does it mean when the calculator says costs exceed the spread?",
     "It means the end-buyer or retail price minus your contract price does not cover the costs you entered, so there is no profit pool to divide. "
     "Revisit the numbers: a lower contract price, a higher resale price or smaller costs may be needed before the deal works for anyone."),
    ("Can I use the calculator before I submit a deal?",
     "Yes, that is the point. Run your numbers, then open the <a href=\"/jv\">JV form</a> when you are ready. For acquisition and assignment math beyond splits, use the free <a href=\"/calculators\">deal calculators</a>."),
]

CALC_BODY = '''
<p>Use this free JV split calculator to see what a wholesale deal could pay you under the three public Dispo Desk structures: 60/40 on cash assignments of $10,000 or more, 50/50 on cash deals under $10,000 and 50/50 on novations and Sub2. Enter your contract price, the expected end-buyer price and your deal costs, and the page shows the profit pool and each side&rsquo;s share as you type. Nothing you type is saved or sent anywhere.</p>

<div class="jv-calc" id="jv-calc">
  <div class="jv-calc-inputs">
    <div class="form-group">
      <label class="form-label" for="jv-contract">Your contract price with the seller ($)</label>
      <input class="form-input" type="text" inputmode="decimal" id="jv-contract" name="contract" placeholder="e.g. 90000" autocomplete="off">
    </div>
    <div class="form-group">
      <label class="form-label" for="jv-resale">End-buyer price or expected retail price ($)</label>
      <input class="form-input" type="text" inputmode="decimal" id="jv-resale" name="resale" placeholder="e.g. 120000" autocomplete="off">
    </div>
    <div class="form-group">
      <label class="form-label" for="jv-costs">Deal costs that come off first ($)</label>
      <input class="form-input" type="text" inputmode="decimal" id="jv-costs" name="costs" placeholder="closing, repairs, commissions, marketing" autocomplete="off">
    </div>
  </div>
  <p class="jv-calc-note">The profit pool and which costs come off first are set by your signed JV agreement. This tool assumes the pool is the end price minus your contract price minus the costs you enter. For cash deals, the $10,000 minimum is checked against the spread (end price minus your contract price).</p>
  <div class="cta-btns cta-btns-left">
    <button type="button" class="btn btn-outline" id="jv-calc-example">Load example (hypothetical numbers)</button>
    <button type="button" class="btn btn-outline" id="jv-calc-reset">Clear</button>
  </div>
  <p class="jv-calc-note" id="jv-calc-hint">The example fills in hypothetical numbers only: $90,000 contract, $120,000 end-buyer price and $4,000 in costs. They are not from a real deal.</p>
  <div aria-live="polite" aria-atomic="false" id="jv-calc-live">
    <p class="jv-calc-note" id="jv-calc-msg">Enter your contract price and the end-buyer price to see the split.</p>
    <div class="jv-calc-card"><div class="jv-calc-row"><span>Profit pool to split</span><strong id="jv-pool">$0</strong></div></div>
    <div class="jv-calc-results" id="jv-results">
      <div class="jv-calc-card" id="jv-calc-cash60-card">
        <h3>Cash assignment, $10,000+ (60/40)</h3>
        <p class="jv-calc-badge" id="jv-calc-cash60-badge"></p>
        <div class="jv-calc-row jv-calc-you"><span>You get (60%)</span><span id="jv-calc-cash60-you">$0</span></div>
        <div class="jv-calc-row"><span>Dispo Desk gets (40%)</span><span id="jv-calc-cash60-desk">$0</span></div>
      </div>
      <div class="jv-calc-card" id="jv-calc-cash50-card">
        <h3>Cash assignment, under $10,000 (50/50)</h3>
        <p class="jv-calc-badge" id="jv-calc-cash50-badge"></p>
        <div class="jv-calc-row jv-calc-you"><span>You get (50%)</span><span id="jv-calc-cash50-you">$0</span></div>
        <div class="jv-calc-row"><span>Dispo Desk gets (50%)</span><span id="jv-calc-cash50-desk">$0</span></div>
      </div>
      <div class="jv-calc-card" id="jv-calc-creative-card">
        <h3>Novation or Sub2 (50/50)</h3>
        <p class="jv-calc-badge" id="jv-calc-creative-badge"></p>
        <div class="jv-calc-row jv-calc-you"><span>You get (50%)</span><span id="jv-calc-creative-you">$0</span></div>
        <div class="jv-calc-row"><span>Dispo Desk gets (50%)</span><span id="jv-calc-creative-desk">$0</span></div>
      </div>
      <div class="jv-calc-card" id="jv-calc-wholetail-card">
        <h2>Wholetails</h2>
        <p class="jv-calc-badge">Equity or assignment to be discussed per deal.</p>
      </div>
    </div>
  </div>
  <p class="jv-calc-note">Illustration only. Not a quote, an offer or a guarantee. Actual payouts follow the signed JV agreement and the real closing statement.</p>
</div>

<h2 id="three-structures">The Three Public JV Structures</h2>
<p>Dispo Desk keeps its splits simple and public so you can plan before you ever submit a deal. Here is what each card in the calculator represents.</p>
<ul>
<li><strong>60/40 on cash assignments, $10,000 minimum.</strong> You take 60% and Dispo Desk takes 40% of the profit pool on cash deals and wholesale assignments with a deal size of $10,000 or more.</li>
<li><strong>50/50 on cash deals under $10,000.</strong> You and Dispo Desk each take half of the profit pool on smaller cash deals.</li>
<li><strong>50/50 on novations and Sub2.</strong> Novations and Sub2 (creative finance) deals split 50/50 whatever their size. These deals take deeper structuring, a longer timeline and hands-on execution, so the work is shared more evenly.</li>
<li><strong>Wholetails.</strong> Equity or assignment to be discussed per deal.</li>
</ul>
<p>The full explanation, including when each one fits, is on the <a href="/jv/splits">JV splits page</a>. If you are new to partnering on dispo, start with <a href="/jv/how-it-works">how the JV process works</a>.</p>

<h2 id="how-to-use">How to Use the Calculator</h2>
<p>Work through the three fields in order.</p>
<ol>
<li><strong>Contract price.</strong> Enter the price on your signed purchase agreement with the seller.</li>
<li><strong>End-buyer or retail price.</strong> For a cash assignment, use the price you expect a cash buyer to pay. For a novation or creative deal, use a conservative expected retail price. Aim low rather than high; a deal that works at a cautious number is a better deal.</li>
<li><strong>Deal costs.</strong> Add the costs that come off before the split, such as closing costs, repairs, commissions and marketing. One total is fine. If a cost is not covered by your JV agreement, leave it out and ask your rep.</li>
</ol>
<p>The calculator then subtracts your contract price and your costs from the end price. That remainder is the profit pool. Each card applies its percentage to the pool and shows <em>You get</em> and <em>Dispo Desk gets</em>. For a cash deal, the calculator checks the spread against the $10,000 minimum and marks the cash card that applies to your numbers. The novation and Sub2 card is always 50/50.</p>

<h2 id="reading-output">How to Read the Output</h2>
<p>Three things to check every time:</p>
<ul>
<li><strong>The pool is smaller than the spread.</strong> If you contract a house at $90,000 and the buyer pays $120,000, the spread is $30,000, but the pool is lower once costs come off. Many first-time wholesalers quote themselves the spread and are surprised by the check. Always plan around the pool.</li>
<li><strong>A shortfall message means the deal does not work as entered.</strong> If costs are larger than the spread, there is nothing to split. Rework the price, the costs or the exit.</li>
<li><strong>The final answer lives in the agreement.</strong> Your JV agreement decides what is in the pool and in what order costs are paid. See <a href="/jv/agreement">what goes in a wholesale JV agreement</a>, and use the <a href="/resources/jv-agreement-template">clause checklist</a> to prepare for the conversation.</li>
</ul>

<h2 id="worked-examples">Two Worked Examples (Hypothetical Numbers)</h2>
<p>These examples are for illustration only. They are not results from any real deal, and they do not promise any specific payout.</p>

<h3>Example 1: Cash assignment, $10,000 or more (60/40)</h3>
<p>Suppose you contract a house at $85,000 and a cash buyer agrees to $112,000. The spread is $112,000 &minus; $85,000 = $27,000. Assume $3,000 in costs that come off first. The profit pool is $27,000 &minus; $3,000 = <strong>$24,000</strong>.</p>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th scope="col">Structure</th><th scope="col">You get</th><th scope="col">Dispo Desk gets</th></tr></thead>
<tbody>
<tr><th scope="row">60/40 cash assignment</th><td>$14,400</td><td>$9,600</td></tr>
</tbody></table></div>
<p>The $27,000 spread clears the $10,000 minimum, so the 60/40 split applies to the $24,000 pool.</p>

<h3>Example 2: Cash assignment under $10,000 (50/50)</h3>
<p>Suppose you contract a house at $95,000 and a cash buyer agrees to $103,000. The spread is $8,000, which is under the $10,000 minimum. Assume $1,000 in costs. The profit pool is <strong>$7,000</strong>. At 50/50, you and Dispo Desk each receive <strong>$3,500</strong>.</p>

<h3>Example 3: Novation or Sub2, 50/50</h3>
<p>Suppose you contract a seller at $180,000 net to them, and a conservative retail price is $245,000. Assume $22,500 total for commissions, closing costs and agreed repairs. The profit pool is $245,000 &minus; $180,000 &minus; $22,500 = <strong>$42,500</strong>. At 50/50, you and Dispo Desk each receive <strong>$21,250</strong>.</p>
<p>Real novations carry more moving parts and more time than a cash assignment, and the final sale price can land above or below the estimate. Read <a href="/novations/for-wholesalers">novations for wholesalers</a> to see when this path beats a straight assignment.</p>

<h2 id="before-you-submit">Before You Submit a Deal</h2>
<p>Once your numbers make sense, gather your paperwork and open the <a href="/jv">JV submission form</a>. A team member reviews every submission within 24 hours. If you want to sanity check acquisition and assignment math first, the <a href="/calculators">free deal calculators</a> cover maximum allowable offer, assignment fee and novation scenarios, and the <a href="/resources/deal-submission-checklist">deal submission checklist</a> shows what to have ready.</p>
''' + faq_html(CALC_FAQS) + cta_box(
    "Ran your numbers and the deal still works? Submit it and a team member will respond within 24 hours.",
    [("Submit a Deal", "/jv"), ("More Calculators", "/calculators")]) + disclaimer()

# ---------------------------------------------------------------- 2. Deal submission checklist
SUB_FAQS = [
    ("Do I need every field filled in perfectly before I submit?",
     "No, but the more complete your submission, the faster your rep can give real feedback. Missing numbers and vague seller notes are the top reasons a review turns into a back-and-forth. "
     "If you are unsure about a number, say so and explain how you estimated it."),
    ("What if the purchase agreement is still being signed?",
     "Wait until it is fully signed by the seller if you can. A submitted deal without a signed contract is hard to evaluate and cannot be marketed. If a signature is pending, note that in the submission and tell your rep the expected date."),
    ("How is a novation submission different?",
     "A novation also needs the attorney-in-fact document, along with the purchase agreement. The attorney-in-fact is its own separate document, and it is typically digital and notarized. "
     "Review the details in <a href=\"/how-to-jv-a-novation\">how to JV a novation</a> before you submit."),
    ("Where do I submit once I am ready?",
     "Use the five-step form on the <a href=\"/jv\">JV page</a>. Your rep reviews the deal within 24 hours and reaches out with feedback on the numbers and the best exit."),
]

SUB_BODY = '''
<p>A wholesale deal submission checklist saves you from the slowest part of JV dispo: the back-and-forth when a deal arrives with missing numbers. This guide follows the five steps of the Dispo Desk <a href="/jv">JV submission form</a> so you can gather everything before you start. Print it, check things off and submit once.</p>
''' + toc([
    ("step-1", "Step 1: Contact info"), ("step-2", "Step 2: Property info"), ("step-3", "Step 3: Seller info"),
    ("step-4", "Step 4: Financials"), ("step-5", "Step 5: STAMP and documents"), ("slow", "What slows a deal down"),
    ("red-flags", "Red flags to fix first"), ("faq", "FAQs")]) + '''

<h2 id="step-1">Step 1: Contact Info</h2>
<p>This is the easy part, and it still matters. We need to know who the deal belongs to and how to reach you quickly.</p>
<ul class="article-checklist">
<li>Your full name, company name (if you operate under one) and best phone number</li>
<li>An email you check daily, because feedback and agreements come by email</li>
<li>The team member you want to work with (the form lets you pick a rep)</li>
<li>Your role on the deal: acquisitions partner, sole wholesaler or team member</li>
</ul>
<p><strong>Tip:</strong> list the phone number you actually answer. A review that needs a quick question answered will stall if the call goes nowhere.</p>

<h2 id="step-2">Step 2: Property Info</h2>
<p>Give us enough detail to pull comps and run the numbers without guessing.</p>
<ul class="article-checklist">
<li>Full property address, including city, state and zip</li>
<li>Bedrooms, bathrooms, living space, year built and lot size</li>
<li>Condition by system: plumbing, electrical, HVAC, foundation and roof</li>
<li>Rehab notes with each repair item named, not just &ldquo;needs work&rdquo;</li>
<li>Occupancy (vacant, owner-occupied, tenant) and how buyers will access the home</li>
<li>Comparable sales links (we ask for Zillow links), ideally the three to five best comps</li>
<li>Photos, and a walkthrough video if you have one</li>
</ul>
<p><strong>Tip:</strong> an honest condition write-up beats an optimistic one. Buyers price what they see, and a surprise at inspection costs you time and trust. For help choosing and adjusting comps, use <a href="/how-to-calculate-arv">how to calculate ARV</a>.</p>

<h2 id="step-3">Step 3: Seller Info</h2>
<ul class="article-checklist">
<li>Seller names exactly as they appear on title, so ownership can be verified</li>
<li>Seller LLC or trust name if the property is held in an entity</li>
<li>Seller email and phone</li>
<li>Any co-owners, heirs or other signers you know about</li>
</ul>
<p><strong>Tip:</strong> confirm ownership before you submit. A quick look at county records catches name mismatches early, which is far cheaper than finding them at title.</p>

<h2 id="step-4">Step 4: Financials</h2>
<p>This step is where deals are won or lost. The form asks for five numbers.</p>
<ul class="article-checklist">
<li><strong>Contract price</strong> with the seller, exactly as written in the agreement</li>
<li><strong>Estimated wholesale fee</strong>, the amount you expect to earn before any JV split</li>
<li><strong>Backend asking price</strong>, the price you hope to sell the contract for</li>
<li><strong>ARV</strong> (after repair value), supported by your comps</li>
<li><strong>CMV</strong> (current market value), what the home is worth as-is today</li>
</ul>
<p><strong>How to estimate CMV conservatively.</strong> Use sold comps from the last six months where possible, in the same neighborhood, similar size and similar condition. Throw out the highest comp. If the as-is comps are thin, say so rather than reaching. A conservative CMV protects every exit, especially a novation where the retail price drives the whole profit pool. Our <a href="/how-to-package-a-deal-for-cash-buyers">guide to packaging a deal</a> shows how buyers will look at the same numbers.</p>
<p><strong>Tip:</strong> run the split before you submit. The <a href="/resources/jv-split-calculator">JV split calculator</a> and <a href="/calculators">deal calculators</a> show what the deal pays under each structure.</p>

<h2 id="step-5">Step 5: STAMP Seller Intelligence and Documents</h2>
<p>STAMP is how we understand the seller. It stands for Situation, Timeline, Asking, Motivation and Property condition. A good answer is specific and short. Here are hypothetical examples of weak versus strong answers.</p>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th scope="col">Field</th><th scope="col">Weak answer</th><th scope="col">Stronger answer (hypothetical)</th></tr></thead>
<tbody>
<tr><th scope="row">Situation</th><td>Seller wants to sell</td><td>Inherited from a parent, lives out of state, home has been vacant eight months</td></tr>
<tr><th scope="row">Timeline</th><td>ASAP</td><td>Wants to close in 30 to 45 days, but flexible for the right terms</td></tr>
<tr><th scope="row">Asking</th><td>Wants a lot</td><td>Said she needs about $150,000 to pay off the estate and split with a sibling</td></tr>
<tr><th scope="row">Motivation</th><td>Motivated</td><td>Carrying taxes and insurance on a house she does not want to manage</td></tr>
<tr><th scope="row">Property condition</th><td>Fair</td><td>Dated kitchen, roof about 15 years old, no active leaks, no structural concerns noticed</td></tr>
</tbody></table></div>
<p>Then the documents:</p>
<ul class="article-checklist">
<li>The fully signed purchase agreement</li>
<li>For novations, the attorney-in-fact document (a separate document, digital and notarized, per the process in <a href="/how-to-jv-a-novation">how to JV a novation</a>)</li>
<li>Photos, comps and any inspection, title or payoff paperwork you already have</li>
</ul>

<h2 id="slow">Common Reasons a Deal Gets Slowed Down</h2>
<ul>
<li><strong>Numbers that do not tie out.</strong> A contract price, fee and backend price that cannot all be true at the same time.</li>
<li><strong>Thin or unrelated comps.</strong> Comps from a different neighborhood or different size force extra research.</li>
<li><strong>Vague condition notes.</strong> &ldquo;Needs TLC&rdquo; leaves a buyer guessing, so they discount the deal.</li>
<li><strong>Missing or unsigned paperwork.</strong> The contract cannot be marketed without signatures.</li>
<li><strong>Unclear seller expectations.</strong> If the seller wants a price the market will not support, better to know now.</li>
</ul>

<h2 id="red-flags">Red Flags to Fix Before You Submit</h2>
<ul class="article-checklist">
<li>The contract price is higher than your CMV. Revisit the price or the exit.</li>
<li>There is no assignment or access clause in the contract and you plan to assign. Ask your attorney whether one is needed.</li>
<li>The seller does not appear to be on title or has not confirmed all owners.</li>
<li>Liens, back taxes or a payoff that you have not reviewed. Better to know before the buyer does.</li>
<li>Your timeline leaves no runway. A novation typically needs 60 to 90 days of runway, so check yours.</li>
<li>You are unsure about licensing or disclosure rules where the property sits. Review the <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> and talk to a local attorney.</li>
</ul>

<h2 id="next">What Happens Next</h2>
<p>After you submit, your rep reviews the deal within 24 hours and tells you whether it fits and which exit looks strongest. The <a href="/jv/how-it-works">JV process page</a> walks through the rest from agreement to closing wire. Once the deal is under contract and moving, keep the <a href="/resources/dispo-checklist">wholesale dispo checklist</a> nearby.</p>
''' + faq_html(SUB_FAQS).replace('<h2>Frequently', '<h2 id="faq">Frequently') + cta_box(
    "Have your checklist done? Open the JV form and submit your deal for review within 24 hours.",
    [("Submit a Deal", "/jv"), ("JV Process", "/jv/how-it-works")]) + disclaimer()

# ---------------------------------------------------------------- 3. Dispo checklist
DISPO_FAQS = [
    ("When should I start marketing a wholesale deal?",
     "As soon as the contract is signed and you have confirmed your protections, but not before you have a real comp set, a repair estimate and photos. "
     "Marketing a deal with thin information burns your buyer list. See <a href=\"/how-to-package-a-deal-for-cash-buyers\">how to package a deal for cash buyers</a>."),
    ("How do I verify that a cash buyer is real?",
     "Ask for current proof of funds that matches the purchase price, check that the name on the document matches the buyer, and ask about recent purchases and closing timeline. "
     "Our <a href=\"/deals\">proof of funds page</a> is one example of the kind of document serious buyers can show."),
    ("What if I cannot find a buyer at my price?",
     "Look at the numbers first: price, repairs, comps and condition. Then consider a different exit, such as a novation or a JV with a dispo team. "
     "Our <a href=\"/how-to-select-the-right-exit-for-your-deal\">exit selection guide</a> compares the options."),
    ("Does this checklist replace legal advice?",
     "No. It is a practical workflow reminder. Contract, assignment, disclosure and licensing rules vary by state, so have a real estate attorney licensed where the property sits review your contracts and process."),
]

DISPO_BODY = '''
<p>This wholesale dispo checklist walks you from the moment a contract is signed to the day the assignment fee hits your account. Each phase has a short checklist and a note on what to verify before you move on. Use it on every deal, and you will catch most problems while they are still cheap to fix.</p>
''' + toc([
    ("p1", "Phase 1: Pre-contract sanity check"), ("p2", "Phase 2: Contract and protections"), ("p3", "Phase 3: Package the deal"),
    ("p4", "Phase 4: Build the list and market"), ("p5", "Phase 5: Vet buyers and proof of funds"),
    ("p6", "Phase 6: Assignment, EMD and title"), ("p7", "Phase 7: Closing and payout"), ("compliance", "State compliance reminders"),
    ("jv", "Where JV help fits"), ("faq", "FAQs")]) + '''

<h2 id="p1">Phase 1: Pre-Contract Sanity Check</h2>
<p>Dispo starts before you sign. A contract you cannot sell is only a liability.</p>
<ul class="article-checklist">
<li>Pull at least three recent sold comps and confirm the as-is value and the after-repair value</li>
<li>Estimate repairs honestly, with a cushion</li>
<li>Check that your price leaves room for your fee and for the buyer&rsquo;s profit</li>
<li>Confirm who owns the property and whether anyone else must sign</li>
<li>Decide the likely exit: cash assignment, novation, wholetail or creative finance</li>
</ul>
<p><strong>Verify:</strong> if the numbers only work at an optimistic ARV, renegotiate or pass. The deal gets no better after you sign.</p>

<h2 id="p2">Phase 2: Contract and Protections</h2>
<ul class="article-checklist">
<li>The agreement is signed by every owner</li>
<li>Your contract includes assignment language that fits your state and role</li>
<li>Your earnest money amount, due date and refund terms are clear</li>
<li>The inspection or due diligence period gives you enough time to market</li>
<li>Title or closing attorney is identified, and they are comfortable with your exit</li>
<li>The seller understands your role as a buyer, not an agent</li>
</ul>
<p><strong>Verify:</strong> your deadlines. Write down the due diligence end date and the closing date and put both on a calendar that someone besides you can see.</p>

<h2 id="p3">Phase 3: Package the Deal</h2>
<p>Buyers decide quickly. A clean package is the cheapest marketing you will ever do.</p>
<ul class="article-checklist">
<li>Clear exterior and interior photos, plus a short walkthrough video if allowed</li>
<li>Three to five comps with a one-line reason each was chosen</li>
<li>A repair scope by system, not just a lump sum</li>
<li>Terms: price, EMD, closing timeline, access, occupancy</li>
<li>Your assignment price or fee positioned so a buyer still sees margin</li>
</ul>
<p><strong>Verify:</strong> the package answers the first five questions a buyer would ask. The step-by-step version is in <a href="/how-to-package-a-deal-for-cash-buyers">how to package a deal for cash buyers</a>, and the ARV math is in <a href="/how-to-calculate-arv">how to calculate ARV</a>.</p>

<h2 id="p4">Phase 4: Build the Buyer List and Market the Deal</h2>
<ul class="article-checklist">
<li>Send to your own list first, segmented by area and buy box</li>
<li>Post where your market looks: investor groups, communities and your email or text list</li>
<li>Join our <a href="/buyers">buyers list</a> to receive deals, or ask your JV partner to market through theirs</li>
<li>Set a response deadline so buyers act now instead of someday</li>
<li>Track who opened, who asked questions and who toured</li>
</ul>
<p><strong>Verify:</strong> your advertising follows the rules where you operate. How you describe your interest in the property matters in many states, so see the compliance reminders below.</p>

<h2 id="p5">Phase 5: Vet Buyers and Proof of Funds</h2>
<ul class="article-checklist">
<li>Ask for proof of funds before you send the contract or hold a showing</li>
<li>Confirm the funds match the purchase price and the name on the document matches the buyer</li>
<li>Ask about recent purchases, preferred title company and timeline</li>
<li>Confirm they can post the earnest money you require</li>
<li>Note whether they use cash, hard money or private capital, and how fast the capital moves</li>
</ul>
<p><strong>Verify:</strong> do not take a buyer&rsquo;s word. A buyer who dodges a proof of funds request is telling you something. For what a standard proof of funds letter looks like, see our <a href="/deals">deals and proof of funds page</a>.</p>

<h2 id="p6">Phase 6: Assignment, EMD and Title</h2>
<ul class="article-checklist">
<li>The assignment or purchase agreement is written to match the buyer, price and closing date</li>
<li>The earnest money deposit is received and tracked, and you know who holds it</li>
<li>Title or the closing attorney has the contract, the assignment and the buyer&rsquo;s information</li>
<li>Title search has been ordered, and liens, back taxes and payoffs are reviewed</li>
<li>You know how your fee will be shown on the closing statement</li>
</ul>
<p><strong>Verify:</strong> your closing agent has handled your type of deal before. Ask them if they are comfortable with assignments, double closings or novations as needed.</p>

<h2 id="p7">Phase 7: Closing and Payout</h2>
<ul class="article-checklist">
<li>The walkthrough happened, or the buyer waived it in writing</li>
<li>The closing date is confirmed with seller, buyer and title</li>
<li>The settlement statement is reviewed against the contract before anyone signs</li>
<li>The payout wire instructions are verified by phone, never by email alone</li>
<li>Any JV partner is paid exactly as the signed JV agreement says</li>
<li>Files are saved: contract, assignment, statement and communications</li>
</ul>
<p><strong>Verify:</strong> wire fraud is real. Confirm instructions with a known phone number before you send or accept any money.</p>

<h2 id="compliance">State Compliance Reminders</h2>
<p>Wholesaling rules vary widely. Some states require disclosure of your interest in the property, some regulate how often you can assign contracts, and some treat marketing a property you do not own differently from marketing one you do. Never present yourself as the owner when you are not, and never mislead a seller about your role. Read our <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> as a starting point, then confirm with an attorney licensed where the property sits.</p>

<h2 id="jv">Where JV Help Fits</h2>
<p>Phases 3 through 7 take time, systems and a buyer network. If you would rather focus on finding deals, a JV dispo partner can handle marketing, buyer vetting and the path to closing, and you split the profit according to a signed agreement. Dispo Desk&rsquo;s public splits are 60/40 on cash deals of $10,000 or more, 50/50 on smaller cash deals and 50/50 on novations and Sub2. Read <a href="/jv/how-it-works">how the JV process works</a>, get your deal ready with the <a href="/resources/deal-submission-checklist">deal submission checklist</a>, then submit on the <a href="/jv">JV page</a>.</p>
''' + faq_html(DISPO_FAQS).replace('<h2>Frequently', '<h2 id="faq">Frequently') + cta_box(
    "Do not want to run phases 3 through 7 alone? Send us the deal and we will review it within 24 hours.",
    [("Submit a Deal", "/jv"), ("How JV Works", "/jv/how-it-works")]) + disclaimer()

# ---------------------------------------------------------------- 4. JV agreement template
AGR_FAQS = [
    ("Is the downloadable file a legal JV agreement?",
     "No. It is an educational clause checklist you can fill in and bring to a real estate attorney. It is not a contract you can sign, and it is not legal advice. Your attorney should draft or review the agreement you actually use."),
    ("Do I need a JV agreement for every deal?",
     "Yes, it is good practice to paper every JV before marketing starts, even when the partner is someone you trust. A written agreement protects both sides and avoids arguments about who is owed what at closing. "
     "Dispo Desk signs a JV agreement before work begins; see <a href=\"/jv/agreement\">what belongs in it</a>."),
    ("Which clause matters most?",
     "The profit pool definition and the cost order. Most JV disputes come from two people who each assumed a different thing was being split. "
     "Define the pool, list which costs come off first, and state when payment happens."),
    ("Does a novation need extra paperwork?",
     "Yes. A novation involves a separate attorney-in-fact document and other agreements specific to that structure. Read <a href=\"/novations/agreement\">the novation agreement overview</a> and talk to your attorney."),
]

AGR_BODY = '''
<p>A wholesale JV agreement template is a starting point, not a substitute for an attorney. This page explains the clauses that belong in a wholesale JV agreement, why each one matters, and gives you a free, printable clause checklist you can fill in before you meet with a real estate attorney. Use it to walk into that conversation prepared.</p>

<div class="article-download">
<div>
<p class="article-download-title">Wholesale JV Agreement Clause Checklist (PDF)</p>
<p class="article-download-sub">A fill-in checklist with every clause on this page, plus a signature block. An educational outline, not a legal agreement.</p>
</div>
<a class="btn btn-primary" href="/documents/Dispo-Desk-JV-Agreement-Checklist.pdf" download>Download the PDF</a>
</div>

''' + callout('<p><strong>Important:</strong> This page and the PDF are educational. They are not legal advice, and they are not a form you can sign. Rules vary by state. Have an attorney licensed where the property sits prepare or review your JV agreement.</p>') + '''

<h2 id="why">Why Paper Every JV</h2>
<p>A handshake deal works until the first disagreement. A written JV agreement answers the hard questions while everyone is still friendly: who does what, what gets split, who pays for what, and what happens if the deal falls apart. It also protects the acquisition partner who brought the contract, because it states clearly that the other side cannot go around them to the seller or the buyer. Dispo Desk signs a JV agreement on every deal before marketing starts. You can see how that fits the process on the <a href="/jv/how-it-works">JV how it works</a> page.</p>

<h2 id="clauses">The Clauses in a Wholesale JV Agreement</h2>
<p>These are the clauses most wholesale JV agreements address. Your attorney may add, remove or rewrite them for your state and deal.</p>
<ol>
<li><strong>Parties.</strong> Legal names of each party, entity type and who signs. Use the legal entity that will actually receive payment.</li>
<li><strong>Property and deal description.</strong> The address, the seller, the contract date and the planned exit (assignment, novation or creative structure).</li>
<li><strong>Contribution and roles.</strong> What each side brings. Typically the acquisition partner contributes the contract and seller relationship, and the dispo partner contributes marketing, buyers and transaction work. Write it down.</li>
<li><strong>Split structure and profit pool.</strong> The percentage each side receives and exactly what is being split: a fee, net proceeds or spread after listed costs. See <a href="/jv/splits">JV splits explained</a> for the three public structures.</li>
<li><strong>Costs and who funds them.</strong> Closing costs, repairs, commissions and marketing: which are shared, who fronts them and in what order they come off before the split.</li>
<li><strong>Exclusivity.</strong> Whether the partner is committing the deal or the partner&rsquo;s whole dispo flow to one team, for how long, and what is covered.</li>
<li><strong>Decision authority.</strong> Who can set or change price, accept or reject offers, choose the buyer and approve changes to terms.</li>
<li><strong>Buyer and seller communication.</strong> Who talks to the seller and who talks to buyers. Many teams use one voice to the seller to avoid mixed messages.</li>
<li><strong>EMD handling.</strong> Who funds, who holds, and what happens to earnest money if the deal cancels.</li>
<li><strong>Payout timing.</strong> When and how each side gets paid, usually from the closing statement at the closing table.</li>
<li><strong>Non-circumvention.</strong> Neither side goes around the other to the seller, buyer or title company to take the deal for itself.</li>
<li><strong>Confidentiality.</strong> Deal terms, seller information and buyer lists are kept private.</li>
<li><strong>Default and cancellation.</strong> What counts as a breach, any cure period, and how costs and rights are handled if the contract terminates or the deal dies.</li>
<li><strong>Dispute resolution and venue.</strong> Mediation, arbitration or court, the governing state and who pays the fees.</li>
<li><strong>Licensing and compliance.</strong> Each party states its licensing status and agrees to follow disclosure rules where the property sits.</li>
<li><strong>Attorney-in-fact (novations).</strong> If the deal is a novation, a separate document gives the team limited authority to act. It is typically notarized and is not a clause buried in the JV agreement. See <a href="/novations/agreement">the novation agreement page</a>.</li>
<li><strong>Signatures.</strong> Signature, printed name, title and date for each party.</li>
</ol>

<h2 id="protect">Protecting the Acquisition Partner</h2>
<p>If you are the one who found the deal, the clauses you should read twice are the non-circumvention clause, the profit pool definition and the payout timing clause. Together they say that you cannot be cut out, that your share is calculated on a clear base, and that you are paid at closing. Ask for the pool and cost order in writing, and ask what happens if the sale price changes. More on this from our <a href="/jv/agreement">JV agreement guide</a>.</p>

<h2 id="use-checklist">How to Use the Checklist</h2>
<ol>
<li>Download the PDF and fill in your notes for the deal in front of you.</li>
<li>Decide your split with the <a href="/resources/jv-split-calculator">JV split calculator</a> so you know what the numbers mean.</li>
<li>Bring the checklist to your attorney and ask them to draft or adapt an agreement.</li>
<li>Sign before the deal is marketed. Then submit through the <a href="/jv">JV form</a>.</li>
</ol>
<p>Looking for more tools? Browse the full set on our <a href="/resources">free resources hub</a>.</p>
''' + faq_html(AGR_FAQS).replace('<h2>Frequently', '<h2 id="faq">Frequently') + cta_box(
    "Checklist filled in? Send us the deal and we will walk you through the JV agreement.",
    [("Submit a Deal", "/jv"), ("JV Agreement Guide", "/jv/agreement")]) + disclaimer()

# ---------------------------------------------------------------- 5. Wholesale scripts
SCR_FAQS = [
    ("Should I read these scripts word for word?",
     "No. Use them as a structure and put the words in your own voice. The goal is a conversation, not a recording. What matters is the order of the questions and an honest, clear description of your role."),
    ("Do I have to tell the seller I am going to assign the contract?",
     "Be honest about your role, and follow the disclosure rules where the property sits. In many states you should say that you are an investor, that you may assign the contract and that you are not acting as the seller&rsquo;s agent. Ask a local attorney exactly what your state requires."),
    ("How many times should I follow up with a seller or buyer?",
     "Follow up consistently, but respect a clear no. A common cadence is a voicemail and text the same day, a call two days later, then weekly touches for a few weeks, always with something useful to say. Never contact anyone who has asked you to stop."),
    ("Where do I go when a deal is under contract and I need help selling it?",
     "Submit it on the <a href=\"/jv\">JV page</a>. Your rep will review it within 24 hours, and the <a href=\"/resources/deal-submission-checklist\">deal submission checklist</a> shows what to have ready."),
]

SCR_BODY = '''
<p>These wholesale scripts cover the conversations you will have on almost every deal: the seller&rsquo;s first call, the offer, price negotiation, objections, the buyer blast, buyer follow-up and the pitch to a JV dispo partner. They are written to be honest and easy to adapt, because scripts that rely on tricks stop working the moment a seller feels pressured. Put them in your own words and adjust them to your state&rsquo;s rules.</p>
''' + callout('<p><strong>Compliance note:</strong> Scripts must be adapted to your state&rsquo;s law and never be deceptive. Do not claim to be the owner, a buyer you are not, an agent when you are not licensed, or a representative of anyone you do not represent. State requirements for disclosure and licensing vary, so check the <a href="/state-wholesale-regulations-2026">state wholesale regulations guide</a> and ask a local attorney.</p>') + toc([
    ("first-call", "Seller first call"), ("stamp", "STAMP questions"), ("offer", "Presenting your options"),
    ("negotiation", "Price negotiation"), ("objections", "Objection handling"), ("blast", "Dispo text and email blast"),
    ("buyers", "Buyer follow-up and vetting"), ("jv-pitch", "JV pitch to a dispo partner"), ("cadence", "Voicemail and follow-up cadence"),
    ("faq", "FAQs")]) + '''

<h2 id="first-call">Seller First Call</h2>
<p>The first call has one job: learn the situation and earn the right to make an offer. Slow down. People who are selling a house are usually dealing with something hard.</p>
<div class="callout"><p>&ldquo;Hi, this is [Name] with [Company]. I got your information because you reached out about your property at [address]. Is now an okay time for a few minutes? I would like to hear what is going on and see if there is a way I can help. I buy houses as an investor, so I am not an agent, and I will be upfront with you the whole way.&rdquo;</p></div>
<p>Notice what that does: it introduces your role right away, it asks permission and it signals that you are there to listen.</p>

<h2 id="stamp">Motivation Questions Using STAMP</h2>
<p>We use the same five STAMP prompts on the <a href="/jv">JV form</a>, so build your call around them. They are Situation, Timeline, Asking, Motivation and Property condition.</p>
<ul>
<li><strong>Situation:</strong> &ldquo;Tell me what is going on with the house and what led you to think about selling.&rdquo;</li>
<li><strong>Timeline:</strong> &ldquo;When would you ideally want to be done? Is there a date that matters, like a move, a court date or a tax deadline?&rdquo;</li>
<li><strong>Asking:</strong> &ldquo;Do you have a number in mind? How did you land on it?&rdquo;</li>
<li><strong>Motivation:</strong> &ldquo;What would selling solve for you? What happens if the house does not sell in the next couple of months?&rdquo;</li>
<li><strong>Property condition:</strong> &ldquo;Walk me through the house. Roof, HVAC, plumbing, electrical, foundation and anything you have already fixed or know is wrong.&rdquo;</li>
</ul>
<p>Also ask, gently: &ldquo;Is anyone else on title? Is there a mortgage or any liens I should know about? Who else will be part of this decision?&rdquo; Write down the answers in the seller&rsquo;s words. Your rep will want them in the STAMP fields.</p>

<h2 id="offer">Presenting a Cash Offer, a Novation or a Creative Option</h2>
<p>Match the offer to the seller&rsquo;s goals and the property&rsquo;s numbers. Tell them exactly who you are and what you are doing.</p>
<h3>Cash offer, with honest disclosure</h3>
<div class="callout"><p>&ldquo;Based on what you told me and what I see on comparable sales, I can offer $[amount], as-is, with no repairs and no showings. I want to be clear about my role: I am buying as a principal investor, I am not your agent and I may assign this contract to another buyer if that is permitted here. Your price and terms stay the same either way. You are welcome to have an attorney or a trusted advisor look at the contract first.&rdquo;</p></div>
<h3>Novation option</h3>
<div class="callout"><p>&ldquo;If you want more than a quick cash price and you can be patient, there is another option. We can market the home on the open market with a local agent while we hold the contract, and you receive the agreed net amount at closing. It takes longer and the sale price is not guaranteed. I will explain exactly how it works and put everything in writing, and you can have an attorney review it first.&rdquo;</p></div>
<p>Learn the structure in <a href="/how-to-jv-a-novation">how to JV a novation</a> and decide when it fits with <a href="/novations/for-wholesalers">novations for wholesalers</a>.</p>
<h3>Creative option</h3>
<div class="callout"><p>&ldquo;Some sellers have low-interest mortgages or want payments over time. If that sounds like you, we can look at structures like seller financing or taking over payments. These can work well, but they are not right for everyone, so I would want an attorney involved and we would go slowly.&rdquo;</p></div>

<h2 id="negotiation">Price Negotiation Language</h2>
<ul>
<li><strong>Anchoring with facts:</strong> &ldquo;Here are the three closest sales and what they needed. After repairs, resale costs and my own risk, this is where the numbers land.&rdquo;</li>
<li><strong>Handling a high ask:</strong> &ldquo;I understand you hoped for more. Help me understand what the number needs to cover, and let me see if there is another way to get you there, even if it is terms rather than price.&rdquo;</li>
<li><strong>Moving on terms:</strong> &ldquo;If I cannot move on price, I can be flexible on closing date, move-out time or leaving items behind.&rdquo;</li>
<li><strong>Closing the loop:</strong> &ldquo;If I wrote this up at $[amount], would you be comfortable signing?&rdquo;</li>
</ul>

<h2 id="objections">Objection Handling</h2>
<div class="article-table-wrap"><table class="article-table">
<thead><tr><th scope="col">What the seller says</th><th scope="col">A calm, honest reply</th></tr></thead>
<tbody>
<tr><th scope="row">&ldquo;Your offer is too low.&rdquo;</th><td>&ldquo;That is fair. Let me show you how I got there. If I have something wrong, I want to know.&rdquo;</td></tr>
<tr><th scope="row">&ldquo;I need to think about it.&rdquo;</th><td>&ldquo;Of course. What would you want to think through? I can answer questions now, or send everything in writing so you can review it with someone you trust.&rdquo;</td></tr>
<tr><th scope="row">&ldquo;I will list with an agent instead.&rdquo;</th><td>&ldquo;That may be a good fit, especially if the house is in good shape and you have time. If it does not sell or the numbers change, you are welcome to call me.&rdquo;</td></tr>
<tr><th scope="row">&ldquo;Are you going to flip it?&rdquo;</th><td>&ldquo;I may keep it, renovate it or assign the contract to another investor. Either way, your price and terms are the ones we agree on in writing.&rdquo;</td></tr>
</tbody></table></div>

<h2 id="blast">Dispo Text and Email Blast to Cash Buyers</h2>
<p>Short beats clever. Lead with the facts and a clear next step.</p>
<div class="callout"><p><strong>Text:</strong> &ldquo;New deal in [city/zip]: [beds/baths], [sq ft], built [year]. Asking $[price], est. ARV $[ARV], repairs about $[repairs]. Photos and comps here: [link]. Proof of funds required to view. Reply YES for the package. Closing in [X] days.&rdquo;</p></div>
<div class="callout"><p><strong>Email subject:</strong> [City] [beds/baths] investment property, $[price], package inside<br>
<strong>Email body:</strong> &ldquo;Hi [Name], I have a property under contract at [address]. Condition: [short summary]. Price: $[price]. Comps and photos: [link]. Terms: [EMD amount], closing within [X] days, access by appointment. If it fits your buy box, send proof of funds and I will send the contract. Thanks, [Name] [phone]&rdquo;</p></div>
<p>Take care to describe your interest accurately, and never present a property as something it is not. Our guide to <a href="/how-to-package-a-deal-for-cash-buyers">packaging a deal for cash buyers</a> shows what goes behind that link.</p>

<h2 id="buyers">Buyer Follow-Up and Vetting Questions</h2>
<div class="callout"><p>&ldquo;Thanks for your interest in [address]. Before I send the contract, a few quick questions: Can you send proof of funds that covers $[price]? How many deals have you closed in the last 12 months in this area? Which title company do you use? Can you post $[EMD] within [X] business days of signing? What is your preferred closing timeline?&rdquo;</p></div>
<p>Follow up on a tour or a question: &ldquo;Did the package answer your questions? What number would make this a yes?&rdquo; Buyers who go quiet may simply have missed it, so one more message with the deadline is fair. Add serious buyers to your list and see our <a href="/buyers">buyers list</a> for how we handle ours.</p>

<h2 id="jv-pitch">JV Pitch Message to a Dispo Partner</h2>
<div class="callout"><p>&ldquo;Hi [Name], I have a signed contract on a [property type] in [city, state]. Contract price $[price], estimated CMV $[CMV], ARV $[ARV], seller is [one-line STAMP situation] and wants to close in [timeline]. I would like to JV the dispo. What split do you offer and what do you need from me to get started? Photos, comps and the purchase agreement are ready.&rdquo;</p></div>
<p>With Dispo Desk, the public splits are 60/40 on cash deals of $10,000 or more, 50/50 on smaller cash deals and 50/50 on novations and Sub2. Check what you would earn with the <a href="/resources/jv-split-calculator">JV split calculator</a>, then get the package together using the <a href="/resources/deal-submission-checklist">deal submission checklist</a> and submit on the <a href="/jv">JV page</a>.</p>

<h2 id="cadence">Voicemail and Follow-Up Cadence</h2>
<p><strong>Voicemail:</strong> &ldquo;Hi [Name], this is [Name] with [Company] returning your inquiry about [address]. I would love to hear more. Call or text me at [number]. Thanks, and have a great day.&rdquo;</p>
<p><strong>Cadence:</strong> keep it respectful and useful.</p>
<ol>
<li>Day 1: call, voicemail and a short text</li>
<li>Day 3: call and a short text with a question, not just a check-in</li>
<li>Day 7: email with a summary of what you talked about</li>
<li>Weeks 2 to 4: weekly touch, such as a market update or a changed offer</li>
<li>After that: a monthly note, until they say stop or the property sells</li>
</ol>
<p>Always honor do-not-contact requests, and follow the calling and texting rules in your state and under federal law.</p>

<h2 id="more">Keep Going</h2>
<p>Scripts help, but the strongest sellers and buyers are won by being straightforward and prepared. Once a deal is under contract, bring it to us. We review deals within 24 hours and can help you pick the right exit.</p>
''' + faq_html(SCR_FAQS).replace('<h2>Frequently', '<h2 id="faq">Frequently') + cta_box(
    "Got a seller under contract and need a dispo partner? Submit it and we will review it within 24 hours.",
    [("Submit a Deal", "/jv"), ("Deal Checklist", "/resources/deal-submission-checklist")]) + disclaimer()


def _page(file, path, title, meta, h1, label, lead, dek, name, body, faqs=None, scripts=None):
    p = {
        "file": file, "path": path, "title": title, "meta": meta, "h1": h1, "label": label, "lead": lead,
        "dek": dek, "crumbs": [CRUMB_HOME, CRUMB_RES, (name, path)], "schema": "Article", "active": "resources",
        "body": body,
    }
    if faqs:
        p["faqs"] = faqs
    if scripts:
        p["scripts"] = scripts
    return p


DEK = "By Dispo Joe &middot; Dispo Desk &middot; <strong>Free resource</strong>"

PAGES = [
    _page("resources/jv-split-calculator.html", "/resources/jv-split-calculator",
          "JV Split Calculator: 50/50, 60/40 & Creative | Dispo Desk",
          "Free JV split calculator for wholesalers. See your payout at 60/40 on cash deals of $10,000+, 50/50 on smaller cash deals and 50/50 on novations and Sub2, with live, worked math.",
          "JV Split Calculator", "Free Tool",
          "Enter your contract price, end-buyer price and costs to see your payout under each public Dispo Desk JV structure.",
          DEK, "JV Split Calculator", CALC_BODY, CALC_FAQS, ["/js/jv-split-calculator.js"]),
    _page("resources/deal-submission-checklist.html", "/resources/deal-submission-checklist",
          "Wholesale Deal Submission Checklist for JV Dispo | Dispo Desk",
          "Everything to gather before you submit a wholesale deal for JV dispo: contact, property, seller, financials, STAMP answers and documents.",
          "Wholesale Deal Submission Checklist", "Checklist",
          "Get every number, document and seller detail ready once, so your JV deal is reviewed fast and cleanly.",
          DEK, "Deal Submission Checklist", SUB_BODY, SUB_FAQS),
    _page("resources/dispo-checklist.html", "/resources/dispo-checklist",
          "Wholesale Dispo Checklist: Contract to Closing | Dispo Desk",
          "A phase-by-phase wholesale dispo checklist from contract to closing: packaging, buyer vetting, proof of funds, assignment, EMD, title and payout.",
          "Wholesale Dispositions Checklist: Contract to Closing", "Checklist",
          "Seven phases, one checklist: catch problems early and move each wholesale deal from contract to closing.",
          DEK, "Dispo Checklist", DISPO_BODY, DISPO_FAQS),
    _page("resources/jv-agreement-template.html", "/resources/jv-agreement-template",
          "Wholesale JV Agreement Template & Checklist | Dispo Desk",
          "Clauses every wholesale JV agreement should cover, with a free downloadable clause checklist to review with your real estate attorney.",
          "Wholesale JV Agreement Template and Clause Checklist", "Template",
          "Understand every clause in a wholesale JV agreement and download a fill-in checklist to take to your attorney.",
          DEK, "JV Agreement Template", AGR_BODY, AGR_FAQS),
    _page("resources/wholesale-scripts.html", "/resources/wholesale-scripts",
          "Wholesale Scripts: Seller, Buyer & Dispo Calls | Dispo Desk",
          "Honest wholesale scripts for seller calls, offers, objections, buyer blasts, buyer vetting and JV pitches, built around the STAMP framework.",
          "Wholesale Scripts for Sellers, Buyers and Dispo Calls", "Scripts",
          "Practical, honest scripts you can adapt to your voice and your state&rsquo;s rules.",
          DEK, "Wholesale Scripts", SCR_BODY, SCR_FAQS),
]
