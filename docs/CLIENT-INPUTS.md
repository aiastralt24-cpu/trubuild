# TruBuild launch inputs · 16 December 2026

## Product data

- **Full record** means we need an approved description, packshots by size and colour, benefits, application areas and steps, pack sizes, coverage, storage, technical specifications and current TDS. The 24 enquiry pages use illustrative surface photos while these details are unavailable.
- **Replacement TDS** means the existing site already flagged the document for replacement. The product page accepts requests until a current file is available.
- **Rate + MRP** means a confirmed consumption rule is needed, including units, coat count, thickness, applicable surface, pack sizes and allowances. Supply grout factors in kg/L and Sealmaster Flexi coverage by joint dimensions. Confirm WTS 888 coverage in litres because the source uses kg and the pack uses litres.
- **MRP** means the site has a published calculation basis. Please verify it and supply current prices by pack, effective date and regional variations. The calculator currently takes the visitor’s MRP and rounds up to whole packs.
- **Comparison** marks a page that has a preset comparison. Supply approved parameter values for each product and adjacent option, including generic regular paint, and the intended cost per sq ft basis where applicable. A dash on the website means the value is unconfirmed.
- Provide warranty PDFs, eligibility rules and the product list they apply to.

| Product family | Product content | Calculator inputs | Comparison |
|---|---|---|---|
| CPS 111 | Review existing | — | — |
| SBR 333 | Review existing | MRP | Yes |
| SBR Pro-334 | Review existing | Rate + MRP | Yes |
| Buildcrete | Review existing | MRP | Yes |
| Boretite | Review existing | MRP | — |
| Aquapoxy | Review existing | — | — |
| Aqualock | Review existing | MRP | Yes |
| Aqualock Flexi | Review existing | MRP | Yes |
| Aqualock Flexi Plus | Full record | Rate + MRP | Yes |
| Tru PU | Review existing | MRP | Yes |
| Tru PU Plus | Full record | Rate + MRP | Yes |
| Tru PU Pura 1K | Review existing | MRP | — |
| Primesure EPMI | Review existing | MRP | — |
| Tru Pu Pura 2000 | Full record | Rate + MRP | Yes |
| Tru Pu Pura 2100 | Full record | Rate + MRP | Yes |
| Tru Pu Inject 1K | Full record | — | — |
| Hydroflex Tape | Full record | — | — |
| Hydroflex Adhesive | Full record | — | — |
| Trubond | Replacement TDS | — | Yes |
| Trubond Pro | Full record | — | Yes |
| Trubond Pro W | Full record | — | Yes |
| Trubond DS Tape | Review existing | — | — |
| Trushield | Review existing | — | — |
| Trushield Primer SB | Full record | — | — |
| Trushield Primer WB | Full record | — | — |
| Crystaseal Admix | Review existing | — | — |
| Crystaseal 1K | Review existing | — | — |
| TCSR-555 | Review existing | — | — |
| Plaster Bond | Review existing | MRP | — |
| Plaster Bond Eco | Review existing | MRP | — |
| Crackfill Paste | Review existing | — | — |
| Crackfill Powder | Review existing | — | — |
| Non-Shrink Grout | Review existing | — | — |
| Repair Mortar | Full record | — | — |
| Puraseal 500 | Full record | Rate + MRP | — |
| Puraseal 700 | Full record | Rate + MRP | — |
| Puraseal Primer | Full record | — | — |
| Walltect Prime | Replacement TDS | Rate + MRP | Yes |
| Walltect Advanced | Replacement TDS | Rate + MRP | Yes |
| Walltect Pro Basecoat | Review existing | Rate + MRP | Yes |
| Walltect Pro Topcoat | Review existing | Rate + MRP | Yes |
| Rooftect Prime | Replacement TDS | Rate + MRP | Yes |
| Rooftect Advanced | Review existing | Rate + MRP | Yes |
| Rooftect Silicoshield | Full record | Rate + MRP | — |
| Primesure Plus | Replacement TDS | Rate + MRP | — |
| Primesure Putty Primer | Full record | Rate + MRP | — |
| Primesure Premium | Review existing | Rate + MRP | — |
| WTS-888 | Review existing | Rate + MRP | — |
| WRP-777 | Review existing | MRP | — |
| Trufix 105 | Full record | Rate + MRP | Yes |
| Trufix 110 | Review existing | MRP | Yes |
| Trufix 220 | Review existing | MRP | Yes |
| Trufix 220+ | Review existing | MRP | Yes |
| Trufix 330 | Review existing | MRP | Yes |
| Trufix 330+ | Replacement TDS | Rate + MRP | Yes |
| Trufix 440 | Review existing | MRP | — |
| Trufix 550 | Review existing | Rate + MRP | — |
| Trufix Block Joint Mortar | Full record | Rate + MRP | — |
| Trufix Cleanmax | Full record | — | — |
| Trufix Floor Screed | Full record | — | — |
| Stylo Duo | Replacement TDS | Rate + MRP | — |
| Stylo 3K | Review existing | Rate + MRP | Yes |
| Stylo Sparkle | Full record | — | — |
| Stylo Cem | Review existing | Rate + MRP | Yes |
| Stylo Cem Additive | Full record | — | — |
| Sealmaster Flexi | Review existing | Rate + MRP | — |
| Marbo Fill | Full record | — | — |

## Selection rules to confirm

The six tabs contain 756 checkmarks. The same engine powers the advisor and surface filters. Alternatives within a group use OR. Separate groups use AND. Empty rows do not generate recommendations. The podium feature labelled “Bond Strength ≥ 2 mm” is hidden until the unit is confirmed. Please clarify whether feature subgroups such as elongation and crack bridging must each match independently.

The workbook lists Boretite for bathroom drainage leakage and new construction but omits it from bathroom repairs. Selecting both repair and drainage leakage returns no match. Confirm this is intentional. Water tanks and pools use the existing guide because there is no separate mapping tab.

Confirm that Trubond HDPE Membrane and Non-Shrink Grout HS correspond to Trubond and Non-Shrink Grout. The catalogue preserves existing colour variants under their family pages.

## Content and launch setup

1. Supply approved Walltect shade names, codes and digital colour values, plus any required preview photos. The current exterior preview uses illustrative swatches.
2. Supply the Tru Heroes app store links, enrolment steps, eligibility and benefits, dealer coverage and depots, B2B sales brochure, reference projects and permission to publish photos. Testimonials can follow later.
3. Provide approved Astral Adhesives and TruBuild milestones, manufacturing and R&D locations, network figures, exhibition details, and any curated video links. Resources currently link to three official brochures and the brand’s YouTube channel.
4. Confirm lead recipients, territory or PIN-code mapping, CRM integration and ownership for homeowner, dealer, distributor, applicator and B2B enquiries. The backend assigns a team to a saved enquiry. External email and CRM delivery are not configured.
5. Connect the intended Supabase project using secure project settings. Apply the enquiry migrations including 202612160001_enquiry_routing.sql, deploy the enquiries function, configure origins, upload approved sheets to private storage and test a signed download and all lead types. See [Supabase setup](SUPABASE-SETUP.md). Confirm whether direct public PDF copies should remain available before release. Do not send service keys in chat.
