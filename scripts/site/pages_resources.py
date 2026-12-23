"""Resources hub + 10 PDF landing pages."""
from lib import cards, cta_box, disclaimer

PAGES = []

CRUMB_HOME = ("Home", "/")
CRUMB_RES = ("Resources", "/resources")

# ------------------------------------------------------------------ PDF data
# key fields: slug, file, name, title, meta, h1, label, lead, pages, fillable, summary, who, inside, how, tip, related, extra
PDFS = []


def pdf(**kw):
    PDFS.append(kw)


pdf(
    slug="landlord-underwriting-worksheet",
    file="Dispo-Desk-Landlord-Edition-Underwriting-Worksheet.pdf",
    name="Landlord Edition Underwriting Worksheet",
    title="Landlord Underwriting Worksheet: Free PDF Download | Dispo Desk",
    meta="Free landlord underwriting worksheet PDF for wholesalers. Learn the cash flow, cash-on-cash and CMV numbers rental buyers run before they say yes.",
    h1='Landlord Underwriting Worksheet: <span class="text-gold">Know Your Buyer, Know Your Exit</span>',
    label="Free PDF",
    lead="An 8-page worksheet that teaches you to market a rental deal the way a landlord actually evaluates it: cash flow, not ARV.",
    pages=8, fillable=False,
    summary="Most wholesalers pitch rentals like flips and lose the buyer in the first call. This worksheet walks the numbers a landlord runs in their head, so you can answer them before they ask. It is the Landlord Edition of the Dispo Desk Know Your Buyer, Know Your Exit series.",
    who="Wholesalers and acquisition partners who sell to rental investors, small portfolio buyers, BRRRR investors and house hackers, and anyone who keeps hearing &ldquo;what are the numbers on rent?&rdquo; after sending a flyer.",
    inside=[
        "How market class changes the play: C-class &ldquo;equity now&rdquo; deals with a 2%+ rent-to-value target versus B and some A-class &ldquo;equity later&rdquo; deals at roughly 1% to 1.2%.",
        "How the buyer pays (cash, hard money or a conventional bank) and why that changes your closing timeline and how you package the deal.",
        "The 11-part landlord worksheet: current market value and immediate equity, the Big Six rehab categories (roof, HVAC, electrical, plumbing, foundation, windows), rental turn versus BRRRR rehab, and current versus market rent.",
        "Cash flow line by line (rent minus taxes, insurance, maintenance, vacancy, management and debt service), cash-on-cash return and years to recover capital.",
        "The BRRRR formula and why ARV still matters for the refinance even when the landlord buys on CMV.",
        "A buyer-type list for exit planning and Dispo Joe&rsquo;s operator tip on what to put in your marketing.",
    ],
    how="Fill it out on every rental deal before you send it to buyers. Start with market class, then confirm how your likely buyer will pay, then work the numbers in order. The more boxes you can fill, the fewer back-and-forth questions you get from the buyer, and the faster you hear &ldquo;send me the contract.&rdquo;",
    tip="Immediate equity is simply current market value minus purchase price. The worksheet&rsquo;s own example uses $180,000 CMV and a $145,000 purchase price, which is $35,000 of day-one equity. Lead with that number and the rent, not the after-repair dream.",
    related=[
        ("Free Wholesaler Calculators", "Run rental and flip numbers before you list the deal.", "/calculators"),
        ("How to Select the Right Exit for Your Deal", "Match the property to cash, wholetail, novation, creative or listing.", "/how-to-select-the-right-exit-for-your-deal"),
        ("House Flipping Profit and ROI Guide", "Underwrite the flipper buyer when the rental math does not work.", "/house-flipping-profit-roi-wholesaler-underwriting"),
        ("Comp a Rental Property", "Build a defensible rent and value picture.", "/how-to-comp-a-rental-property"),
    ],
)

pdf(
    slug="mobile-home-cheat-sheet",
    file="Dispo-Desk-Mobile-Home-Cheat-Sheet.pdf",
    name="Mobile Homes on Rented Land Cheat Sheet",
    title="Mobile Home Valuation Cheat Sheet: Free PDF | Dispo Desk",
    meta="Free mobile home valuation cheat sheet PDF: a 7-step screening workflow for home-only deals on rented land, from title and park vetting to buyer MAO.",
    h1='Mobile Home Cheat Sheet: <span class="text-gold">Valuing Homes on Rented Land</span>',
    label="Free PDF",
    lead="A 7-page field guide that gives you a repeatable way to value and screen home-only mobile home deals in a park.",
    pages=7, fillable=False,
    summary="Mobile homes on rented land do not behave like houses with land, and the usual comp habits get investors into trouble. This field guide gives you a seven-step workflow to figure out what a real buyer will pay for the home in its current park, then work backward to a defensible offer. It covers home-only deals, not the purchase of a park or its land.",
    who="Wholesalers, acquisition reps and flippers who get mobile home leads and want to screen them fast without promising a price they cannot support.",
    inside=[
        "The seven-step workflow: identify the asset and title, vet the park and lease, inspect the home, find and verify comps, establish a resale range, calculate buyer MAO and your price, then verify a lawful exit.",
        "The golden rule: never compare a home-only sale with a home-and-land sale.",
        "What to collect on the asset (ID, certificate of title, serial numbers per section, HUD labels, lien releases) and what to confirm in writing with the park manager.",
        "An evidence hierarchy that ranks verified closed sales above pending sales, active listings and unverified &ldquo;sold&rdquo; claims.",
        "An illustrative comp adjustment table and an affordability cross-check for the end buyer (loan payment, new lot rent, taxes, insurance, utilities and fees).",
        "A base case versus downside stress test, a deal approval checklist and a verification reference desk.",
    ],
    how="Run every mobile home lead in the order of the seven steps and stop at the stop sign: missing title, unverified ownership, an unresolved lien, a threatened removal or no viable in-place resale means you pause. When a deal clears the screen, move to the companion fillable <a href=\"/resources/mobile-home-deal-worksheet\">Mobile Home Deal Worksheet</a> to score it.",
    tip="In the guide&rsquo;s hypothetical comp set, three adjusted sales land at $50,000, $51,000 and $48,000. It uses the low end, $48,000, as the conservative resale assumption. The habit to copy is working from the low end of a verified range unless the evidence clearly supports more.",
    related=[
        ("Mobile Homes on Rented Land", "The full blog guide behind this cheat sheet.", "/mobile-homes-on-rented-land"),
        ("Mobile Home Deal Worksheet", "The fillable companion worksheet for each deal.", "/resources/mobile-home-deal-worksheet"),
        ("Comp My Deal", "Get a second set of eyes on your comp set.", "/comp-my-deal"),
        ("State Wholesale Regulations 2026", "Check state rules before you contract or market.", "/state-wholesale-regulations-2026"),
    ],
)

pdf(
    slug="jv-novation-partner-guide",
    file="Dispo-Desk-JV-Novation-Partner-Guide.pdf",
    name="JV Novation Partner Guide",
    title="JV Novation Partner Guide: Free PDF Download | Dispo Desk",
    meta="Free JV novation partner guide PDF: the 9-step setup, paperwork checklist, 7-phase roadmap from contract to closing, and how JV proceeds are paid.",
    h1='JV Novation Partner Guide: <span class="text-gold">From Contract to Closing</span>',
    label="Free PDF",
    lead="A 5-page playbook for partnering with Dispo Desk on a novation, from the JV agreement to the closing table and your payout.",
    pages=5, fillable=False,
    summary="This is the printable version of how a novation JV runs with Dispo Desk. It shows what you do to set the deal up, what the Dispo Desk team does from contract to close, and how everyone gets paid. It is written so you always know which stage a deal is in.",
    who="Wholesalers and acquisition partners who have a seller willing to work with a retail-style exit and want to bring that deal to Dispo Desk for a novation JV.",
    inside=[
        "Why the JV agreement is signed first and what it defines: profit split, each side&rsquo;s role and who funds earnest money, marketing, photography and inspection costs.",
        "Part 1, the nine-step setup: confirm the deal, get the purchase agreement with the required disclosures, a separate digital and notarized Attorney-in-Fact, handoff, paperwork email, text confirmation, portal submission, 24-hour follow-up and post-acceptance documents.",
        "A paperwork checklist and four deal-fit checks: enough spread, financeable condition, a realistic resale price from conservative CMV, and enough runway.",
        "Part 2, the roadmap from contract and onboarding through marketing, Saturday showcases, the Monday 4 PM offer deadline, retail buyer under contract, and closing and JV distribution.",
        "Who drives what, your responsibilities to keep the file clean, and what happens if the deal does not sell as a novation.",
    ],
    how="Read it before you talk to the seller about a novation, then work Part 1 in order. Clean paperwork up front keeps the whole deal clean. When you are ready, send the paperwork and submit the deal at <a href=\"/jv\">our JV portal</a>.",
    tip="Run the four fit checks before you bring a deal. If the resale price from a conservative market value does not cover the seller&rsquo;s net, commissions, closing costs and the JV profit with room to spare, talk to the team first. A novation is a disclosed principal transaction with the seller&rsquo;s written consent, not a traditional cash assignment.",
    related=[
        ("How to JV a Novation", "The full web version of this playbook with every step.", "/how-to-jv-a-novation"),
        ("Novations Hub", "Everything on novations for wholesalers and realtors.", "/novations"),
        ("JV Splits Explained", "How the 50/50 and 60/40 splits work.", "/jv/splits"),
        ("JV Agreement Overview", "What goes into a wholesale JV agreement.", "/jv/agreement"),
    ],
)

pdf(
    slug="arv-comping-workbook",
    file="Dispo-Desk-ARV-Comping-Workbook-2027.pdf",
    name="ARV Comping Workbook (2027 Edition)",
    title="ARV Comping Workbook 2027: Free Fillable PDF | Dispo Desk",
    meta="Free fillable ARV comping workbook (2027): a 9-step flow from raw comps to a defensible after-repair value, with adjustment rules and a deal worksheet.",
    h1='ARV Comping Workbook: <span class="text-gold">9 Steps to a Defensible ARV</span>',
    label="Free PDF",
    lead="A 5-page fillable workbook that takes you from raw comps to an after-repair value you can defend to a buyer.",
    pages=5, fillable=True,
    summary="Comping is where wholesale deals are won or lost, and the usual mistake is adjusting messy comps instead of picking clean ones. The 2027 workbook runs a nine-step flow, clean comps first, market second, adjustments last, and ends with a fillable deal worksheet you can save once per property.",
    who="Wholesalers, acquisition reps and new investors who want a consistent comping process, plus partners who send deals to a dispo team and need to show how they got their ARV.",
    inside=[
        "The nine-step flow: find comps, narrow comps, check the market, lot size, features, traffic and commercial, climate and garages, basements and ADUs, then finalize ARV.",
        "A 2027 quick card of rules of thumb for sold-comp age, radius, square footage, lot size, bedrooms, baths, garages, pools, traffic, rail and industrial adjustments.",
        "How to read your market by months of inventory (buyer&rsquo;s, neutral, seller&rsquo;s) and what that means for comp age and distance.",
        "A luxury and edge-case page covering baths, pools, basements, ADUs and why adjustments change above $500K, plus what the new URAR (UAD 3.6) records.",
        "A fillable subject-and-search worksheet so you can document every deal.",
    ],
    how="Print the quick card and keep the fillable pages as your per-deal record. Pick clean comps first, check the market direction, then adjust the comp to look like your subject: if the comp has a feature the subject lacks, subtract; if the subject has it and the comp does not, add. If a comp needs more than a handful of adjustments, throw it out.",
    tip="The workbook&rsquo;s rule of thumb for the largest house on the block is to cap the ARV at roughly the highest sale in the area plus 10%. If your math says otherwise, your price per square foot is probably being stretched past what that market has ever paid. Figures are rules of thumb, so always verify against local sold evidence.",
    related=[
        ("How to Calculate ARV", "The step-by-step blog guide behind the workbook.", "/how-to-calculate-arv"),
        ("ARV Cheat Sheet", "The one-page adjustment values companion.", "/resources/arv-cheat-sheet"),
        ("Comp My Deal", "Send us your comps for a second opinion.", "/comp-my-deal"),
        ("Free Wholesaler Calculators", "Turn your ARV into MAO and fee math.", "/calculators"),
    ],
)

pdf(
    slug="arv-cheat-sheet",
    file="Dispo-Desk-ARV-Cheat-Sheet-2027.pdf",
    name="ARV Cheat Sheet (2027 Edition)",
    title="ARV Cheat Sheet 2027: Free Comping PDF Download | Dispo Desk",
    meta="Free ARV cheat sheet PDF (2027): every comp adjustment on one print-and-keep reference, with comp selection rules, market signals and a pending check script.",
    h1='ARV Cheat Sheet: <span class="text-gold">Comping Adjustments on Two Pages</span>',
    label="Free PDF",
    lead="A 4-page print-and-keep reference with ARV adjustment values, comp selection rules and market signals.",
    pages=4, fillable=False,
    summary="When you are on a call with an agent or a seller, you need the adjustment values in front of you, not buried in a long article. This cheat sheet puts them on a few pages: features, traffic and rail, extra space, market and time, plus the rules for choosing comps and the traps agents set.",
    who="Wholesalers and acquisition reps who comp daily and want a fast reference at the desk, and newer investors learning what a comp adjustment should look like.",
    inside=[
        "Feature adjustments: bedrooms, full and half baths, garages by climate, carports and pools, with notes on when flat dollars stop working.",
        "Traffic, commercial, rail and industrial adjustments, split by under $500K (flat dollars) and $500K and up (percentages).",
        "Extra space values for finished basements, guest houses, built and unbuilt ADUs.",
        "Market and time signals: market direction, stale actives, old comps, pendings and a price-per-square-foot safety haircut.",
        "Comp selection rules for sold date, radius, square footage, style, year built, lot size and demographics, plus six agent traps and the new URAR items.",
        "A pending check script and the core math: adjusted comps averaged equal ARV, and ARV is the ceiling while the buyer&rsquo;s number is the offer.",
    ],
    how="Keep it beside your comp screen. Pick your comps using the selection rules before you touch an adjustment, then apply the adjustments on page one in the right direction. If you only get one habit from it, use the pending check script: never comp a pending, call the listing agent and ask what it is pending for.",
    tip="Use the cheat sheet&rsquo;s own pending example. A property listed at $550K and pending at $475K should be expected to close near $475K, so $475K is the number to learn from, not the list price. It is a trend signal, not a formal comp.",
    related=[
        ("ARV Comping Workbook", "The fillable nine-step workbook with a deal worksheet.", "/resources/arv-comping-workbook"),
        ("How to Calculate ARV", "The full blog walkthrough of the same method.", "/how-to-calculate-arv"),
        ("How to Comp a Rental Property", "Comping when the buyer is a landlord.", "/how-to-comp-a-rental-property"),
        ("Market Report", "Check the market direction behind your comps.", "/market-report"),
    ],
)

pdf(
    slug="reoperator-daily-planner",
    file="Dispo-Desk-REOperator-Daily-Planner.pdf",
    name="R.E. Operator Daily Planner (2027 Q1)",
    title="Wholesaler Daily Planner 2027: Free PDF Download | Dispo Desk",
    meta="Free real estate operator daily planner PDF for 2027 Q1: an 84-day cycle with goals, daily targets, deal assessments, trackers and exit filters built in.",
    h1='R.E. Operator Daily Planner: <span class="text-gold">Operate the Day, Close the Deal</span>',
    label="Free PDF",
    lead="A 173-page interactive planner for the first 12 weeks of 2027, combining a daily operating system with deal underwriting.",
    pages=173, fillable=True,
    summary="The R.E. Operator Planner combines two systems. Operate the Day covers vision, goals, a morning routine, daily targets and an honest nightly grade. Kill It or Close It covers the underwriting framework, the five exits and four filters, and the trackers that turn leads into funded deals. It is built for the 84-day cycle from January 1 to March 31, 2027.",
    who="Wholesalers, dispo managers and new operators who want structure around their calendar and their numbers, not just another lead list.",
    inside=[
        "Welcome, life and year planning pages, your 2027 business vision and the Q1 plan for your first 12 weeks, with week 13 as the reset week.",
        "The daily rhythm: morning routine, time blocking, the four exit filters on every seller call, a deal assessment before every offer and an evening scoreboard.",
        "Kill It or Close It reference pages: the 12-step framework, grading the class, matching the exit, price points and benchmarks, and an exits and filters cheat sheet.",
        "Monthly pages for January, February and March: calendar, goals, contract tracker, deal action tracker, lead spend and business review.",
        "A 12-week scorecard, 12 deal assessment worksheets, brain dump and notes, with tappable tabs and resource links on every page.",
    ],
    how="Open it on a tablet or computer where the links and fields work, or print the pages you want. Use the start-here page to jump to a section, write your goals before day one, run the four exit filters on every seller call, fill in a deal assessment before you make an offer, then log your scoreboard and grade the day each night.",
    tip="The planner is built so one well-run day compounds. Keep it simple: write your five targets in the morning, block your calendar, and at night log what you actually did. At the end of each week, compare the scoreboard to the goals you wrote.",
    related=[
        ("R.E. Operator Daily Planner Guide", "The blog post explaining how to use the planner.", "/reoperator-daily-planner-for-wholesalers"),
        ("Exit Selection Cheat Sheet", "The five exits and four filters on one page.", "/resources/exit-selection-cheat-sheet"),
        ("Free Wholesaler Calculators", "Underwrite every lead before you make an offer.", "/calculators"),
        ("About Dispo Desk", "Meet the team behind the planner.", "/about"),
    ],
)

pdf(
    slug="mobile-home-deal-worksheet",
    file="Dispo-Desk-Mobile-Home-Deal-Worksheet-Fillable.pdf",
    name="Mobile Home Deal Worksheet (Fillable)",
    title="Mobile Home Deal Worksheet: Free Fillable PDF | Dispo Desk",
    meta="Free fillable mobile home deal worksheet PDF: track title, park and lease details, repairs, comps, buyer MAO, stress test and a final close-or-kill decision.",
    h1='Mobile Home Deal Worksheet: <span class="text-gold">Close It or Kill It</span>',
    label="Free PDF",
    lead="A 4-page fillable worksheet that scores a home-only mobile home deal from title and park vetting to the final decision.",
    pages=4, fillable=True,
    summary="This is the one-worksheet-per-deal companion to the Mobile Homes on Rented Land field guide. It makes you collect the facts that decide whether a park home deal is real: who is on title, what the park allows, what the repairs cost and what a buyer will actually pay. Several gold fields calculate automatically when you open it in Adobe Acrobat or Reader.",
    who="Wholesalers and acquisition reps who regularly handle mobile homes in parks, and JV partners who want to send a clean deal file to a dispo team.",
    inside=[
        "Section A, asset and title: seller, home details, serial numbers by section, classification, documents in hand and liens or back taxes.",
        "Section B, park and lease: lot rent, fees, lease terms, buyer approval criteria, yes or no answers on investor ownership and resale in place, and a red flags box with a stop-sign rule.",
        "Inspection and repair bid table, plus Section C with five comps, adjustments, adjusted low, median and high, and a confidence rating.",
        "Section D, offer math: buyer MAO, wholesale fee, max seller contract, a downside stress test and a buyer affordability check.",
        "Section E: a deal approval checklist, a relocation exit quote table, the decision (close it, renegotiate or kill it) and sign-off lines.",
    ],
    how="Open it in Adobe Acrobat or Reader so the calculating fields work, fill one copy per property and save it with the address in the file name. Work the sections in order, and do not move to offer math until title and park terms are confirmed in writing. Pair it with the <a href=\"/resources/mobile-home-cheat-sheet\">Mobile Home Cheat Sheet</a> for the reasoning behind each step.",
    tip="The worksheet carries one conservative resale number from the comp section into the offer math, so your price is built from the end buyer backward. If your contract price sits above the downside seller max, the worksheet tells you that you are betting on the base case, so renegotiate or build in more contingency.",
    related=[
        ("Mobile Home Cheat Sheet", "The seven-step field guide this worksheet follows.", "/resources/mobile-home-cheat-sheet"),
        ("Mobile Homes on Rented Land", "The blog guide to valuing park homes.", "/mobile-homes-on-rented-land"),
        ("JV Deal Submission", "Send the finished worksheet with your deal.", "/jv"),
        ("State Wholesale Regulations 2026", "Check state dealer and wholesaling rules first.", "/state-wholesale-regulations-2026"),
    ],
)

pdf(
    slug="flippers-math-guide",
    file="Dispo_Desk_Flippers_Math_Guide_Fillable.pdf",
    name="Flipper&rsquo;s Math Guide (Fillable)",
    title="Flipper's Math Guide: Free Fillable PDF Download | Dispo Desk",
    meta="Free fillable flipper's math guide PDF: net profit targets by ARV, a worked MAO example, a stress test and a worksheet that calculates buyer price and ROI.",
    h1='Flipper&rsquo;s Math Guide: <span class="text-gold">Underwrite the Buyer</span>',
    label="Free PDF",
    lead="A 3-page fillable guide to the profit math your flip buyer runs, so your price to the seller and your fee both hold up.",
    pages=3, fillable=True,
    summary="Buyer profit matters, so underwrite the buyer, not just the property. This guide defines the three numbers a flipper cares about, gives suggested profit targets by ARV, walks a full worked maximum allowable offer example and ends with a fillable worksheet that calculates the deal for you.",
    who="Wholesalers who sell to flippers and want an offer that survives the buyer&rsquo;s math, and new flippers learning to separate net profit, margin and ROI.",
    inside=[
        "Three numbers: net dollar profit, net profit margin and project ROI, with suggested targets (illustrative, not guaranteed returns).",
        "Suggested net profit targets by ARV, from $100,000 up to $1,000,000, and minimum margins that rise with project risk.",
        "A worked $250,000 ARV example that builds the maximum cash buyer price, the assignment fee and the maximum seller contract price.",
        "A buyer return check, a comparison with the traditional 70% rule and a stress test.",
        "A fillable worksheet with lines A through T and a market check and proceed, renegotiate or pass decision.",
    ],
    how="Work from the buyer backward: start with a conservative resale price, subtract every non-acquisition cost, subtract the greatest of your minimum dollar profit, margin target or ROI floor, and you have the maximum buyer price. Subtract your assignment fee and you have the most you can put the seller under contract for. In Adobe Acrobat or Reader the worksheet calculates the key lines for you.",
    tip="In the guide&rsquo;s illustrative example, a $250,000 ARV less $80,000 of costs and a $37,500 profit target leaves a $132,500 maximum buyer price. A $15,000 fee gives a $117,500 maximum seller price. The traditional 70% rule on the same inputs gives $135,000, so the buyer-first method is stricter.",
    related=[
        ("House Flipping Profit and ROI Guide", "The full blog article on underwriting the flipper.", "/house-flipping-profit-roi-wholesaler-underwriting"),
        ("Free Wholesaler Calculators", "Run MAO, flip and assignment fee numbers online.", "/calculators"),
        ("How to Calculate ARV", "Get the resale price right before the math.", "/how-to-calculate-arv"),
        ("JV Split Calculator", "See your net after a JV split.", "/resources/jv-split-calculator"),
    ],
)

pdf(
    slug="state-wholesale-compliance-guide",
    file="State-Wholesale-Compliance-Guide-2026-2027.pdf",
    name="State Wholesale Compliance and Double-Close Guide",
    title="State Wholesale Compliance Guide 2026-2027: Free PDF | Dispo Desk",
    meta="Free state wholesale compliance guide PDF for 2026-2027: seller cancel clocks, pre-contract forms and license triggers for 25 states plus Philadelphia.",
    h1='State Wholesale Compliance Guide: <span class="text-gold">Clocks, Forms and License Triggers</span>',
    label="Free PDF",
    lead="A 10-page reference to seller cancel clocks, pre-contract forms and license triggers across 25 states plus Philadelphia.",
    pages=10, fillable=False,
    summary="Wholesaling rules are set by the state where the property sits, not where you live, and several states can unwind a deal after signing. This guide organizes what the Dispo Desk team tracked into one reference, grouped by risk, so you can check a state before you sign a contract instead of after you find a buyer.",
    who="Wholesalers, TCs and JV partners working out of state, and anyone about to put a contract under a property in a state they have not worked before.",
    inside=[
        "A start-here page with three questions to run before every contract: where is the property, what starts the clock, and how will the deal exit.",
        "An at-a-glance grouping: states with a cancel clock plus license or registration, cancel clock and disclosure only, license triggers by deal count or marketing, and disclosure or notice states.",
        "Tier 1, highest-risk jurisdictions, with who is covered, the disclosure and cancel window and what to check at the closing table.",
        "A Georgia spotlight, marketing rules, a pre-contract checklist, a title and attorney vetting questionnaire, bills to watch and myth-busters.",
    ],
    how="Before you market or sign, find the property&rsquo;s state in the guide, note any form that must be signed first and the cancel-by date, and put both in your CRM. Then check with your title company or closing attorney, because some enforce these rules to the letter and some do not. The guide states it was verified against primary sources as of December 1, 2026.",
    tip="Use it as a pre-flight checklist. If the state has a cancel clock, book the buyer&rsquo;s closing only after the clock runs, and confirm any required form is in the file before you set a date.",
    extra='<p><strong>General reference, not legal advice.</strong> Laws change and apply to specific facts. Confirm with a real estate attorney licensed where the property sits. For our plain-English walkthrough, see <a href="/state-wholesale-regulations-2026">State Wholesale Regulations 2026</a>.</p>',
    related=[
        ("State Wholesale Regulations 2026", "The web guide to state wholesaling rules.", "/state-wholesale-regulations-2026"),
        ("Novations Hub", "How novations fit into state disclosure rules.", "/novations"),
        ("Deal Submission Checklist", "What to have ready before you submit.", "/resources/deal-submission-checklist"),
        ("Realtor Network", "Work with novation-friendly agents.", "/realtors"),
    ],
)

pdf(
    slug="exit-selection-cheat-sheet",
    file="Dispo-Desk-Exit-Selection-Cheat-Sheet.pdf",
    name="Exit Selection Cheat Sheet",
    title="Exit Selection Cheat Sheet: Free PDF Download | Dispo Desk",
    meta="Free one-page exit selection cheat sheet PDF: the 5 exits (cash, wholetail, novation, creative, listing) and the 4 filters to run on every seller call.",
    h1='Exit Selection Cheat Sheet: <span class="text-gold">The 5 Exits and 4 Filters</span>',
    label="Free PDF",
    lead="A one-page field guide for choosing the right exit while you are still on the phone with the seller.",
    pages=1, fillable=False,
    summary="Most deals do not die because the property is bad. They die because the operator offers one option to a seller who needed another. This one-page guide lays out the five exits side by side and gives you four filters to run in order, so you never feel stuck on a call.",
    who="Wholesalers, acquisition reps and dispo partners who talk to sellers, and anyone who defaults to a cash offer on every lead.",
    inside=[
        "The five exits at a glance: cash, wholetail, novation, creative and listing, each with the seller profile it fits.",
        "Four filters to run in order: condition, motivation, price versus terms and timeline, each with the exact question to ask and how the answer points to an exit.",
        "Talk tracks for presenting options instead of one offer, including the line to say and the instruction to stop talking so the seller can choose.",
        "Quick links to the Dispo Desk deal calculator, JV portal, a TC partner and the community.",
    ],
    how="Print it and keep it next to the phone. Ask the four questions in order, note which exit each answer points to and see where the answers overlap. Then present two options, not one: if speed matters most, the cash route; if price matters most, a novation or creative option. Finish by running the numbers for each exit in the calculators.",
    tip="Timeline is a good tiebreaker. The sheet points a need to close in under 21 days mostly to cash, 30 to 60 days to wholetail or novation, and 60-plus days to creative or listing. If the seller is flexible on timing and wants a higher price, you may be leaving money on the table with a cash-only offer.",
    related=[
        ("How to Select the Right Exit", "The full blog guide to the five exits.", "/how-to-select-the-right-exit-for-your-deal"),
        ("Novations vs Wholesale", "Compare the cash route to the novation route.", "/novations/vs-wholesale"),
        ("Subject-To Explained", "One of the creative exits in plain English.", "/subject-to-explained"),
        ("Free Wholesaler Calculators", "Run the numbers for every exit.", "/calculators"),
    ],
)


def build_pdf_page(d):
    pages_txt = "%d page%s" % (d["pages"], "" if d["pages"] == 1 else "s")
    meta_strip = '<div class="resource-meta"><span>PDF</span><span>%s</span>%s<span>Free</span></div>' % (
        pages_txt, "<span>Fillable</span>" if d["fillable"] else "")
    inside = "\n".join("<li>%s</li>" % i for i in d["inside"])
    sub = "%s PDF &middot; free, no signup" % pages_txt
    box = ('<div class="article-download"><div><p class="article-download-title">Free download: %s</p>'
           '<p class="article-download-sub">%s</p></div>'
           '<a href="/documents/%s" class="btn btn-primary btn-lg" download>Download the PDF</a></div>') % (d["name"], sub, d["file"])
    related = cards([(t, desc, h) for t, desc, h in d["related"]] + [
        ("All Free Resources", "Browse every calculator, guide, PDF and template.", "/resources")])
    extra = d.get("extra", "")
    body = f'''<p>{d["summary"]}</p>
{meta_strip}
{box}
<h2 id="who">Who this is for</h2>
<p>{d["who"]}</p>
<h2 id="inside">What&rsquo;s inside</h2>
<ul>
{inside}
</ul>
<h2 id="how">How to use it</h2>
<p>{d["how"]}</p>
<p><strong>Quick tip:</strong> {d["tip"]}</p>
{extra}
<h2 id="related">Related guides and tools</h2>
{related}
{cta_box("<strong>Got a deal that pencils?</strong> Submit it for JV dispo. We review submitted deals within 24 hours and partner with wholesalers nationwide.", [("Submit a Deal for JV Dispo", "/jv"), ("Browse All Resources", "/resources")])}
{disclaimer("The numbers in this resource are illustrative and are not a promise of results.")}'''
    return {
        "file": "resources/%s.html" % d["slug"],
        "path": "/resources/%s" % d["slug"],
        "title": d["title"], "meta": d["meta"], "h1": d["h1"],
        "label": d["label"], "lead": d["lead"],
        "crumbs": [CRUMB_HOME, CRUMB_RES, (d["name"].replace("&rsquo;", "\u2019"), "/resources/%s" % d["slug"])],
        "schema": "Article", "active": "resources", "body": body,
    }


for _d in PDFS:
    PAGES.append(build_pdf_page(_d))

# ------------------------------------------------------------------ hub
PDF_DESC = {
    "landlord-underwriting-worksheet": "Underwrite rentals the way landlords do: CMV equity, cash flow, cash-on-cash and BRRRR. 8 pages.",
    "mobile-home-cheat-sheet": "A 7-step workflow to value and screen home-only mobile home deals on rented land. 7 pages.",
    "jv-novation-partner-guide": "The setup, paperwork, roadmap and payout process for a novation JV with Dispo Desk. 5 pages.",
    "arv-comping-workbook": "Nine steps from raw comps to a defensible ARV, with a fillable worksheet. 5 pages, fillable.",
    "arv-cheat-sheet": "Every comp adjustment and selection rule on a print-and-keep reference. 4 pages.",
    "reoperator-daily-planner": "An 84-day daily operating system plus deal underwriting trackers for 2027 Q1. 173 pages, interactive.",
    "mobile-home-deal-worksheet": "One worksheet per park-home deal, from title and lease to buyer MAO and the final call. 4 pages, fillable.",
    "flippers-math-guide": "Profit targets by ARV, a worked MAO example and a worksheet that calculates buyer price and ROI. 3 pages, fillable.",
    "state-wholesale-compliance-guide": "Seller cancel clocks, forms and license triggers for 25 states plus Philadelphia. 10 pages.",
    "exit-selection-cheat-sheet": "The five exits and four filters to run on every seller call. 1 page.",
}


def pdf_items():
    out = []
    for d in PDFS:
        out.append(
            '<li><h3><a href="/resources/%s">%s</a></h3><p>%s</p>'
            '<p><a href="/resources/%s">View details</a> &middot; <a href="/documents/%s" download>Download PDF</a></p></li>'
            % (d["slug"], d["name"], PDF_DESC[d["slug"]], d["slug"], d["file"]))
    return '<ul>\n' + "\n".join(out) + "\n</ul>"


HUB_BODY = '''<p>Everything on this page is free. Dispo Desk built these resources while running nationwide JV dispositions and novations, and each one is meant to be used on a real deal: run a number, check a state rule, comp a property, or get your paperwork ready before you submit. Start with the category that matches the problem in front of you, or jump to a free PDF if you want something to print.</p>
<p>The hub is organized from quick tools to deeper reading. Calculators give you a number in minutes, the PDFs give you a worksheet to keep, the guides explain the why, and the novation and JV sections show how partnering with Dispo Desk works. When you have a deal that pencils, the <a href="/jv">JV portal</a> is where it goes next.</p>

<h2 id="calculators">Calculators and tools</h2>
<p>Run the math before you promise a seller or a buyer anything.</p>
''' + cards([
    ("Wholesaler Calculators", "MAO, assignment fee, flip, rental and novation calculators in one place, so you can compare exits side by side.", "/calculators", "Open calculators &rarr;"),
    ("JV Split Calculator", "See your net payout under the 50/50 non-exclusive, 60/40 exclusive and 50/50 creative JV splits.", "/resources/jv-split-calculator", "Open calculator &rarr;"),
    ("Market Report", "A current look at market conditions to sanity-check your comps and your timeline.", "/market-report", "View report &rarr;"),
    ("Comp My Deal", "Send us a property and get a second set of eyes on your comp set and numbers.", "/comp-my-deal", "Comp a deal &rarr;"),
]) + '''

<h2 id="pdfs">Free PDF downloads</h2>
<p>Ten printable and fillable PDFs. Each has its own page with a summary, what is inside and how to use it, or you can download the file directly.</p>
''' + pdf_items() + '''

<h2 id="guides">Top guides</h2>
<p>Longer reads that explain how to do the work, step by step.</p>
''' + cards([
    ("State Wholesale Regulations 2026", "A plain-English look at state wholesaling rules, disclosures and license triggers. Check before you sign.", "/state-wholesale-regulations-2026"),
    ("How to Calculate ARV", "The nine-step comping playbook from raw comps to a defensible after-repair value.", "/how-to-calculate-arv"),
    ("How to Comp a Rental Property", "Value a rental from the landlord&rsquo;s side: rent, expenses and cash flow.", "/how-to-comp-a-rental-property"),
    ("R.E. Operator Daily Planner", "How to run your day, your numbers and your deals with one system.", "/reoperator-daily-planner-for-wholesalers"),
    ("How to JV a Novation", "Every step of setting up and running a novation JV with Dispo Desk.", "/how-to-jv-a-novation"),
    ("How to Package a Deal for Cash Buyers", "What cash buyers want to see so they can say yes fast.", "/how-to-package-a-deal-for-cash-buyers"),
    ("How to Select the Right Exit", "Choose between cash, wholetail, novation, creative and listing.", "/how-to-select-the-right-exit-for-your-deal"),
    ("Subject-To Explained", "How subject-to works, when it fits and what to watch for.", "/subject-to-explained"),
    ("House Flipping Profit and ROI", "Underwrite the flipper buyer so your price holds up.", "/house-flipping-profit-roi-wholesaler-underwriting"),
    ("Mobile Homes on Rented Land", "A screening framework for home-only deals in parks.", "/mobile-homes-on-rented-land"),
]) + '''

<h2 id="novations">Novation resources</h2>
<p>A novation is a disclosed principal transaction with the seller&rsquo;s written consent. These pages explain how it works for each side.</p>
''' + cards([
    ("Novations Hub", "Start here for what a novation is and how Dispo Desk runs them.", "/novations"),
    ("Novations for Realtors", "How agents partner with us on market-ready and repair novations.", "/novations/for-realtors"),
    ("Novations for Wholesalers", "How to bring a novation deal to the JV desk.", "/novations/for-wholesalers"),
    ("Novation Agreement", "What the paperwork covers and why it matters.", "/novations/agreement"),
    ("Novation vs Wholesale", "Side-by-side comparison of the two exits.", "/novations/vs-wholesale"),
    ("Realtor Commission and MLS", "How listing, compensation and MLS rules fit in.", "/novations/realtor-commission-and-mls"),
    ("Novation FAQ", "Common questions answered in one place.", "/novations/faq"),
]) + '''

<h2 id="jv">JV resources</h2>
<p>Understand how a JV with Dispo Desk works before you submit a deal.</p>
''' + cards([
    ("JV How It Works", "Step by step from contract upload to closing wire.", "/jv/how-it-works"),
    ("JV Splits", "The 50/50, 60/40 and creative splits explained.", "/jv/splits"),
    ("JV Agreement", "What goes into a wholesale JV agreement.", "/jv/agreement"),
    ("JV FAQ", "Answers to common JV dispo questions.", "/jv/faq"),
]) + '''

<h2 id="checklists">Checklists, templates and scripts</h2>
<p>Practical documents to prepare a deal and run the conversation.</p>
''' + cards([
    ("Deal Submission Checklist", "Everything to have ready before you submit a deal.", "/resources/deal-submission-checklist"),
    ("Dispo Checklist", "A working checklist for the disposition side of the deal.", "/resources/dispo-checklist"),
    ("JV Agreement Template", "An overview, key clauses and a downloadable checklist.", "/resources/jv-agreement-template"),
    ("Wholesale Scripts", "Conversation scripts for sellers, buyers and partners.", "/resources/wholesale-scripts"),
    ("JV Split Calculator", "Model your payout under each public JV split.", "/resources/jv-split-calculator"),
]) + '''

<h2 id="how-to-use">How to use this hub</h2>
<p>If you are new, read the <a href="/how-to-select-the-right-exit-for-your-deal">exit selection guide</a> first, then comp with the <a href="/resources/arv-cheat-sheet">ARV cheat sheet</a>. If you already have a deal, check state rules, run the numbers and use the <a href="/resources/deal-submission-checklist">deal submission checklist</a>. Rules vary by state and every number here is illustrative, so confirm details with a real estate attorney licensed where the property sits.</p>

''' + cta_box("<strong>Got a deal that pencils?</strong> Submit it for nationwide JV dispo, or learn how we run novations with wholesalers and realtors.", [("Submit a Deal for JV", "/jv"), ("Explore Novations", "/novations")]) + "\n" + disclaimer()

PAGES.append({
    "file": "resources.html", "path": "/resources",
    "title": "Free Wholesaling Resources: Calculators, Guides & Templates | Dispo Desk",
    "meta": "Free wholesaling resources from Dispo Desk: calculators, 10 downloadable PDFs, guides, JV and novation resources, checklists, templates and scripts.",
    "h1": 'Free Resources for <span class="text-gold">Real Estate Wholesalers</span>',
    "label": "Resources",
    "lead": "Calculators, free PDFs, guides, checklists and templates to help you comp, underwrite and dispose of deals.",
    "crumbs": [CRUMB_HOME, CRUMB_RES],
    "schema": "Article", "active": "resources", "body": HUB_BODY,
})
