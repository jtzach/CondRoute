# Matched photograph and persona comparison

## Offline evaluation

Run `python -B api/score_models.py` from the extracted supplement root. Use the Python 3.11 environment defined in the top-level requirements. No account, external call or image files are needed. The script rechecks the archived reference inputs, individual decisions, both classifier baselines and the negative control. It generates these outputs.

- `summary.json` contains field metrics for 847 road and 233 flood images, the 336 and 138 routing subsets, grouped route statistics, a paired flood test, API timing and costs, and paired bootstrap intervals.
- `task_results.json` lists individual decisions and costs. `assignment_runs.json` lists counts over 100 permutations of photos within each true label on the same maps.
- `live/calls.jsonl` contains the anonymized structured output of each attempt, including failures. Inputs are keyed by dataset ID or persona. The literal model answers were parsed to a single binary value or seven Boolean flags. Invalid answers remain null. No image, authorization header or private request body is stored.

## Interpretation

The original 100 synthetic tasks are evaluated twice, with the archived image bank and with matched photographs. Both conditions share the same graph structure, origin and destination, authored persona and reference optimum. Only the two photo attributes vary at inference. The photographs supply no information on travel time or on the five remaining attributes. Only the 50 tasks for P01, P05, P06, P07 and P08 have either target attribute in the authored rules. Of these, 49 are solvable. P08 on map 06 is infeasible.

A label-derived solver reference measures compliance with the specified costs and constraints. A model's path is evaluated under those same reference inputs. All tied minimum-cost feasible paths count as optimal. An infeasible reference task is scored separately. False declarations of infeasibility and constraint violations on solvable tasks are reported alongside mean excess cost among valid paths. The original matching and rank scores are available under `legacy/`.

The `fixed` results use all authored persona rules. The `text` results use the same model for both stages of the two multimodal pipelines. Classifiers and the all-clear control use the keyword parser. The `keyword` rows keep the keyword mapping fixed across every method. The `true_photos` rows give a parser the true photo attributes. The `projected` plan is the seven-flag projection of the authored profile. The projection loses information about penalty weights and hard exclusions. None of these persona flags is an independently collected human judgment.

The map bootstrap resamples the same ten maps across methods, preserving persona groupings. The denominator is recomputed for each draw. Intervals record the two endpoints for validity and then optimality. Differences are percentage points in the order named. The 100 within-class permutations preserve the assignment frequency of each photograph. These checks describe this experiment, with no adjustment for multiple comparisons. The all-clear comparison is an additional diagnostic motivated by the sparse hazard prevalence.

## Hosted inference

The published run sent images without their filenames, source labels or map context. Both providers used the prompts in `run_models.py`. Images were orientation-corrected, reduced only if the longest dimension exceeded 1,536 pixels, and encoded without source metadata as JPEG at quality 95 with 4:4:4 sampling. Only one image per request was supplied. Each source used a separate binary question. The text stage used a single compilation per unique persona and model. The same small calibration inputs were retained, with unchanged prompts and no tuning on their scores.

OpenRouter routed GPT-5 through Azure and Gemma 3 4B through Parasail or DeepInfra, requesting zero data retention and no data collection. GPT-5 used minimal reasoning and the default sampling configuration. Gemma used temperature zero. Maximum output lengths were 192 tokens for images and 512 for text. The client allowed eight concurrent attempts and up to three tries per input. The log preserves the provider, response status, elapsed seconds, provider-reported spend and token counts. A missing cost on an unsuccessful connection represents unknown billing. The measured request time excludes loading and encoding, backoff and local routing. It includes network delay, service time and response parsing. Provider assignment, network load and model revisions can vary.

The optional live script costs money and requires the original photograph files. The saved log is the basis of the reported results. Requesting fresh inference requires an explicit `--live` flag. Use a separate output directory, a dedicated capped API key and a small initial limit. The program accepts a hidden key prompt or the OPENROUTER_API_KEY environment variable. Verify applicable permissions and provider policies before using any hosted service. Never include a key in source code or a published archive.
