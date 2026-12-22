---
layout: post
title: "The price of uninterrupted AI"
date: 2026-12-22
comments: true
categories: [AI, Data Science]
stylesheets: [/stylesheets/plan-explorer.css]
scripts: [/js/plan-explorer.js]
---

I have no problem paying more for additional compute. What I have a problem with is feeling like I have to pay five times as much to keep using tools I was already paying for.

OpenAI recently merged Chat and Work and assured users that most of them wouldn't need to wait for usage resets any more often than before. I'd be really interested in seeing how many of those users regularly write software.

If you're using ChatGPT and Codex together to develop software, this whole thing feels an awful lot like a bait and switch. I wanted to get a better sense of the economics of the changes, so I ran a Monte Carlo simulation.

<!--more-->

## Executive summary

I modeled four 12-hour days of active AI use a week. At that pace, the $100 plan wins nearly 99% of the time. It has a weekly allowance and no five-hour cap. [Pro tiers][pro-tiers].

<div class="plan-explorer">
  <dl class="plan-metrics">
    <div><dt>Scenarios won by Pro 100</dt><dd>98.95%</dd></div>
    <div><dt>Median monthly saving, best Pro vs. best Plus</dt><dd>$377</dd></div>
    <div><dt>Median weekly Pro 100 utilization</dt><dd>39.2%</dd></div>
  </dl>
</div>

What surprised me was how quickly the math changed. At two hours a day, five days a week, Pro 100 won just 3.83% of the simulations. At three hours, it won 53.47%.

I used 20,000 draws (seed 42), December 2026 subscription prices and illustrative credit and reset prices. OpenAI’s guides disagree on paid resets. Without them, Pro 100 wins 99.13% at my workload and saves a median $615. [Paid resets][paid-resets], [Codex resets][codex-resets].

## Build your scenario

Count the hours you’re actively using AI. If you work eight hours and use it for two, enter two.

<div class="plan-explorer" id="plan-explorer">
  <div class="plan-input-grid">
    <label>Days per week <input id="days" type="number" min="1" max="7" value="4"></label>
    <label>Active AI hours per day <input id="hours" type="number" min="0" max="24" step="any" value="12"></label>
    <label>Simulations <input id="n" type="number" min="100" max="1000000" step="1" value="20000"></label>
    <label>Random seed <input id="seed" type="number" step="1" value="42"></label>
  </div>
  <p class="plan-note">Use 100–1,000,000 draws. Large runs take longer and may use substantial browser memory.</p>
  <details>
    <summary>Usage and capacity assumptions</summary>
    <div id="ranges" class="plan-ranges"></div>
  </details>
  <details>
    <summary>Subscription prices &amp; options</summary>
    <div id="prices" class="plan-input-grid"></div>
    <label class="plan-option"><input type="checkbox" id="credits" checked> Credits can bypass caps</label>
    <label class="plan-option"><input type="checkbox" id="resets" checked> Paid resets available</label>
  </details>
  <div class="plan-buttons">
    <button type="button" id="run" disabled>Run simulation</button>
    <button type="button" id="restore" disabled>Restore defaults</button>
  </div>
  <progress id="progress" max="100" value="0" hidden aria-label="Simulation progress"></progress>
  <p id="stale" role="status" hidden>These results are from your last run. Run the simulation again to use your new settings.</p>
  <p id="status" class="plan-note plan-status" role="status" aria-live="polite">Enable JavaScript to run the simulation.</p>
</div>

## Which plan wins?

I compare the cheapest way to finish the work on each plan in each draw. Tied plans split the win.

<div class="plan-explorer">
  <dl class="plan-metrics">
    <div><dt>Most frequent winning plan</dt><dd id="winner">—</dd></div>
    <div><dt>Share of draws won</dt><dd id="share">—</dd></div>
    <div><dt>Median monthly savings with Pro vs. Plus</dt><dd id="saving">—</dd></div>
    <div><dt>Median Pro 100 weekly utilization</dt><dd id="pro-utilization">—</dd></div>
  </dl>
  <p id="paired-count" class="plan-note"></p>
  <div id="wins" class="plan-chart"></div>
</div>

## The range of monthly bills

Dots show median bills. Lines cover the middle 90% of draws where each strategy works. See [results at a glance](#results-at-a-glance) for whole-dollar amounts. With both purchase options off, Plus has to cover the work with its included allowance.

<div class="plan-explorer"><div id="interval" class="plan-chart"></div></div>

## How much would I save with Pro?

I subtract the cheapest Pro bill from the cheapest Plus bill in each comparable draw. Negative numbers favor Plus.

<div class="plan-explorer"><div id="hist" class="plan-chart"></div></div>

## Counterfactual reset costs

What if Plus kept its weekly allowance and dropped the five-hour cap? These monthly estimates start with fresh allowances and scale four weeks of purchases to an average month.

<figure class="plan-figure plan-live-figure">
  <div class="plan-bars">
    <div class="plan-bar-row" id="counter-with-cap"><span>Plus with cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 0%"></span></div><strong>—</strong></div>
    <div class="plan-bar-row" id="counter-without-cap"><span>Plus without cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 0%"></span></div><strong>—</strong></div>
    <div class="plan-bar-row" id="counter-pro"><span>Pro 100</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-link" style="--bar-width: 0%"></span></div><strong>—</strong></div>
  </div>
  <figcaption id="counterfactual-status">Run the simulation to populate the comparison. All amounts are monthly costs in USD.</figcaption>
  <p class="plan-note">Median Plus cost with purchased credits and the five-hour cap: <strong id="counter-credit-with-cap">—</strong>. Without the five-hour cap: <strong id="counter-credit-without-cap">—</strong>.</p>
</figure>

## Results at a glance

Here I break Plus out by strategy. Tied strategies split the win, so the percentages can differ from the plan comparison above.

<div class="plan-explorer">
  <table id="table" aria-label="Simulation results"></table>
  <details class="plan-run-settings">
    <summary>Completed run settings</summary>
    <div id="completed-config" class="plan-note">Run the simulation to record its settings.</div>
  </details>
  <div class="plan-buttons">
    <button type="button" id="csv" disabled>Export simulation draws (CSV)</button>
    <button type="button" id="print" disabled>Print report</button>
  </div>
  <p class="plan-note">The first CSV data row contains the completed run configuration in a quoted JSON field. The printed report includes the same settings.</p>
</div>

## What drives the result?

<p id="interpret">The five-hour bottleneck can force purchases before the weekly budget is exhausted.</p>

## How did we get here?

Previously I could use the separate Chat allowance to discuss code when Codex ran out. Now higher-reasoning ChatGPT conversations, Work and Codex all draw from the same budget. Even a conversation started on Instant can consume allowance if it switches to higher reasoning or generates an image. [Decrypt][decrypt-merge], [TechRadar][techradar-merge], [ChatGPT Learn][chat-work].

OpenAI began testing the merger on November 24, then expanded it to Plus, Pro and Business in December. A spokesperson acknowledged heavier users might hit limits sooner. [TechCrunch][techcrunch-merge], [ChatGPT Learn][chat-work]. Its December 22 FAQ gives the following expectation.

> We expect the vast majority of people won’t need to wait for a reset more often than before.

[Shared usage limits][shared-usage].

Plus has both a five-hour and weekly limit, whereas Pro has a shared weekly limit. Imagine planning a feature in ChatGPT and using 25% of a fresh five-hour allowance. If I normally get two hours of coding before throttling, I'd have only an hour and a half left in Codex at the same consumption rate. OpenAI has moved the goalposts for people who rely on both tools. Instant text chat remains unlimited subject to safeguards, and eligible users can wait, upgrade or buy credits. [Shared usage limits][shared-usage].

Pooling could benefit users who previously left capacity unused, depending on the combined allowance. I haven't found comparable pre- and post-merger allowance sizes, or representative developer usage data.

## Estimating a developer's workload

I used four consecutive 12-hour days a week (48 hours, or 208 hours a month) and my observation that I hit the five-hour limit after about two hours of active work. If *W* is Plus weekly capacity, *r* the fraction available in a five-hour window and *t* the observed hours to exhaustion, hourly demand is *rW/t*. Model, task, reasoning effort, speed and context affect consumption. [Using Codex with your ChatGPT plan][codex-plan].

Wokey estimated the API-equivalent value of actual Codex traffic for December 14–21.

| Plan | Accounts | Tokens excluding cache reads | Weekly API-equivalent value | Relative value |
| --- | ---: | ---: | ---: | ---: |
| Plus | 407 | 10M | $82 | 1× |
| Pro 100 | 11 | 110M | $988 | 12.05× |
| Pro 200 | 36 | 130M | $1,180 | 14.39× |

Wokey estimates 6.3 five-hour windows per Plus week (15.9% each). I used 15%. I also used the value of observed traffic as a rough proxy for capacity. I don’t know whether everyone hit their limits, and model and cache mix matter. I modeled Pro 100 at 12× Plus and Pro 200 at 15.6×, compared with observed ratios of 12.05× and 14.39×. [Wokey][wokey], [Pro tiers][pro-tiers], [Shared usage limits][shared-usage].

<figure class="plan-figure">
  <p class="plan-figure-title">My workload needs 3.6 times the Plus allowance</p>
  <div class="plan-bars">
    <div class="plan-bar-row"><span>Plus</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 6.25%"></span></div><strong>1×</strong></div>
    <div class="plan-bar-row"><span>Weekly demand</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 22.5%"></span></div><strong>3.6×</strong></div>
    <div class="plan-bar-row"><span>Pro 100</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-link" style="--bar-width: 75%"></span></div><strong>12×</strong></div>
    <div class="plan-bar-row"><span>Pro 200</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 97.5%"></span></div><strong>15.6×</strong></div>
  </div>
  <div class="plan-bar-row plan-bar-axis" aria-hidden="true"><span></span><div><span>0</span><span>4×</span><span>8×</span><span>12×</span><span>16×</span></div><span></span></div>
  <figcaption>Weekly demand and modeled capacity, expressed as multiples of the Plus allowance. All inputs are set to their most likely values, including a Pro 200 multiplier of 1.3 relative to Pro 100.</figcaption>
</figure>

At central inputs, my weekly demand is 3.6× Plus capacity and 30% of Pro 100. Across the draws, Pro 100 utilization is a median 39.2%, with 90% between 18.2% and 77.8%. Only about 1.1% exceed its weekly allowance.

## Why the five-hour cap matters

Even with weekly allowance remaining, Plus can interrupt a working day. [Shared usage limits][shared-usage], [Pro tiers][pro-tiers].

<figure class="plan-figure">
  <p class="plan-figure-title">A 12-hour day with six hours of throttling</p>
  <div class="plan-timeline">
    <div class="plan-timeline-row"><strong>Plus</strong><div class="plan-timeline-track" role="img" aria-label="Two hours available, three hours throttled, two hours available, three hours throttled, two hours available">
      <span class="plan-timeline-active" style="--duration: 2">2h</span><span class="plan-timeline-blocked" style="--duration: 3">3h</span><span class="plan-timeline-active" style="--duration: 2">2h</span><span class="plan-timeline-blocked" style="--duration: 3">3h</span><span class="plan-timeline-active" style="--duration: 2">2h</span>
    </div></div>
    <div class="plan-timeline-row"><strong>Pro 100</strong><div class="plan-timeline-track" role="img" aria-label="Twelve hours of uninterrupted access"><span class="plan-timeline-active" style="--duration: 12">12h</span></div></div>
    <div class="plan-timeline-row"><span></span><div class="plan-timeline-axis" aria-hidden="true"><span>0h</span><span>4h</span><span>8h</span><span>12h</span></div></div>
  </div>
  <p class="plan-legend"><span><i class="plan-timeline-active"></i> Advanced usage available</span><span><i class="plan-timeline-blocked"></i> Throttled</span></p>
  <figcaption>Illustrative 12-hour working day, starting with fresh allowances and sufficient weekly balance. Without extra purchases, Plus provides six hours of advanced usage and six hours of throttling in this example. Pro has uninterrupted access when sufficient weekly allowance remains.</figcaption>
</figure>

The five-hour clock alone allows 40% of continuous use while weekly capacity lasts. At central inputs, the weekly budget actually covers only 13⅓ of my 48 hours (28%). How productive are you going to be if you have to wait three hours in the middle of implementing a feature?

An immediate paid reset “pulls your normal weekly allowance forward rather than adding a separate usage entitlement.” The next weekly refresh starts seven days after the first use of the restored allowance. At my first throttle, that means resetting with 85% of my weekly allowance still available. Other official guides say instant reset purchases are paused, so this is a conditional scenario. [Paid resets][paid-resets], [Codex resets][codex-resets], [Astra usage][astra-usage].

<figure class="plan-figure">
  <p class="plan-figure-title">Most of the weekly allowance remains when Plus throttles</p>
  <div class="plan-bar-row"><span>Five-hour allowance</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 100%"></span></div><strong>100% used</strong></div>
  <div class="plan-bar-row"><span>Weekly allowance</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 15%"></span></div><strong>15% used</strong></div>
  <div class="plan-bar-row plan-bar-axis" aria-hidden="true"><span></span><div><span>0</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div><span></span></div>
  <figcaption>At the first throttling event, resetting could forfeit the remaining 85% of the weekly balance. At the central ratio, the reset price per unit of consumed allowance is 6.67 times the price of a reset after exhausting the entire weekly allowance.</figcaption>
</figure>

## What if Plus had no five-hour cap?

Keeping the weekly allowance, workload and prices fixed, I reran the reset strategy without the five-hour limit.

<figure class="plan-figure">
  <p class="plan-figure-title">The five-hour cap makes resets expensive</p>
  <p class="plan-plot-label">Most likely input values</p>
  <div class="plan-bars">
    <div class="plan-bar-row"><span>Plus with cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 56.625%"></span></div><strong>$453</strong></div>
    <div class="plan-bar-row"><span>Plus without cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 12%"></span></div><strong>$96</strong></div>
    <div class="plan-bar-row"><span>Pro 100</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-link" style="--bar-width: 12.5%"></span></div><strong>$100</strong></div>
  </div>
  <p class="plan-plot-label">Median across 20,000 draws</p>
  <div class="plan-bars">
    <div class="plan-bar-row"><span>Plus with cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 79.875%"></span></div><strong>$639</strong></div>
    <div class="plan-bar-row"><span>Plus without cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 16.5%"></span></div><strong>$132</strong></div>
    <div class="plan-bar-row"><span>Pro 100</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-link" style="--bar-width: 12.5%"></span></div><strong>$100</strong></div>
  </div>
  <div class="plan-bar-row plan-bar-axis" aria-hidden="true"><span></span><div><span>$0</span><span>$200</span><span>$400</span><span>$600</span><span>$800</span></div><span></span></div>
  <figcaption>Monthly bills in USD, starting with fresh allowances and scaling four weeks of purchases to an average month. Plus uses paid resets.</figcaption>
</figure>

At central inputs, removing the cap cuts modeled paid resets from 86.7 to 15.2 per month, a $358 difference in total monthly cost (373% increase with the cap). Across draws, Plus with resets and no cap costs less than $100 in 30.85% of cases. For credits alone, the cap barely changes the median ($715 either way). Weekly demand already exceeds the Plus budget.

## How the assumptions enter the simulation

Each uncertain input has an independent triangular distribution specified by a minimum, most likely value and maximum.

<figure class="plan-figure">
  <p class="plan-figure-title">A 15% five-hour allowance is the most likely estimate</p>
  <div class="plan-triangle-plot" role="img" aria-label="Triangular probability density for five-hour allowance as a share of weekly allowance. Minimum 5 percent, peak at 15 percent, maximum 35 percent.">
    <div class="plan-triangle" aria-hidden="true"></div>
    <span class="plan-triangle-peak" aria-hidden="true">Most likely</span>
    <div class="plan-triangle-ticks" aria-hidden="true"><span>5%</span><span>15%</span><span>35%</span></div>
  </div>
  <figcaption>Example input distribution for the five-hour allowance relative to the weekly allowance. The peak is at 15%, with a longer tail toward the upper bound of 35%.</figcaption>
</figure>

### Default inputs

| Parameter | Minimum | Most likely | Maximum | Basis for most likely value |
| --- | ---: | ---: | ---: | --- |
| Plus weekly equivalent credits | 600 | 1,175 | 2,000 | [Pro 200 credit study][reddit-credits] and [Wokey extrapolation][wokey] |
| Five-hour share of weekly allowance | 5% | 15% | 35% | [Wokey][wokey], about 15.9% |
| Hours until throttled | 1.5 | 2 | 2.5 | My observed usage |
| Purchased credit price | $0.01 | $0.04 | $0.08 | Illustrative price assumption |
| Paid reset price | $0.50 | $5 | $15 | Illustrative price assumption |
| Pro 100 / Plus capacity | 5× | 12× | 16× | [Wokey][wokey], 12.05× |
| Pro 200 / Pro 100 capacity | 1.1× | 1.3× | 2× | [Wokey][wokey], 1.19×, and scenario judgment |
| Pro 500 / Pro 200 capacity | 1.3× | 2× | 3× | Speculative capacity multiplier |

The absolute allowance estimate extrapolates from a single-account Pro 200 Reddit study, which estimated 16,906 equivalent credits. Dividing by Wokey's measured Pro 200/Plus API-equivalent ratio (1,180 ÷ 82) gives approximately 1,175. This combines model-mixed API values with primarily Terra credit observations, so the range is intentionally wide. The dollar cost per credit and reset are sensitivity assumptions. [Pro 200 study][reddit-credits], [Wokey][wokey], [Credit rate card][rate-card], [Paid resets][paid-resets].

For each draw I start with fresh allowances and simulate 28 days with the same workload across all six strategies, advancing to the next work boundary, allowance exhaustion or reset. Plus uses both clocks, with purchases as enabled. Pro tiers use weekly allowances and eligible purchased credits, with nested capacity multipliers. I compare the cheapest feasible option on each plan and split ties equally. Four-week variable costs are scaled by 52/48 to an average month. Subscription prices are $20, $100, $200 and $500. [Pricing][pricing], [Plus plan][plus-plan], [Pro tiers][pro-tiers].

The $377 saving is the median difference between each draw's cheapest Plus and Pro options. The separate hybrid Plus median is $482, and Pro 100's median bill is $100.

## What if you only code a few hours a day?

I reran the same draws over shorter active workloads. Positive savings favor Pro.

| Days/week | Active hours/day | Weekly hours | Pro 100 wins | Median savings (best Pro vs. best Plus) |
| ---: | ---: | ---: | ---: | ---: |
| 5 | 1 | 5 | 0% | −$80 |
| 5 | 2 | 10 | 3.83% | −$72 |
| 5 | 3 | 15 | 53.47% | $4 |
| 5 | 4 | 20 | 81.15% | $50 |
| 5 | 6 | 30 | 95.94% | $156 |
| 5 | 8 | 40 | 98.63% | $272 |
| 4 | 12 | 48 | 98.95% | $377 |

Here’s how often Pro 100 wins when I change the credit price or turn off paid resets.

| Weekly active hours | Original assumptions | No paid resets | No paid resets, $0.01 credits |
| ---: | ---: | ---: | ---: |
| 15 | 53.47% | 63.53% | 3.46% |
| 20 | 81.15% | 91.39% | 19.21% |
| 48 | 98.95% | 99.13% | 88.30% |

The 15- and 20-hour schedules use five consecutive days, and the 48-hour schedule uses four. All use seed 42 and 20,000 draws. The $0.01 credit price is the low end of my illustrative range. At 15 hours a week that scenario favors Plus by a median $55, while at 48 hours Pro saves $91. Try these settings in the [calculator](#build-your-scenario).

## What I think OpenAI is doing

Plus can still be a good deal for mostly ordinary text chat and occasional coding. [Plus plan][plus-plan], [Agentic tools][agentic-tools], [Shared usage limits][shared-usage].

In October, OpenAI doubled the Work and Codex allowances for Pro 100 and Pro 500 and reversed the Pro 200 reduction. Their own guide says “Plus usage was unchanged.” In December they pooled Chat and Work. [Pro tiers][pro-tiers], [Chat and Work announcement][chat-work].

I can’t tell you whether selling me a $100 subscription was the point of the merger. I can tell you they’ve done a pretty good job of it. They pooled two allowances I used to be able to use separately, and for five times the price they’ll get rid of the five-hour limit I keep hitting.

Wokey measured a roughly 40% reduction in Plus API-equivalent weekly value from December 7–14 to December 14–21, and a Pro 100 user reported faster quota consumption. These are observations, with causes and absolute allowance changes unresolved. SemiAnalysis also provides controlled subscription-value testing for broader context. [Wokey][wokey], [Community report][reddit-usage], [SemiAnalysis][semianalysis].

### The value of recovered time

At $75 per productive hour, the additional $80 per month breaks even if it saves 1.07 hours, or 3.7 minutes per working day on a four-day schedule. Count time that would actually be lost.

<div class="plan-explorer plan-break-even">
  <div class="plan-input-grid">
    <label>Value of a productive hour ($) <input id="hour-value" type="number" min="1" step="any" value="75"></label>
    <label>Working days per week <input id="time-days" type="number" min="1" max="7" step="1" value="4"></label>
  </div>
  <dl class="plan-metrics">
    <div><dt>Break-even hours saved per month</dt><dd id="break-even-hours">1.07h</dd></div>
    <div><dt>Minutes saved per working day</dt><dd id="break-even-minutes">3.7</dd></div>
  </dl>
  <p class="plan-note">Uses the $80 Plus-to-Pro 100 subscription price difference in the baseline scenario.</p>
</div>

## My takeaways

I'd like OpenAI to publish before-and-after allowances for representative developer workflows, or provide enough shared usage to get the same amount of work done for the same price. Some developers will upgrade to Pro 100. I wonder how many will be put off by the bait and switch and start looking at other products.

I started out trying to justify spending $100 a month on ChatGPT. After running these simulations, I'm having a much harder time justifying spending $20.

## Methodology and caveats

The distributions have not been calibrated against a developer population. Demand is constant during active hours, with model mix, reasoning, context, premium speed and parallel tasks held implicit. Clocks start at first use after expiry. A Plus paid reset restores both allowances and discards remaining capacity. The hybrid heuristic chooses a reset when cheaper than credits for the next usable burst. Pro excess demand is covered by credits when available. Cost percentiles and paired savings are conditional on feasibility.

This models personal plans and eligible purchases, excluding API access, business subscriptions, competing assistants and the cost of lost time. Check account-specific eligibility and actual checkout prices. [Reset documentation][paid-resets], [Credit rate card][rate-card], [Business pricing][business-pricing].

## Sources

Sources reviewed December 22, 2026. The paid-reset article was reviewed using its search-indexed text. Policies and observational benchmarks may change.

### Reporting on the Chat and Work merger

- OpenAI. [Chat and Work are now in one place][chat-work]. ChatGPT Learn, December 14, 2026. Rollout details, automatic reasoning switches and the new shared allowance.
- Jagmeet Singh. [OpenAI says heavy ChatGPT users may hit limits sooner as it merges Chat and Work][techcrunch-merge]. TechCrunch, November 25, 2026. Early rollout and OpenAI spokesperson's expectations.
- Jose Antonio Lanz. [OpenAI's Changes to ChatGPT Could Drastically Cut Usage Limits for Paying Subscribers][decrypt-merge]. Decrypt, November 25, 2026. Earlier separate allowances and OpenAI's original public expectation.
- TechRadar. [ChatGPT's new usage limits have left some paying subscribers feeling shortchanged][techradar-merge]. December 2026. Reporting on the effects of shared limits on subscriber workflows.

### Empirical research and community observations

- Wokey. [Codex Usage Limits (December 2026)][wokey]. Updated December 21, 2026. Principal benchmark for relative plan capacity and the ratio of five-hour to weekly allowances.
- u/Odd-Comfortable-928. [Does $200 ChatGPT Pro have a hidden ~17,000-credit weekly budget?][reddit-credits] Reddit, r/codex. Single-account token-log analysis used to estimate the absolute credit-equivalent scale.
- Andrew Megalaa, Max Kan, and Dylan Patel. [Anthropic Subscriptions Offer 5x+ More Value Than OpenAI][semianalysis]. SemiAnalysis, October 5, 2026. Controlled subscription-limit testing and broader economic context. Some material is paywalled.
- u/bofors14. [They cut the limits in half][reddit-usage]. Reddit, r/ChatGPT. Anecdotal account of changes in metered usage.

### Official OpenAI documentation

- [ChatGPT plans and pricing][pricing]. Personal subscription prices and features.
- [About ChatGPT Pro tiers][pro-tiers]. Pro tier prices, weekly limits, speed differences and the October allowance changes.
- [Understanding ChatGPT and Codex shared usage limits][shared-usage]. Shared allowances and Instant usage.
- [Paid weekly ChatGPT and Codex rate limit resets][paid-resets]. Instant reset mechanics, restarted weekly allowance and account eligibility.
- [ChatGPT rate card for Plus, Pro, and Business][rate-card]. Model-specific credit rates and eligible purchased usage.
- [How resets work in Codex][codex-resets]. Banked, automatic and paid resets and purchase availability.
- [Using Codex with your ChatGPT plan][codex-plan]. Factors affecting the amount of usage consumed by coding tasks.
- [Agentic tools in ChatGPT][agentic-tools]. Availability of agentic work in ChatGPT and Codex.
- [Managing usage with GPT-6 Astra in ChatGPT and Codex][astra-usage]. Model and speed choices, usage and reset guidance.
- [What is ChatGPT Plus?][plus-plan]. Plus pricing, features and usage.
- [OpenAI business pricing][business-pricing]. Pricing context for organizational subscriptions outside the scope of this model.

### Original computational analysis

The winning frequencies, monthly cost distributions, $377 median monthly savings, counterfactual reset costs, 39.2% median Pro 100 utilization, shorter-workload sensitivity analysis and time-value break-even calculation are original estimates from the model in this post. The baseline uses seed 42, 20,000 independent draws and the assumptions documented above. Readers can reproduce the calculations and export the draws using the [live calculator](#build-your-scenario).

Simulations run locally in your browser. No simulation inputs are sent to a server.

[wokey]: https://wokey.ai/codex-usage-limits
[reddit-credits]: https://www.reddit.com/r/codex/comments/1yla6ex/does_200_chatgpt_pro_have_a_hidden_17000credit/
[semianalysis]: https://newsletter.semianalysis.com/p/anthropic-subscriptions-offer-5x
[reddit-usage]: https://www.reddit.com/r/ChatGPT/comments/1yohwnj/they_cut_the_limits_in_half/
[pricing]: https://chatgpt.com/pricing/
[pro-tiers]: https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers
[shared-usage]: https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits
[paid-resets]: https://help.openai.com/en/articles/20001507-paid-weekly-chatgpt-and-codex-rate-limit-resets
[rate-card]: https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business
[codex-resets]: https://help.openai.com/en/articles/20001498-how-resets-work-in-codex
[codex-plan]: https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan
[agentic-tools]: https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt
[astra-usage]: https://help.openai.com/en/articles/20001516-managing-usage-with-gpt-6-astra-in-chatgpt-and-codex
[plus-plan]: https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus
[business-pricing]: https://openai.com/business/pricing/

[chat-work]: https://learn.chatgpt.com/docs/whats-new/chat-and-work
[techcrunch-merge]: https://techcrunch.com/2026/11/25/openai-says-heavy-chatgpt-users-may-hit-limits-sooner-as-it-merges-chat-and-work/
[decrypt-merge]: https://decrypt.co/383963/openai-changes-to-chatgpt-drastically-cut-usage-limits
[techradar-merge]: https://www.techradar.com/ai-platforms-assistants/theyve-ruined-the-very-thing-that-made-me-use-and-pay-for-chatgpt-for-years-chatgpts-new-usage-limits-have-left-some-paying-subscribers-feeling-shortchanged
