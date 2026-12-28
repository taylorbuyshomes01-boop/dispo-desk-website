(function () {
  'use strict';

  const wholetailDefaultProfit = 45000;
  const novationDefaultDiscount = 3;
  const strategies = {
    flip: {
      title: 'Flip calculator',
      description: 'Estimate an end buyer’s margin after acquisition, rehab, and resale costs.',
      fields: [
        ['targetProfitRate', 'Buyer target net profit', 15, '%', 'Suggested net margin on ARV: 10% cosmetic/fast market, 15% standard renovation, 20% heavy renovation, and 20–25% full gut or declining market. Targets are illustrative, not guarantees. See the Reference tab for dollar-profit and ROI benchmarks.', 0, 100],
        ['agentCommission', 'Agent fee on resale', 6, '%', 'Sell-side agent commission, applied to the resale value; use 0% if none.', 0, 100, 'standard'],
        ['additionalSaleCosts', 'Second Closing Costs', 3, '%', 'Enter 1–3%; suggested minimum: 3% (1% closing costs + 2% seller concessions).', 1, 3, 'standard'],
        ['resaleCosts', 'Custom resale costs', 9, '%', 'One combined resale rate; 9% reflects 6% agent commission plus the suggested 3% second closing costs.', 0, 100, 'custom'],
        ['loanPoints', 'Buyer lender points', 0, '%', 'Optional. Points the buyer pays a hard-money lender, as a percent of the loan. Leave at 0 to leave financing out of the numbers. You can change it.', 0, 10],
        ['loanInterestRate', 'Buyer loan interest rate', 0, '%', 'Optional. Yearly interest rate on the buyer\u2019s loan. Leave at 0 to ignore financing interest. You can change it.', 0, 30],
        ['loanToCost', 'Loan-to-cost', 90, '%', 'Share of price + fee + repairs the lender funds. It only matters once points or interest are above 0. You can change it.', 0, 100],
        ['monthsHeld', 'Months held', 3, 'months', 'How long the buyer holds the property before selling. Light to medium rehab: about 3 months. Medium to heavy rehab: about 6 months. It drives the financing interest. Auto-fills at 3; you can change it.', 1, 24],
        ['agentFeeFromAssignment', 'Agent commission from our fee', 0, '%', 'If an agent writes our offer, this is deducted from the assignment fee.', 0, 100],
        ['minimumNetFee', 'Minimum Net Fee After Agent Commission', 5000, '$', 'The least you want to net on this deal if an agent brings the buyer. Agents are paid either out of your assignment fee or by their buyer, so this is your deal minimum after that cost.']
      ]
    },
    rental: {
      title: 'Rental calculator',
      description: 'Estimate pre-refinance cash flow, post-BRRRR mortgage payment and cash flow, rent target, equity, and refinance proceeds.',
      fields: [
        ['monthlyRent', 'Expected monthly rent', 2000, '$', 'Gross scheduled rent before vacancy.'],
        ['vacancy', 'Vacancy allowance', 5, '%', 'Income held back for vacancy and credit loss.'],
        ['operatingCosts', 'Operating expenses', 35, '%', 'Includes taxes, insurance, maintenance, management, and reserves as a share of collected rent. Guide by property condition: new construction 25–35%; recently renovated 30–40%; average single-family rental 35–45%; older rental 40–50%; high-maintenance rentals (Class C or D markets) 50–60%+.'],
        ['targetCap', 'Minimum cap rate', 10, '%', 'Auto-populates at 10%. Used to estimate the seller price ceiling from NOI; editable as needed.'],
        ['downPayment', 'Down payment', 25, '%', 'Used to estimate acquisition financing and cash invested for the cash-on-cash calculation.'],
        ['interestRate', 'Interest rate', 7.5, '%', 'Estimated fixed mortgage rate used for acquisition and post-BRRRR loan payments.'],
        ['loanTerm', 'Loan term', 30, 'years', 'Amortization term used for estimated acquisition and post-BRRRR mortgage payments.'],
        ['buyerAgentFee', 'Buyer-paid realtor fee', 0, '%', 'Optional acquisition fee as a percentage of end-buyer price; avoid duplicating fees included elsewhere.', 0, 100],
        ['refinanceLtv', 'Refinance loan-to-value', 80, '%', 'Percent of ARV the lender will loan on the refinance. Auto-fills at 80%; change it for lenders that offer a different percentage (many do 70–75%).', 0, 100],
        ['refinanceCostRate', 'Refinance cost estimate', 0, '%', 'Percent of the refinance loan amount for lender, appraisal, title, and recording fees.', 0, 100]
      ]
    },
    wholetail: {
      title: 'Wholetail calculator',
      description: 'Model a light clean-up and resale using current market value as-is, without a full renovation budget.',
      fields: [
        ['resaleDiscount', 'Quick-sale discount', 3, '%', 'Days on market are critical: cash buyers generally want to be in and out within 60 days. Check local DOM; longer DOM calls for a deeper quick-sale discount. Rule of thumb: about 3% at 30–60 days, 5% at 60–90 days, and 7–10% at 120+ days. Use local comps to guide other timeframes.'],
        ['targetProfit', 'Minimum project profit', wholetailDefaultProfit, '$', 'Your minimum profit after project costs and your fee. Starts at $45,000 and can be adjusted. The deal decision and the Suggested Max Seller Offer both use this number.'],
        ['resaleCosts', 'Resale costs', 9, '%', 'Suggested starting minimum: 9% (6% agent fees + 2% closing costs + 1% concessions), applied to resale. Auto-populates at 9%; editable as needed.'],
        ['loanPoints', 'Loan points (lender fee)', 0, '%', 'Optional. Points you pay the lender up front, as a percent of the amount borrowed. Leave at 0 if none. You can change it.', 0, 10],
        ['loanInterestRate', 'Loan interest rate (yearly)', 0, '%', 'Optional. Yearly interest rate on the money you borrow. Leave at 0 if you pay cash. You can change it.', 0, 30],
        ['loanToCost', 'Loan-to-cost (% borrowed)', 90, '%', 'Share of contract price + fee + repairs that you borrow. It only matters once points or interest are above 0. You can change it.', 0, 100],
        ['monthsHeld', 'Months held', 3, 'months', 'How long you carry the loan before the sale closes. Interest is charged for this many months. Auto-fills at 3; you can change it.', 1, 24]
      ]
    },
    novation: {
      title: 'Novation calculator',
      description: 'Typical transaction costs average about 10%: 2% seller closing costs, 6% realtor fees, and 2% buyer concessions. Keep the suggested figures for the taught 0.90 Novation estimate, and adjust for deal-specific costs.',
      fields: [
        ['resaleDiscount', 'Quick-sale discount', novationDefaultDiscount, '%', 'Suggested discount: 3% below CMV to price under market for a faster sale. Auto-fills at 3%; enter any number. Values below 0% or above 100% can produce unrealistic estimates.'],
        ['agentCommission', 'Agent commissions', 6, '%', 'Suggested starting rate: 6% of the resale price.'],
        ['concessions', 'Concessions (retail buyer rebates)', 2, '%', 'Retail buyer rebates paid at resale. Suggested rate: 2%; auto-populates at 2%.'],
        ['sellerPayoff', 'Seller payoff (mortgage and liens)', 0, '$', 'What the seller still owes: mortgage balance plus any liens. Used to show what the seller walks away with and to warn if your contract price does not cover the payoff. Leave at $0 if unknown.'],
        ['jvShare', 'Your share of the fee (%)', 100, '%', 'Your cut of the Novation fee after any JV partner or agent split. Auto-fills at 100% (no split); enter 1 to 100. Shows your net fee and the partner share.', 1, 100]
      ]
    },
    creative: {
      title: 'Creative finance calculator',
      description: 'Choose a financing structure, enter the key terms, and review cash needed and monthly results.',
      fields: []
    },
    multifamily: {
      title: 'Multifamily calculator',
      description: 'Compare current and stabilized operations to estimate NOI, cap rates, and value at a target cap.',
      fields: [
        ['units', 'Rentable units', 4, 'units', 'Used to calculate purchase price per unit.', 1],
        ['targetCap', 'Target cap rate', 8, '%', 'Used to estimate value from annual NOI.', 0, 100],
        ['currentGrossRent', 'Current scheduled rent / month', 0, '$', 'Total scheduled rent across all units.'],
        ['proFormaGrossRent', 'Stabilized scheduled rent / month', 0, '$', 'Expected rent after planned updates or lease-up.'],
        ['currentOtherIncome', 'Current other income / month', 0, '$', 'For example, laundry, parking, or storage income.'],
        ['proFormaOtherIncome', 'Stabilized other income / month', 0, '$', 'Expected ancillary income after stabilization.'],
        ['currentVacancy', 'Current vacancy / collection loss', 5, '%', 'Applied to scheduled rent.', 0, 100],
        ['proFormaVacancy', 'Stabilized vacancy / collection loss', 5, '%', 'Applied to scheduled rent.', 0, 100],
        ['currentTaxes', 'Current property taxes / month', 0, '$', 'Monthly operating expense.'],
        ['proFormaTaxes', 'Stabilized property taxes / month', 0, '$', 'Expected monthly operating expense.'],
        ['currentInsurance', 'Current insurance / month', 0, '$', 'Monthly operating expense.'],
        ['proFormaInsurance', 'Stabilized insurance / month', 0, '$', 'Expected monthly operating expense.'],
        ['currentUtilities', 'Current utilities / month', 0, '$', 'Owner-paid utilities and services.'],
        ['proFormaUtilities', 'Stabilized utilities / month', 0, '$', 'Expected owner-paid utilities and services.'],
        ['currentGrounds', 'Current grounds / seasonal care / month', 0, '$', 'Monthly average for exterior upkeep.'],
        ['proFormaGrounds', 'Stabilized grounds / seasonal care / month', 0, '$', 'Expected monthly average for exterior upkeep.'],
        ['currentMaintenance', 'Current repairs and maintenance rate', 5, '%', ''],
        ['proFormaMaintenance', 'Stabilized repairs and maintenance rate', 5, '%', ''],
        ['currentCapitalReserves', 'Current capital reserve / month', 0, '$', 'Monthly reserve for long-term replacements.'],
        ['proFormaCapitalReserves', 'Stabilized capital reserve / month', 0, '$', 'Expected monthly reserve for replacements.'],
        ['currentManagement', 'Current property management rate', 10, '%', 'Suggested property management: 10%. This may vary; adjust as needed.'],
        ['proFormaManagement', 'Stabilized property management rate', 10, '%', 'Suggested property management: 10%. This may vary; adjust as needed.'],
        ['currentOtherExpenses', 'Current other operating costs / month', 0, '$', 'Any additional recurring operating expenses.'],
        ['proFormaOtherExpenses', 'Stabilized other operating costs / month', 0, '$', 'Any additional recurring operating expenses.']
      ]
    }
  };

  const tcFeeHint = 'TC fees vary; expect at least $1,000 for a subject-to transaction. With a land trust, the fee may be up to $3,500 depending on the TC.';
  const assignmentFeeHint = 'Auto-fills from the interest rate. Edit to override. Tap "Fee guide" for details.';
  const assignmentFeeGuide = [
    'Rate 0%: $15,000',
    'Over 0% to 3%: $10,000',
    'Over 3% to 5%: $7,500',
    'Over 5% to 8%: $5,000',
    'Over 8%: enter a custom fee',
    'Cash-flow reference: $2,000 of fee per $100 of monthly cash flow (does not set the auto-fill).',
    'Repairs, rural markets, little equity and 1800-1970 homes needing major rehab can push the fee lower. More buyer equity supports a higher fee.',
    'Buyers generally want to be all-in at 8-10% of the purchase price, including cash to seller and the fee.'
  ];
  const NOVATION_RENEGOTIATE_MARGIN = 5000;
  const rentalReserveFields = [
    { key: 'managementRate', label: 'Management fee', unit: '%', initial: 10, hint: 'Optional; suggested 10% of rent.' },
    { key: 'maintenanceReserveRate', label: 'Deferred maintenance reserve', unit: '%', initial: 5, hint: 'Optional; we recommend 5% of rent.' },
    { key: 'vacancyRate', label: 'Vacancy reserve', unit: '%', initial: 5, hint: 'Optional; suggested 5% of rent.' }
  ];
  const additionalMonthlyExpenseFields = [
    { key: 'advertising', label: 'Advertising (Optional)', unit: '$', initial: 0 },
    { key: 'cableInternet', label: 'Cable / Internet (Optional)', unit: '$', initial: 0 },
    { key: 'waterSewerTrash', label: 'Water / Sewer / Trash (Optional)', unit: '$', initial: 0 },
    { key: 'landscapingSnow', label: 'Landscaping / Snow (Optional)', unit: '$', initial: 0 },
    { key: 'cleaning', label: 'Cleaning (Optional)', unit: '$', initial: 0 },
    { key: 'poolSpaMaintenance', label: 'Pool / Spa Maintenance (Optional)', unit: '$', initial: 0 },
    { key: 'miscOther', label: 'Other Monthly Expense (Optional)', unit: '$', initial: 0 }
  ];
  const acquisitionCostFields = [
    { key: 'realtorCommissionRate', label: 'Realtor commission', unit: '%', initial: 1, hint: 'Suggested 1–3% of purchase price; a negotiated flat fee below overrides this percentage.' },
    { key: 'realtorCommissionFlat', label: 'Negotiated realtor flat fee', unit: '$', initial: 0 },
    { key: 'otherAcquisitionCosts', label: 'Other acquisition costs', unit: '$', initial: 0 }
  ];
  const creativeModes = {
    subjectTo: {
      label: 'Subject-To',
      description: 'Keep the existing mortgage in place. Start with the loan balance and statement payment; cash to the seller can be estimated from the purchase price. No underwriting is complete without a current mortgage statement.',
      groups: [
        {
          title: 'Existing mortgage',
          fields: [
            { key: 'loanBalance', label: 'Current loan balance', unit: '$', initial: 0 },
            { key: 'monthlyPayment', label: 'Monthly P&I payment', unit: '$', initial: 0, placeholder: '0', hint: 'No underwriting is complete without a current mortgage statement. Use its payment amount; advanced details can estimate a payment for initial analysis.' }
          ]
        },
        {
          title: 'Cash to close',
          fields: [
            { key: 'cashToSeller', label: 'Cash to seller (optional override)', unit: '$', initial: '', placeholder: 'Auto-calculated', hint: 'Leave blank to estimate purchase price minus the current loan balance.' },
            { key: 'arrears', label: 'Arrears / reinstatement', unit: '$', initial: 0 },
            { key: 'tcFee', label: 'TC fee', unit: '$', initial: 1000, hint: tcFeeHint }
          ]
        },
        {
          title: 'Monthly plan',
          fields: [
            { key: 'monthlyRent', label: 'Expected monthly rent', unit: '$', initial: 0 },
            { key: 'hoaFee', label: 'Monthly HOA fee (optional)', unit: '$', initial: 0 },
            { key: 'monthlyExpenses', label: 'Taxes, insurance & other monthly costs', unit: '$', initial: 0, hint: 'Enter costs not itemized in More Info Needed.' }
          ]
        }
      ],
      advancedFields: [
        { key: 'loanRate', label: 'Current interest rate', unit: '%', initial: '' },
        { key: 'loanYears', label: 'Years remaining', unit: 'years', initial: '' },
        ...rentalReserveFields,
        ...additionalMonthlyExpenseFields,
        { key: 'closingCosts', label: 'Closing / legal costs', unit: '$', initial: 0 },
        { key: 'repairsUpfront', label: 'Upfront repairs', unit: '$', initial: 0 },
        { key: 'assignmentFee', label: 'Assignment fee', unit: '$', initial: '', hint: assignmentFeeHint, guide: assignmentFeeGuide },
        { key: 'sellerCarryDownPayment', label: 'Seller carry / private loan down payment', unit: '$', initial: 0 },
        ...acquisitionCostFields,
        { key: 'sellerCarryPayment', label: 'Additional seller-note payment', unit: '$', initial: 0 }
      ]
    },
    wrap: {
      label: 'Wrap',
      description: 'Model the acquisition, the underlying mortgage, and the buyer-financed sale. No underwriting is complete without a current mortgage statement.',
      groups: [
        {
          title: 'Acquisitions — What We Pay',
          fields: [
            { key: 'acquisitionPrice', label: 'Acquisition Price', unit: '$', initial: 0 },
            { key: 'repairsUpfront', label: 'Rehab Estimate', unit: '$', initial: 0 },
            { key: 'annualPropertyTaxes', label: 'Taxes / Year', unit: '$', initial: 0 },
            { key: 'monthlyInsurance', label: 'Insurance / Month', unit: '$', initial: 0 },
            { key: 'marketRent', label: 'Market Rent (For Reference Only)', unit: '$', initial: 0, hint: 'For reference only; not used in the wrap cash-flow formula.' }
          ]
        },
        {
          title: 'Underlying Financing — The Loan Underneath',
          fields: [
            { key: 'loanBalance', label: 'Loan Balance', unit: '$', initial: 0 },
            { key: 'loanRate', label: 'Interest Rate', unit: '%', initial: '' },
            { key: 'loanYears', label: 'Years Left', unit: 'years', initial: '' },
            { key: 'monthlyPayment', label: 'Payment (P&I = Principal and Interest)', unit: '$', initial: 0, placeholder: '0', hint: 'Always get a copy of the mortgage statement. Enter its P&I payment; $0 uses the balance, interest rate, and years left to estimate a payment for preliminary analysis.' }
          ]
        },
        {
          title: 'Sale Side — What We Sell It For',
          fields: [
            { key: 'salePrice', label: 'Sale Price', unit: '$', initial: 0 },
            { key: 'buyerDownPayment', label: 'Down Payment', unit: '$', initial: 0 },
            { key: 'buyerRate', label: 'Interest Rate', unit: '%', initial: '' },
            { key: 'buyerYears', label: 'Term (Years)', unit: 'years', initial: 30 }
          ],
          derivedLabel: 'Financed Amount'
        },
        {
          title: 'Monthly HOA',
          fields: [
            { key: 'hoaFee', label: 'HOA Fee', unit: '$', initial: 0 }
          ]
        }
      ],
      advancedFields: [
        { key: 'cashToSeller', label: 'Cash To Seller', unit: '$', initial: '', placeholder: 'Auto-Calculated', hint: 'Leave blank to estimate acquisition price minus the underlying loan balance; enter an amount to override.' },
        { key: 'reinstatementFees', label: 'Reinstatement Fees', unit: '$', initial: 0 },
        { key: 'advertisingFee', label: 'Advertising Fee (Flat, Upfront)', unit: '$', initial: 0 },
        { key: 'assignmentFee', label: 'Assignment Fee', unit: '$', initial: '', hint: assignmentFeeHint, guide: assignmentFeeGuide },
        { key: 'tcFee', label: 'TC Fee', unit: '$', initial: 1000, hint: tcFeeHint },
        { key: 'closingCosts', label: 'Closing / Legal Costs', unit: '$', initial: 0 },
        { key: 'realtorCommissionRate', label: 'Realtor Fee (Optional)', unit: '%', initial: 0, hint: 'Enter the agreed percentage of the acquisition price, or use the flat-fee field below.' },
        { key: 'realtorCommissionFlat', label: 'Negotiated Realtor Flat Fee (Optional)', unit: '$', initial: 0, hint: 'A negotiated flat fee overrides the percentage above.' }
      ]
    },
    sellerFinance: {
      label: 'Seller Finance',
      description: 'Set the price and loan terms with the seller, then compare the seller payment with rent after monthly costs.',
      groups: [
        {
          title: 'Seller-financed terms',
          fields: [
            { key: 'downPaymentRate', label: 'Down payment', unit: '%', initial: 0 },
            { key: 'interestRate', label: 'Interest rate', unit: '%', initial: '' },
            { key: 'amortizationYears', label: 'Amortization term', unit: 'years', initial: 30 }
          ]
        },
        {
          title: 'Entry fee & cash invested',
          fields: [
            { key: 'assignmentFee', label: 'Assignment fee', unit: '$', initial: '', hint: assignmentFeeHint, guide: assignmentFeeGuide },
            { key: 'repairsUpfront', label: 'Repairs', unit: '$', initial: 0, hint: 'Included in cash invested for the cash-on-cash return.' },
            { key: 'closingRate', label: 'Closing costs', unit: '%', initial: 0, hint: 'Percent of the purchase price.' },
            { key: 'holdingRate', label: 'Holding costs', unit: '%', initial: 0, hint: 'Percent of the purchase price (utilities, taxes and insurance carried before the property is rented or sold).' },
            { key: 'tcFee', label: 'TC fee', unit: '$', initial: 1000, hint: tcFeeHint },
            { key: 'otherAcquisitionCosts', label: 'Other', unit: '$', initial: 0, hint: 'Any other cost to get into the deal (title, legal, marketing, etc.). Included in cash invested.' }
          ]
        },
        {
          title: 'Monthly plan',
          fields: [
            { key: 'monthlyRent', label: 'Expected monthly rent', unit: '$', initial: 0 },
            { key: 'hoaFee', label: 'Monthly HOA fee (optional)', unit: '$', initial: 0 },
            { key: 'monthlyExpenses', label: 'Taxes, insurance & other monthly costs', unit: '$', initial: 0, hint: 'Enter costs not itemized in More Info Needed.' }
          ]
        }
      ],
      advancedFields: [
        { key: 'paymentOverride', label: 'Monthly payment to seller', unit: '$', initial: '', placeholder: 'Calculate from terms', hint: 'Optional: enter an agreed payment to override the estimate.' },
        { key: 'balloonYears', label: 'Balloon due in', unit: 'years', initial: 0 },
        ...rentalReserveFields,
        ...additionalMonthlyExpenseFields,
        ...acquisitionCostFields.filter((field) => field.key !== 'otherAcquisitionCosts')
      ]
    }
  };
  const creativeValues = Object.fromEntries(Object.entries(creativeModes).map(([mode, config]) => {
    const values = {};
    [...config.groups.flatMap((group) => group.fields), ...config.advancedFields]
      .forEach((field) => { values[field.key] = field.initial; });
    return [mode, values];
  }));
  const creativeAssignmentFeeOverrides = Object.fromEntries(
    Object.keys(creativeModes).map((mode) => [mode, false])
  );
  let activeCreativeMode = 'subjectTo';

  const tabs = Array.from(document.querySelectorAll('.calc-tab'));
  const commonInputs = Array.from(document.querySelectorAll('[data-common]'));
  const sellerAskField = document.getElementById('seller-ask-field');
  const sellerAskDecision = document.getElementById('seller-ask-decision');
  const dealContractField = document.getElementById('deal-contract-field');
  const dealFeeField = document.getElementById('deal-fee-field');
  const dealRepairsField = document.getElementById('deal-repairs-field');
  const quickRehabField = document.getElementById('quick-rehab-field');
  const dealClosingField = document.getElementById('deal-closing-field');
  const dealHoldingField = document.getElementById('deal-holding-field');
  const dealCmvField = document.getElementById('deal-cmv-field');
  const rehabLevelSelect = document.getElementById('rehab-level');
  const standardRehabOptions = Array.from(rehabLevelSelect.options, (option) => ({
    value: option.value,
    label: option.textContent
  }));
  const assignmentFeeInput = document.getElementById('deal-fee');
  const assignmentFeeGuidance = document.getElementById('deal-fee-guidance');
  const closingCostInput = document.getElementById('deal-closing');
  const closingCostGuidance = document.getElementById('buyer-closing-guidance');
  const repairBudgetInput = document.getElementById('deal-repairs');
  const repairBudgetGuidance = document.getElementById('repair-budget-guidance');
  const holdingCostInput = document.getElementById('deal-holding');
  const holdingCostGuidance = document.getElementById('holding-cost-guidance');
  const standardHoldingCostGuidance = holdingCostGuidance.textContent;
  const comparePanel = document.getElementById('compare-panel');
  const strategyPanel = document.getElementById('strategy-panel');
  const referencePanel = document.getElementById('reference-panel');
  const arvPanel = document.getElementById('arv-panel');
  const calculatorLayout = document.getElementById('calculator-layout');
  const inputsPanel = document.getElementById('calc-inputs-card');
  const strategyFields = document.getElementById('strategy-fields');
  const strategyResults = document.getElementById('strategy-results');
  const strategyTitle = document.getElementById('strategy-title');
  const strategyDescription = document.getElementById('strategy-description');
  const flipCostNote = document.getElementById('flip-cost-note');
  const flipCostNoteText = document.getElementById('flip-cost-note-text');
  const flipCalculatorView = document.getElementById('flip-calculator-view');
  const creativeCalculatorView = document.getElementById('creative-calculator-view');
  const creativeModeSwitch = document.getElementById('creative-mode-switch');
  const creativeModeDescription = document.getElementById('creative-mode-description');
  const creativeModeFields = document.getElementById('creative-mode-fields');
  const creativeResults = document.getElementById('creative-results');
  const compareResults = document.getElementById('compare-results');
  const status = document.getElementById('calc-status');
  let activeStrategy = 'compare';
  let assignmentFeeWasManuallyEdited = false;
  // ARV, CMV and the Rental repair budget start from the Flip tab (the base) and then run
  // independently: editing them on Rental, Wholetail or Novation never changes the other tabs.
  const independentTabs = ['rental', 'wholetail', 'novation'];
  const ownFeeTabs = ['rental', 'wholetail', 'novation', 'multifamily'];
  const baseDealValues = { arv: 0, cmv: 0 };
  const tabDealOverrides = { rental: {}, wholetail: {}, novation: {} };
  let rentalRepairOverride = null;
  function tabDealValue(tab, field) {
    const override = tabDealOverrides[tab] && tabDealOverrides[tab][field];
    return override === undefined ? baseDealValues[field] : override;
  }
  function loadTabDealValues(strategy) {
    ['arv', 'cmv'].forEach((field) => {
      const input = commonInputs.find((item) => item.dataset.common === field);
      if (input) input.value = String(independentTabs.includes(strategy) ? tabDealValue(strategy, field) : baseDealValues[field]);
    });
    const note = document.getElementById('tab-independence-note');
    if (note) note.hidden = !independentTabs.includes(strategy);
  }
  let wholetailBaseRepairBudget = 5000;
  let nonWholetailRepairBudget = 0;
  let flipRepairWasManuallyEdited = false;
  let novationRepairBudget = 0;
  let novationFee = 35000;
  let wholetailFee = 5000;
  let rentalFee = 15000;
  let multifamilyFee = 10000;
  let sharedAssignmentFee = 15000;
  let rentalSnapshot = null;
  const strategySnapshots = {};
  let nonNovationClosingRate = Number(closingCostInput.value);
  let novationClosingRate = 2;
  let nonNovationHoldingRate = Number(holdingCostInput.value);
  let novationHoldingRate = 0;
  let rentalClosingRate = 2;
  let rentalHoldingRate = 3;
  let nonRentalClosingRate = Number(closingCostInput.value);
  let nonRentalHoldingRate = Number(holdingCostInput.value);
  let standardRehabSelection = rehabLevelSelect.value;
  let novationRehabSelection = '5000';
  let wholetailRehabSelection = '5000';
  let selectedWholetailRepairs = new Set();
  let rehabMode = 'mid';
  let rehabTier = 'mid';
  let selectedAddons = new Set();
  let addonVariants = {
    foundation: 'piers',
    roof: 'standard',
    hvac: 'exterior',
    windows: 'standard',
    plumbing: 'repairs',
    electrical: 'panel',
    well: 'minorRepair',
    septic: 'minorRepair'
  };

  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });
  const currencyWithCents = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const assignmentFeeDefaults = { flip: 25000, rental: 15000, wholetail: 5000, novation: 35000, multifamily: 10000 };
  const novationRehabOptions = [
    { value: '5000', label: 'Light - $5,000' },
    { value: '10000', label: 'Medium - $10,000' },
    { value: '25000', label: 'Major - $25,000' }
  ];
  const wholetailRepairOptions = [
    { key: 'roof', label: 'Roof', estimate: 10000, detail: 'Standard roof replacement estimate' },
    { key: 'hvac', label: 'HVAC', estimate: 8000, detail: 'New unit with exterior-only installation' },
    { key: 'waterHeater', label: 'Water heater', estimate: 1500, detail: 'Standard replacement estimate' }
  ];

  function amount(value) {
    return currency.format(Number.isFinite(value) ? value : 0);
  }

  function amountWithCents(value) {
    return currencyWithCents.format(Number.isFinite(value) ? value : 0);
  }

  function percent(value) {
    return `${(Number.isFinite(value) ? value : 0).toFixed(1)}%`;
  }

  function rentRatePercent(value) {
    return `${(Math.floor(value * 100) / 100).toFixed(2)}%`;
  }

  function updateQuickRehabOptions(strategy) {
    const isNovation = strategy === 'novation';
    const isWholetail = strategy === 'wholetail';
    const options = isNovation || isWholetail ? novationRehabOptions : standardRehabOptions;
    const selectedValue = isNovation
      ? novationRehabSelection
      : isWholetail ? wholetailRehabSelection : standardRehabSelection;
    document.getElementById('estimate-repairs').textContent = isWholetail ? 'Apply' : 'Use estimate';
    rehabLevelSelect.replaceChildren(...options.map(({ value, label }) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      return option;
    }));
    rehabLevelSelect.value = selectedValue;
  }

  function titleCaseLabel(label) {
    return label.replace(/(^|[\s/(-])([a-z])/g, (_, boundary, letter) =>
      `${boundary}${letter.toUpperCase()}`
    );
  }

  function wholetailRepairAddonTotal() {
    return wholetailRepairOptions.reduce((total, option) =>
      total + (selectedWholetailRepairs.has(option.key) ? option.estimate : 0), 0);
  }

  function updateWholetailRepairBudget() {
    repairBudgetInput.value = String(wholetailBaseRepairBudget + wholetailRepairAddonTotal());
    const warning = document.getElementById('wholetail-repair-warning');
    if (warning) warning.hidden = readNumber(repairBudgetInput) <= 15000;
  }

  function createWholetailRepairOptions() {
    const section = document.createElement('section');
    section.className = 'wholetail-repair-options';
    const heading = document.createElement('h3');
    heading.textContent = 'Optional major repairs';
    const options = document.createElement('div');
    options.className = 'wholetail-repair-options-list';

    wholetailRepairOptions.forEach((option) => {
      const label = document.createElement('label');
      label.className = 'wholetail-repair-option';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.dataset.wholetailAddon = option.key;
      input.checked = selectedWholetailRepairs.has(option.key);
      const copy = document.createElement('span');
      copy.className = 'wholetail-repair-option-copy';
      const name = document.createElement('strong');
      name.textContent = option.label;
      const detail = document.createElement('small');
      detail.textContent = option.detail;
      copy.append(name, detail);
      const estimate = document.createElement('strong');
      estimate.className = 'wholetail-repair-option-estimate';
      estimate.textContent = `+${amount(option.estimate)}`;
      label.append(input, copy, estimate);
      options.appendChild(label);
    });

    const warning = document.createElement('small');
    warning.id = 'wholetail-repair-warning';
    warning.className = 'wholetail-repair-warning';
    warning.textContent = 'Repair budget is above the typical Wholetail range; consider whether this should be underwritten as a Flip.';
    warning.hidden = readNumber(repairBudgetInput) <= 15000;
    section.append(heading, options, warning);
    strategyFields.appendChild(section);
  }

  function readNumber(element) {
    const parsed = Number(element.value);
    if (element.hasAttribute('data-allow-any-number')) return Number.isFinite(parsed) ? parsed : 0;
    const minAttribute = element.getAttribute('min');
    const maxAttribute = element.getAttribute('max');
    const minimum = minAttribute === null || minAttribute === '' ? 0 : Number(minAttribute);
    const maximum = maxAttribute === null || maxAttribute === '' ? Infinity : Number(maxAttribute);
    return Number.isFinite(parsed) ? Math.min(maximum, Math.max(minimum, parsed)) : minimum;
  }

  function commonValues() {
    const values = {};
    commonInputs.forEach((input) => {
      values[input.dataset.common] = input.type === 'text' ? input.value.trim() : readNumber(input);
    });
    return values;
  }

  function strategyValues() {
    const values = {};
    strategyFields.querySelectorAll('[data-strategy-value]').forEach((input) => {
      values[input.dataset.strategyValue] = input.type === 'checkbox' ? input.checked : readNumber(input);
    });
    return values;
  }

  function baseCosts(deal) {
    return deal.contract * (deal.closing + deal.holding) / 100;
  }

  function applyAssignmentFeeSettings(strategy) {
    const suggestedFee = assignmentFeeDefaults[strategy];
    assignmentFeeInput.min = '0';
    assignmentFeeInput.step = 'any';
    if (suggestedFee === undefined) {
      assignmentFeeGuidance.textContent = strategy === 'compare'
        ? `Auto-fill: Flip ${amount(assignmentFeeDefaults.flip)}, Rental ${amount(assignmentFeeDefaults.rental)}, Wholetail ${amount(assignmentFeeDefaults.wholetail)}, Novation ${amount(assignmentFeeDefaults.novation)}. Customize each independent fee on its tab.`
        : `No preset assignment fee applies to ${strategy} deals; enter a custom amount.`;
      return;
    }

    if (strategy === 'rental') {
      assignmentFeeInput.value = String(rentalFee);
    } else if (strategy === 'wholetail') {
      assignmentFeeInput.value = String(wholetailFee);
    } else if (strategy === 'novation') {
      assignmentFeeInput.value = String(novationFee);
    } else if (strategy === 'multifamily') {
      assignmentFeeInput.value = String(multifamilyFee);
    } else if (!assignmentFeeWasManuallyEdited) {
      assignmentFeeInput.value = String(suggestedFee);
    }
    assignmentFeeGuidance.textContent = strategy === 'wholetail'
      ? `Wholetail fee auto-fills to ${amount(suggestedFee)}. Type any amount to override it; there is no minimum.`
      : strategy === 'flip'
        ? `Flip fee auto-fills to ${amount(suggestedFee)}. Type any amount to override it; there is no minimum.`
      : strategy === 'rental'
        ? `Rental fee auto-fills to ${amount(suggestedFee)}. Type any non-negative amount to override it.`
      : strategy === 'novation'
        ? `Novation fee auto-fills to ${amount(suggestedFee)}. Type any non-negative amount to override it.`
      : strategy === 'multifamily'
        ? `Multifamily fee auto-fills to ${amount(suggestedFee)} and stays separate from the Flip fee. Type any non-negative amount to override it.`
        : '';
  }

  const rehabLevels = [
    { key: 'low', label: 'Low rehab', note: 'Rental-grade materials and finishes.' },
    { key: 'mid', label: 'Mid rehab', note: 'Cheaper materials; retain salvageable or paintable items.' },
    { key: 'midPlus', label: 'Mid-plus rehab', note: 'Broader updates with fewer reusable finishes.' },
    { key: 'full', label: 'Full rehab', note: 'Includes interior cosmetics.' },
    { key: 'exterior', label: 'Full + exterior', note: 'Adds exterior cosmetics to the interior scope.' },
    { key: 'major', label: 'Full + some Big 6', note: 'Add selected major systems or repairs below.' },
    { key: 'gut', label: 'Gut job', note: 'Down to the studs.' }
  ];
  const rehabRates = {
    mid: { low: 22, mid: 30, midPlus: 35, full: 40, exterior: 45, major: 55, gut: 67 },
    higher: { low: 30, mid: 40, midPlus: 45, full: 50, exterior: 55, major: 60, gut: 72 }
  };
  const rehabSafetyCushion = 5;
  const rehabAddons = [
    { key: 'foundation', label: 'Foundation', variants: {
      piers: { label: 'Piers / leveling', rate: 10, minimum: 15000 },
      major: { label: 'Major repair', rate: 25, minimum: 35000 }
    } },
    { key: 'roof', label: 'Roof', variants: {
      standard: { label: 'Architectural shingles · up to 1,800 sq ft', rate: 0, minimum: 10000 },
      larger: { label: 'Architectural shingles · over 1,800 sq ft', rate: 0, minimum: 15000 },
      historic: { label: 'Historic / Spanish Terra Cotta', rate: 0, minimum: 25000 },
      metal: { label: 'Metal roof · $12/sq ft (~$12,000 average)', rate: 12, minimum: 12000 }
    } },
    { key: 'hvac', label: 'HVAC', variants: {
      exterior: { label: 'New unit replace/install · exterior only', rate: 0, minimum: 8000 },
      complete: { label: 'New unit + complete install', rate: 0, minimum: 12000 },
      large: { label: '2,500+ sq ft', rate: 0, minimum: 18000 }
    } },
    { key: 'waterHeater', label: 'Water heater', rate: 0, minimum: 1500 },
    { key: 'plumbing', label: 'Plumbing', note: 'For homes built in 1880 or 1900–1950, ask about plumbing replacements and upgrades.', variants: {
      repairs: { label: 'Repairs / add-on', rate: 4.5, minimum: 5000 },
      repipe: { label: 'Full repipe', rate: 8, minimum: 8000 }
    } },
    { key: 'electrical', label: 'Electrical', note: 'For homes built in 1880 or 1900–1950, ask about a panel upgrade or complete rewire. A full rewire means a full-gut rewire behind the walls, including new interior and exterior panels and outlet upgrades to 2026 code.', variants: {
      panel: { label: 'Panel & updates', rate: 5, minimum: 6000 },
      rewire: { label: 'Full rewire', rate: 11, minimum: 12000 }
    } },
    { key: 'windows', label: 'Windows', variants: {
      standard: { label: 'Standard replacement', rate: 0, minimum: 8000 },
      premium: { label: 'Premium replacement', rate: 0, minimum: 12000 }
    } },
    { key: 'well', label: 'Well', variants: {
      minorRepair: { label: 'Minor repair', rate: 0, minimum: 8000 },
      newInstall: { label: 'New well', rate: 0, minimum: 15000 }
    } },
    { key: 'septic', label: 'Septic', variants: {
      minorRepair: { label: 'Minor repair', rate: 0, minimum: 10000 },
      newInstall: { label: 'New install', rate: 0, minimum: 30000 }
    } }
  ];

  function flipResult(deal, options) {
    const usesStandardCosts = options.standardCosts !== false;
    const agentRate = usesStandardCosts ? options.agentCommission : 0;
    const additionalSaleRate = usesStandardCosts ? options.additionalSaleCosts : 0;
    const resaleCostRate = usesStandardCosts ? agentRate + additionalSaleRate : options.resaleCosts;
    const agentCosts = deal.arv * agentRate / 100;
    const additionalSaleCosts = deal.arv * additionalSaleRate / 100;
    const resaleCosts = deal.arv * resaleCostRate / 100;
    const usesArvCostBasis = options.arvCostBasis === true;
    const closingAndHoldingBasis = usesArvCostBasis ? deal.arv : deal.contract;
    const buyerClosingCosts = closingAndHoldingBasis * deal.closing / 100;
    const holdingCosts = closingAndHoldingBasis * deal.holding / 100;
    const loanPointsRate = options.loanPoints || 0;
    const loanInterestRate = options.loanInterestRate || 0;
    const loanToCost = options.loanToCost === undefined ? 90 : options.loanToCost;
    const monthsHeld = options.monthsHeld === undefined ? 3 : options.monthsHeld;
    const financingRate = loanToCost / 100 * (loanPointsRate / 100 + loanInterestRate / 100 / 12 * monthsHeld);
    const financingCost = (deal.contract + deal.fee + deal.repairs) * financingRate;
    const total = deal.contract + deal.fee + deal.repairs + buyerClosingCosts + holdingCosts + resaleCosts + financingCost;
    const profit = deal.arv - total;
    const roi = total > 0 ? profit / total * 100 : 0;
    const seventyRuleMaxOffer = deal.arv * 0.7 - deal.repairs - deal.fee;
    const allInPercentOfArv = deal.arv > 0 ? (deal.contract + deal.fee + deal.repairs) / deal.arv * 100 : 0;
    const maxOffer = Math.floor(usesArvCostBasis
      ? (deal.arv - resaleCosts - buyerClosingCosts - holdingCosts - deal.repairs - options.targetProfit - deal.fee -
        financingRate * (deal.fee + deal.repairs)) / (1 + financingRate)
      : (deal.arv - resaleCosts - options.targetProfit - (deal.repairs + deal.fee) * (1 + financingRate)) /
        (1 + (deal.closing + deal.holding) / 100 + financingRate));
    const agentFeeRate = options.agentFeeFromAssignment || 0;
    const minimumNetFee = options.minimumNetFee || 0;
    const agentFeeFromAssignment = deal.contract * agentFeeRate / 100;
    const netFee = deal.fee - agentFeeFromAssignment;
    const maxContractWithMinimumFee = agentFeeRate > 0
      ? Math.max(0, (deal.fee - minimumNetFee) / (agentFeeRate / 100))
      : Infinity;
    const buyerCeiling = Math.max(0, maxOffer);
    const feeLimits = Number.isFinite(maxContractWithMinimumFee) && maxContractWithMinimumFee < buyerCeiling;
    const suggestedPrice = feeLimits ? Math.floor(maxContractWithMinimumFee) : buyerCeiling;
    const costBreakdown = usesStandardCosts
      ? [
          [`Agent fee on resale (${percent(agentRate)})`, amount(agentCosts)],
          [`Second Closing Costs (${percent(additionalSaleRate)})`, amount(additionalSaleCosts)],
          [`1st Closing Costs (${percent(deal.closing)})`, amount(buyerClosingCosts)],
          [`Combined transaction rates`, percent(resaleCostRate + deal.closing)],
          [`Holding costs (${percent(deal.holding)})`, amount(holdingCosts)],
          [`Financing costs (${percent(loanPointsRate)} points, ${percent(loanInterestRate)} interest, ${monthsHeld} mo)`, amount(financingCost)]
        ]
      : [
          [`Custom resale costs (${percent(resaleCostRate)})`, amount(resaleCosts)],
          [`1st Closing Costs (${percent(deal.closing)})`, amount(buyerClosingCosts)],
          [`Combined transaction rates`, percent(resaleCostRate + deal.closing)],
          [`Holding costs (${percent(deal.holding)})`, amount(holdingCosts)],
          [`Financing costs (${percent(loanPointsRate)} points, ${percent(loanInterestRate)} interest, ${monthsHeld} mo)`, amount(financingCost)]
        ];
    return {
      primary: ['Estimated buyer profit', amount(profit)],
      secondary: [
        ['Buyer all-in, including sale costs', amount(total)],
        ...costBreakdown,
        ['Suggested seller price', amount(suggestedPrice)],
        ['Profit margin on ARV', percent(deal.arv > 0 ? profit / deal.arv * 100 : 0)],
        ['Buyer ROI (profit ÷ all-in cost)', percent(roi)],
        ['70% rule max offer', amount(Math.max(0, seventyRuleMaxOffer)),
          `ARV × 70% less repairs and your fee. The buyer's price + fee + repairs is ${percent(allInPercentOfArv)} of ARV.`]
      ],
      compare: {
        label: 'Buyer profit',
        swapCeiling: true,
        metricTone: 'white',
        value: profit,
        status: profit >= options.targetProfit ? 'Close it' : 'Kill it',
        ceilingLabel: 'Suggested Max Seller Offer',
        ceiling: suggestedPrice
      },
      suggestedPrice,
      feeLimits,
      profit,
      total,
      maxOffer,
      resaleCostRate,
      agentCosts,
      additionalSaleCosts,
      buyerClosingCosts,
      holdingCosts,
      financingCost,
      roi,
      seventyRuleMaxOffer,
      allInPercentOfArv,
      monthsHeld,
      loanPointsRate,
      loanInterestRate,
      usesArvCostBasis,
      netFee,
      agentFeeFromAssignment,
      maxContractWithMinimumFee
    };
  }

  function loanPayment(principal, annualRate, years) {
    const months = years * 12;
    if (principal <= 0 || months <= 0) return 0;
    const monthlyRate = annualRate / 1200;
    if (monthlyRate === 0) return principal / months;
    const factor = Math.pow(1 + monthlyRate, months);
    return principal * monthlyRate * factor / (factor - 1);
  }

  const rentMultipliers = { 1: 100, 1.5: 75, 2: 50, 3: 35 };

  function rentalResult(deal, options, unitCount) {
    const units = unitCount || 1;
    const rentMultiplier = rentMultipliers[options.rentTarget] || 0;
    const cashBuyerValue = options.monthlyRent * units * rentMultiplier;
    const cashBuyerMaxOffer = cashBuyerValue - deal.repairs - deal.fee;
    const annualGross = options.monthlyRent * units * 12;
    const collected = annualGross * (1 - options.vacancy / 100);
    const noi = collected * (1 - options.operatingCosts / 100);
    const acquisitionBasis = deal.contract + deal.fee + deal.repairs;
    // Blank ARV or contract price: default rent alone must not produce bogus metrics.
    const hasDealInputs = deal.arv > 0 && deal.contract > 0;
    const capRate = hasDealInputs && acquisitionBasis > 0 ? noi / acquisitionBasis * 100 : 0;
    const costRate = (deal.closing + deal.holding) / 100;
    const capValue = options.targetCap > 0 ? noi / (options.targetCap / 100) : 0;
    const capMaxOffer = options.targetCap > 0 ? (capValue - deal.repairs) / (1 + costRate) - deal.fee : 0;
    const arvMaxOffer = deal.arv > 0 ? (deal.arv - deal.repairs) / (1 + costRate) - deal.fee : Infinity;
    const arvLimited = arvMaxOffer < capMaxOffer;
    const maxOffer = Math.min(capMaxOffer, arvMaxOffer);
    const priceAndFee = deal.contract + deal.fee;
    const closingAndHolding = priceAndFee * (deal.closing + deal.holding) / 100;
    const buyerAgentFeeRate = options.buyerAgentFee || 0;
    const buyerAgentFee = priceAndFee * buyerAgentFeeRate / 100;
    const refinanceCostRate = options.refinanceCostRate || 0;
    const refinanceLtv = options.refinanceLtv === undefined ? 80 : options.refinanceLtv;
    const grossRefinanceProceeds = deal.arv * refinanceLtv / 100;
    const refinanceCosts = grossRefinanceProceeds * refinanceCostRate / 100;
    const refinanceMonthlyPayment = loanPayment(grossRefinanceProceeds, options.interestRate, options.loanTerm);
    const monthlyCashFlowAfterRefinance = noi / 12 - refinanceMonthlyPayment;
    const loan = priceAndFee * (1 - options.downPayment / 100);
    const annualDebt = loanPayment(loan, options.interestRate, options.loanTerm) * 12;
    const annualCashFlow = noi - annualDebt;
    const refinanceAnnualDebt = refinanceMonthlyPayment * 12;
    const dscrBefore = annualDebt > 0 ? noi / annualDebt : null;
    const dscrAfter = refinanceAnnualDebt > 0 ? noi / refinanceAnnualDebt : null;
    const dscrText = (value) => value === null ? 'N/A (no loan)' : `${value.toFixed(2)}x`;
    const dscrNote = 'NOI divided by yearly loan payments. 1.00x is break-even; lenders usually want 1.20x or higher.';
    const cashInvested = priceAndFee * options.downPayment / 100 + deal.repairs +
      closingAndHolding + buyerAgentFee;
    const coc = hasDealInputs && cashInvested > 0 ? annualCashFlow / cashInvested * 100 : 0;
    const allInCost = priceAndFee + deal.repairs + closingAndHolding + buyerAgentFee;
    const rentToAllIn = hasDealInputs && allInCost > 0 ? options.monthlyRent / allInCost * 100 : 0;
    const rentTargetPercent = `${options.rentTarget}%`;
    const rentStatus = rentToAllIn < 1
      ? 'Below 1% minimum'
      : rentToAllIn < options.rentTarget
        ? `Meets 1% minimum; below ${rentTargetPercent} target`
        : `Meets ${rentTargetPercent} target`;
    const equity = hasDealInputs ? deal.arv - allInCost : 0;
    const refinanceCash = grossRefinanceProceeds - refinanceCosts - allInCost;
    const isBrrrr = hasDealInputs && allInCost > 0 && refinanceCash >= 0;
    const brrrrResult = !hasDealInputs || allInCost <= 0
      ? 'Enter ARV and costs to evaluate'
      : isBrrrr
        ? `Yes · ${amount(refinanceCash)} potential cash out`
        : `No · ${amount(-refinanceCash)} left in after refinance`;
    const refinanceProceedsNet = grossRefinanceProceeds - refinanceCosts;
    const cashLeftInDeal = Math.max(0, allInCost - refinanceProceedsNet);
    const cashOutAtRefinance = Math.max(0, refinanceProceedsNet - allInCost);
    const annualCashFlowAfterRefinance = monthlyCashFlowAfterRefinance * 12;
    const cocAfter = cashLeftInDeal > 0 ? annualCashFlowAfterRefinance / cashLeftInDeal * 100 : null;
    const equityAfterRefinance = deal.arv - grossRefinanceProceeds;
    const rentFactor = 12 * (1 - options.vacancy / 100) * (1 - options.operatingCosts / 100);
    const rentForDebt = (debt) => rentFactor > 0 ? debt / rentFactor : 0;
    const breakEvenRentBefore = rentForDebt(annualDebt);
    const breakEvenRentAfter = rentForDebt(refinanceAnnualDebt);
    const dscrTargetRentBefore = rentForDebt(annualDebt * 1.2);
    const dscrTargetRentAfter = rentForDebt(refinanceAnnualDebt * 1.2);
    const rentNote = `Total monthly rent across ${units} unit${units === 1 ? '' : 's'}. You enter ${amount(options.monthlyRent * units)}.`;
    const dealChecks = [
      { label: 'COC Return', value: hasDealInputs ? percent(coc) : 'N/A', detail: hasDealInputs ? 'Minimum 10%' : 'Enter ARV and contract price', qualifies: hasDealInputs && coc >= 10 },
      {
        label: 'BRRRR',
        value: brrrrResult,
        detail: `${percent(refinanceLtv)} ARV refinance covers all-in costs and fees`,
        qualifies: isBrrrr
      },
      {
        label: 'Equity before BRRRR',
        value: hasDealInputs ? amount(equity) : 'N/A',
        detail: hasDealInputs ? 'Minimum $10,000 before refinance' : 'Enter ARV and contract price',
        qualifies: hasDealInputs && equity >= 10000
      },
      {
        label: 'Rent %',
        value: hasDealInputs ? `${rentToAllIn.toFixed(2)}%` : 'N/A',
        detail: hasDealInputs ? rentStatus : 'Enter ARV and contract price',
        qualifies: hasDealInputs && rentToAllIn >= 1
      },
      {
        label: 'DSCR after refinance',
        value: dscrText(dscrAfter),
        detail: 'Minimum 1.20x (lender standard)',
        qualifies: hasDealInputs && dscrAfter !== null && dscrAfter >= 1.2
      }
    ];
    const qualifiedChecks = dealChecks.filter((check) => check.qualifies).length;
    const returnCheckMet = dealChecks[0].qualifies || dealChecks[3].qualifies || dealChecks[4].qualifies;
    const checksCloseIt = qualifiedChecks >= 4 || (qualifiedChecks === 3 && returnCheckMet);
    const askWithinCeiling = deal.ask > 0 && maxOffer > 0 && deal.ask <= maxOffer;
    let dealRecommendation;
    let decisionNote;
    if (!hasDealInputs) {
      dealRecommendation = 'KEEP EVALUATING';
      decisionNote = 'Enter the ARV and the contract price to evaluate this rental. Default rent alone is not enough to judge a deal.';
    } else if (qualifiedChecks >= 4) {
      dealRecommendation = 'GREAT DEAL';
      decisionNote = `${qualifiedChecks} of 5 rental benchmarks met.`;
    } else if (checksCloseIt) {
      dealRecommendation = 'CLOSE IT';
      decisionNote = '3 of 5 benchmarks met, including COC Return, Rent % or DSCR.';
    } else if (deal.ask > 0) {
      dealRecommendation = askWithinCeiling ? 'CLOSE IT' : 'KILL IT';
      decisionNote = qualifiedChecks === 3
        ? '3 of 5 met, but none is COC Return, Rent % or DSCR, so the seller asking price decides: '
        : `${qualifiedChecks} of 5 benchmarks met, so the seller asking price decides: `;
      decisionNote += askWithinCeiling
        ? `the ask of ${amount(deal.ask)} is at or below the seller price ceiling of ${amount(Math.max(0, maxOffer))}.`
        : `the ask of ${amount(deal.ask)} is above the seller price ceiling of ${amount(Math.max(0, maxOffer))}.`;
    } else {
      dealRecommendation = 'KEEP EVALUATING';
      decisionNote = `${qualifiedChecks} of 5 benchmarks met. Enter the seller asking price to get a Close It or Kill It decision.`;
    }
    // The entered contract price can never beat the seller price ceiling and still read as a Close It.
    const contractOverCeiling = hasDealInputs && deal.contract > Math.max(0, maxOffer);
    if (contractOverCeiling && (dealRecommendation === 'GREAT DEAL' || dealRecommendation === 'CLOSE IT')) {
      dealRecommendation = 'KILL IT';
      decisionNote = `Your contract price of ${amount(deal.contract)} is ${amount(deal.contract - Math.max(0, maxOffer))} above the seller price ceiling of ${amount(Math.max(0, maxOffer))}. Renegotiate the price down before you close.`;
    }
    const decisionClose = dealRecommendation === 'GREAT DEAL' || dealRecommendation === 'CLOSE IT';
    const decisionModifier = decisionClose
      ? 'is-decision-close'
      : 'is-decision-kill';
    return {
      primary: [
        'Deal decision',
        dealRecommendation,
        decisionNote,
        decisionModifier
      ],
      secondary: [
        ['Estimated annual cash flow before refinance', amount(annualCashFlow)],
        ['Estimated monthly cash flow before refinance', amount(annualCashFlow / 12)],
        ['Total cash invested', amount(cashInvested),
          'Down payment on price + fee, plus repairs, closing, holding and any realtor fee. This is the amount the cash-on-cash return is measured against.'],
        ['DSCR before refinance', dscrText(dscrBefore), dscrNote],
        ['DSCR after refinance', dscrText(dscrAfter), `${dscrNote} Uses the ${percent(refinanceLtv)} refinance loan.`],
        ['Cash left in the deal after refinance', amount(cashLeftInDeal),
          cashOutAtRefinance > 0
            ? `The refinance pays back all your cash with ${amount(cashOutAtRefinance)} to spare. You have nothing left in the deal.`
            : `All-in cost (${amount(allInCost)}) minus the refinance loan after fees (${amount(refinanceProceedsNet)}). This is the cash still stuck in the property.`],
        ['Cash-on-cash after refinance', cocAfter === null ? 'No cash left in (unlimited)' : percent(cocAfter),
          'Yearly cash flow after the refinance payment, divided by the cash left in the deal.'],
        ['Equity after refinance', amount(equityAfterRefinance),
          `ARV (${amount(deal.arv)}) minus the refinance loan (${amount(grossRefinanceProceeds)}). This is what you own after the refinance.`],
        ['Break-even rent before refinance', amount(breakEvenRentBefore),
          `Monthly rent where cash flow is $0 with your purchase loan. ${rentNote}`],
        ['Break-even rent after refinance', amount(breakEvenRentAfter),
          `Monthly rent where cash flow is $0 with the refinance loan. ${rentNote}`],
        ['Rent needed for 1.20x DSCR after refinance', amount(dscrTargetRentAfter),
          `Monthly rent a lender wants to see on the refinance loan. Before the refinance it is ${amount(dscrTargetRentBefore)}. ${rentNote}`],
        ['Estimated annual NOI', amount(noi)],
        ['Estimated monthly mortgage payment after BRRRR', amount(refinanceMonthlyPayment)],
        ['Estimated monthly cash flow after BRRRR', amount(monthlyCashFlowAfterRefinance)],
        ['Cap rate at contract price', percent(capRate)],
        ['Seller price ceiling', amount(Math.max(0, maxOffer)),
          arvLimited
            ? `Limited by ARV: all-in cost (price, fee, repairs, closing and holding) cannot exceed ${amount(deal.arv)}. The target-cap price alone would allow ${amount(Math.max(0, capMaxOffer))}.`
            : `Target-cap price less repairs, your fee, and ${percent(deal.closing + deal.holding)} closing and holding costs. ARV check passed.`],
        [`Buyer-paid realtor fee (${percent(buyerAgentFeeRate)})`, amount(buyerAgentFee)],
        ['All-in cost before refinance fees', amount(allInCost)],
        [`Refinance fees (${percent(refinanceCostRate)})`, amount(refinanceCosts)],
        [`Buyer-side closing costs (${percent(deal.closing)})`, amount(priceAndFee * deal.closing / 100),
          `${percent(deal.closing)} of ${amount(priceAndFee)} (price + fee)`],
        [`Holding costs (${percent(deal.holding)})`, amount(priceAndFee * deal.holding / 100),
          `${percent(deal.holding)} of ${amount(priceAndFee)} (price + fee)`],
      ],
      dealChecks,
      qualifiedChecks,
      dealRecommendation,
      decisionClose,
      decisionNote,
      maxOffer,
      noiBreakdown: {
        monthlyRent: options.monthlyRent * units,
        annualGross,
        vacancy: options.vacancy,
        vacancyLoss: annualGross - collected,
        collected,
        operatingCosts: options.operatingCosts,
        operatingExpenses: collected - noi,
        noi
      },
      cashBuyer: {
        multiplier: rentMultiplier,
        rent: options.monthlyRent * units,
        value: cashBuyerValue,
        repairs: deal.repairs,
        fee: deal.fee,
        maxOffer: cashBuyerMaxOffer
      },
      compare: {
        label: 'Annual NOI',
        swapCeiling: true,
        metricTone: 'gold',
        value: noi,
        status: !hasDealInputs ? 'Enter deal' : capRate >= options.targetCap ? 'At target' : 'Below target',
        context: `Cap rate ${percent(capRate)}`,
        ceilingLabel: 'Suggested Max Seller Offer',
        ceiling: Math.max(0, maxOffer)
      }
    };
  }

  function wholetailResult(deal, options) {
    const resale = deal.cmv * (1 - options.resaleDiscount / 100);
    const resaleCosts = resale * options.resaleCosts / 100;
    const netResale = resale - resaleCosts;
    const buyerClosingCosts = deal.contract * deal.closing / 100;
    const holdingCosts = deal.contract * deal.holding / 100;
    const loanPointsRate = options.loanPoints || 0;
    const loanInterestRate = options.loanInterestRate || 0;
    const loanToCost = options.loanToCost === undefined ? 90 : options.loanToCost;
    const monthsHeld = options.monthsHeld === undefined ? 3 : options.monthsHeld;
    const borrowRate = loanToCost / 100;
    const financingRate = borrowRate * (loanPointsRate / 100 + loanInterestRate / 100 / 12 * monthsHeld);
    const costBasis = deal.contract + deal.fee + deal.repairs;
    const loanAmount = costBasis * borrowRate;
    const loanPointsCost = loanAmount * loanPointsRate / 100;
    const loanInterestCost = loanAmount * loanInterestRate / 100 / 12 * monthsHeld;
    const financingCost = costBasis * financingRate;
    const total = costBasis + buyerClosingCosts + holdingCosts + resaleCosts + financingCost;
    const profit = netResale - costBasis - buyerClosingCosts - holdingCosts - financingCost;
    const maxOffer = Math.floor((netResale - (deal.repairs + deal.fee) * (1 + financingRate) - options.targetProfit) /
      (1 + (deal.closing + deal.holding) / 100 + financingRate));
    const noContract = deal.contract <= 0;
    const decision = noContract
      ? 'ENTER CONTRACT PRICE'
      : profit >= options.targetProfit
        ? 'CLOSE IT'
        : profit > 0
          ? 'RENEGOTIATE IT'
          : 'KILL IT';
    const decisionNote = decision === 'ENTER CONTRACT PRICE'
      ? 'Enter the actual contract price to seller to get a decision.'
      : decision === 'CLOSE IT'
        ? `Meets your ${amount(options.targetProfit)} minimum project profit.`
        : decision === 'RENEGOTIATE IT'
          ? `Positive, but below your ${amount(options.targetProfit)} minimum project profit.`
          : 'Break-even or negative.';
    const decisionModifier = decision === 'ENTER CONTRACT PRICE'
      ? ''
      : decision === 'CLOSE IT'
        ? 'is-decision-close'
        : decision === 'RENEGOTIATE IT'
          ? 'is-decision-renegotiate'
          : 'is-decision-kill';
    const suggestedSellerContractPrice = Math.max(0, maxOffer);
    return {
      primary: ['Deal decision', decision, decisionNote, decisionModifier],
      secondary: [
        ['Quick-sale resale estimate', amount(resale)],
        [`Resale costs (${percent(options.resaleCosts)} of resale)`, amount(resaleCosts)],
        [
          'Net resale after costs',
          amount(netResale),
          'Before the assignment fee, repair budget, buyer-side closing costs, and holding costs.'
        ],
        [`Buyer-side closing costs (${percent(deal.closing)} of contract)`, amount(buyerClosingCosts)],
        [
          'Suggested seller contract price (Wholetail)',
          amount(suggestedSellerContractPrice),
          `Estimated offer based on a ${amount(options.targetProfit)} project profit target, after resale costs, the assignment fee, repair budget, buyer-side closing costs, and holding costs.`,
          'is-suggested-seller-price'
        ],
        [`Holding costs (${percent(deal.holding)} of contract)`, amount(holdingCosts)],
        ...(loanInterestRate > 0 || loanPointsRate > 0 ? [
          [`Amount borrowed (${percent(loanToCost)} of price + fee + repairs)`, amount(loanAmount)],
          [`Interest you pay (${percent(loanInterestRate)} for ${monthsHeld} months)`, amount(loanInterestCost),
            'Yearly rate ÷ 12 × months held × amount borrowed.'],
          [`Loan points you pay (${percent(loanPointsRate)})`, amount(loanPointsCost)],
          ['Total financing costs', amount(financingCost), 'Interest plus points. Included in the total project basis and the project profit.']
        ] : []),
        ['Total project basis', amount(total)],
      ],
      compare: {
        label: 'Suggested Max Seller Offer',
        value: suggestedSellerContractPrice,
        status: decision === 'ENTER CONTRACT PRICE'
          ? 'Enter contract price'
          : decision === 'CLOSE IT'
            ? 'Close it'
            : decision === 'RENEGOTIATE IT'
              ? 'Renegotiate it'
              : 'Kill it',
        context: noContract ? 'No contract price entered' : `Project profit ${amount(profit)}`
      },
      maxOffer
    };
  }

  function novationResult(deal, options) {
    const resale = deal.cmv * (1 - options.resaleDiscount / 100);
    const agentCommission = resale * options.agentCommission / 100;
    const concessions = resale * options.concessions / 100;
    const netResale = resale - agentCommission - concessions;
    const sellerClosingCosts = deal.contract * deal.closing / 100;
    const holdingCosts = deal.contract * deal.holding / 100;
    const suggestedSellerCostsRate = deal.closing + options.agentCommission + options.concessions;
    const suggestedSellerNet = resale - resale * suggestedSellerCostsRate / 100 - deal.fee - deal.repairs;
    const bufferZone = suggestedSellerNet - deal.contract;
    const sellerPayoff = options.sellerPayoff || 0;
    const hasContract = deal.contract > 0;
    const projectedNet = bufferZone + deal.fee;
    const feePercentOfResale = resale > 0 ? deal.fee / resale * 100 : 0;
    const keepRate = 1 - suggestedSellerCostsRate / 100;
    const breakEvenResale = hasContract && keepRate > 0 ? (deal.contract + deal.fee + deal.repairs) / keepRate : 0;
    const resaleCushion = resale - breakEvenResale;
    const sellerNetProceeds = deal.contract - sellerClosingCosts - sellerPayoff;
    const maxPriceCoversPayoff = deal.closing < 100 ? sellerPayoff / (1 - deal.closing / 100) : 0;
    const jvShare = options.jvShare === undefined ? 100 : Math.min(100, Math.max(0, options.jvShare));
    const shareRate = jvShare / 100;
    const netFee = deal.fee * shareRate;
    const partnerFee = deal.fee - netFee;
    const hasSplit = jvShare < 100;
    const mlsListingPrice = resale >= 1000 ? Math.round((resale + 100) / 1000) * 1000 - 100 : Math.max(0, resale);
    const hasCmv = deal.cmv > 0;
    const equityLevel = hasCmv && sellerPayoff > 0
      ? (sellerPayoff >= deal.cmv ? 'underwater' : sellerPayoff >= deal.cmv * 0.9 ? 'thin' : '')
      : '';
    const listCommission = deal.cmv * options.agentCommission / 100;
    const listClosing = deal.cmv * deal.closing / 100;
    const listNet = deal.cmv - listCommission - listClosing - sellerPayoff;
    const novationOfferPrice = hasContract ? deal.contract : Math.max(0, suggestedSellerNet);
    const novationNet = novationOfferPrice - sellerPayoff;
    const comparisonDiff = novationNet - listNet;
    const stressBasis = hasContract ? deal.contract : Math.max(0, suggestedSellerNet);
    const stressScenarios = [
      ['Target resale (base)', 0],
      ['5% price drop', 5],
      ['10% price drop', 10]
    ].map(([label, drop]) => {
      const scenarioResale = resale * (1 - drop / 100);
      const sellingCosts = scenarioResale * suggestedSellerCostsRate / 100;
      const feeLeft = scenarioResale - sellingCosts - stressBasis - deal.repairs;
      return { label, drop, resale: scenarioResale, sellingCosts, feeLeft, yourNet: feeLeft * shareRate };
    });
    // With a contract price entered, check the payoff against the ACTUAL price (less seller closing costs); otherwise against the suggested price.
    const checksActualPrice = hasContract && sellerPayoff > 0;
    const actualShortfall = checksActualPrice ? Math.max(0, -sellerNetProceeds) : 0;
    const payoffGap = sellerPayoff > 0
      ? (checksActualPrice ? maxPriceCoversPayoff - deal.contract : maxPriceCoversPayoff - suggestedSellerNet)
      : 0;
    const payoffTooHigh = payoffGap > NOVATION_RENEGOTIATE_MARGIN;
    const payoffTight = payoffGap > 0 && !payoffTooHigh;
    let decision = bufferZone >= 0
      ? 'CLOSE IT'
      : bufferZone >= -NOVATION_RENEGOTIATE_MARGIN
        ? 'RENEGOTIATE IT'
        : 'KILL IT';
    if (payoffTooHigh) decision = 'KILL IT';
    else if (payoffTight && decision === 'CLOSE IT') decision = 'RENEGOTIATE IT';
    let decisionNote = bufferZone >= 0
      ? 'Contract price is at or below the suggested seller price.'
      : bufferZone >= -NOVATION_RENEGOTIATE_MARGIN
        ? `Contract price is ${amount(-bufferZone)} over the suggested seller price. Try to bring it down.`
        : `Contract price is ${amount(-bufferZone)} over the suggested seller price.`;
    if (checksActualPrice && payoffGap > 0) {
      decisionNote = `Payoff shortfall: at your ${amount(deal.contract)} contract price the seller is short ${amount(actualShortfall)} after closing costs. The price must be at least ${amount(maxPriceCoversPayoff)} to clear the ${amount(sellerPayoff)} payoff.${bufferZone < 0 ? ` The contract is also ${amount(-bufferZone)} over the suggested seller price.` : ''}`;
    } else if (payoffTooHigh) {
      decisionNote = `The seller's ${amount(sellerPayoff)} payoff needs a contract price of at least ${amount(maxPriceCoversPayoff)}, but the most this deal can pay is ${amount(suggestedSellerNet)}.`;
    } else if (payoffTight) {
      decisionNote += ` The seller's payoff needs a price of at least ${amount(maxPriceCoversPayoff)}, slightly above the suggested ${amount(suggestedSellerNet)}.`;
    }
    const decisionModifier = decision === 'CLOSE IT'
      ? 'is-decision-close'
      : decision === 'RENEGOTIATE IT'
        ? 'is-decision-renegotiate'
        : 'is-decision-kill';
    return {
      primary: [
        'Deal decision',
        decision,
        decisionNote,
        decisionModifier
      ],
      secondary: [
        ['Quick-sale resale estimate', amount(resale)],
        ['Suggested MLS listing price', hasCmv ? amount(mlsListingPrice) : 'Enter CMV',
          `Based on as-is CMV (${amount(deal.cmv)}) minus the ${percent(options.resaleDiscount)} quick-sale discount (${amount(resale)}), then rounded to the nearest $X,900 so the price reads just under the next thousand.`,
          'is-mls-price'],
        ['Total Novation Fee (100% gross)', amount(deal.fee), 'The full fee on the deal before any JV partner or agent split.'],
        [`Your Net Fee (${percent(jvShare)} share)`, amount(netFee),
          hasSplit ? `Total fee x ${percent(jvShare)}. This is what you keep after the split.` : 'You keep 100% of the fee. Lower "Your share of the fee" to split with a JV partner or agent.',
          hasSplit ? 'is-fee-split' : ''],
        ...(hasSplit ? [[`Partner / JV share (${percent(100 - jvShare)})`, amount(partnerFee), 'The part of the fee that goes to your JV partner or agent.']] : []),
        [`Agent commissions (${percent(options.agentCommission)} of resale)`, amount(agentCommission)],
        [`Concessions (${percent(options.concessions)} of resale)`, amount(concessions)],
        ['Net resale after selling costs', amount(netResale), 'Does not include the Novation fee.'],
        [`Seller closing costs (${percent(deal.closing)} of contract)`, amount(sellerClosingCosts)],
        [
          'Suggested seller Novation price (contract price to seller)',
          amount(suggestedSellerNet),
          `Quick-sale resale after a ${options.resaleDiscount}% discount, less ${percent(suggestedSellerCostsRate)} combined seller closing costs, agent commissions, and concessions (applied to the resale price), the Novation fee, and Misc Budget (${amount(deal.repairs)}).`,
          'is-suggested-seller-price'
        ],
        [`Holding costs (${percent(deal.holding)} of contract)`, amount(holdingCosts)],
        ...(sellerPayoff > 0 ? [[
          'Seller payoff check',
          payoffGap <= 0 ? 'Payoff fits' : `Short ${amount(checksActualPrice ? actualShortfall : payoffGap)}`,
          checksActualPrice
            ? (payoffGap <= 0
              ? `Your ${amount(deal.contract)} contract price clears the seller's ${amount(sellerPayoff)} payoff after their closing costs (${amount(sellerClosingCosts)}), with ${amount(sellerNetProceeds)} to the seller.`
              : `Your ${amount(deal.contract)} contract price, less ${amount(sellerClosingCosts)} seller closing costs, leaves the seller short ${amount(actualShortfall)} on the ${amount(sellerPayoff)} payoff. The price must be at least ${amount(maxPriceCoversPayoff)}. Options: the seller brings cash to closing, the lender accepts less (short sale), or you take a smaller fee.`)
            : (payoffGap <= 0
              ? `The suggested price (${amount(suggestedSellerNet)}) clears the seller's ${amount(sellerPayoff)} payoff after their closing costs, with ${amount(-payoffGap)} to spare.`
              : `To clear the ${amount(sellerPayoff)} payoff the seller needs ${amount(maxPriceCoversPayoff)}, but this deal can only pay ${amount(suggestedSellerNet)}. Options: the seller brings cash to closing, the lender accepts less (short sale), or you take a smaller fee.`),
          payoffGap > 0 ? 'is-buffer-zone is-buffer-negative' : 'is-buffer-zone'
        ]] : []),
        [
          'Buffer zone (additional spread)',
          amount(bufferZone),
          `Suggested seller Novation price (${amount(suggestedSellerNet)}) minus your actual contract price (${amount(deal.contract)}). This is the additional spread on top of your Novation fee. Use it as room for listing price adjustments or keep it as extra profit. If it is negative, your contract price is above the suggested price.`,
          bufferZone < 0 ? 'is-buffer-zone is-buffer-negative' : 'is-buffer-zone'
        ],
        [
          'Your projected net at your contract price',
          hasContract ? amount(projectedNet) : 'Enter contract price',
          hasContract
            ? `Your Novation fee (${amount(deal.fee)}, ${percent(feePercentOfResale)} of resale) plus the Buffer zone (${amount(bufferZone)}). If the Buffer zone is negative, it comes out of your fee.${hasSplit ? ` After your ${percent(jvShare)} share: ${amount(projectedNet * shareRate)}.` : ''}`
            : 'Enter the actual contract price to seller to see what you net.',
          hasContract && projectedNet < 0 ? 'is-buffer-zone is-buffer-negative' : ''
        ],
        [
          'Break-even resale price',
          hasContract ? amount(breakEvenResale) : 'Enter contract price',
          hasContract
            ? `Lowest sale price where you still net your Novation fee at your contract price. Your quick-sale estimate is ${amount(Math.abs(resaleCushion))} ${resaleCushion >= 0 ? 'above' : 'below'} it, so ${resaleCushion >= 0 ? 'that is how far the listing price can drop before the deal stops working.' : 'the deal does not work at the quick-sale price.'}`
            : 'Enter the actual contract price to seller to see your break-even resale price.',
          hasContract && resaleCushion < 0 ? 'is-buffer-zone is-buffer-negative' : ''
        ],
        [
          'Seller walks away with',
          hasContract ? amount(sellerNetProceeds) : 'Enter contract price',
          !hasContract
            ? 'Enter the actual contract price to seller to see what the seller nets.'
            : sellerPayoff > 0
              ? (sellerNetProceeds >= 0
                ? `Contract price less seller closing costs (${amount(sellerClosingCosts)}) and the ${amount(sellerPayoff)} payoff. The payoff is covered.`
                : `Contract price less seller closing costs (${amount(sellerClosingCosts)}) and the ${amount(sellerPayoff)} payoff. The seller is short ${amount(-sellerNetProceeds)}; the contract price must be at least ${amount(maxPriceCoversPayoff)} to clear the payoff.`)
              : `Contract price less seller closing costs (${amount(sellerClosingCosts)}). Enter the seller payoff above to check that the price clears their loan.`,
          hasContract && sellerPayoff > 0 && sellerNetProceeds < 0 ? 'is-buffer-zone is-buffer-negative' : ''
        ]
      ],
      novationExtras: {
        equityLevel,
        sellerPayoff,
        cmv: deal.cmv,
        comparison: hasCmv ? {
          cmv: deal.cmv,
          commissionRate: options.agentCommission,
          commission: listCommission,
          closingRate: deal.closing,
          closing: listClosing,
          payoff: sellerPayoff,
          listNet,
          offerPrice: novationOfferPrice,
          usesSuggestedPrice: !hasContract,
          novationNet,
          diff: comparisonDiff
        } : null,
        stress: resale > 0 ? {
          scenarios: stressScenarios,
          plannedFee: deal.fee,
          shareRate,
          jvShare,
          costRate: suggestedSellerCostsRate,
          usesSuggestedPrice: !hasContract
        } : null
      },
      compare: {
        label: 'Suggested Max Seller Offer',
        value: suggestedSellerNet,
        status: decision === 'CLOSE IT'
          ? 'Close it'
          : decision === 'RENEGOTIATE IT'
            ? 'Renegotiate it'
            : 'Kill it'
      }
    };
  }

  function creativeNumber(options, key) {
    const value = Number(options[key]);
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  }

  function suggestedCreativeAssignmentFee(rateValue) {
    if (rateValue === '') return '';
    const rate = Number(rateValue);
    if (!Number.isFinite(rate)) return '';
    if (rate === 0) return 15000;
    if (rate <= 3) return 10000;
    if (rate <= 5) return 7500;
    if (rate <= 8) return 5000;
    return '';
  }

  function creativeLoanPayment(balance, enteredPayment, rate, years) {
    const payment = Number(enteredPayment);
    if (Number.isFinite(payment) && payment > 0) return payment;
    const annualRate = Number(rate);
    const term = Number(years);
    if (rate === '' || years === '' || !Number.isFinite(annualRate) || !Number.isFinite(term) || term <= 0) return 0;
    return loanPayment(balance, annualRate, term);
  }

  function remainingLoanBalance(principal, annualRate, payment, elapsedYears) {
    const months = Math.max(0, Math.floor(elapsedYears * 12));
    if (principal <= 0 || months === 0) return principal;
    const monthlyRate = annualRate / 1200;
    if (monthlyRate === 0) return Math.max(0, principal - payment * months);
    const factor = Math.pow(1 + monthlyRate, months);
    return Math.max(0, principal * factor - payment * (factor - 1) / monthlyRate);
  }

  function monthlyOperatingAnalysis(options, income, fixedCostsKey) {
    const grossIncome = Math.max(0, income);
    const vacancyReserve = grossIncome * Math.min(100, creativeNumber(options, 'vacancyRate')) / 100;
    const managementFee = grossIncome * Math.min(100, creativeNumber(options, 'managementRate')) / 100;
    const maintenanceReserve = grossIncome * Math.min(100, creativeNumber(options, 'maintenanceReserveRate')) / 100;
    const hoaFee = creativeNumber(options, 'hoaFee');
    const additionalExpenses = additionalMonthlyExpenseFields.reduce(
      (total, field) => total + creativeNumber(options, field.key),
      0
    );
    const otherMonthlyCosts = creativeNumber(options, fixedCostsKey) + additionalExpenses;
    const totalOperatingExpenses = vacancyReserve + managementFee + maintenanceReserve + hoaFee + otherMonthlyCosts;
    return {
      grossIncome,
      vacancyReserve,
      managementFee,
      maintenanceReserve,
      hoaFee,
      otherMonthlyCosts,
      totalOperatingExpenses,
      monthlyNoi: grossIncome - totalOperatingExpenses
    };
  }

  function realtorCommissionCost(options, purchasePrice) {
    const flatFee = creativeNumber(options, 'realtorCommissionFlat');
    return flatFee > 0
      ? flatFee
      : purchasePrice * creativeNumber(options, 'realtorCommissionRate') / 100;
  }

  function capRateMetric(label, annualNoi, denominator, note) {
    return [
      label,
      denominator > 0 ? percent(annualNoi / denominator * 100) : 'Enter value',
      note
    ];
  }

  function creativeResult(deal, options) {
    const loanBalance = creativeNumber(options, 'loanBalance');
    let result;

    if (options.mode === 'subjectTo') {
      const currentPayment = creativeLoanPayment(loanBalance, options.monthlyPayment, options.loanRate, options.loanYears);
      const cashToSeller = options.cashToSeller === ''
        ? (loanBalance > 0 ? Math.max(0, deal.contract - loanBalance) : null)
        : creativeNumber(options, 'cashToSeller');
      const operating = monthlyOperatingAnalysis(options, creativeNumber(options, 'monthlyRent'), 'monthlyExpenses');
      const sellerCarryPayment = creativeNumber(options, 'sellerCarryPayment');
      const monthlyDebtService = currentPayment + sellerCarryPayment;
      const annualDebtService = monthlyDebtService * 12;
      const monthlyNetIncome = operating.monthlyNoi - monthlyDebtService;
      const annualNoi = operating.monthlyNoi * 12;
      const annualNetIncome = monthlyNetIncome * 12;
      const arrears = creativeNumber(options, 'arrears');
      const closingCosts = creativeNumber(options, 'closingCosts');
      const tcFee = creativeNumber(options, 'tcFee');
      const repairsUpfront = creativeNumber(options, 'repairsUpfront');
      const sellerCarryDownPayment = creativeNumber(options, 'sellerCarryDownPayment');
      const assignmentFee = creativeNumber(options, 'assignmentFee');
      const realtorCommission = realtorCommissionCost(options, deal.contract);
      const otherAcquisitionCosts = creativeNumber(options, 'otherAcquisitionCosts');
      const cashNeeded = (cashToSeller || 0) + arrears + closingCosts + tcFee + repairsUpfront +
        sellerCarryDownPayment + assignmentFee + realtorCommission + otherAcquisitionCosts;
      const totalAcquisitionCost = loanBalance + cashNeeded;
      const paymentReady = currentPayment > 0;
      const cashToSellerValue = cashToSeller === null ? 'Enter loan balance or override' : amount(cashToSeller);
      result = {
        primary: ['Monthly cash flow after debt service', paymentReady ? amount(monthlyNetIncome) : 'Enter loan payment details'],
        cashFlowAnalysis: {
          rows: [
            ['NOI', amount(operating.monthlyNoi), amount(annualNoi)],
            [
              'Debt Service',
              paymentReady ? amount(monthlyDebtService) : 'Enter loan payment details',
              paymentReady ? amount(annualDebtService) : 'Enter loan payment details'
            ],
            [
              'Net Income',
              paymentReady ? amount(monthlyNetIncome) : 'Enter loan payment details',
              paymentReady ? amount(annualNetIncome) : 'Enter loan payment details'
            ]
          ]
        },
        secondary: [
          ['Current market value (as-is)', amount(deal.cmv)],
          ['After-repair value (ARV)', amount(deal.arv)],
          ['Gross monthly rent', amount(operating.grossIncome)],
          ['Vacancy reserve', amount(operating.vacancyReserve)],
          ['Management fee', amount(operating.managementFee)],
          ['Deferred maintenance reserve', amount(operating.maintenanceReserve)],
          ['Monthly HOA fee', amount(operating.hoaFee)],
          ['Other monthly expenses', amount(operating.otherMonthlyCosts)],
          ['Total monthly operating expenses', amount(operating.totalOperatingExpenses)],
          ['Existing loan balance', amount(loanBalance)],
          ['Estimated monthly loan payment', paymentReady ? amount(currentPayment) : 'Enter payment or loan terms'],
          ['Estimated cash to seller', cashToSellerValue],
          ['Arrears / reinstatement', amount(arrears)],
          ['Realtor commission', amount(realtorCommission)],
          ['Closing / legal costs', amount(closingCosts)],
          ['TC fee', amount(tcFee)],
          ['Upfront improvements / rehab', amount(repairsUpfront)],
          ['Seller carry / private loan down payment', amount(sellerCarryDownPayment)],
          ['Assignment fee', amount(assignmentFee)],
          ['Other acquisition costs', amount(otherAcquisitionCosts)],
          [
            'Entry fee (cash to close)',
            cashToSeller === null ? 'Enter loan balance or cash-to-seller amount' : amount(cashNeeded),
            'Cash paid at closing: cash to seller, arrears/reinstatement, realtor commission, closing/legal costs, TC fee, upfront rehab, seller/private-loan down payment, assignment fee, and other acquisition costs.'
          ],
          [
            'Total acquisition cost',
            cashToSeller === null ? 'Enter loan balance or cash-to-seller amount' : amount(totalAcquisitionCost),
            'Existing loan balance + entry fee (cash to close). Realtor commission uses the percentage unless a negotiated flat fee is entered. Many subject-to buyers target total acquisition costs within 10% of purchase price; this varies with rate, cash flow, location, and deal terms.'
          ],
          ['Cash-on-cash return', paymentReady && cashToSeller !== null && cashNeeded > 0
            ? percent(annualNetIncome / cashNeeded * 100)
            : '—'],
          capRateMetric(
            'Purchase cap rate',
            annualNoi,
            cashToSeller === null ? 0 : totalAcquisitionCost,
            'Cap rate is annual NOI divided by property value or cost, before debt service. This purchase cap uses total acquisition cost.'
          ),
          capRateMetric(
            'Market cap rate',
            annualNoi,
            deal.cmv,
            'Cap rate is annual NOI divided by current market value (as-is), before debt service.'
          )
        ],
        compare: {
          label: 'Monthly cash flow',
          value: monthlyNetIncome,
          status: monthlyNetIncome > 0 ? 'Positive' : 'Review',
          caption: `Entry fee / cash to close ${amount(cashNeeded)}`
        }
      };
    } else if (options.mode === 'wrap') {
      const currentPayment = creativeLoanPayment(loanBalance, options.monthlyPayment, options.loanRate, options.loanYears);
      const salePrice = creativeNumber(options, 'salePrice');
      const buyerDownPayment = creativeNumber(options, 'buyerDownPayment');
      const buyerPrincipal = Math.max(0, salePrice - buyerDownPayment);
      const buyerPayment = loanPayment(buyerPrincipal, creativeNumber(options, 'buyerRate'), creativeNumber(options, 'buyerYears'));
      const propertyTaxesMonthly = creativeNumber(options, 'annualPropertyTaxes') / 12;
      const insuranceMonthly = creativeNumber(options, 'monthlyInsurance');
      const buyerPiti = buyerPayment + propertyTaxesMonthly + insuranceMonthly;
      const underlyingPiti = currentPayment + propertyTaxesMonthly + insuranceMonthly;
      const monthlyPitiSpread = buyerPiti - underlyingPiti;
      const operating = monthlyOperatingAnalysis(options, buyerPiti, 'monthlyCosts');
      const netMonthlyCashFlow = monthlyPitiSpread - operating.totalOperatingExpenses;
      const yearlyPitiCashFlow = monthlyPitiSpread * 12;
      const netYearlyCashFlow = netMonthlyCashFlow * 12;
      const cashToSeller = options.cashToSeller === ''
        ? (loanBalance > 0 ? Math.max(0, deal.contract - loanBalance) : null)
        : creativeNumber(options, 'cashToSeller');
      const realtorCommission = realtorCommissionCost(options, deal.contract);
      const entryFee = cashToSeller === null
        ? null
        : cashToSeller + creativeNumber(options, 'reinstatementFees') +
          creativeNumber(options, 'tcFee') + creativeNumber(options, 'closingCosts') +
          realtorCommission;
      const totalCashRequired = entryFee === null
        ? null
        : entryFee + creativeNumber(options, 'repairsUpfront') +
          creativeNumber(options, 'advertisingFee') + creativeNumber(options, 'assignmentFee');
      const cashAfterDown = totalCashRequired === null ? null : totalCashRequired - buyerDownPayment;
      const buyerTermsReady = salePrice > 0 && creativeNumber(options, 'buyerYears') > 0 && options.buyerRate !== '';
      const underlyingPaymentReady = currentPayment > 0;
      const wrapReady = buyerTermsReady && underlyingPaymentReady && loanBalance > 0;
      const entryFeeReady = deal.contract > 0 && entryFee !== null;
      const purchaseTermsReady = entryFeeReady && salePrice > 0;
      const cashNeeded = cashAfterDown === null ? 0 : Math.max(0, cashAfterDown);
      const cashRemaining = cashAfterDown === null ? 0 : Math.max(0, -cashAfterDown);
      const purchaseSpread = salePrice - deal.contract;
      const netCashOnCash = wrapReady && purchaseTermsReady && cashNeeded > 0
        ? netYearlyCashFlow / cashNeeded * 100
        : null;
      const yearlyCashFlowPass = wrapReady && netYearlyCashFlow >= 6000;
      const cashOnCashPass = netCashOnCash !== null && netCashOnCash >= 12;
      const decisionReady = wrapReady && purchaseTermsReady;
      const closeIt = decisionReady && cashNeeded > 0 && yearlyCashFlowPass && cashOnCashPass;
      const decision = !decisionReady
        ? 'COMPLETE INPUTS'
        : cashNeeded <= 0
          ? 'NO CASH IN'
          : closeIt ? 'CLOSE IT' : 'KILL IT';
      const decisionModifier = closeIt
        ? 'is-decision-close'
        : decision === 'KILL IT'
          ? 'is-decision-kill'
          : 'is-decision-incomplete';
      result = {
        primary: [
          'Deal Decision',
          decision,
          'CLOSE IT requires both net targets: at least $6,000 yearly cash flow after HOA and at least 12% net cash-on-cash return.',
          decisionModifier
        ],
        secondary: [
          [
            'Net Yearly Cash Flow After HOA',
            wrapReady ? amountWithCents(netYearlyCashFlow) : '—',
            'Green at $6,000 or more.',
            yearlyCashFlowPass ? 'is-threshold-met' : ''
          ],
          [
            'Net Cash-On-Cash Return',
            netCashOnCash !== null ? percent(netCashOnCash) : '—',
            'Net yearly cash flow after HOA ÷ cash-in after buyer down payment. Green at 12% or more.',
            cashOnCashPass ? 'is-threshold-met' : ''
          ],
          [
            'Monthly Cash Flow (PITI Spread)',
            wrapReady ? amountWithCents(monthlyPitiSpread) : '—',
            'Buyer Pays Us (PITI) − Underlying: We Pay The Loan (PITI). HOA is shown separately.'
          ],
          ['Acquisition Price', amount(deal.contract)],
          ['Rehab Estimate', amount(creativeNumber(options, 'repairsUpfront'))],
          ['Market Rent (For Reference Only)', amount(creativeNumber(options, 'marketRent'))],
          ['Taxes / Year', amount(creativeNumber(options, 'annualPropertyTaxes'))],
          ['Property Taxes / Month', amountWithCents(propertyTaxesMonthly)],
          ['Insurance / Month', amountWithCents(insuranceMonthly)],
          ['Financed Amount', amount(buyerPrincipal)],
          ['Buyer Loan P&I', buyerTermsReady ? amountWithCents(buyerPayment) : 'Enter Sale Terms'],
          [
            'Buyer Pays Us (PITI)',
            buyerTermsReady ? amountWithCents(buyerPiti) : 'Enter Sale Terms',
            'Buyer P&I + property taxes per year ÷ 12 + monthly insurance.'
          ],
          ['Underlying Loan Payment (P&I)', underlyingPaymentReady ? amountWithCents(currentPayment) : 'Enter Statement Payment Or Loan Terms'],
          [
            'Underlying: We Pay The Loan (PITI)',
            underlyingPaymentReady ? amountWithCents(underlyingPiti) : 'Enter Statement Payment Or Loan Terms',
            'Underlying P&I + property taxes per year ÷ 12 + monthly insurance.'
          ],
          ['Yearly Cash Flow (PITI Spread)', wrapReady ? amountWithCents(yearlyPitiCashFlow) : '—'],
          ['Purchase Spread (Sale Price − Acquisition Price)', amount(purchaseSpread)],
          ['Monthly HOA Fee', amount(operating.hoaFee)],
          ['Net Monthly Cash Flow After HOA', wrapReady ? amountWithCents(netMonthlyCashFlow) : '—'],
          ['Cash To Seller', entryFeeReady ? amount(cashToSeller) : 'Enter Loan Balance Or Cash To Seller'],
          ['Reinstatement Fees', amount(creativeNumber(options, 'reinstatementFees'))],
          ['Advertising Fee (Flat, Upfront)', amount(creativeNumber(options, 'advertisingFee'))],
          ['Assignment Fee', amount(creativeNumber(options, 'assignmentFee'))],
          ['TC Fee', amount(creativeNumber(options, 'tcFee'))],
          ['Closing / Legal Costs', amount(creativeNumber(options, 'closingCosts'))],
          ['Realtor Fee', amount(realtorCommission)],
          [
            'Entry Fee',
            entryFeeReady ? amount(entryFee) : 'Enter Loan Balance Or Cash To Seller',
            'Cash to seller + reinstatement fees + TC fee + closing/legal costs + realtor fee, if any.'
          ],
          [
            'Total Cash Needed Before Buyer Down Payment',
            entryFeeReady ? amount(totalCashRequired) : 'Enter Loan Balance Or Cash To Seller',
            'Entry Fee + Rehab Estimate + flat advertising fee + assignment fee.'
          ],
          [
            'Cash In After Buyer Down Payment',
            purchaseTermsReady ? amount(cashNeeded) : 'Enter Purchase And Sale Prices',
            'Entry Fee + Rehab Estimate + flat advertising fee + assignment fee − buyer down payment.'
          ],
          ['Cash Remaining After Buyer Down Payment', purchaseTermsReady ? amount(cashRemaining) : '—'],
        ],
        compare: {
          label: 'Monthly Wrap Cash Flow',
          value: netMonthlyCashFlow,
          status: decision === 'CLOSE IT' ? 'Close it' : decision === 'KILL IT' ? 'Kill it' : 'Review',
          caption: `PITI Spread ${amountWithCents(monthlyPitiSpread)} · Cash In ${purchaseTermsReady ? amount(cashNeeded) : '—'}`
        }
      };
    } else {
      const purchasePrice = Math.max(0, deal.contract);
      const downPayment = purchasePrice * creativeNumber(options, 'downPaymentRate') / 100;
      const sellerPrincipal = Math.max(0, purchasePrice - downPayment);
      const sellerPayment = Number(options.paymentOverride) > 0
        ? creativeNumber(options, 'paymentOverride')
        : options.interestRate === ''
          ? 0
          : loanPayment(sellerPrincipal, creativeNumber(options, 'interestRate'), creativeNumber(options, 'amortizationYears'));
      const sellerTermsReady = sellerPrincipal === 0 || sellerPayment > 0;
      const operating = monthlyOperatingAnalysis(options, creativeNumber(options, 'monthlyRent'), 'monthlyExpenses');
      const monthlyNetIncome = operating.monthlyNoi - sellerPayment;
      const annualNoi = operating.monthlyNoi * 12;
      const annualNetIncome = monthlyNetIncome * 12;
      const closingCosts = purchasePrice * creativeNumber(options, 'closingRate') / 100;
      const holdingCosts = purchasePrice * creativeNumber(options, 'holdingRate') / 100;
      const repairsUpfront = creativeNumber(options, 'repairsUpfront');
      const tcFee = creativeNumber(options, 'tcFee');
      const assignmentFee = creativeNumber(options, 'assignmentFee');
      const realtorCommission = realtorCommissionCost(options, purchasePrice);
      const otherAcquisitionCosts = creativeNumber(options, 'otherAcquisitionCosts');
      const entryFee = downPayment + assignmentFee;
      const acquisitionCosts = closingCosts + holdingCosts + repairsUpfront + tcFee + assignmentFee +
        realtorCommission + otherAcquisitionCosts;
      const totalAcquisitionCost = purchasePrice + acquisitionCosts;
      const cashNeeded = downPayment + acquisitionCosts;
      const balloonYears = creativeNumber(options, 'balloonYears');
      const balloonBalance = balloonYears > 0 && options.interestRate !== '' && sellerPayment > 0
        ? remainingLoanBalance(sellerPrincipal, creativeNumber(options, 'interestRate'), sellerPayment, balloonYears)
        : null;
      result = {
        primary: ['Monthly cash flow after debt service', sellerTermsReady ? amount(monthlyNetIncome) : 'Enter seller rate or payment'],
        secondary: [
          ['Current market value (as-is)', amount(deal.cmv)],
          ['After-repair value (ARV)', amount(deal.arv)],
          ['Gross monthly rent', amount(operating.grossIncome)],
          ['Vacancy reserve', amount(operating.vacancyReserve)],
          ['Management fee', amount(operating.managementFee)],
          ['Deferred maintenance reserve', amount(operating.maintenanceReserve)],
          ['Monthly HOA fee', amount(operating.hoaFee)],
          ['Other monthly expenses', amount(operating.otherMonthlyCosts)],
          ['Total monthly operating expenses', amount(operating.totalOperatingExpenses)],
          ['Monthly NOI', amount(operating.monthlyNoi)],
          ['Annual NOI', amount(annualNoi)],
          ['Monthly debt service', sellerTermsReady ? amount(sellerPayment) : 'Enter seller rate or payment'],
          ['Monthly net income after debt service', sellerTermsReady ? amount(monthlyNetIncome) : 'Enter seller rate or payment'],
          ['Annual net income after debt service', sellerTermsReady ? amount(annualNetIncome) : '—'],
          ['Purchase price', amount(purchasePrice)],
          ['Seller-financed amount', amount(sellerPrincipal)],
          ['Estimated monthly payment to seller', sellerTermsReady ? amount(sellerPayment) : 'Enter seller rate or payment'],
          ['Realtor commission', amount(realtorCommission)],
          [`Down payment (${percent(creativeNumber(options, 'downPaymentRate'))})`, amount(downPayment)],
          ['Assignment fee', amount(assignmentFee)],
          ['Entry fee (down payment + assignment fee)', amount(entryFee), 'The buyer\'s entry fee: the down payment plus the assignment fee.'],
          [`Closing costs (${percent(creativeNumber(options, 'closingRate'))})`, amount(closingCosts)],
          [`Holding costs (${percent(creativeNumber(options, 'holdingRate'))})`, amount(holdingCosts)],
          ['Repairs', amount(repairsUpfront)],
          ['TC fee', amount(tcFee)],
          ['Other acquisition costs', amount(otherAcquisitionCosts)],
          ['Total cash invested', amount(cashNeeded), 'Entry fee + repairs + closing costs + holding costs + TC fee + realtor commission + other acquisition costs.'],
          ['Total acquisition cost', amount(totalAcquisitionCost)],
          ['Annual net cash flow (after seller payment)', sellerTermsReady ? amount(annualNetIncome) : '—'],
          ['Cash-on-cash return', sellerTermsReady && cashNeeded > 0 ? percent(annualNetIncome / cashNeeded * 100) : '—', 'Annual net cash flow after the seller payment ÷ total cash invested (entry fee, repairs, closing and holding costs).'],
          capRateMetric(
            'Purchase cap rate',
            annualNoi,
            totalAcquisitionCost,
            'Cap rate is annual NOI divided by property value or cost, before debt service. This purchase cap uses total acquisition cost.'
          ),
          capRateMetric(
            'Market cap rate',
            annualNoi,
            deal.cmv,
            'Cap rate is annual NOI divided by current market value (as-is), before debt service.'
          ),
          ...(balloonBalance === null ? [] : [[`Estimated balloon balance in ${balloonYears} years`, amount(balloonBalance)]])
        ],
        compare: {
          label: 'Monthly cash flow',
          value: monthlyNetIncome,
          status: monthlyNetIncome > 0 ? 'Positive' : 'Review',
          caption: `Cash needed ${amount(cashNeeded)}`
        }
      };
    }

    return result;
  }

  function multifamilyResult(deal, options) {
    const units = Math.max(1, options.units);
    const purchaseBasis = deal.contract + deal.fee;
    const closingCosts = purchaseBasis * deal.closing / 100;
    const holdingCosts = purchaseBasis * deal.holding / 100;
    const cashInvested = purchaseBasis + deal.repairs + closingCosts + holdingCosts;
    const monthlyExpenseKeys = [
      'Taxes',
      'Insurance',
      'Utilities',
      'Grounds',
      'CapitalReserves',
      'OtherExpenses'
    ];
    const scenario = (prefix) => {
      const grossRent = options[`${prefix}GrossRent`];
      const vacancyRate = options[`${prefix}Vacancy`];
      const vacancyLoss = grossRent * vacancyRate / 100;
      const collectedRent = grossRent - vacancyLoss;
      const otherIncome = options[`${prefix}OtherIncome`];
      const totalIncome = collectedRent + otherIncome;
      const managementRate = options[`${prefix}Management`];
      const managementExpense = collectedRent * managementRate / 100;
      const maintenanceRate = options[`${prefix}Maintenance`];
      const maintenanceExpense = collectedRent * maintenanceRate / 100;
      const fixedExpenses = monthlyExpenseKeys.reduce(
        (total, key) => total + options[`${prefix}${key}`],
        0
      );
      const totalExpenses = fixedExpenses + managementExpense + maintenanceExpense;
      const monthlyNoi = totalIncome - totalExpenses;
      const annualNoi = monthlyNoi * 12;
      const rentRate = deal.contract > 0 ? grossRent / deal.contract * 100 : null;
      const cashOnCash = cashInvested > 0 ? annualNoi / cashInvested * 100 : null;
      const capRate = deal.contract > 0 ? annualNoi / deal.contract * 100 : 0;
      const valueAtTargetCap = options.targetCap > 0 && annualNoi > 0
        ? annualNoi / (options.targetCap / 100)
        : null;
      const priceCeiling = valueAtTargetCap === null
        ? null
        : Math.max(0, valueAtTargetCap - deal.repairs - deal.fee);
      return {
        grossRent,
        otherIncome,
        vacancyRate,
        vacancyLoss,
        managementRate,
        managementExpense,
        maintenanceRate,
        maintenanceExpense,
        totalIncome,
        totalExpenses,
        monthlyNoi,
        annualNoi,
        rentRate,
        cashInvested,
        cashOnCash,
        capRate,
        valueAtTargetCap,
        priceCeiling
      };
    };
    const current = scenario('current');
    const proForma = scenario('proForma');
    const pricePerUnit = deal.contract / units;
    const rentRateDecision = deal.contract <= 0 || current.grossRent <= 0
      ? {
          status: 'incomplete',
          label: 'ADD RENT DATA',
          note: 'Enter the contract price and current scheduled monthly rent to run the 1% screen.'
        }
      : current.rentRate >= 1
        ? {
            status: 'close',
            label: 'CLOSE IT',
            note: `Current scheduled rent is ${rentRatePercent(current.rentRate)} of contract price and meets the 1% screen.`
          }
        : {
            status: 'kill',
            label: 'KILL IT',
            note: `Current scheduled rent is ${rentRatePercent(current.rentRate)} of contract price, below the 1% screen.`
          };
    return {
      primary: ['Current annual NOI', amount(current.annualNoi)],
      secondary: [
        ['Stabilized annual NOI', amount(proForma.annualNoi)],
        ['1% rent-rate screen', rentRateDecision.label],
        ['All-cash invested', amount(cashInvested)],
        ['Current cash-on-cash return', current.cashOnCash === null ? '—' : percent(current.cashOnCash)],
        ['Stabilized cash-on-cash return', proForma.cashOnCash === null ? '—' : percent(proForma.cashOnCash)],
        ['Current cap rate at contract price', percent(current.capRate)],
        ['Stabilized cap rate at contract price', percent(proForma.capRate)],
        ['Stabilized target-cap price ceiling', proForma.priceCeiling === null ? '—' : amount(proForma.priceCeiling)],
        ['Price per unit', amount(pricePerUnit)]
      ],
      compare: {
        label: 'Stabilized annual NOI',
        value: proForma.annualNoi,
        status: proForma.capRate >= options.targetCap ? 'At target' : 'Below target',
        caption: `Stabilized cap rate ${percent(proForma.capRate)}`
      },
      units,
      purchasePrice: deal.contract,
      pricePerUnit,
      targetCap: options.targetCap,
      rentRateDecision,
      current,
      proForma
    };
  }

  const calculate = {
    flip: (deal, options) => flipResult(deal, options),
    rental: (deal, options) => rentalResult(deal, options),
    wholetail: (deal, options) => wholetailResult(deal, options),
    novation: (deal, options) => novationResult(deal, options),
    creative: (deal, options) => creativeResult(deal, options),
    multifamily: (deal, options) => multifamilyResult(deal, options)
  };

  function createStrategyFields(strategy) {
    const config = strategies[strategy];
    strategyTitle.textContent = titleCaseLabel(config.title);
    strategyDescription.textContent = config.description;
    strategyFields.replaceChildren();

    if (strategy === 'flip') {
      const option = document.createElement('div');
      option.className = 'calc-cost-option';
      option.innerHTML = `<input id="flip-standard-costs" data-strategy-value="standardCosts" type="checkbox" checked>
        <label for="flip-standard-costs">Use standard transaction-cost breakdown</label>`;
      strategyFields.appendChild(option);
      const basisOption = document.createElement('div');
      basisOption.className = 'calc-cost-option';
      basisOption.innerHTML = `<input id="flip-arv-cost-basis" data-strategy-value="arvCostBasis" type="checkbox">
        <label for="flip-arv-cost-basis">Apply 1st closing costs and holding percentages to ARV</label>`;
      strategyFields.appendChild(basisOption);
      flipCostNote.hidden = false;
    } else {
      flipCostNote.hidden = true;
    }

    config.fields.forEach(([key, label, initial, unit, hint, minValue, maxValue, group]) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'strategy-field';
      wrapper.dataset.costGroup = group || '';
      if (strategy === 'rental' && key === 'monthlyRent') wrapper.classList.add('is-required-field');
      const id = `strategy-${key}`;
      const allowAnyNumber = strategy === 'novation' && key === 'resaleDiscount';
      const step = unit === 'years' || unit === 'units' || unit === 'months' ? '1' : 'any';
      const marker = unit === '$' ? '$' : unit;
      const minimum = minValue === undefined ? (unit === 'years' || unit === 'units' ? '1' : '0') : String(minValue);
      const maximum = maxValue === undefined ? (unit === '%' ? '100' : '') : String(maxValue);
      wrapper.hidden = group === 'custom';
      if (strategy === 'flip' && key === 'loanPoints') {
        const guide = document.createElement('details');
        guide.className = 'loan-cheat-guide';
        guide.innerHTML = `<summary>Buyer borrowing money? Cheat sheet in plain English</summary>
          <div class="cheat-body">
            <p><strong>The idea:</strong> most flippers use a lender's money. The lender charges for it, and that cost comes out of the buyer's profit. These boxes add it so the max offer to the seller is real.</p>
            <h4>The 4 boxes</h4>
            <dl>
              <dt>Buyer lender points</dt><dd>A one-time fee to the lender. 1 point = 1% of the loan. A $100,000 loan at 2 points costs $2,000 up front. No points? Leave it at 0.</dd>
              <dt>Buyer loan interest rate</dt><dd>The yearly price of the money. 12% means 1% of the loan each month.</dd>
              <dt>Loan-to-cost</dt><dd>How much of the cost the lender covers. At 90%, the lender pays $90 of every $100 and the buyer brings $10.</dd>
              <dt>Months held</dt><dd>How long the buyer owes interest before selling. Light to medium rehab is about 3 months. Medium to heavy is about 6.</dd>
            </dl>
            <h4>Example</h4>
            <p>Price $150,000, fee $25,000, repairs $40,000 = <strong>$215,000</strong> cost. Borrow 90% = <strong>$193,500</strong>. At 12% for 6 months, interest is $193,500 × 1% × 6 = <strong>$11,610</strong>. With 2 points add $3,870. Financing costs the buyer <strong>$15,480</strong>.</p>
            <h4>What changes</h4>
            <p>The <strong>Financing costs</strong> line grows, buyer profit shrinks, and the <strong>Suggested seller price</strong> drops so the buyer still hits the target profit. <strong>Buyer ROI</strong> shows the return on the buyer's all-in cost.</p>
            <p><strong>Rule of thumb:</strong> a longer rehab and a higher rate mean a lower price you can offer the seller.</p>
          </div>`;
        strategyFields.appendChild(guide);
      }
      if (strategy === 'wholetail' && key === 'loanPoints') {
        const guide = document.createElement('details');
        guide.className = 'loan-cheat-guide';
        guide.innerHTML = `<summary>Borrowing money? Cheat sheet in plain English</summary>
          <div class="cheat-body">
            <p><strong>The idea:</strong> if you use a lender's money to buy the house, the lender charges you for it. This section adds that cost to your deal so your profit is the real number.</p>
            <h4>The 4 boxes</h4>
            <dl>
              <dt>Loan points</dt><dd>A one-time fee to the lender. 1 point = 1% of the loan. Borrow $100,000 at 2 points and you pay $2,000 up front. No points? Leave it at 0.</dd>
              <dt>Loan interest rate (yearly)</dt><dd>The lender's price for using their money, quoted per year. 12% means 12% of the loan per year, or 1% each month.</dd>
              <dt>Loan-to-cost</dt><dd>How much of your total cost the lender covers. At 90%, the lender pays $90 of every $100 and you bring $10. Paying all cash? Leave interest and points at 0.</dd>
              <dt>Months held</dt><dd>How many months you owe interest before you sell. Wholetail is a light clean-up, so about 3 months is common. Each extra month costs more interest.</dd>
            </dl>
            <h4>Example</h4>
            <p>Contract $100,000, fee $5,000, repairs $5,000 = <strong>$110,000</strong> cost. Borrow 90% = <strong>$99,000</strong>. At 12% for 3 months, interest is $99,000 × 1% × 3 = <strong>$2,970</strong>. With 2 points you also pay $1,980. Total financing: <strong>$4,950</strong>, which comes out of your profit.</p>
            <h4>What changes on the results</h4>
            <p>You'll see <strong>Amount borrowed</strong>, <strong>Interest you pay</strong>, <strong>Loan points you pay</strong> and <strong>Total financing costs</strong>. Your profit goes down by that amount, and the <strong>Suggested max seller offer</strong> drops so you still make your minimum profit after paying the lender.</p>
            <p><strong>Rule of thumb:</strong> the longer you hold it and the higher the rate, the lower the price you can pay the seller.</p>
          </div>`;
        strategyFields.appendChild(guide);
      }
      wrapper.innerHTML = `<label for="${id}">${label}</label>
        <div class="strategy-input-wrap">
          <span aria-hidden="true">${marker}</span>
          <input id="${id}" data-strategy-value="${key}" type="number" ${allowAnyNumber ? 'data-allow-any-number' : `min="${minimum}" max="${maximum}"`} step="${step}" inputmode="decimal" value="${initial}">
        </div>
        ${hint ? `<small>${hint}</small>` : ''}`;
      strategyFields.appendChild(wrapper);
      if (strategy === 'rental' && key === 'monthlyRent') {
        const targetWrapper = document.createElement('div');
        targetWrapper.className = 'strategy-field is-required-field';
        targetWrapper.innerHTML = `<label for="strategy-rentTarget">Rent Rate % Target</label>
          <select id="strategy-rentTarget" data-strategy-value="rentTarget">
            <option value="1">A - 1%</option>
            <option value="1.5" selected>B - 1.5%</option>
            <option value="2">C - 2%</option>
            <option value="3">D - 3%</option>
          </select>
          <small class="market-guide">Select your market by average rent:<br>
            <strong>A markets</strong> (1%): rents avg $2,100+<br>
            <strong>B markets</strong> (1.5%): rents avg $1,100–$2,000<br>
            <strong>C markets</strong> (2%): rents avg $400–$1,000<br>
            <strong>D markets</strong> (3%): rents avg $100–$600</small>`;
        strategyFields.appendChild(targetWrapper);
      }
    });
    if (strategySnapshots[strategy]) {
      const saved = strategySnapshots[strategy];
      strategyFields.querySelectorAll('[data-strategy-value]').forEach((input) => {
        const value = saved[input.dataset.strategyValue];
        if (value === undefined) return;
        if (input.type === 'checkbox') input.checked = Boolean(value);
        else input.value = String(value);
      });
      const standardBox = strategyFields.querySelector('#flip-standard-costs');
      if (standardBox) {
        strategyFields.querySelectorAll('[data-cost-group]').forEach((field) => {
          field.hidden = field.dataset.costGroup === 'standard' ? !standardBox.checked :
            field.dataset.costGroup === 'custom' ? standardBox.checked : false;
        });
      }
    }
    if (strategy === 'rental' && rentalSnapshot) {
      strategyFields.querySelectorAll('[data-strategy-value]').forEach((input) => {
        const saved = rentalSnapshot[input.dataset.strategyValue];
        if (saved !== undefined) input.value = String(saved);
      });
    }
    if (strategy === 'wholetail') createWholetailRepairOptions();
    if (strategy === 'flip') refreshFlipCostNote();
  }

  function refreshFlipCostNote() {
    const options = strategyValues();
    const standardCosts = options.standardCosts !== false;
    const resaleRate = standardCosts
      ? options.agentCommission + options.additionalSaleCosts
      : options.resaleCosts;
    const combinedRate = resaleRate + commonValues().closing;
    const resaleDescription = standardCosts
      ? `${percent(options.agentCommission)} resale agent + ${percent(options.additionalSaleCosts)} second closing costs`
      : `${percent(options.resaleCosts)} custom resale`;
    const basisDescription = options.arvCostBasis
      ? '1st closing costs and holding are applied to ARV.'
      : 'Resale costs apply to ARV; 1st closing costs and holding apply to contract price.';
    const buyerNote = '1st closing costs auto-fill at 2% (editable from 1–3%), to account for buyer- and seller-side costs plus the transaction coordinator (TC) fee on a wholesale deal. For subject-to transactions, expect $2,500–$4,000 in closing costs, depending on the city and state.';
    const resaleNote = 'Second closing costs suggested minimum: 3% (1% closing costs + 2% seller concessions; editable from 1–3%).';
    const customModeNote = standardCosts
      ? ''
      : 'In custom mode, the resale components are represented by one combined rate.';
    flipCostNoteText.textContent = `${resaleDescription} and ${percent(commonValues().closing)} 1st closing costs = ${percent(combinedRate)} nominal combined transaction rates. ${basisDescription} ${buyerNote} ${resaleNote} ${customModeNote} Any agent commission from our assignment fee is calculated separately.`;
  }

  function renderMetric(label, value, note, modifier) {
    const card = document.createElement('div');
    card.className = `result-card${modifier ? ` ${modifier}` : ''}`;
    const name = document.createElement('span');
    name.textContent = titleCaseLabel(label);
    const number = document.createElement('strong');
    number.textContent = value;
    card.append(name, number);
    if (note) {
      const detail = document.createElement('small');
      detail.textContent = note;
      card.appendChild(detail);
    }
    return card;
  }

  function renderCashFlowAnalysis(analysis) {
    const section = document.createElement('section');
    section.className = 'result-card cashflow-analysis-table';
    const heading = document.createElement('h3');
    heading.textContent = 'Cash Flow Analysis';
    const table = document.createElement('table');
    table.setAttribute('aria-label', 'Monthly and annual cash flow');
    const head = document.createElement('thead');
    const headerRow = document.createElement('tr');
    ['Metric', 'Monthly', 'Annual'].forEach((label) => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = label;
      headerRow.appendChild(cell);
    });
    head.appendChild(headerRow);
    const body = document.createElement('tbody');
    analysis.rows.forEach(([label, monthly, annual]) => {
      const row = document.createElement('tr');
      const name = document.createElement('th');
      name.scope = 'row';
      name.textContent = label;
      row.appendChild(name);
      [monthly, annual].forEach((value) => {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
    table.append(head, body);
    const note = document.createElement('small');
    note.className = 'cashflow-analysis-note';
    note.textContent = 'Debt service is the underlying loan payment plus any seller-carry payment. Net income = NOI − debt service.';
    section.append(heading, table, note);
    return section;
  }

  function renderMultifamilyAnalysis(result) {
    const section = document.createElement('section');
    section.className = 'result-card cashflow-analysis-table';
    const heading = document.createElement('h3');
    heading.textContent = 'Operating comparison';
    const table = document.createElement('table');
    table.setAttribute('aria-label', 'Current and pro forma multifamily results');
    const head = document.createElement('thead');
    const headerRow = document.createElement('tr');
    ['Metric', 'Current', 'Pro forma'].forEach((label) => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = label;
      headerRow.appendChild(cell);
    });
    head.appendChild(headerRow);
    const rows = [
      ['Scheduled rent / month', 'grossRent', (value) => amount(value)],
      ['Rent rate / contract price', 'rentRate', (value) => value === null ? '—' : rentRatePercent(value)],
      ['Vacancy loss / month', 'vacancyLoss', (value, data) => `${amount(value)} (${percent(data.vacancyRate)})`],
      ['Other income / month', 'otherIncome', (value) => amount(value)],
      ['Collected income / month', 'totalIncome', (value) => amount(value)],
      ['Property management / month', 'managementExpense', (value, data) => `${amount(value)} (${percent(data.managementRate)})`],
      ['Repairs and maintenance / month', 'maintenanceExpense', (value, data) => `${amount(value)} (${percent(data.maintenanceRate)})`],
      ['Operating expenses / month', 'totalExpenses', (value) => amount(value)],
      ['NOI / month', 'monthlyNoi', (value) => amount(value)],
      ['NOI / year', 'annualNoi', (value) => amount(value)],
      ['Cash invested (all-cash)', 'cashInvested', (value) => amount(value)],
      ['Cash-on-cash return / year', 'cashOnCash', (value) => value === null ? '—' : percent(value)],
      ['Cap rate at contract price', 'capRate', (value) => percent(value)],
      ['Value at target cap', 'valueAtTargetCap', (value) => value === null ? '—' : amount(value)],
      ['Price ceiling after fee and repairs', 'priceCeiling', (value) => value === null ? '—' : amount(value)]
    ];
    const body = document.createElement('tbody');
    rows.forEach(([label, key, format]) => {
      const row = document.createElement('tr');
      if (key === 'rentRate' || key === 'cashOnCash') row.classList.add('is-key-metric');
      const name = document.createElement('th');
      name.scope = 'row';
      name.textContent = label;
      row.appendChild(name);
      [result.current, result.proForma].forEach((data) => {
        const cell = document.createElement('td');
        cell.textContent = format(data[key], data);
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
    table.append(head, body);
    const note = document.createElement('small');
    note.className = 'cashflow-analysis-note';
    note.textContent = 'Property management and repairs/maintenance are percentages of collected rent after vacancy loss. All-cash cash-on-cash return = annual NOI ÷ cash invested; cash invested includes contract price, assignment fee, repair budget, buyer-side closing costs, and holding costs. No financing or income taxes are included. Rent rate uses scheduled gross rent ÷ contract price; the 1% rule is a quick screen, not a final decision. Verify NOI, cap rate, financing, and property condition. Indicated value requires positive annual NOI and a target cap. The price ceiling also deducts the shared assignment fee and repair budget.';
    section.append(heading, table, note);

    const summaryGrid = document.createElement('div');
    summaryGrid.className = 'multifamily-summary-grid';
    summaryGrid.append(
      renderMetric(
        'Purchase price per unit',
        amount(result.pricePerUnit),
        `${result.units} units · based on Contract Price to Seller`,
        'is-multifamily-key-metric'
      ),
      renderMetric(
        'Pro forma cap rate',
        percent(result.proForma.capRate),
        `Target cap rate: ${percent(result.targetCap)}`,
        'is-multifamily-key-metric'
      ),
      renderMetric(
        'Rent rate %',
        `${result.current.rentRate === null ? '—' : rentRatePercent(result.current.rentRate)} / ${result.proForma.rentRate === null ? '—' : rentRatePercent(result.proForma.rentRate)}`,
        'Current / stabilized',
        'is-multifamily-key-metric'
      ),
      renderMetric(
        'Cash-on-cash return',
        `${result.current.cashOnCash === null ? '—' : percent(result.current.cashOnCash)} / ${result.proForma.cashOnCash === null ? '—' : percent(result.proForma.cashOnCash)}`,
        'Current / stabilized · all-cash',
        'is-multifamily-key-metric'
      )
    );

    return [
      section,
      renderMetric(
        '1% rent-rate screen',
        result.rentRateDecision.label,
        result.rentRateDecision.note,
        `is-decision-${result.rentRateDecision.status} is-multifamily-decision`
      ),
      summaryGrid
    ];
  }

  function createCreativeField(field) {
    const container = document.createElement('div');
    container.className = 'creative-field';
    const id = `creative-${field.key}`;
    const label = document.createElement('label');
    label.htmlFor = id;
    label.textContent = field.label;

    const wrapper = document.createElement('div');
    wrapper.className = field.unit === '$' ? 'calc-input-with-prefix' : 'calc-input-with-unit';
    const input = document.createElement('input');
    input.id = id;
    input.type = 'number';
    input.min = '0';
    input.step = field.unit === 'years' ? '1' : 'any';
    input.inputMode = 'decimal';
    input.dataset.creativeValue = field.key;
    input.value = String(creativeValues[activeCreativeMode][field.key] ?? '');
    input.placeholder = field.placeholder || '0';
    if (field.unit === '%') input.max = '100';

    const marker = document.createElement('span');
    marker.textContent = field.unit;
    if (field.unit === '$') wrapper.append(marker, input);
    else wrapper.append(input, marker);

    container.append(label, wrapper);
    if (field.hint) {
      const hint = document.createElement('small');
      hint.textContent = field.hint;
      container.appendChild(hint);
    }
    if (field.guide) {
      const details = document.createElement('details');
      details.className = 'creative-fee-guide';
      const summary = document.createElement('summary');
      summary.textContent = 'Fee guide';
      const list = document.createElement('ul');
      field.guide.forEach((line) => {
        const item = document.createElement('li');
        item.textContent = line;
        list.appendChild(item);
      });
      details.append(summary, list);
      container.appendChild(details);
    }
    return container;
  }

  function renderCreativeModeFields() {
    const config = creativeModes[activeCreativeMode];
    if (activeCreativeMode === 'wrap') {
      const contractInput = commonInputs.find((input) => input.dataset.common === 'contract');
      creativeValues.wrap.acquisitionPrice = contractInput ? readNumber(contractInput) : 0;
    }
    updateCreativeContractLabel();
    creativeModeDescription.textContent = config.description;
    creativeModeSwitch.querySelectorAll('[data-creative-mode]').forEach((button) => {
      const selected = button.dataset.creativeMode === activeCreativeMode;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    const groups = config.groups.map((group) => {
      const section = document.createElement('section');
      section.className = 'creative-input-group';
      const heading = document.createElement('h3');
      heading.textContent = group.title;
      const fields = document.createElement('div');
      fields.className = 'creative-input-grid';
      fields.append(...group.fields.map(createCreativeField));
      if (group.derivedLabel) {
        const derived = document.createElement('div');
        derived.className = 'creative-derived-field';
        const label = document.createElement('span');
        label.textContent = group.derivedLabel;
        const value = document.createElement('strong');
        value.dataset.wrapFinancedAmount = '';
        derived.append(label, value);
        fields.appendChild(derived);
      }
      section.append(heading, fields);
      return section;
    });

    if (config.advancedFields.length) {
      const advanced = document.createElement('details');
      advanced.className = 'creative-advanced';
      const summary = document.createElement('summary');
      summary.textContent = 'More Info Needed';
      const fields = document.createElement('div');
      fields.className = 'creative-input-grid';
      fields.append(...config.advancedFields.map(createCreativeField));
      advanced.append(summary, fields);
      groups.push(advanced);
    }
    creativeModeFields.replaceChildren(...groups);
  }

  function updateCreativeContractLabel() {
    const isWrap = activeStrategy === 'creative' && activeCreativeMode === 'wrap';
    const label = document.querySelector('label[for="deal-contract"]');
    dealContractField.hidden = isWrap;
    label.textContent = activeStrategy === 'creative'
      ? isWrap ? 'Acquisition Price' : 'Creative Purchase Price'
      : 'Actual Contract Price To Seller';
    dealContractField.querySelector('small').textContent = isWrap
      ? 'What we pay to acquire the property; used in wrap cash-in calculations.'
      : activeStrategy === 'creative'
        ? 'Agreed price for the property; used in the creative-finance estimates.'
        : 'This is your actual negotiated price to the seller for your final numbers.';
  }

  function creativeOptions() {
    return { ...creativeValues[activeCreativeMode], mode: activeCreativeMode };
  }

  function updateSuggestedCreativeAssignmentFee() {
    if (creativeAssignmentFeeOverrides[activeCreativeMode]) return;
    const rateKey = activeCreativeMode === 'sellerFinance' ? 'interestRate' : 'loanRate';
    const fee = suggestedCreativeAssignmentFee(creativeValues[activeCreativeMode][rateKey]);
    creativeValues[activeCreativeMode].assignmentFee = fee;
    const feeInput = creativeModeFields.querySelector('[data-creative-value="assignmentFee"]');
    if (feeInput) feeInput.value = String(fee);
  }

  function renderCreativeAnalysis() {
    const result = calculate.creative(commonValues(), creativeOptions());
    document.getElementById('creative-analysis-heading').textContent =
      activeCreativeMode === 'wrap' ? 'Profit' : 'Deal snapshot';
    const financedAmount = creativeModeFields.querySelector('[data-wrap-financed-amount]');
    if (financedAmount) {
      financedAmount.textContent = amountWithCents(Math.max(
        0,
        creativeNumber(creativeValues.wrap, 'salePrice') - creativeNumber(creativeValues.wrap, 'buyerDownPayment')
      ));
    }
    const primaryResult = result.cashFlowAnalysis
      ? renderCashFlowAnalysis(result.cashFlowAnalysis)
      : renderMetric(result.primary[0], result.primary[1], result.primary[2], result.primary[3]);
    creativeResults.replaceChildren(
      primaryResult,
      ...result.secondary.map(([label, value, note, modifier]) => renderMetric(label, value, note, modifier))
    );
  }

  function renderRentalDealChecks(result) {
    const grid = document.getElementById('rental-deal-checks-grid');
    const recommendation = document.getElementById('rental-deal-recommendation');
    grid.replaceChildren(...result.dealChecks.map((check) => {
      const card = document.createElement('article');
      card.className = `rental-check-card ${check.qualifies ? 'is-positive' : 'is-unmet'}`;
      card.setAttribute('role', 'listitem');

      const label = document.createElement('span');
      label.className = 'rental-check-label';
      label.textContent = check.label;
      const state = document.createElement('span');
      state.className = 'rental-check-state';
      state.textContent = check.qualifies ? '✓ MET' : 'NOT MET';
      const value = document.createElement('strong');
      value.className = 'rental-check-value';
      value.textContent = check.value;
      const detail = document.createElement('small');
      detail.className = 'rental-check-detail';
      detail.textContent = check.detail;

      card.append(label, state, value, detail);
      return card;
    }));

    const n = result.noiBreakdown;
    document.getElementById('noi-value').textContent = amount(n.noi);
    document.getElementById('noi-monthly').textContent = `${amount(n.noi / 12)} per month`;
    document.getElementById('noi-steps').replaceChildren(...[
      [`Gross rent (${amount(n.monthlyRent)} × 12)`, amount(n.annualGross)],
      [`− Vacancy (${percent(n.vacancy)})`, `−${amount(n.vacancyLoss)}`],
      ['= Collected rent', amount(n.collected)],
      [`− Operating expenses (${percent(n.operatingCosts)} of collected)`, `−${amount(n.operatingExpenses)}`],
      ['= NOI (before mortgage)', amount(n.noi)]
    ].map(([label, value], index, rows) => {
      const row = document.createElement('div');
      row.className = index === rows.length - 1 ? 'noi-step is-total' : 'noi-step';
      const name = document.createElement('span');
      name.textContent = label;
      const amountEl = document.createElement('strong');
      amountEl.textContent = value;
      row.append(name, amountEl);
      return row;
    }));

    const cash = result.cashBuyer;
    document.getElementById('cash-buyer-value').textContent = amount(Math.max(0, cash.maxOffer));
    document.getElementById('cash-buyer-math').textContent =
      `${amount(cash.rent)} rent × ${cash.multiplier} = ${amount(cash.value)}, minus ${amount(cash.repairs)} repairs, minus ${amount(cash.fee)} assignment fee.`;

    recommendation.className = `rental-deal-recommendation ${result.decisionClose ? 'is-positive' : result.dealRecommendation === 'KILL IT' ? 'is-negative' : 'is-neutral'}`;
    recommendation.textContent = `${result.qualifiedChecks} of 5 checks pass — ${result.dealRecommendation}`;
  }

  function selectedAddonCost(addon, sqft) {
    const option = addon.variants ? addon.variants[addonVariants[addon.key]] : addon;
    return Math.round(Math.max(option.minimum, sqft * option.rate));
  }

  function renderRehabPanel() {
    const sqft = readNumber(document.querySelector('[data-common="sqft"]'));
    const rate = rehabRates[rehabMode][rehabTier];
    const scopeCost = Math.round(sqft * (rate - rehabSafetyCushion));
    const safetyCushionCost = Math.round(sqft * rehabSafetyCushion);
    const baseCost = scopeCost + safetyCushionCost;
    flipCalculatorView.querySelectorAll('[data-rehab-mode]').forEach((button) => {
      const selected = button.dataset.rehabMode === rehabMode;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const levelList = document.getElementById('rehab-level-list');
    levelList.replaceChildren(...rehabLevels.map((level) => {
      const optionRate = rehabRates[rehabMode][level.key];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `rehab-level-option${rehabTier === level.key ? ' is-selected' : ''}`;
      button.dataset.rehabTier = level.key;
      button.setAttribute('aria-pressed', String(rehabTier === level.key));

      const name = document.createElement('span');
      name.textContent = level.label;
      const price = document.createElement('strong');
      price.textContent = `$${optionRate} / sq ft`;
      const description = document.createElement('small');
      description.textContent = level.note;
      const estimate = document.createElement('small');
      estimate.className = 'rehab-level-estimate';
      estimate.textContent = amount(sqft * optionRate);
      button.append(name, price, description, estimate);
      return button;
    }));

    let addonTotal = 0;
    const addonGrid = document.getElementById('rehab-addon-grid');
    addonGrid.replaceChildren(...rehabAddons.map((addon) => {
      const active = selectedAddons.has(addon.key);
      const option = addon.variants ? addon.variants[addonVariants[addon.key]] : addon;
      const cost = active ? selectedAddonCost(addon, sqft) : 0;
      addonTotal += cost;

      const card = document.createElement('article');
      card.className = `rehab-addon${active ? ' is-selected' : ''}`;
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'rehab-addon-toggle';
      toggle.dataset.rehabAddon = addon.key;
      toggle.setAttribute('aria-pressed', String(active));

      const name = document.createElement('span');
      name.textContent = addon.label;
      const estimate = document.createElement('strong');
      estimate.textContent = active ? amount(cost) : 'Add';
      const detail = document.createElement('small');
      detail.textContent = option.rate > 0
        ? `$${option.rate} / sq ft · $${option.minimum.toLocaleString('en-US')} min`
        : `Flat minimum ${amount(option.minimum)}`;
      toggle.append(name, estimate, detail);
      card.appendChild(toggle);

      if (active && addon.variants) {
        const variants = document.createElement('div');
        variants.className = 'rehab-addon-variants';
        variants.setAttribute('role', 'group');
        variants.setAttribute('aria-label', `${addon.label} scope`);
        Object.entries(addon.variants).forEach(([key, variant]) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.addonVariantItem = addon.key;
          button.dataset.addonVariant = key;
          button.className = addonVariants[addon.key] === key ? 'is-selected' : '';
          button.setAttribute('aria-pressed', String(addonVariants[addon.key] === key));
          button.textContent = variant.label;
          variants.appendChild(button);
        });
        if (addon.note) {
          const note = document.createElement('small');
          note.className = 'rehab-addon-note';
          note.textContent = addon.note;
          variants.appendChild(note);
        }
        card.appendChild(variants);
      }
      return card;
    }));

    const total = baseCost + addonTotal;
    document.getElementById('flip-rehab-total').textContent = amount(total);
    document.getElementById('rehab-addons-total').textContent = `+${amount(addonTotal)}`;
    if (!flipRepairWasManuallyEdited) {
      repairBudgetInput.value = String(total);
      nonWholetailRepairBudget = total;
    }
    return { baseCost, scopeCost, safetyCushionCost, addonTotal, total, sqft, rate };
  }

  function renderFlipRow(container, label, value, modifier, detail) {
    const row = document.createElement('div');
    row.className = `flip-result-row${modifier ? ` ${modifier}` : ''}`;
    const name = document.createElement('span');
    name.textContent = titleCaseLabel(label);
    const result = document.createElement('strong');
    result.textContent = value;
    row.append(name, result);
    if (detail) {
      const note = document.createElement('small');
      note.textContent = detail;
      row.appendChild(note);
    }
    container.appendChild(row);
  }

  function renderFlipResult(result, deal, options, rehab) {
    const spreadRows = document.getElementById('flip-spread-rows');
    spreadRows.replaceChildren();
    renderFlipRow(spreadRows, 'Assignment fee', amount(deal.fee));
    renderFlipRow(spreadRows, 'Agent commission from our fee', `−${amount(result.agentFeeFromAssignment)}`,
      '', `${percent(options.agentFeeFromAssignment)} of ${amount(deal.contract)} contract price`);
    const feeIsShort = result.netFee < options.minimumNetFee;
    renderFlipRow(spreadRows, 'Net fee after agent', amount(result.netFee),
      feeIsShort ? 'is-warning' : 'is-positive');
    renderFlipRow(spreadRows, 'Minimum net fee', amount(options.minimumNetFee));
    renderFlipRow(spreadRows, 'Highest seller price to keep minimum', Number.isFinite(result.maxContractWithMinimumFee)
      ? amount(result.maxContractWithMinimumFee)
      : 'No agent-fee cap');

    const buyerCeiling = Math.max(0, result.maxOffer);
    const { feeLimits, suggestedPrice } = result;
    document.getElementById('flip-suggested-price').textContent = amount(suggestedPrice);
    document.getElementById('flip-suggested-note').textContent = feeLimits
      ? `Capped by your ${amount(options.minimumNetFee)} minimum net fee after agent commission. Buyer-profit ceiling alone would allow ${amount(buyerCeiling)}.`
      : `Highest price that still leaves the buyer ${amount(options.targetProfit)} target profit at ${amount(deal.arv)} ARV with ${amount(deal.repairs)} repairs and your ${amount(deal.fee)} fee.`;
    document.getElementById('flip-suggested-card').classList.toggle('is-fee-limited', feeLimits);

    const feeAlert = document.getElementById('flip-fee-alert');
    feeAlert.hidden = !feeIsShort;
    feeAlert.textContent = feeIsShort
      ? `Net fee is ${amount(options.minimumNetFee - result.netFee)} below your minimum after the agent commission. This is separate from buyer profitability.`
      : 'Net fee meets your minimum after the agent commission.';
    feeAlert.classList.toggle('is-warning', feeIsShort);
    feeAlert.classList.toggle('is-positive', !feeIsShort);

    const buyerBreakdown = document.getElementById('flip-breakdown-rows');
    buyerBreakdown.replaceChildren();
    renderFlipRow(buyerBreakdown, 'Contract price to seller', amount(deal.contract));
    renderFlipRow(buyerBreakdown, 'Assignment fee', amount(deal.fee));
    renderFlipRow(buyerBreakdown, 'Repairs', amount(deal.repairs),
      '', flipRepairWasManuallyEdited
        ? 'Manually entered repair budget.'
        : `${rehab.sqft.toLocaleString('en-US')} sq ft · ${amount(rehab.scopeCost)} rehab + ${amount(rehab.safetyCushionCost)} safety cushion + ${amount(rehab.addonTotal)} major items`);
    if (options.standardCosts !== false) {
      renderFlipRow(buyerBreakdown, `Resale agent commission (${percent(options.agentCommission)})`, amount(result.agentCosts));
      renderFlipRow(buyerBreakdown, `Second Closing Costs (${percent(options.additionalSaleCosts)})`, amount(result.additionalSaleCosts));
    } else {
      renderFlipRow(buyerBreakdown, `Custom resale costs (${percent(options.resaleCosts)})`, amount(deal.arv * options.resaleCosts / 100));
    }
    renderFlipRow(buyerBreakdown, `1st Closing Costs (${percent(deal.closing)})`, amount(result.buyerClosingCosts));
    renderFlipRow(buyerBreakdown, `Holding costs (${percent(deal.holding)})`, amount(result.holdingCosts));
    renderFlipRow(buyerBreakdown, 'Financing costs', amount(result.financingCost),
      '', `${percent(result.loanPointsRate)} points + ${percent(result.loanInterestRate)} interest for ${result.monthsHeld} months`);
    renderFlipRow(buyerBreakdown, 'Buyer all-in cost', amount(result.total), 'is-total',
      result.usesArvCostBasis
        ? `${percent(result.resaleCostRate + deal.closing)} transaction rates and holding costs applied to ARV`
        : `${percent(result.resaleCostRate + deal.closing)} nominal transaction rates; resale on ARV, 1st closing costs and holding on contract`);
    renderFlipRow(buyerBreakdown, 'After-repair value', amount(deal.arv));
    renderFlipRow(buyerBreakdown, 'Buyer profit', amount(result.profit),
      result.profit >= options.targetProfit ? 'is-positive' : 'is-negative');
    renderFlipRow(buyerBreakdown, 'Profit margin on ARV', percent(deal.arv > 0 ? result.profit / deal.arv * 100 : 0));
    renderFlipRow(buyerBreakdown, 'Buyer ROI', percent(result.roi), '', 'Buyer profit divided by the buyer all-in cost');
    renderFlipRow(buyerBreakdown, '70% rule max offer', amount(Math.max(0, result.seventyRuleMaxOffer)),
      '', `ARV × 70% less repairs and your fee. Price + fee + repairs is ${percent(result.allInPercentOfArv)} of ARV.`);
    renderFlipRow(buyerBreakdown, 'Buyer target net profit',
      `${percent(options.targetProfitRate)} of ARV (${amount(options.targetProfit)})`);
    renderFlipRow(buyerBreakdown, 'Maximum seller price for target profit', amount(Math.max(0, result.maxOffer)));

    const isClose = result.profit >= options.targetProfit;
    const decisionCard = document.getElementById('flip-decision-card');
    decisionCard.classList.toggle('is-close', isClose);
    decisionCard.classList.toggle('is-kill', !isClose);
    document.getElementById('flip-decision-icon').textContent = isClose ? '\u2713' : '\u2717';
    document.getElementById('flip-decision-heading').textContent = isClose ? 'CLOSE IT' : 'KILL IT';
    document.getElementById('flip-decision-summary').textContent = isClose
      ? `Buyer profit is ${amount(result.profit)}, ${amount(result.profit - options.targetProfit)} above the target.`
      : `Buyer profit is ${amount(Math.max(0, options.targetProfit - result.profit))} below the ${amount(options.targetProfit)} minimum.`;

    const stressRepairs = deal.repairs * 1.25;
    const stressProfit = result.profit - (stressRepairs - deal.repairs);
    const notes = [
      `Maximum seller price for the buyer-profit target: ${amount(Math.max(0, result.maxOffer))}.`,
      `70% rule max offer: ${amount(Math.max(0, result.seventyRuleMaxOffer))}. Price + fee + repairs is ${percent(result.allInPercentOfArv)} of ARV, ${result.allInPercentOfArv <= 70 ? 'within' : 'over'} the 70% rule.`,
      `Buyer ROI is ${percent(result.roi)}${result.financingCost > 0 ? ` after ${amount(result.financingCost)} of financing costs` : ''}.`,
      `With rehab 25% higher (${amount(stressRepairs)}), estimated buyer profit is ${amount(stressProfit)}${stressProfit >= options.targetProfit ? ' and still meets the target.' : ', below the target.'}`
    ];
    if (feeIsShort) {
      notes.push(`Our net fee after agent commission is ${amount(result.netFee)}, below the ${amount(options.minimumNetFee)} minimum; review the spread separately.`);
    }
    const notesList = document.getElementById('flip-decision-notes');
    notesList.replaceChildren(...notes.map((text) => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
  }

  function renderStrategy(strategy) {
    const rentalDealChecks = document.getElementById('rental-deal-checks');
    rentalDealChecks.hidden = strategy !== 'rental';
    document.getElementById('cash-buyer-box').hidden = strategy !== 'rental';
    document.getElementById('noi-box').hidden = strategy !== 'rental';
    document.getElementById('multifamily-review').hidden = strategy !== 'multifamily';
    if (strategy === 'creative') {
      strategyResults.hidden = true;
      flipCalculatorView.hidden = true;
      creativeCalculatorView.hidden = false;
      renderCreativeAnalysis();
      return;
    }
    if (strategy === 'flip') {
      strategyResults.hidden = true;
      flipCalculatorView.hidden = false;
      creativeCalculatorView.hidden = true;
      const rehab = renderRehabPanel();
      const deal = commonValues();
      const options = strategyValues();
      options.targetProfit = deal.arv * options.targetProfitRate / 100;
      const result = calculate.flip(deal, options);
      renderFlipResult(result, deal, options, rehab);
      return;
    }
    strategyResults.hidden = false;
    flipCalculatorView.hidden = true;
    creativeCalculatorView.hidden = true;
    if (strategy === 'multifamily') {
      const result = calculate.multifamily(commonValues(), strategyValues());
      strategyResults.replaceChildren(...renderMultifamilyAnalysis(result));
      return;
    }
    const result = calculate[strategy](commonValues(), strategyValues());
    strategyResults.replaceChildren(
      renderMetric(result.primary[0], result.primary[1], result.primary[2], result.primary[3]),
      ...result.secondary.map(([label, value, note, modifier]) => renderMetric(label, value, note, modifier))
    );
    if (strategy === 'rental') renderRentalDealChecks(result);
    if (strategy === 'novation' && result.novationExtras) renderNovationExtras(result.novationExtras);
  }

  function renderNovationExtras(extras) {
    const nodes = [];
    const warning = extras.equityLevel;
    if (warning) {
      const banner = document.createElement('div');
      banner.className = `novation-equity-warning ${warning === 'underwater' ? 'is-underwater' : 'is-thin'}`;
      banner.setAttribute('role', 'alert');
      const title = document.createElement('strong');
      title.textContent = warning === 'underwater'
        ? 'Seller is underwater'
        : 'Thin equity warning';
      const body = document.createElement('span');
      body.textContent = warning === 'underwater'
        ? ' \u2014 payoff meets or exceeds current market value (CMV). A standard novation won\u2019t work without a short sale or cash from the seller.'
        : ' \u2014 payoff is above 90% of CMV. Verify whether enough spread exists for commissions, closing costs, and your fee.';
      banner.append(title, body);
      nodes.push(banner);
    }

    const cmp = extras.comparison;
    if (cmp) {
      const card = document.createElement('section');
      card.className = 'result-card novation-compare-card';
      const heading = document.createElement('h3');
      heading.textContent = 'List on the market vs. novation with us';
      const grid = document.createElement('div');
      grid.className = 'novation-compare-grid';
      const buildOption = (title, rows, netLabel, netValue, modifier) => {
        const box = document.createElement('div');
        box.className = `novation-compare-option ${modifier}`;
        const head = document.createElement('h4');
        head.textContent = title;
        box.appendChild(head);
        rows.forEach(([label, value]) => {
          const row = document.createElement('div');
          row.className = 'novation-compare-row';
          const name = document.createElement('span');
          name.textContent = label;
          const val = document.createElement('strong');
          val.textContent = value;
          row.append(name, val);
          box.appendChild(row);
        });
        const net = document.createElement('div');
        net.className = 'novation-compare-net';
        const netName = document.createElement('span');
        netName.textContent = netLabel;
        const netVal = document.createElement('strong');
        netVal.textContent = netValue;
        net.append(netName, netVal);
        box.appendChild(net);
        return box;
      };
      grid.append(
        buildOption('Option A: Seller lists traditionally', [
          ['Market value (as-is CMV)', amount(cmp.cmv)],
          [`Agent commission (${percent(cmp.commissionRate)})`, `-${amount(cmp.commission)}`],
          [`Seller closing costs (${percent(cmp.closingRate)})`, `-${amount(cmp.closing)}`],
          ['Mortgage payoff', cmp.payoff > 0 ? `-${amount(cmp.payoff)}` : '$0']
        ], 'Estimated seller net (traditional)', amount(cmp.listNet), 'is-traditional'),
        buildOption('Option B: Novation with us', [
          [cmp.usesSuggestedPrice ? 'Price to seller (suggested)' : 'Contract price to seller', amount(cmp.offerPrice)],
          ['Mortgage payoff', cmp.payoff > 0 ? `-${amount(cmp.payoff)}` : '$0'],
          ['Repairs and prep by the seller', '$0']
        ], 'Estimated seller net (novation)', amount(cmp.novationNet), 'is-novation')
      );
      const pitch = document.createElement('p');
      pitch.className = 'novation-compare-pitch';
      if (cmp.novationNet < 0) {
        pitch.textContent = `Heads up: at ${amount(cmp.offerPrice)} the seller is ${amount(-cmp.novationNet)} short of paying off the loan. The price has to rise, or the seller has to bring cash or get a short sale, before this works.`;
      } else if (cmp.diff >= 0) {
        pitch.textContent = `Pitch: with a novation the seller nets ${amount(cmp.diff)} more than listing, with no repairs, no showings and no waiting.`;
      } else {
        pitch.textContent = `Pitch: listing could net the seller about ${amount(-cmp.diff)} more on paper, but only after repairs, showings, months of waiting and carrying costs. A novation is ${amount(cmp.novationNet)} with no prep and a faster close.`;
      }
      const note = document.createElement('small');
      note.textContent = `Traditional net uses the full as-is CMV, the agent commission and seller closing % from this tab, and the payoff you entered. ${cmp.usesSuggestedPrice ? 'No contract price is entered yet, so Option B uses the suggested seller price.' : ''}`.trim();
      card.append(heading, grid, pitch, note);
      nodes.push(card);
    }

    const stress = extras.stress;
    if (stress) {
      const card = document.createElement('section');
      card.className = 'result-card cashflow-analysis-table novation-stress-card';
      const heading = document.createElement('h3');
      heading.textContent = 'Price-drop stress test';
      const table = document.createElement('table');
      table.setAttribute('aria-label', 'Novation profit if the resale price drops');
      const head = document.createElement('thead');
      const headRow = document.createElement('tr');
      ['Metric', ...stress.scenarios.map((item) => item.label)].forEach((label) => {
        const cell = document.createElement('th');
        cell.scope = 'col';
        cell.textContent = label;
        headRow.appendChild(cell);
      });
      head.appendChild(headRow);
      const body = document.createElement('tbody');
      const tone = (value, planned) => value < 0 ? 'is-loss' : value < planned - 0.5 ? 'is-below' : '';
      const rows = [
        ['Resale price', (item) => [amount(item.resale), '']],
        [`Selling costs (${percent(stress.costRate)})`, (item) => [`-${amount(item.sellingCosts)}`, '']],
        ['Total fee left', (item) => [amount(item.feeLeft), tone(item.feeLeft, stress.plannedFee)]],
        [`Your net fee (${percent(stress.jvShare)})`, (item) => [amount(item.yourNet), tone(item.yourNet, stress.plannedFee * stress.shareRate)]]
      ];
      rows.forEach(([label, build], index) => {
        const row = document.createElement('tr');
        if (index === rows.length - 1) row.className = 'is-key-metric';
        const name = document.createElement('th');
        name.scope = 'row';
        name.textContent = label;
        row.appendChild(name);
        stress.scenarios.forEach((item) => {
          const [text, modifier] = build(item);
          const cell = document.createElement('td');
          cell.textContent = text;
          if (modifier) cell.className = modifier;
          row.appendChild(cell);
        });
        body.appendChild(row);
      });
      table.append(head, body);
      const note = document.createElement('small');
      note.className = 'cashflow-analysis-note';
      note.textContent = `Fee left = resale minus selling costs, minus ${stress.usesSuggestedPrice ? 'the suggested seller price' : 'your contract price'} and repairs. Amber means below your planned fee; red means a loss.`;
      card.append(heading, table, note);
      nodes.push(card);
    }

    const banner = nodes.find((node) => node.classList.contains('novation-equity-warning'));
    const rest = nodes.filter((node) => node !== banner);
    if (banner) strategyResults.prepend(banner);
    strategyResults.append(...rest);
  }

  function renderSellerAskDecision() {
    sellerAskField.classList.remove('is-ask-close', 'is-ask-high', 'is-ask-warn');
    sellerAskDecision.className = 'seller-ask-decision';
    sellerAskDecision.hidden = true;
    sellerAskDecision.textContent = '';

    if (!['flip', 'rental', 'wholetail', 'novation'].includes(activeStrategy)) return;
    const deal = commonValues();
    if (deal.ask <= 0) return;

    let isClose = false;
    let ceiling = null;
    if (activeStrategy === 'flip') {
      if (deal.arv <= 0) return;
      const options = strategyValues();
      options.targetProfit = deal.arv * options.targetProfitRate / 100;
      const result = flipResult(deal, options);
      ceiling = Math.floor(result.suggestedPrice);
      isClose = result.suggestedPrice > 0 && deal.ask <= result.suggestedPrice;
      if (!isClose && ceiling > 0 && deal.ask <= ceiling + NOVATION_RENEGOTIATE_MARGIN) {
        sellerAskDecision.hidden = false;
        sellerAskField.classList.add('is-ask-warn');
        sellerAskDecision.classList.add('is-warn');
        sellerAskDecision.textContent = `RENEGOTIATE IT — Seller's ask is ${amount(deal.ask - ceiling)} over the suggested seller price. Try to bring the ask to ${amount(ceiling)} or less.`;
        return;
      }
    } else if (activeStrategy === 'rental') {
      const options = strategyValues();
      if (deal.arv <= 0 || options.monthlyRent <= 0) return;
      const result = rentalResult(deal, options);
      ceiling = Math.floor(result.maxOffer);
      isClose = result.maxOffer > 0 && deal.ask <= result.maxOffer;
      if (!isClose && ceiling > 0 && deal.ask <= ceiling + NOVATION_RENEGOTIATE_MARGIN) {
        sellerAskDecision.hidden = false;
        sellerAskField.classList.add('is-ask-warn');
        sellerAskDecision.classList.add('is-warn');
        sellerAskDecision.textContent = `RENEGOTIATE IT — Seller's ask is ${amount(deal.ask - ceiling)} over the suggested max seller offer. Try to bring the ask to ${amount(ceiling)} or less.`;
        return;
      }
    } else if (activeStrategy === 'novation') {
      if (deal.cmv <= 0) return;
      const result = novationResult(deal, strategyValues());
      const suggested = Math.floor(result.compare.value);
      ceiling = suggested;
      isClose = suggested > 0 && deal.ask <= suggested;
      if (!isClose && suggested > 0 && deal.ask <= suggested + NOVATION_RENEGOTIATE_MARGIN) {
        sellerAskDecision.hidden = false;
        sellerAskField.classList.add('is-ask-warn');
        sellerAskDecision.classList.add('is-warn');
        sellerAskDecision.textContent = `RENEGOTIATE IT — Seller's ask is ${amount(deal.ask - suggested)} over the suggested seller price. Try to bring the ask to ${amount(suggested)} or less.`;
        return;
      }
    } else {
      if (deal.cmv <= 0) return;
      const options = strategyValues();
      const result = wholetailResult(deal, options);
      ceiling = Math.floor(result.maxOffer);
      isClose = result.maxOffer > 0 && deal.ask <= result.maxOffer;
    }

    sellerAskDecision.hidden = false;
    if (isClose) {
      sellerAskField.classList.add('is-ask-close');
      sellerAskDecision.classList.add('is-close');
      sellerAskDecision.textContent = `CLOSE IT — Seller's ask of ${amount(deal.ask)} meets this strategy's current price criteria.`;
      return;
    }

    sellerAskField.classList.add('is-ask-high');
    sellerAskDecision.classList.add('is-high');
    sellerAskDecision.textContent = ceiling !== null && ceiling > 0
      ? `SELLER'S ASK IS TOO HIGH. To make this a CLOSE IT, bring the ask to ${amount(ceiling)} or less.`
      : "SELLER'S ASK IS TOO HIGH. No positive asking price meets the CLOSE IT criteria with the current inputs.";
  }

  function renderCompareCard(name, result, strategy) {
    const card = document.createElement('article');
    card.className = 'compare-card';
    card.classList.toggle('is-positive', result.compare.status === 'Close it');
    card.classList.toggle('is-negative', result.compare.status === 'Kill it');
    card.classList.toggle('is-review', result.compare.status === 'Renegotiate it');
    const top = document.createElement('div');
    top.className = 'compare-card-top';
    const heading = document.createElement('h3');
    heading.textContent = name;
    const pill = document.createElement('span');
    pill.className = 'calc-pill';
    pill.textContent = titleCaseLabel(result.compare.status);
    top.append(heading, pill);
    const primary = document.createElement('strong');
    primary.className = 'compare-card-primary';
    const swapCeiling = result.compare.swapCeiling && Number.isFinite(result.compare.ceiling);
    primary.textContent = amount(swapCeiling ? result.compare.ceiling : result.compare.value);
    if (swapCeiling) primary.classList.add('is-ceiling-primary');
    const caption = document.createElement('p');
    caption.className = 'compare-card-caption';
    caption.textContent = swapCeiling ? (result.compare.ceilingLabel || 'Suggested Max Seller Offer') : titleCaseLabel(result.compare.label);
    const secondary = document.createElement('p');
    secondary.className = 'compare-card-secondary';
    if (result.compare.context) {
      const context = document.createElement('span');
      context.className = 'compare-card-context';
      context.textContent = titleCaseLabel(result.compare.context);
      secondary.appendChild(context);
    }
    if (Number.isFinite(result.compare.ceiling)) {
      const ceiling = document.createElement('span');
      ceiling.className = 'compare-card-ceiling';
      const ceilingLabel = document.createElement('span');
      ceilingLabel.textContent = swapCeiling ? titleCaseLabel(result.compare.label) : (result.compare.ceilingLabel || 'Suggested Max Seller Offer');
      const ceilingValue = document.createElement('strong');
      ceilingValue.className = 'compare-card-ceiling-value';
      if (swapCeiling && result.compare.metricTone === 'gold') ceilingValue.classList.add('is-gold');
      ceilingValue.textContent = amount(swapCeiling ? result.compare.value : result.compare.ceiling);
      ceiling.append(ceilingLabel, ceilingValue);
      secondary.appendChild(ceiling);
    }
    card.append(top, primary, caption, secondary);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Open ${name} calculator`);
    card.addEventListener('click', () => selectStrategy(strategy));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectStrategy(strategy);
      }
    });
    return card;
  }

  function renderCompare() {
    const deal = commonValues();
    const hasAnyDealValue = deal.arv > 0 || deal.cmv > 0 || deal.contract > 0 ||
      ['rental', 'wholetail', 'novation'].some((tab) => tabDealValue(tab, 'arv') > 0 || tabDealValue(tab, 'cmv') > 0);
    if (!hasAnyDealValue) {
      const empty = document.createElement('p');
      empty.className = 'compare-empty';
      empty.textContent = 'Enter ARV or CMV above to compare exit strategies.';
      compareResults.replaceChildren(empty);
      return;
    }
    const flipSaved = strategySnapshots.flip || {};
    const flipOptions = {
      targetProfitRate: 15,
      standardCosts: true,
      arvCostBasis: false,
      agentCommission: 6,
      additionalSaleCosts: 3,
      resaleCosts: 9,
      agentFeeFromAssignment: 0,
      loanPoints: 0,
      loanInterestRate: 0,
      loanToCost: 90,
      monthsHeld: 3,
      minimumNetFee: 5000,
      ...flipSaved
    };
    flipOptions.targetProfit = deal.arv * flipOptions.targetProfitRate / 100;
    const rentOptions = {
      monthlyRent: 2000, vacancy: 5, operatingCosts: 35, targetCap: 10,
      downPayment: 25, interestRate: 7.5, loanTerm: 30, rentTarget: 1.5, refinanceLtv: 80,
      buyerAgentFee: 0, refinanceCostRate: 0,
      ...(rentalSnapshot || {})
    };
    const wholetailOptions = { resaleDiscount: 3, targetProfit: wholetailDefaultProfit, resaleCosts: 9, ...(strategySnapshots.wholetail || {}) };
    const novationOptions = { resaleDiscount: novationDefaultDiscount, agentCommission: 6, concessions: 2, sellerPayoff: 0, ...(strategySnapshots.novation || {}) };
    compareResults.replaceChildren(
      renderCompareCard('Flip', flipResult(deal, flipOptions), 'flip'),
      renderCompareCard('Rental', rentalResult({
        ...deal,
        arv: tabDealValue('rental', 'arv'),
        cmv: tabDealValue('rental', 'cmv'),
        fee: rentalFee,
        repairs: rentalRepairOverride === null ? deal.repairs : rentalRepairOverride,
        closing: rentalClosingRate,
        holding: rentalHoldingRate
      }, rentOptions), 'rental'),
      renderCompareCard('Wholetail', wholetailResult({
        ...deal,
        arv: tabDealValue('wholetail', 'arv'),
        cmv: tabDealValue('wholetail', 'cmv'),
        fee: wholetailFee,
        repairs: wholetailBaseRepairBudget + wholetailRepairAddonTotal()
      }, wholetailOptions), 'wholetail'),
      renderCompareCard('Novation', novationResult({
        ...deal,
        arv: tabDealValue('novation', 'arv'),
        cmv: tabDealValue('novation', 'cmv'),
        fee: novationFee,
        repairs: novationRepairBudget,
        closing: novationClosingRate,
        holding: novationHoldingRate
      }, novationOptions), 'novation')
    );
  }

  function update() {
    if (activeStrategy === 'compare') {
      renderCompare();
    } else if (activeStrategy !== 'reference' && activeStrategy !== 'arv') {
      renderStrategy(activeStrategy);
    }
    renderSellerAskDecision();
  }

  function selectStrategy(strategy, updateHash) {
    if (!['compare', 'reference', 'arv', ...Object.keys(strategies)].includes(strategy)) return;
    const previousStrategy = activeStrategy;
    if (['flip', 'wholetail', 'novation'].includes(previousStrategy)) {
      strategySnapshots[previousStrategy] = strategyValues();
    }
    if (ownFeeTabs.includes(previousStrategy) && strategy !== previousStrategy) {
      if (previousStrategy === 'rental') rentalFee = readNumber(assignmentFeeInput);
      else if (previousStrategy === 'multifamily') multifamilyFee = readNumber(assignmentFeeInput);
      else if (previousStrategy === 'wholetail') wholetailFee = readNumber(assignmentFeeInput);
      else novationFee = readNumber(assignmentFeeInput);
      assignmentFeeInput.value = String(sharedAssignmentFee);
    }
    if (previousStrategy === 'wholetail' && strategy !== 'wholetail') {
      repairBudgetInput.value = String(nonWholetailRepairBudget);
    }
    if (previousStrategy === 'rental' && strategy !== 'rental') {
      rentalSnapshot = strategyValues();
      rentalClosingRate = readNumber(closingCostInput);
      rentalHoldingRate = readNumber(holdingCostInput);
      repairBudgetInput.value = String(nonWholetailRepairBudget);
      closingCostInput.value = String(nonRentalClosingRate);
      holdingCostInput.value = String(nonRentalHoldingRate);
    }
    if (previousStrategy === 'novation' && strategy !== 'novation') {
      repairBudgetInput.value = String(nonWholetailRepairBudget);
      novationClosingRate = readNumber(closingCostInput);
      closingCostInput.value = String(nonNovationClosingRate);
      novationHoldingRate = readNumber(holdingCostInput);
      holdingCostInput.value = String(nonNovationHoldingRate);
    }
    if (independentTabs.includes(strategy) && strategy !== previousStrategy) {
      sharedAssignmentFee = readNumber(assignmentFeeInput);
    }
    if (strategy === 'wholetail' && previousStrategy !== 'wholetail') {
      nonWholetailRepairBudget = readNumber(repairBudgetInput);
    }
    if (strategy === 'novation' && previousStrategy !== 'novation') {
      repairBudgetInput.value = String(novationRepairBudget);
      nonNovationClosingRate = readNumber(closingCostInput);
      closingCostInput.value = String(novationClosingRate);
      nonNovationHoldingRate = readNumber(holdingCostInput);
      holdingCostInput.value = String(novationHoldingRate);
    }
    if (strategy === 'rental' && previousStrategy !== 'rental') {
      nonRentalClosingRate = readNumber(closingCostInput);
      nonRentalHoldingRate = readNumber(holdingCostInput);
      closingCostInput.min = '0';
      closingCostInput.max = '10';
      holdingCostInput.max = '10';
      closingCostInput.value = String(rentalClosingRate);
      holdingCostInput.value = String(rentalHoldingRate);
      repairBudgetInput.value = String(rentalRepairOverride === null ? nonWholetailRepairBudget : rentalRepairOverride);
    } else if (strategy !== 'rental') {
      closingCostInput.min = '1';
      closingCostInput.max = '3';
      holdingCostInput.max = '100';
    }
    ['deal-arv', 'deal-fee', 'deal-repairs', 'deal-closing', 'deal-holding'].forEach((id) => {
      document.getElementById(id).closest('.calc-field')
        .classList.toggle('is-required-field', strategy === 'rental');
    });
    activeStrategy = strategy;
    loadTabDealValues(strategy);
    dealContractField.hidden = false;
    dealCmvField.hidden = !['compare', 'wholetail', 'novation', 'creative'].includes(strategy);
    dealFeeField.hidden = strategy === 'creative';
    dealRepairsField.hidden = strategy === 'creative';
    quickRehabField.hidden = strategy === 'creative';
    dealClosingField.hidden = strategy === 'creative';
    dealHoldingField.hidden = strategy === 'creative';
    document.querySelector('label[for="deal-contract"]').textContent = strategy === 'creative'
      ? 'Creative purchase price'
      : 'Actual Contract Price to Seller';
    dealContractField.querySelector('small').textContent = strategy === 'creative'
      ? 'Agreed price for the property; used in the creative-finance estimates.'
      : 'This is your actual negotiated price to the seller for your final numbers.';
    document.querySelector('label[for="deal-fee"]').textContent = strategy === 'novation'
      ? 'Novation fee'
      : 'Assignment / deal fee';
    document.querySelector('label[for="deal-repairs"]').textContent = strategy === 'novation'
      ? 'Misc Budget'
      : 'Repair budget';
    document.querySelector('label[for="deal-closing"]').textContent = strategy === 'novation'
      ? 'Seller Closing Costs'
      : strategy === 'flip'
        ? '1st Closing Costs'
        : 'Buyer-side closing costs';
    closingCostGuidance.textContent = strategy === 'novation'
      ? 'Typical closing-cost breakdown: 2% seller closing costs, 6% realtor fees, and 2% buyer concessions (about 10% total). This field covers the 2% seller closing-cost estimate. It is taken off the resale when the suggested seller price is built, and off your contract price in the seller payoff check and Seller walks away with.'
      : strategy === 'rental'
        ? 'Auto-populates at the 2% minimum; enter any rate from 0–10%. Covers buyer- and seller-side closing costs plus the transaction coordinator (TC) fee.'
      : strategy === 'flip'
        ? 'Auto-fills at 2%; enter 1–3%. 1st closing costs cover buyer- and seller-side costs plus the transaction coordinator (TC) fee on a wholesale deal. For subject-to transactions, expect $2,500–$4,000 in closing costs, depending on the city and state.'
        : 'Auto-fills at 2%; enter 1–3%. On a wholesale deal, the buyer pays both buyer- and seller-side closing costs, plus the transaction coordinator (TC) fee. For subject-to transactions, expect $2,500–$4,000 in closing costs, depending on the city and state.';
    holdingCostGuidance.textContent = strategy === 'novation'
      ? 'Unless you have recurring monthly expenses, such as mortgage payments or utility bills, keep this at 0%. Enter a rate only if you have monthly expenses.'
      : strategy === 'rental'
        ? 'Auto-populates at 3%; enter any rate from 0–10%. Holding costs include property taxes, insurance, utilities, lawn care, and other upkeep until the property is rented.'
      : strategy === 'multifamily'
        ? 'If the property is already rented and not vacant, set holding costs to 0%. Enter holding costs only for periods without rent, such as vacancy, turnover, or renovation.'
        : standardHoldingCostGuidance;
    repairBudgetGuidance.textContent = strategy === 'wholetail'
      ? 'Wholetail repairs are typically $5,000–$10,000; keep total repairs around $10,000–$15,000 max. Starts at $5,000.'
      : strategy === 'rental'
        ? 'Starts with your Flip repair budget. Enter a different amount or use the Quick rehab estimate below.'
        : strategy === 'novation'
          ? 'Auto-populates at $0. Suggested budget: $5,000 for POD, relocation costs, or minor repairs such as pressure washing and house cleaning. Add this amount to cash needed up front.'
          : strategy === 'flip'
            ? 'Auto-fills from the rehab estimate. Enter a different amount, or change the rehab scope to use the estimate again.'
            : 'Enter the repair budget for this deal, or use the Quick rehab estimate below.';
    updateQuickRehabOptions(strategy);
    applyAssignmentFeeSettings(strategy);
    tabs.forEach((tab) => {
      tab.id = `tab-${tab.dataset.strategy}`;
      const controlledPanel = tab.dataset.strategy === 'compare'
        ? 'compare-panel'
        : tab.dataset.strategy === 'reference'
          ? 'reference-panel'
          : tab.dataset.strategy === 'arv'
            ? 'arv-panel'
            : 'strategy-panel';
      tab.setAttribute('aria-controls', controlledPanel);
      const selected = tab.dataset.strategy === strategy;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    comparePanel.hidden = strategy !== 'compare';
    strategyPanel.hidden = !strategies[strategy];
    referencePanel.hidden = strategy !== 'reference';
    arvPanel.hidden = strategy !== 'arv';
    inputsPanel.hidden = strategy === 'reference' || strategy === 'arv';
    strategyFields.hidden = !strategies[strategy] || strategy === 'creative';
    creativeCalculatorView.hidden = strategy !== 'creative';
    flipCostNote.hidden = strategy !== 'flip';
    calculatorLayout.classList.toggle('is-reference', strategy === 'reference' || strategy === 'arv');
    calculatorLayout.classList.toggle('is-flip', strategy === 'flip');
    calculatorLayout.classList.toggle('is-wholetail', strategy === 'wholetail');
    const activePanel = strategy === 'compare' ? comparePanel : strategy === 'reference' ? referencePanel : strategy === 'arv' ? arvPanel : strategyPanel;
    activePanel.setAttribute('aria-labelledby', `tab-${strategy}`);

    if (strategies[strategy]) createStrategyFields(strategy);
    if (strategy === 'creative') renderCreativeModeFields();
    if (strategy === 'wholetail') updateWholetailRepairBudget();
    if (updateHash !== false) history.replaceState(null, '', `#${strategy}`);
    status.textContent = '';
    update();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectStrategy(tab.dataset.strategy));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      next.focus();
      selectStrategy(next.dataset.strategy);
    });
  });

  commonInputs.forEach((input) => {
    input.addEventListener('focus', () => {
      if (input.type === 'number' && input.value === '0') input.select();
    });
    input.addEventListener('input', () => {
      const enteredValue = input.value;
      if (input === assignmentFeeInput && enteredValue !== '') {
        if (activeStrategy === 'rental') rentalFee = readNumber(input);
        else if (activeStrategy === 'wholetail') wholetailFee = readNumber(input);
        else if (activeStrategy === 'novation') novationFee = readNumber(input);
        else if (activeStrategy === 'multifamily') multifamilyFee = readNumber(input);
        else assignmentFeeWasManuallyEdited = true;
      }
      if (input.dataset.common === 'arv' || input.dataset.common === 'cmv') {
        const entered = readNumber(input);
        if (independentTabs.includes(activeStrategy)) tabDealOverrides[activeStrategy][input.dataset.common] = entered;
        else baseDealValues[input.dataset.common] = entered;
      }
      if (input === repairBudgetInput && activeStrategy === 'wholetail') {
        wholetailBaseRepairBudget = readNumber(input) - wholetailRepairAddonTotal();
        const warning = document.getElementById('wholetail-repair-warning');
        if (warning) warning.hidden = readNumber(input) <= 15000;
      } else if (input === repairBudgetInput && activeStrategy === 'novation') {
        novationRepairBudget = readNumber(input);
      } else if (input === repairBudgetInput && activeStrategy === 'rental') {
        rentalRepairOverride = readNumber(input);
      } else if (input === repairBudgetInput) {
        nonWholetailRepairBudget = readNumber(input);
        if (activeStrategy === 'flip') flipRepairWasManuallyEdited = true;
      }
      if (input === holdingCostInput) {
        if (activeStrategy === 'novation') novationHoldingRate = readNumber(input);
        else nonNovationHoldingRate = readNumber(input);
      }
      update();
    });
    input.addEventListener('change', () => {
      if (input.type !== 'number' || input.value === '') return;
      const clamped = readNumber(input);
      if (Number(input.value) !== clamped) {
        input.value = String(clamped);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });
  strategyFields.addEventListener('input', (event) => {
    const input = event.target;
    if (input.matches('[data-wholetail-addon]')) return;
    if (input.id === 'flip-standard-costs') {
      const standardCosts = input.checked;
      strategyFields.querySelectorAll('[data-cost-group]').forEach((field) => {
        field.hidden = field.dataset.costGroup === 'standard' ? !standardCosts :
          field.dataset.costGroup === 'custom' ? standardCosts : false;
      });
    }
    if (activeStrategy === 'flip') refreshFlipCostNote();
    update();
  });
  strategyFields.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    if (input.matches('[data-strategy-value]') && input.type !== 'checkbox' && input.value !== '') {
      input.value = String(readNumber(input));
      update();
      return;
    }
    if (!input.matches('[data-wholetail-addon]')) return;
    if (input.checked) selectedWholetailRepairs.add(input.dataset.wholetailAddon);
    else selectedWholetailRepairs.delete(input.dataset.wholetailAddon);
    wholetailBaseRepairBudget = Math.max(-wholetailRepairAddonTotal(), wholetailBaseRepairBudget);
    updateWholetailRepairBudget();
    update();
  });

  creativeModeSwitch.addEventListener('click', (event) => {
    const button = event.target.closest('[data-creative-mode]');
    if (!button) return;
    activeCreativeMode = button.dataset.creativeMode;
    renderCreativeModeFields();
    update();
  });
  creativeCalculatorView.addEventListener('input', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.matches('[data-creative-value]')) return;
    const key = input.dataset.creativeValue;
    creativeValues[activeCreativeMode][key] =
      input.value === '' ? '' : readNumber(input);
    if (key === 'acquisitionPrice') {
      const contractInput = commonInputs.find((commonInput) => commonInput.dataset.common === 'contract');
      if (contractInput) contractInput.value = String(creativeNumber(creativeValues.wrap, 'acquisitionPrice'));
    }
    if (key === 'assignmentFee') {
      creativeAssignmentFeeOverrides[activeCreativeMode] = true;
    } else if (key === 'loanRate' || key === 'interestRate') {
      updateSuggestedCreativeAssignmentFee();
    }
    update();
  });
  creativeCalculatorView.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.matches('[data-creative-value]') || input.value === '') return;
    const clamped = readNumber(input);
    if (Number(input.value) !== clamped) {
      input.value = String(clamped);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  rehabLevelSelect.addEventListener('change', () => {
    if (activeStrategy === 'novation') novationRehabSelection = rehabLevelSelect.value;
    else if (activeStrategy === 'wholetail') wholetailRehabSelection = rehabLevelSelect.value;
    else standardRehabSelection = rehabLevelSelect.value;
  });

  flipCalculatorView.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.rehabMode) {
      rehabMode = button.dataset.rehabMode;
    } else if (button.dataset.rehabTier) {
      rehabTier = button.dataset.rehabTier;
    } else if (button.dataset.rehabAddon) {
      const addon = button.dataset.rehabAddon;
      if (selectedAddons.has(addon)) selectedAddons.delete(addon);
      else selectedAddons.add(addon);
    } else if (button.dataset.addonVariantItem && button.dataset.addonVariant) {
      addonVariants[button.dataset.addonVariantItem] = button.dataset.addonVariant;
    } else {
      return;
    }
    flipRepairWasManuallyEdited = false;
    update();
  });

  document.getElementById('estimate-repairs').addEventListener('click', () => {
    const repairBudget = document.querySelector('[data-common="repairs"]');
    if (activeStrategy === 'novation') {
      novationRepairBudget = readNumber(rehabLevelSelect);
      repairBudget.value = String(novationRepairBudget);
    } else if (activeStrategy === 'wholetail') {
      wholetailBaseRepairBudget = readNumber(rehabLevelSelect);
      updateWholetailRepairBudget();
    } else {
      const sqft = readNumber(document.querySelector('[data-common="sqft"]'));
      const rate = readNumber(rehabLevelSelect);
      repairBudget.value = String(Math.round(sqft * rate / 500) * 500);
      if (activeStrategy === 'rental') rentalRepairOverride = readNumber(repairBudget);
      else {
        nonWholetailRepairBudget = readNumber(repairBudget);
        if (activeStrategy === 'flip') flipRepairWasManuallyEdited = true;
      }
    }
    update();
  });

  document.getElementById('reset-deal').addEventListener('click', () => {
    assignmentFeeWasManuallyEdited = false;
    baseDealValues.arv = 0;
    baseDealValues.cmv = 0;
    independentTabs.forEach((tab) => { tabDealOverrides[tab] = {}; });
    rentalRepairOverride = null;
    wholetailBaseRepairBudget = 5000;
    flipRepairWasManuallyEdited = false;
    wholetailFee = 5000;
    rentalFee = 15000;
    multifamilyFee = 10000;
    sharedAssignmentFee = 15000;
    rentalSnapshot = null;
    Object.keys(strategySnapshots).forEach((key) => { delete strategySnapshots[key]; });
    nonWholetailRepairBudget = 0;
    novationRepairBudget = 0;
    novationFee = 35000;
    nonNovationClosingRate = Number(closingCostInput.defaultValue);
    novationClosingRate = 2;
    nonNovationHoldingRate = Number(holdingCostInput.defaultValue);
    novationHoldingRate = 0;
    rentalClosingRate = 2;
    rentalHoldingRate = 3;
    nonRentalClosingRate = Number(closingCostInput.defaultValue);
    nonRentalHoldingRate = Number(holdingCostInput.defaultValue);
    standardRehabSelection = '25';
    novationRehabSelection = '5000';
    wholetailRehabSelection = '5000';
    selectedWholetailRepairs = new Set();
    document.querySelectorAll('#multifamily-review input[type="checkbox"]')
      .forEach((input) => { input.checked = false; });
    assignmentFeeInput.min = '0';
    commonInputs.forEach((input) => {
      if (input.dataset.common === 'address') input.value = '';
      else input.value = input.defaultValue;
    });
    if (activeStrategy === 'novation') holdingCostInput.value = String(novationHoldingRate);
    rehabMode = 'mid';
    rehabTier = 'mid';
    selectedAddons = new Set();
    Object.entries(creativeModes).forEach(([mode, config]) => {
      [...config.groups.flatMap((group) => group.fields), ...config.advancedFields]
        .forEach((field) => { creativeValues[mode][field.key] = field.initial; });
      creativeAssignmentFeeOverrides[mode] = false;
    });
    activeCreativeMode = 'subjectTo';
    renderCreativeModeFields();
    addonVariants = {
      foundation: 'piers',
      roof: 'standard',
      hvac: 'exterior',
      windows: 'standard',
      plumbing: 'repairs',
      electrical: 'panel',
      well: 'minorRepair',
      septic: 'minorRepair'
    };
    rehabLevelSelect.value = '25';
    document.querySelector('[data-common="repairs"]').value = '0';
    selectStrategy('compare');
    delete strategySnapshots.wholetail;
    delete strategySnapshots.novation;
    wholetailFee = 5000;
    novationFee = 35000;
    novationClosingRate = 2;
    rentalClosingRate = 2;
    rentalHoldingRate = 3;
    update();
    status.textContent = 'Deal inputs reset to the starting values.';
  });

  document.getElementById('copy-summary').addEventListener('click', () => {
    const deal = commonValues();
    const lines = [
      `Dispo Desk deal summary${deal.address ? ` — ${deal.address}` : ''}`
    ];
    lines.push(`Seller's asking price: ${amount(deal.ask)}`);
    const contractLabel = activeStrategy === 'creative'
      ? activeCreativeMode === 'wrap' ? 'Acquisition Price' : 'Creative Purchase Price'
      : 'Actual Contract Price to Seller';
    lines.push(`${contractLabel}: ${amount(deal.contract)}`);
    if (activeStrategy === 'creative' || activeStrategy === 'compare') {
      lines.push(`CMV (as-is): ${amount(deal.cmv)}`, `ARV: ${amount(deal.arv)}`);
      if (activeStrategy === 'creative') {
        lines.push(`Creative structure: ${creativeModes[activeCreativeMode].label}`);
      }
    } else {
      const usesCmv = activeStrategy === 'wholetail' || activeStrategy === 'novation';
      lines.push(
        `${usesCmv ? 'CMV (as-is)' : 'ARV'}: ${amount(usesCmv ? deal.cmv : deal.arv)}`,
        `Assignment / deal fee: ${amount(deal.fee)}`,
        `Repair budget: ${amount(deal.repairs)}`,
        `Closing / holding: ${percent(deal.closing)} / ${percent(deal.holding)}`
      );
    }
    if (activeStrategy !== 'compare' && activeStrategy !== 'reference' && activeStrategy !== 'arv') {
      const options = activeStrategy === 'creative' ? creativeOptions() : strategyValues();
      const result = calculate[activeStrategy](deal, options);
      lines.push(`${strategies[activeStrategy].title}: ${result.primary[0]} — ${result.primary[1]}`);
      result.secondary.forEach(([label, value]) => lines.push(`${label}: ${value}`));
      if (result.cashFlowAnalysis) {
        lines.push('Cash flow analysis:');
        result.cashFlowAnalysis.rows.forEach(([label, monthly, annual]) => {
          lines.push(`${label} — Monthly: ${monthly}; Annual: ${annual}`);
        });
      }
      if (activeStrategy === 'flip') {
        const selectedItems = rehabAddons
          .filter((addon) => selectedAddons.has(addon.key))
          .map((addon) => addon.label);
        const selectedLevel = rehabLevels.find((level) => level.key === rehabTier);
        lines.push(`Rehab: ${rehabMode === 'mid' ? 'Mid Grade' : 'Higher End'} / ${selectedLevel.label} at $${rehabRates[rehabMode][rehabTier]} per sq ft, including the safety cushion`);
        lines.push(`Major items: ${selectedItems.length ? selectedItems.join(', ') : 'None'}`);
        lines.push(`Buyer decision: ${result.compare.status}`);
        lines.push(`Closing / holding basis: ${result.usesArvCostBasis ? 'ARV' : 'contract price'}`);
        lines.push(`Net fee after agent: ${amount(result.netFee)} (minimum ${amount(options.minimumNetFee)})`);
        lines.push(`Buyer ROI: ${percent(result.roi)}; financing costs: ${amount(result.financingCost)} (${percent(result.loanPointsRate)} points, ${percent(result.loanInterestRate)} interest, ${result.monthsHeld} months)`);
        lines.push(`70% rule max offer: ${amount(Math.max(0, result.seventyRuleMaxOffer))} (price + fee + repairs is ${percent(result.allInPercentOfArv)} of ARV)`);
        lines.push(`Buyer profit stress test at 25% higher rehab: ${amount(result.profit - deal.repairs * 0.25)}`);
      }
      if (activeStrategy === 'novation') {
        const buffer = result.secondary.find(([label]) => label.startsWith('Buffer zone'));
        if (buffer) lines.push(`Buffer zone note: additional spread on top of the Novation fee (suggested seller Novation price minus actual contract price). Room for listing price adjustments or extra profit.`);
      }
      if (activeStrategy === 'wholetail') {
        const selectedRepairs = wholetailRepairOptions
          .filter((option) => selectedWholetailRepairs.has(option.key))
          .map((option) => `${option.label} (${amount(option.estimate)})`);
        lines.push(`Wholetail major repairs: ${selectedRepairs.length ? selectedRepairs.join(', ') : 'None'}`);
      }
    } else if (activeStrategy === 'arv' && window.arvSummaryLines) {
      lines.push(...window.arvSummaryLines());
    } else {
      lines.push('Run each strategy tab for its detailed assumptions and results.');
    }
    lines.push('', 'Run your own numbers free: https://www.godispodesk.com/calculators');
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      status.textContent = 'Clipboard access is unavailable here. Copy the deal inputs manually.';
      return;
    }
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      status.textContent = 'Deal summary copied to your clipboard.';
    }).catch(() => {
      status.textContent = 'Could not copy the summary. Check clipboard permissions and try again.';
    });
  });

  const initialStrategy = window.location.hash.slice(1);
  const validStrategy = ['compare', 'reference', 'arv', ...Object.keys(strategies)].includes(initialStrategy);
  selectStrategy(validStrategy ? initialStrategy : 'compare', false);
})();

// Walkthrough video lightbox
(function () {
  'use strict';
  const modal = document.getElementById('walkthrough-modal');
  const frame = document.getElementById('walkthrough-frame');
  if (!modal || !frame) return;
  const openers = document.querySelectorAll('[data-walkthrough-open]');
  let lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/x3z2yTTFELE?autoplay=1&rel=0';
    iframe.title = 'How to Use the Free Dispo Desk Wholesaler Deal Calculator';
    iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.appendChild(iframe);
    modal.hidden = false;
    document.body.classList.add('calc-video-open');
    modal.querySelector('.calc-video-close').focus();
  }

  function close() {
    if (modal.hidden) return;
    const iframe = frame.querySelector('iframe');
    if (iframe) { iframe.src = ''; iframe.remove(); }
    modal.hidden = true;
    document.body.classList.remove('calc-video-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  openers.forEach(function (el) { el.addEventListener('click', open); });
  modal.querySelectorAll('[data-walkthrough-close]').forEach(function (el) { el.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {
      const f = Array.from(modal.querySelectorAll('button, a[href], iframe')).filter(function (n) { return !n.disabled; });
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
