"""Content added to the existing /jv page (below the 5-step GHL form)."""
from lib import cards, faq_html

JV_FAQS = [
    ("What is a JV dispo partner?",
     "A JV dispo partner is a disposition team that sells your wholesale contract to an end buyer in exchange for a share of the profit. "
     "You bring the contract with the seller; Dispo Desk brings the buyer network, the marketing, the structure and the closing process, "
     "and we split the profit according to a signed JV agreement."),
    ("What are Dispo Desk's JV splits?",
     "Cash assignments split 60/40 in your favor (60% to you, 40% to Dispo Desk) on deals of $10,000 or more. Cash deals under $10,000 split 50/50. "
     "Novations and Sub2 (creative finance) deals split 50/50 because they take deeper structuring and hands-on execution. Wholetails: Equity or assignment to be discussed per deal. "
     "See the <a href=\"/jv/splits\">full split breakdown with worked math</a>."),
    ("How fast will I hear back after I submit a deal?",
     "A team member reviews every submission and reaches out within 24 hours. You get real feedback on the numbers and the best exit, not a form rejection."),
    ("What kinds of deals do you take?",
     "Cash wholesale assignments, novations, wholetail, subject-to and other creative finance deals on single family, small and large multifamily, land, commercial and mobile home or RV park assets. "
     "The best way to find out if yours fits is to run it through our <a href=\"/calculators\">free calculators</a> and submit it."),
    ("Do I have to work with you exclusively?",
     "No. There is no exclusivity requirement. Bring us a deal and keep working with whoever else you work with. The 60/40 cash split applies to cash deals of $10,000 or more, and the 50/50 splits apply to smaller cash deals and to novations and Sub2."),
    ("What do I need to submit a deal?",
     "A signed purchase agreement, the property address, the seller's information, your numbers (contract price, estimated fee, backend asking price, ARV and CMV) and a short summary of the seller's situation. "
     "Use the <a href=\"/resources/deal-submission-checklist\">deal submission checklist</a> to get everything ready before you open the form."),
]


def jv_extra_html():
    return f'''
    <!-- ═══════════════════════ JV DISPO DETAIL (SEO EXPANSION) ═══════════════════════ -->
    <section class="section section-dark" id="jv-process" aria-labelledby="jv-process-heading">
      <div class="container">
        <div class="article-inner article-inner-wide">
          <div class="article-body">
            <h2 id="jv-process-heading">Step-by-Step: How a JV Dispo Deal Works With Dispo Desk</h2>
            <p>If you have never partnered with a dispo team, the process is simpler than it sounds. You find and contract the deal. We take it from there, sell it, and split the profit with you. Here is exactly what happens after you hit submit on the form above. The full walkthrough lives on our <a href="/jv/how-it-works">JV dispo process page</a>.</p>
            <ol>
              <li><strong>You submit the deal.</strong> Use the five-step form above. We ask for your contact info, the property, the seller, your financials and the seller's situation so we can evaluate the deal without a dozen follow-up calls. Upload the signed purchase agreement and, for novations, the attorney-in-fact document.</li>
              <li><strong>We review it within 24 hours.</strong> Your rep looks at the numbers, the comps, the condition, the seller's motivation and the timeline, then tells you whether it is a fit and which exit makes the most sense: cash assignment, novation, wholetail or a creative structure.</li>
              <li><strong>We agree on the split and sign the JV agreement.</strong> The structure (60/40 on cash deals of $10,000 or more, 50/50 on smaller cash deals, or 50/50 on a novation or Sub2) and each side's role are written down before any marketing starts. Read what belongs in one on our <a href="/jv/agreement">JV agreement page</a>.</li>
              <li><strong>We market and sell the deal.</strong> Our team puts the property in front of our nationwide buyer network, handles buyer questions and showings coordination, and negotiates the best qualified offer. For novations, we coordinate the realtor, the listing and the retail sale instead.</li>
              <li><strong>Transaction coordination and closing.</strong> Title or the closing attorney gets the file, the buyer funds, and the deal closes. The split is paid from the settlement statement exactly as the JV agreement says.</li>
            </ol>
            <p>Want the checklist version? Download the <a href="/resources/dispo-checklist">dispo checklist</a> and the <a href="/resources/deal-submission-checklist">deal submission checklist</a>, both free.</p>

            <h2 id="jv-splits-detail">JV Split Breakdown With Worked Dollar Examples</h2>
            <p>Our splits are simple and public. Which one applies depends on the exit and, on cash deals, on the size of the deal. The examples below use <strong>hypothetical numbers for illustration only</strong>. They are not results from any real deal. The profit that gets split, and which deal costs come off the top first, is defined in your signed JV agreement.</p>

            <div class="article-table-wrap"><table class="article-table">
              <thead><tr><th scope="col">Structure</th><th scope="col">Your share</th><th scope="col">Dispo Desk share</th><th scope="col">Best for</th></tr></thead>
              <tbody>
                <tr><th scope="row">Cash assignment, $10,000+</th><td>60%</td><td>40%</td><td>Cash deals and wholesale assignments with a deal size of $10,000 or more</td></tr>
                <tr><th scope="row">Cash assignment, under $10,000</th><td>50%</td><td>50%</td><td>Cash deals and wholesale assignments under the $10,000 minimum</td></tr>
                <tr><th scope="row">Novations &amp; Sub2</th><td>50%</td><td>50%</td><td>Novations, subject-to (Sub2) and other creative finance</td></tr>
                <tr><th scope="row">Wholetails</th><td colspan="2">Equity or assignment to be discussed per deal.</td><td>Wholetail exits</td></tr>
              </tbody>
            </table></div>

            <h3>Example 1: Cash assignment, $10,000 or more (60/40)</h3>
            <p>You have a house under contract with the seller for $90,000. We find a cash buyer at $115,000. The spread is $25,000, which clears the $10,000 minimum. At 60/40, you receive <strong>$15,000</strong> and Dispo Desk receives $10,000.</p>

            <h3>Example 2: Cash assignment under $10,000 (50/50)</h3>
            <p>You have a house under contract for $95,000 and we find a cash buyer at $102,000. The spread is $7,000, which is under the $10,000 minimum. At 50/50, you receive <strong>$3,500</strong> and Dispo Desk receives $3,500.</p>

            <h3>Example 3: Novation or Sub2, creative split (50/50)</h3>
            <p>You contract a seller at a $200,000 net. The home is expected to sell retail for $260,000. Assume $20,800 in commissions and closing costs and $8,000 in agreed repairs. The profit pool is $260,000 &minus; $200,000 &minus; $20,800 &minus; $8,000 = $31,200. At 50/50, each side receives <strong>$15,600</strong>. Novation results depend on the actual sale price and costs. See <a href="/novations/for-wholesalers">novations for wholesalers</a> for when this beats a cash assignment.</p>

            <p>Run your own numbers in the <a href="/resources/jv-split-calculator">JV split calculator</a> before you submit, or read the <a href="/jv/splits">complete split guide</a>.</p>

            <h2 id="jv-deals-we-take">What Deals We Take</h2>
            <p>We work every exit a wholesaler needs, nationwide:</p>
            <ul>
              <li><strong>Cash wholesale assignments.</strong> The classic: you contract it, we sell your contract to a cash buyer.</li>
              <li><strong>Novations.</strong> When a seller wants more than a deep-discount cash price, we market the home on the open market with a novation-friendly agent. Start with <a href="/novations">our novation guide</a>.</li>
              <li><strong>Wholetail.</strong> Homes in solid shape that need light cosmetic work and sell well to retail buyers.</li>
              <li><strong>Creative finance.</strong> Subject-to, seller financing, wraps, lease options and similar structures.</li>
              <li><strong>Asset types.</strong> Single family, small multifamily (2&ndash;4 units), larger multifamily (5+ units), land, commercial, and mobile home or RV park deals.</li>
            </ul>
            <p>Not sure which exit fits? Read our guide to <a href="/novations/vs-wholesale">novation vs. wholesale vs. wholetail</a>, then submit the deal and we will help you pick the strongest path. If you are new to the novation side, the <a href="/how-to-jv-a-novation">how to JV a novation playbook</a> shows how we run it from contract to closing.</p>

            <h2 id="jv-faq-heading">JV Dispo Partner FAQs</h2>
            <div class="faq-list faq-list--open">
{chr(10).join(f'              <div class="faq-item"><h3 class="faq-q">{q}</h3><div class="faq-a"><p>{a}</p></div></div>' for q, a in JV_FAQS)}
            </div>
            <p>More answers on the <a href="/jv/faq">complete JV dispo FAQ</a>.</p>

            <h2>Keep Learning</h2>
            {cards([
                ("How the JV process works", "Step by step from contract upload to the closing wire.", "/jv/how-it-works"),
                ("Split breakdown", "60/40 on cash deals of $10,000+, 50/50 below that and on novations and Sub2, with worked math.", "/jv/splits"),
                ("JV agreement basics", "What belongs in a wholesale JV agreement and how it protects the acquisition partner.", "/jv/agreement"),
                ("Free calculators", "Check MAO, assignment fee and novation numbers before you submit.", "/calculators"),
                ("Free resources", "Checklists, scripts, templates and guides for wholesalers.", "/resources"),
                ("How to JV a novation", "The partner playbook for novation deals.", "/how-to-jv-a-novation"),
            ])}
            <p class="article-disclaimer">Examples are hypothetical and for illustration only; they are not a guarantee of results or a promise of any specific payout. Splits and fees are governed by your signed JV agreement. Not legal, tax or financial advice. Rules vary by state, so confirm requirements with a licensed attorney.</p>
          </div>
        </div>
      </div>
    </section>
'''
