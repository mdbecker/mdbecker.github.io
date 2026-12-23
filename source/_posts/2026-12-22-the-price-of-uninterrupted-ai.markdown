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

If you're using ChatGPT and Codex together to develop software, this whole thing feels an awful lot like a bait and switch. I wanted to get a better sense of the economics of the changes, so I ran a Monte Carlo simulation.

<!--more-->

## Executive summary

Here's what bothers me. By my central estimates, I'm paying **five times the price of Plus** to use **3.6 times its weekly allowance**.

At my level of usage (48 active AI hours a week), the $100 plan wins nearly 99% of my simulations, saving a median $376 a month against my cheapest modeled Plus option. At two hours a day, five days a week, it wins just 3.83%. At three hours, it wins 53.47%.

These are estimates from 20,000 draws (seed 42), using illustrative credit and reset prices. The cheaper the credits, the more attractive Plus becomes for lighter workloads.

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

Each draw compares the lowest bill I found for each plan using the strategies below. Tied plans split the win.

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

Median bills and the middle 90% of feasible costs. See the [results table](#results-at-a-glance) for values.

<div class="plan-explorer"><div id="interval" class="plan-chart"></div></div>

## How much would I save with Pro?

Best Plus bill minus best Pro bill, in comparable draws. Negative values favor Plus.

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
  <p class="plan-note">Paying for extra usage with credits, the median monthly Plus bill is <strong id="counter-credit-with-cap">—</strong> with the cap and <strong id="counter-credit-without-cap">—</strong> without it. Both include the subscription.</p>
</figure>

## Results at a glance

Strategy-level results. Tied strategies split the win.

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
  <p class="plan-note">CSV and print exports include the completed run settings.</p>
</div>

<p id="interpret" class="plan-note">The five-hour bottleneck can force purchases before the weekly budget is exhausted.</p>

## How did we get here?

I used to switch to ChatGPT to discuss code when Codex ran out. Since the merger, advanced Chat, Work and Codex draw from the same allowance. OpenAI's [FAQ][shared-usage] says:

> We expect the vast majority of people won’t need to wait for a reset more often than before.

I'd be really interested in seeing how many of those people regularly write software. Plus has a five-hour and weekly cap. Pro has a weekly cap. [Pro tiers][pro-tiers], [Merger announcement][chat-work], [TechCrunch][techcrunch-merge].

## Why the five-hour cap matters

I typically hit the five-hour limit after two hours of active work. How productive are you going to be if you have to wait three hours in the middle of implementing a feature?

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
  <figcaption>Illustrative day without purchases, starting with fresh allowances and enough weekly capacity.</figcaption>
</figure>

At my central estimate, I've used just 15% of the weekly allowance when I'm first throttled. Paying for an immediate reset could forfeit the remaining 85%. OpenAI's guides disagree on reset availability, so check your account and actual purchase prices. [Paid resets][paid-resets], [Codex resets][codex-resets].

Removing the five-hour cap cuts the simulated median Plus bill for resets from $639 to $132. If I buy credits instead, I still burn through my weekly allowance. My median monthly Plus bill, subscription included, rounds to $715 either way at the assumed credit prices.

## How I modeled it

All the inputs are in the calculator. I used [Wokey's December usage data][wokey] as a rough capacity proxy (12× for Pro 100 vs. Plus and 15% of Plus's weekly allowance per five-hour window), a [single-account credit study][reddit-credits] to estimate absolute allowances, and my own time to throttling. I don't know whether the sampled accounts exhausted their allowances. Credit and reset prices and the Pro 500 multiplier are illustrative.

I sample independent triangular distributions from the displayed ranges, run four consecutive 12-hour days per week for four weeks starting with fresh allowances, and scale purchase costs to an average month. The model assumes constant active-hour consumption and eligible purchases. Plus hybrid chooses resets when cheaper for the next usable burst. Costs are conditional on completing the workload.

These inputs are estimates, not population-calibrated usage data. Try changing the credit price to $0.01 (all three values) and turning off paid resets. Pro 100 still wins 88.30% at my workload, but only 3.46% at 15 hours a week (five days).

## What am I paying for?

I hit the five-hour cap in about two hours. At my central estimate, that's 15% of a week's Plus allowance. Over 48 hours, I use **48 ÷ 2 × 15% = 3.6 weekly Plus allowances**.

Going from $20 to $100 means I'm paying about **39% more per unit of compute I use** than someone who uses their full Plus allowance (5 ÷ 3.6 − 1). And if Pro 100 gives me 12 times the allowance, I'm leaving 70% of it unused.

## What I think OpenAI is doing

In October, OpenAI increased Pro allowances and said “Plus usage was unchanged.” In December they pooled Chat and Work. [Pro tiers][pro-tiers], [Announcement][chat-work].

I can't tell you whether selling me a $100 subscription was the point of the merger. I can tell you they've done a pretty good job of it. They pooled two allowances I used to be able to use separately, and for five times the price they'll get rid of the five-hour limit I keep hitting.

At $75 an hour, I'd need to recover less than four minutes of productive time per working day to justify the extra $80 a month.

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

I haven't found comparable before-and-after allowances for developer workflows. I'd like OpenAI to publish them. Some developers will upgrade. I wonder how many will be put off by the bait and switch and start looking at other products.

I started out trying to justify spending $100 a month on ChatGPT. After running these simulations, I'm having a much harder time justifying spending $20.

## Sources

Reviewed December 22, 2026. Paid-reset guidance was reviewed via search-indexed text.

- **OpenAI:** [Merger announcement][chat-work], [shared limits][shared-usage], [pricing][pricing], [Plus][plus-plan], [Pro tiers][pro-tiers], [agentic tools][agentic-tools], [credit rates][rate-card], [paid resets][paid-resets], [Codex resets][codex-resets], [Codex usage][codex-plan], [Astra usage][astra-usage], [Business pricing][business-pricing].
- **Reporting:** [TechCrunch][techcrunch-merge], [Decrypt][decrypt-merge], [TechRadar][techradar-merge].
- **Usage research:** [Wokey][wokey], [SemiAnalysis][semianalysis], [Pro 200 credit study][reddit-credits], [community usage report][reddit-usage].

Restore defaults to reproduce my results. Simulations run locally in your browser.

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
