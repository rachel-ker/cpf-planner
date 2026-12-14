# CPF Life Planner 3.2

Static app: upload index.html and planner.js to your GitHub Pages publishing folder. In Settings → Pages choose Deploy from a branch and select the branch and folder. For an existing site, put both files in a cpf-planner subfolder of the publishing folder and visit /cpf-planner/. No build or API key required.

Additional transactions: retirement cash, MediSave cash, three-account voluntary contributions and OA transfers, one-time/monthly/annual. Existing regular top-ups are additive. End age is exclusive. Saved scenarios include transactions and use the shared profile.

Experimental projection, not independently validated against CPF. Annual VC cap is estimated using contributions to date, not future employment; refunds, eligibility restrictions, precise allocation/rounding, post-55 routing and transfer restrictions are not fully modelled. No CPF LIFE payouts. Browser storage is local.

V3.6: see VALIDATION.md; run node --test planner.test.js. Workflow belongs at repository root if deploying in a subfolder.

V3.7: select birth month; age means age attained in 2027. Plan ages are calendar-year labels. See validation report for remaining limitations.
