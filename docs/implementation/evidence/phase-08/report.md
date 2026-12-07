# Phase 08 · Supplier snapshot ingestion

Status **PARTIAL**. The local CLI accepts versioned, source-linked JSON snapshots and validates, normalizes, reports and diffs them. Its fixture tests check distinct revisions, repeated and conflicting SKUs, missing variants, price chronology and supplier URL boundaries.

The public B2B pages describe bulk sales and sourcing. The review found no approved bulk catalog export for the three named suppliers. Quartz Components prohibits crawling and scraping in section 12 of its terms. The coverage ledger leaves all three supplier denominators unknown. [Robu B2B](https://robu.in/businesstobusiness/), [Silverline OEM services](https://www.silverlineelectronics.in/pages/oem-manufacturer), [Quartz B2B sales](https://quartzcomponents.com/pages/bulk-b2b-sales), [Quartz terms](https://quartzcomponents.com/policies/terms-of-service).

Appendix C currently has 897 top-level candidates and 14 child entries. The ledger now maps the exact ATtiny85 PDIP, NE555P and LM358P entries. It tracks TLC555 and LM324 separately as pending, along with the behavioral acceptance of the new models. The roadmap tracks the PCA9685 Rev C with placement and wiring coverage. A ledger review checked candidate ID uniqueness and found every referenced canonical ID in the 1,636-entry inventory. [Ledger review](ledger-review.json), [DIY catalog evidence](diy-catalog/report.md), [PCA9685 evidence](pca9685-revc/report.md).

The manufacturer expansion adds 1,443 documented Vishay D/CRCW e3 resistance and package variants. They use one stable ID per order code across three surface-mount packages. Each can be placed and wired, participates in the nominal DC model and retains its identity in the BOM. The batch leaves individual stock and price unknown. [Source review, inventory and test evidence](vishay-crcw/report.md).

Evidence [supplier and seed ledger](../../catalog-coverage.json), [fixture runner log](../phase-12/recheck/test.log).

The [broad catalog batch](broad-catalog/report.md) adds 1,256 modeled entries and 1,210 references. Its licensed DigiKey import has a finite denominator of 1,073 records from the pinned KiCad snapshot. Five matching exact MPNs already have workbench models. The ThingsBoard snapshot covers 142 linked integrations across 12 published pages. [Current inventory](broad-catalog/inventory.json).
