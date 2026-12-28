---
title: Data quality and limitations
description: What the TanzaniaGeo dataset does not contain, what has not been verified, and the eight open data-quality questions in dataset 0.1.0, stated plainly.
---

# Data quality and limitations

TanzaniaGeo is useful because it is simple, and it stays trustworthy only if its limits are stated plainly. Read this page before you rely on the data for anything that matters.

## In short

- Dataset 0.1.0 is a **draft**. It has not been checked record by record against a current official list, and no release has been tagged.
- It is a compilation by an independent community project. It is **not an official register**, and neither NBS nor any other government body endorses it.
- It holds **names and the hierarchy only**.
- It has **not been compared with an official list**. Wards may be missing, misplaced or out of date.
- Eight specific questions are open and are listed below.

## What the dataset does not contain {#what-the-dataset-does-not-contain}

| Not included | Notes |
|---|---|
| Coordinates, boundaries, areas | None. The [explorer](/explorer) has no map for this reason: drawing one would mean inventing positions |
| Official codes | None. [TanzaniaGeo identifiers](/data/identifiers) are the project's own |
| Postcodes | None |
| Population or any other statistic | None |
| Villages, streets, hamlets, shehia | Nothing below the ward |
| Divisions, constituencies, councils as a separate level | Only region, district and ward |
| Urban or rural classification | None |
| Alternative names, former names, translations | One name per record |
| Dates | No record says when it was created or as of when it is valid |

No SDK can answer a question about any of these. If you need them, you need another source, and you can key it by TanzaniaGeo identifier.

## What has not been checked at all

- Whether any ward or district is **missing**.
- Whether every ward is under the **right district**.
- Whether the names reflect **current** boundaries. The source file has no reference date, and Tanzanian administrative areas are revised from time to time.

Each of these needs a comparison with a dated reference list, which the project does not yet have.

## How anomalies are classified

The dataset build writes a data-quality report for every release. Every anomaly has a severity:

| Severity | Meaning | In 0.1.0 |
|---|---|---|
| Error | Cannot be published as-is. The build stops unless a documented correction covers it | 3, all covered by [corrections](/data/origin#record-corrections) |
| Warning | Published unchanged, but a person should check it against a reference | 8, all open |
| Info | Published unchanged, or made consistent by a name rule. Recorded for transparency | 98 |

## Open questions in dataset 0.1.0

These need a person with access to a reference source. **Nothing below has been changed in the data.**

### 1. Which publications the data came from

The dataset was compiled by consulting geographical information published in NBS books and publications, but the specific publications, editions and dates have not been recorded. See [Origin and methodology](/data/origin).

### 2. Two rows with no ward (quarantined)

| Source line | Source row |
|---|---|
| 2236 | `MTWARA,DINDUMA SHULENI,` |
| 2237 | `MTWARA,MAGOMBYA,` |

Each has an empty ward and a district value that appears nowhere else. They are probably wards whose district is missing. They are **not in the dataset**. A ward named Dinduma exists in Tandahimba district, Mtwara, which may or may not be related.

### 3. One duplicated row (published once)

`NJOMBE,NJOMBE,MJIMWEMA` is on two consecutive lines of the source file. One ward is published. To resolve: confirm that it is a plain duplicate and not a second ward whose name was mistyped.

### 4. Districts labelled "CBD" {#districts-labelled-cbd}

| Region | District | Wards | Plain-named district also present |
|---|---|---|---|
| Katavi | Mpanda CBD | 15 | yes |
| Kigoma | Kigoma CBD | 19 | yes |
| Mbeya | Mbeya CBD | 36 | yes |
| Pwani | Kibaha CBD | 14 | yes |
| Tabora | Tabora CBD | 29 | **no** |

"CBD" is not an official administrative term. These look like urban councils separated from the rural council of the same name. Tabora has only the "CBD" entry. They are published exactly as compiled.

### 5. Uneven meaning of the district level

Only the five entries above are split into urban and rural. Other entries have ward counts that suggest a town and its rural area combined, for example Morogoro (60 wards), Kahama (58) and Mtwara (56). This is an inference from the counts, not a verified fact.

### 6. Zanzibar {#zanzibar}

The five Zanzibar regions have 11 districts and 112 wards in the dataset. Zanzibar's local administrative unit is usually the *shehia*, of which there are several hundred. The 112 entries may be a different unit or an incomplete list. This has not been verified.

### 7. Possible spelling variants

Seven pairs of wards in the same district look as if they could be one ward written two ways. **Both of each pair are published.**

| District | Ward A | Ward B |
|---|---|---|
| Mbulu, Manyara | Sanu Baray | Sanubaray |
| Sengerema, Mwanza | Kalbezo | Kalebezo |
| Mbulu, Manyara | Marang | Marangw |
| Mbeya CBD, Mbeya | Iganjo | Iganzo |
| Liwale, Lindi | Nangando | Nangano |
| Singida, Singida | Mughanga | Mughunga |
| Karagwe, Kagera | Nyakabanga | Nyakahanga |

This shortlist is a judgement. Most other near-identical pairs are clearly different wards, such as `Kimamba A` and `Kimamba B`.

### 8. Names that may be mis-cased or are unusual

- `Kia` (Hai, Kilimanjaro) was `KIA` in the source. If it is the airport's abbreviation it should stay in capitals.
- `Unga Ltd` and `Osunyai Jr` (Arusha district) are unusual for ward names.
- Fifteen names contain digits, quotation marks, brackets, slashes or hyphens in inconsistent styles, such as `Dule "B"` beside `Dule 'M'`. They are published with their punctuation unchanged.

## Repeated ward names

A ward's name is unique only inside its district. 244 ward names occur in more than one district, and a lookup by name treats 246 as ambiguous. This is a property of the country's naming, not a defect, but it is the most common cause of mistakes in applications. See [Ambiguous locations](/guide/ambiguous-locations).

## What this means for your application

- **Good uses:** address and registration forms, dropdowns, autocomplete, grouping and filtering your own records, consistent identifiers across systems written in different languages.
- **Use with care:** anything where a missing or misplaced ward has consequences. Give users a way to proceed when their ward is not listed, and do not reject a real address because the dataset lacks it.
- **Do not use as:** proof that a place exists or does not exist, an official reference, a source of boundaries, or a basis for legal, electoral or statistical decisions.

## Reporting a problem

Corrections are made in the canonical dataset, with evidence, and reach every SDK through a new dataset release. A correction needs a public document that others can check. See [Contributing](/project/contributing#reporting-a-data-problem) for what to include, and [Support](/project/support) for where the project currently stands on receiving reports.
