# V3.3 validation
15 targeted Node tests. Run `node --test planner.test.js`.
Official sources: https://www.cpf.gov.sg/service/article/what-is-the-voluntary-top-up-limit-to-my-3-cpf-accounts ; https://www.cpf.gov.sg/service/article/what-is-the-voluntary-top-up-limit-to-my-medisave-account ; https://www.cpf.gov.sg/service/article/how-are-my-cpf-contributions-allocated-to-my-cpf-accounts
VC reserves projected full-year mandatory contributions (excess excluded immediately, rather than simulating next-year refund). Excess direct MA top-ups rejected entirely. Age-band change occurs in February assuming January birthdays. Actual birth month not supported. Scheduling tests cover one-time/monthly/annual events and exclusive end age. Interest tests cover simple opening balances and January deposits only. RA formation test covers simple balances only.
Pending: actual birth month, interest rounding and MA interest overflow, transfer-month interest, SA/RA eligibility and principal limits, post-55 routing, bonuses, solver validation, live CPF calculator comparison, browser tests. Do not treat as an official calculator.

## V3.4 (2026-12-14)
Node regression suite: 27/27 passed. Added 12 cases covering official age-57 allocation example, MA overflow (including year-end interest), SA headroom, post-55 routing, RA principal headroom and solver boundaries. Year-end MA excess now routes to retirement accounts or OA; exact CPF interest-overflow transaction timing is not independently verified. No property pledges, grants, CPFIS, withdrawals or CPF LIFE premiums are modelled. Birth month remains January; flexibility UI and live official calculators remain untested. Solver assumes monotonicity, which may not hold with interacting contribution limits.

Official references:
- https://www.cpf.gov.sg/content/dam/web/employer/employer-obligations/documents/jan2027cpfallocationrates.pdf
- https://www.cpf.gov.sg/service/article/i-have-saved-the-basic-healthcare-sum-bhs-in-my-medisave-account-what-happens-to-the-savings-in-my-ma-above-the-bhs
- https://www.cpf.gov.sg/service/article/what-is-the-maximum-amount-of-top-ups-i-can-receive
- https://www.cpf.gov.sg/service/article/which-accounts-will-my-cpf-contributions-be-allocated-to-after-i-turn-age-55-and-my-special-account-is-closed

## V3.5
31 Node regression tests pass (27 previous plus four sensitivity tests: incremental top-up, delayed employment, preservation of events, exhausted SA headroom). Sensitivity code extracted from render into a testable function. Browser navigation blocked by environment administrator; browser checks not completed. Birth month, flexibility solver with interacting limits, official calculator comparisons remain pending. No new official policy validation performed. January birthdays retained. Scope exclusions remain unchanged.

## V3.6
35 regression tests pass, including four flexibility tests. Flexibility now evaluates every whole-month or whole-percentage reduction independently, rather than assuming monotonicity or stopping at the first failed month. Additional events remain unchanged. This is a grid search, not a continuous optimum. Browser launch timed out; no independent official calculator comparison was completed. Birth month remains January. Minimum salary solver still assumes monotonicity. Not production-validated.

## V3.7
Birth month selectable; age input means age attained during 2027. Calendar-year phase and event scheduling retained; RA opens at start of birthday month, contribution bands change the following month. Snapshot at 55 excludes birthday-month deposits and uncredited interest. Accrued SA interest after closure routed to OA (FRS-funded case; other cases remain approximate). 43 regression tests pass, including official published allocation examples and wage ceilings, and February/June/December snapshots. Official calculator pages were accessible but interactive submissions were not executed; no independent full projection comparison claimed.

Official references:
- https://www.cpf.gov.sg/content/dam/web/employer/employer-obligations/documents/jan2027cpfallocationrates.pdf
- https://www.cpf.gov.sg/content/dam/web/employer/employer-obligations/documents/jan2027cpfcontributionrates.pdf
- https://www.cpf.gov.sg/service/article/how-are-my-cpf-contributions-allocated-to-my-cpf-accounts
- https://www.cpf.gov.sg/service/article/my-special-account-sa-will-be-closed-when-i-turn-age-55-in-the-middle-of-the-year-if-i-have-the-full-retirement-sum-where-does-interest-earned-on-my-sa-before-sa-closure-go-do-i-lose-any-interest-for-the-remaining-months-till-the-end-of-the-year

## V3.8
47 regression tests including four employment Never combinations; browser testing pending.

## V3.9
2027 BHS default remains $83,000, per user-supplied December announcement (short link inaccessible). OA 2.5%, SA/MA/RA 4% unchanged; CPF Board confirms 4% floor through 2027. Future rates and BHS growth remain assumptions. Styling and labels only; no financial formula changes. Browser testing pending.

V3.10: neutral editorial CSS and scenario palette; browser visual verification pending.
