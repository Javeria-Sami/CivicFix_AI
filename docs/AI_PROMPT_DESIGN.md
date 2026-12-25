# AI and Prompt Engineering Plan

## AI tasks
- Text/image complaint understanding: propose one supported category, summary, observed evidence and uncertainty.
- Similarity: generate embeddings for descriptions; combine with category and geographic distance.
- Priority: use a transparent deterministic ruleset based on safety impact, affected people, obstruction and evidence; AI may summarize rationale but should not be sole decision-maker.

## Example system instruction
“You assist with organizing community maintenance reports. Use only the supplied complaint text and image. Return a suggested category from the allowed list, a neutral one-sentence summary, evidence observed, uncertainty, and any missing information. Do not claim a location unless supplied. Do not infer identity. Do not make promises about repairs. If uncertain, say so. Your output is a recommendation for human review.”

## Structured output contract
`category`, `summary`, `evidence`, `confidence`, `missing_information`, `needs_human_review`. Validate with a backend schema.

## Evaluation
Create a labelled test set with varied wording, low-quality photos and ambiguous examples. Measure category accuracy, confusion between classes, valid schema rate and human agreement. Do not present illustrative outputs as measured results.
