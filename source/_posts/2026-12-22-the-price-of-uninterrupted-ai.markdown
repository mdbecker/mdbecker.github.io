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

For my baseline workload of four 12-hour days a week, the $100 Pro plan is the least expensive way to do all the work in nearly 99% of the simulations. OpenAI states that “There’s no five-hour limit on that allowance.” [About ChatGPT Pro tiers][pro-tiers].

I've come to see the changes as a pretty effective upsell. The simulation measures the financial incentive created by the current limits and prices. OpenAI hasn't published enough detail to quantify the change in total pre-merger capacity, and establishing their intent would require evidence from their internal decision-making.

<div class="plan-explorer">
  <dl class="plan-metrics">
    <div><dt>Scenarios won by Pro 100</dt><dd>98.95%</dd></div>
    <div><dt>Median monthly saving, best Pro vs. best Plus</dt><dd>$377</dd></div>
    <div><dt>Median weekly Pro 100 utilization</dt><dd>39.2%</dd></div>
  </dl>
</div>

With the new shared allowance, discussing a design in ChatGPT, implementing it in Codex, and reviewing the code in ChatGPT all eat into the same budget. [Shared usage limits][shared-usage]. In the central scenario I hit the five-hour limit after two hours of active use, even though I've still got 85% of my initial weekly quota left. Paying to reset both limits gets expensive fast.

- Across the baseline simulation, the median monthly bill for Plus with a combination of credits and resets is $482. The median Pro 100 bill is $100.
- Eliminating the five-hour cap from Plus while keeping the same weekly allowance reduces median monthly reset-strategy costs from $639 to $132.
- A $100 subscription is sufficient in most of these scenarios. The higher modeled Pro tiers become economically interesting as weekly demand increases.

The $377 median saving is calculated by finding the cheapest Plus and Pro strategies for each draw, subtracting their costs, then taking the median of those differences. The hybrid strategy's $482 median bill is a different statistic.

These figures come from 20,000 simulations (random seed 42) using the published December 2026 subscription prices and illustrative ranges for the cost of extra credits and paid resets. OpenAI's reset documentation gives conflicting guidance about purchase availability, with some guides indicating that instant reset purchases are paused. With paid resets disabled and sampled credit prices, Pro 100 wins 99.13% of the draws at my workload, with a $615 median monthly saving. I didn't even include the cost of my time! [Paid reset documentation][paid-resets], [Codex resets documentation][codex-resets].

## How did we get here?

### Chat and Work used to have separate limits

One of the things that made ChatGPT particularly useful for software development was being able to use the reasoning models in ChatGPT to research and think through a problem, then use Codex to implement the solution. If I used up the Work/Codex allowance, I could still use the separate Chat allowance to discuss the code, figure out why a test failed, or plan my next task. The separate allowances were especially valuable since these activities are all part of the same development workflow. [November 25 reporting by Decrypt][decrypt-merge], [December reporting by TechRadar][techradar-merge].

On November 24, OpenAI began testing the combined Chat and Work experience with a small group of Pro users. TechCrunch reported on November 25 that an OpenAI spokesperson expected only a small fraction of heavy users to hit limits sooner. On December 14, OpenAI published its guide to the broader rollout across Plus, Pro and Business. [TechCrunch][techcrunch-merge], [ChatGPT Learn][chat-work].

Here's what OpenAI's own FAQ says about the change as of December 22.

> We expect the vast majority of people won’t need to wait for a reset more often than before.

[Understanding ChatGPT and Codex shared usage limits][shared-usage].

The change makes sense from a UI perspective. I like the idea of being able to move seamlessly between talking about a problem and having AI do the work. Unfortunately, the UI upgrade came with what feels like a pretty substantial downgrade for people who rely on both tools. OpenAI also changed the way it accounts for usage. Higher-reasoning conversations, agentic work and Codex now consume the same allowance. Even a conversation started on Instant can wind up drawing from that allowance if ChatGPT switches to higher reasoning or generates an image. [Chat and Work are now in one place][chat-work].

There are a couple of important details to consider here.

- Plus has a five-hour limit and a weekly limit, with usage available only while both have capacity.
- All three Pro plans have a shared weekly limit, so the five-hour bottleneck goes away with a $100 upgrade.
- When you exhaust your shared allowance, you can still use Instant for text chat. If you want to keep using the more capable models or Codex, OpenAI's options are to wait, upgrade, or purchase eligible credits.

These are the rules described in [OpenAI's shared usage FAQ][shared-usage].

### Why this is a problem for developers

Suppose I spend some time in ChatGPT thinking through how to implement a feature before I jump into Codex. For a simple example, let's say that initial conversation consumes 25% of the shared five-hour allowance. With two hours of active coding capacity in a fresh window, I'd now have an hour and a half of coding left at the same consumption rate. Before the merger, the conversation would have drawn from the separate Chat allowance, leaving whatever I had available in Work/Codex.

The pre-existing five-hour Work/Codex cap is especially problematic now because the merger extends its effect to everything that draws from the shared budget. I can run out of Codex usage by asking ChatGPT a technical question. I can also run out of reasoning capacity in ChatGPT by spending the afternoon coding. Switching tabs used to help because the limits were separate. Now that I've built my workflow around both tools, OpenAI has moved the goalposts.

I haven't found a published breakdown of the old and new allowance sizes that would let me compare the combined pre-merger capacity against the new allowance on an apples-to-apples basis. I can demonstrate the competition for the shared allowance and the economics of the current plans. I can't put a reliable percentage on the total capacity lost when Chat and Work were combined. OpenAI's assurance applies to its broader subscriber population. Many casual users may be unaffected, and pooling could benefit someone who previously left a lot of capacity unused if the combined allowance is generous enough. I wanted to know what the change means for someone who regularly uses ChatGPT and Codex to develop software.

## Estimating a developer's workload

One of the biggest challenges here is figuring out how much usage a typical coding session actually requires. For my baseline I used four consecutive 12-hour days a week (48 hours a week, or 208 hours a month). In my case, I hit the five-hour limit after about two hours of active work. I can use that observation to estimate roughly how quickly I'm consuming compute without having to count messages, tokens, or specific coding tasks. OpenAI’s Codex guide explains, “Usage depends on the model, reasoning level, speed, tools, context, and where the task runs.” [Using Codex with your ChatGPT plan][codex-plan].

Let's call the Plus weekly allowance *W*, the fraction available in a five-hour window *r*, and the hours of active work until I run out *t*. The five-hour allowance is *H = rW*. The model estimates hourly demand as *λ = H/t*, and weekly demand as *D = 48λ* for the baseline schedule.

In trying to figure out what a weekly allowance is actually worth, I came across some pretty interesting data from Wokey (updated December 21, covering December 14–21). Wokey estimates what a week's worth of actual Codex usage would have cost by pricing that traffic at published API rates.

| Plan | Accounts | Tokens excluding cache reads | Weekly API-equivalent value | Relative value |
| --- | ---: | ---: | ---: | ---: |
| Plus | 407 | 10M | $82 | 1× |
| Pro 100 | 11 | 110M | $988 | 12.05× |
| Pro 200 | 36 | 130M | $1,180 | 14.39× |

Wokey also estimates that a Plus week contains about 6.3 full five-hour windows, or 15.9% of the weekly allowance per window. That supports the choice of 15% as the most likely value for *r*. Wokey cautions, “These are measured estimates, not figures published by the vendors.” Its dollar estimates depend on the model and cache mix, and the small Pro 100 sample leaves substantial uncertainty. [Wokey’s measurement report][wokey].

I used 12 times the Plus allowance as the most likely Pro 100 capacity. I used a multiplier of 1.3 for Pro 200 relative to Pro 100, or 15.6 times Plus capacity. Wokey’s observed ratios imply about 1.19 times Pro 100 and 14.39 times Plus, within the model’s range. The 1.3 choice remains a scenario assumption. Wokey’s FAQ also describes short-term windows for higher tiers. OpenAI’s plan documentation specifies weekly-only limits for Pro, which the simulation implements. [Pro tiers][pro-tiers], [Shared usage limits][shared-usage].

If I plug in the most likely values for each parameter, I end up using 15% of my weekly allowance every two hours of work. To work all 48 hours I'd need 3.6 times the Plus weekly allowance.

<figure class="plan-figure">
  <div class="plan-bars">
    <div class="plan-bar-row"><span>Plus</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 6.41%"></span></div><strong>1×</strong></div>
    <div class="plan-bar-row"><span>Weekly demand</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 23.08%"></span></div><strong>3.6×</strong></div>
    <div class="plan-bar-row"><span>Pro 100</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-link" style="--bar-width: 76.92%"></span></div><strong>12×</strong></div>
    <div class="plan-bar-row"><span>Pro 200</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 100%"></span></div><strong>15.6×</strong></div>
  </div>
  <figcaption>Weekly demand and modeled capacity, expressed as multiples of the Plus allowance. All inputs are set to their most likely values, including a Pro 200 multiplier of 1.3 relative to Pro 100.</figcaption>
</figure>

What's interesting about this is that I'd only use 30% of the assumed Pro 100 weekly allowance at these values. Across the entire simulation, the median is 39.2% and 90% of the draws fall between 18.2% and 77.8%. In only about 1.1% of the draws would I run out of the Pro 100 weekly allowance.

## Why the five-hour cap matters

Even if there's enough usage left in the weekly allowance, how much of it can I actually use in a working session? This is where Plus gets really frustrating. OpenAI documents both a five-hour and weekly limit for Plus, and weekly-only limits for Pro. The following timeline illustrates what this means for a 12-hour coding day. [Shared usage limits][shared-usage], [Pro tiers][pro-tiers].

<figure class="plan-figure">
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

The five-hour limit by itself allows two hours of every five, or 40% of continuous use, while there's weekly capacity remaining. On this particular day I get six hours of advanced usage since I start with a fresh window. At the central consumption rate, the weekly allowance covers only 13⅓ hours of my 48-hour schedule, or about 28%, without purchases. How productive are you going to be if you have to wait three hours in the middle of implementing a feature?

OpenAI’s paid-reset documentation describes an immediate purchase that restores both Plus allowances. It explains that a reset “pulls your normal weekly allowance forward rather than adding a separate usage entitlement.” The next weekly refresh is seven days after the first request using the restored allowance. At the first five-hour exhaustion event of a fresh week, 100% of the short-term allowance has been consumed, while 15% of the weekly allowance has been consumed. [Paid weekly rate limit resets][paid-resets].

OpenAI’s separate Codex reset guide states, “Purchases of instant resets are paused.” The paid-reset guide describes eligibility varying by account and a desktop purchase option that may appear before weekly exhaustion. The Astra usage guide also says purchases are paused. The reset calculations therefore model a conditional scenario, including the potential for early paid resets. Free banked resets have their own rules. [How resets work in Codex][codex-resets], [Managing usage with GPT-6 Astra][astra-usage], [Paid weekly rate limit resets][paid-resets].

<figure class="plan-figure">
  <div class="plan-bar-row"><span>Five-hour allowance</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 100%"></span></div><strong>100% used</strong></div>
  <div class="plan-bar-row"><span>Weekly allowance</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 15%"></span></div><strong>15% used</strong></div>
  <figcaption>At the first throttling event, resetting could forfeit the remaining 85% of the weekly balance. At the central ratio, the reset price per unit of consumed allowance is 6.67 times the price of a reset after exhausting the entire weekly allowance.</figcaption>
</figure>

## What if Plus had no five-hour cap?

I wanted to see how much of the expense was actually attributable to the five-hour limit. Fortunately, it's pretty easy to run this experiment in the simulation. I can rerun the same draws, keep the weekly allowance, workload and prices the same, and remove the five-hour cap. Both Plus scenarios buy a reset whenever it's necessary to keep working.

<figure class="plan-figure">
  <p class="plan-plot-label">Most likely input values</p>
  <div class="plan-bars">
    <div class="plan-bar-row"><span>Plus with cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 70.97%"></span></div><strong>$453</strong></div>
    <div class="plan-bar-row"><span>Plus without cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 15%"></span></div><strong>$96</strong></div>
    <div class="plan-bar-row"><span>Pro 100</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-link" style="--bar-width: 15.65%"></span></div><strong>$100</strong></div>
  </div>
  <p class="plan-plot-label">Median across 20,000 draws</p>
  <div class="plan-bars">
    <div class="plan-bar-row"><span>Plus with cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 100%"></span></div><strong>$639</strong></div>
    <div class="plan-bar-row"><span>Plus without cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 20.66%"></span></div><strong>$132</strong></div>
    <div class="plan-bar-row"><span>Pro 100</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-link" style="--bar-width: 15.65%"></span></div><strong>$100</strong></div>
  </div>
  <figcaption>Monthly subscription plus purchased resets, USD. Both groups use the same dollar scale. The Pro 100 figures are its modeled total monthly cost.</figcaption>
</figure>

At the most likely values, I would have to buy 86.7 resets a month with the five-hour limit, compared with 15.2 with that limit removed. The total monthly cost increases by $358, or about 373%. Across the sampled scenarios, removing the short-term cap makes Plus with resets cheaper than $100 in 30.85% of draws.

Interestingly, removing the five-hour limit has virtually no effect on the median cost if I exclusively buy credits ($715 either way). I'm already using more compute than Plus includes in a week. It's the constant interruptions and the cost of prematurely resetting the weekly usage allowance that make the short-term constraint particularly problematic.

## How the assumptions enter the simulation

Obviously we don't know exactly what all of these limits and prices are. This is where Monte Carlo simulation comes in handy. For each uncertain input I've specified a triangular distribution (a minimum, most likely value, and maximum). The distribution gives the most weight to the most likely value and tapers to zero at the endpoints.

<figure class="plan-figure">
  <div class="plan-triangle-plot" role="img" aria-label="Triangular probability density for five-hour allowance as a share of weekly allowance. Minimum 5 percent, peak at 15 percent, maximum 35 percent.">
    <div class="plan-triangle" aria-hidden="true"></div>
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

The four-day, twelve-hour schedule and the central time until throttling come from my work pattern. The numerical bounds on capacity and marginal prices express scenario uncertainty, with no calibration to a population-level probability distribution.

Getting an estimate for the absolute Plus allowance was a little trickier. A December analysis by Reddit user u/Odd-Comfortable-928 estimated 16,906 equivalent weekly credits for Pro 200 from 73 intervals, testing a credit-based prediction against 28 held-out intervals with a 2.4% mean absolute relative error. The author describes the estimate as follows.

> That's an extrapolation from partial cycles on one account. I didn't observe a 17,000-credit balance or measure a full week from 0 to 100.

Dividing 16,906 by Wokey’s measured Pro 200/Plus value ratio (1,180 ÷ 82) gives approximately 1,175 credits. This mixes an individual, predominantly GPT-6.1 Terra credit estimate with a cross-account, model-mixed API price estimate. It provides a rough anchor for the wide 600–2,000 range. The Reddit analysis also reported weaker predictive performance on mixed-model usage. [Pro 200 credit study][reddit-credits], [Wokey limits][wokey].

OpenAI publishes model- and speed-specific credit consumption rates. Those conversion rates and our assumed dollar price per purchased credit are different quantities. The model also assumes the dollar price of an instant reset, which the paid-reset guide says eligible users should review at checkout. [Credit rate card][rate-card], [Paid reset documentation][paid-resets].

### Comparing strategies

For each Monte Carlo draw I sample a set of parameters and use them to simulate the same workload on all six strategies. The cost for each strategy is the monthly subscription price plus the cost of whatever credits and resets I'd need to complete the work.

- Plus with purchased credits, paid resets, or a hybrid strategy uses its modeled five-hour and 168-hour clocks.
- Pro 100, 200, and 500 operate against modeled weekly allowances only and purchase eligible credits to cover any excess demand when credits are available. Paid-reset strategies are modeled only for Plus. The Pro capacity multipliers are nested.
- Every feasible strategy must serve all desired demand. The cheapest feasible strategy wins, with ties divided equally.

My simulation is event-driven. I simulate 28 days by advancing the clock to the next work boundary, the next time I hit a limit, or the next reset. I multiply the variable cost for four weeks by 52/48 to get an average monthly cost. Subscriptions are modeled at $20, $100, $200, and $500 per month, consistent with OpenAI’s pricing pages. [Individual pricing][pricing], [What is ChatGPT Plus?][plus-plan], [About ChatGPT Pro tiers][pro-tiers].

## What if you only code a few hours a day?

I realize 48 hours of active usage per week is quite a lot, so I wanted to see what this looks like for someone with a more conventional schedule. I reran the same 20,000 draws (seed 42) with a variety of schedules and left the other assumptions alone. Here are the results.

| Days/week | Active hours/day | Weekly hours | Pro 100 wins | Median savings (best Pro vs. best Plus) |
| ---: | ---: | ---: | ---: | ---: |
| 5 | 1 | 5 | 0% | −$80 |
| 5 | 2 | 10 | 3.83% | −$72 |
| 5 | 3 | 15 | 53.47% | $4 |
| 5 | 4 | 20 | 81.15% | $50 |
| 5 | 6 | 30 | 95.94% | $156 |
| 5 | 8 | 40 | 98.63% | $272 |
| 4 | 12 | 48 | 98.95% | $377 |

A positive number in the savings column means Pro is cheaper. This is active compute demand at the modeled rate (combining metered reasoning conversations and coding), so don't read the hours as time spent at a keyboard.

**I think these numbers are pretty telling.** At just three hours of active usage a day, Pro 100 starts winning a majority of the draws under my original price assumptions. At four hours it's about 81%, and at six hours it's almost 96%.

Credit prices make a big difference here. I disabled paid resets, then ran the same simulations both with my original credit-price range and with every purchased credit costing $0.01, the low end of my assumed range.

| Weekly active hours | Original assumptions | No paid resets | No paid resets, $0.01 credits |
| ---: | ---: | ---: | ---: |
| 15 | 53.47% | 63.53% | 3.46% |
| 20 | 81.15% | 91.39% | 19.21% |
| 48 | 98.95% | 99.13% | 88.30% |

These are Pro 100 winning percentages from 20,000 draws with seed 42. The 15- and 20-hour schedules have five consecutive working days and the 48-hour schedule has four. The $0.01 price is an illustrative assumption. At 15 hours a week with no resets and $0.01 credits, I'd save about $55 a month by staying on Plus. At 48 hours a week with those same assumptions, the median saving with Pro is about $91 a month. For my workload the incentive to upgrade survives even this optimistic credit-price assumption. For shorter schedules, checking the actual price of eligible credits could completely change the decision.

These are examples of regular AI-assisted development workloads, and you can reproduce each row in the [calculator below](#build-your-scenario). I'd love to see OpenAI publish equivalent results from representative user data for developers who use a combination of Chat and Codex, including how many of them had to wait more frequently after the change.

## What I think OpenAI is doing

Plus is probably still a pretty good deal if most of what you do in ChatGPT is ordinary text chat, with occasional coding or more involved research. It's worth remembering that Instant text chat is still unlimited subject to safeguards. [Shared usage limits][shared-usage], [Agentic tools in ChatGPT][agentic-tools], [What is ChatGPT Plus?][plus-plan].

For users like me who need to use the more capable models and code regularly, I think OpenAI has purposefully engineered the system to make upgrading to a more expensive plan the economically obvious choice. Consider the sequence of changes.

- In October, OpenAI doubled the Work and Codex allowances of Pro 100 and Pro 500 and reversed the announced Pro 200 reduction. Its official Pro guide explicitly says that “Plus usage was unchanged.” [About ChatGPT Pro tiers][pro-tiers].
- In December, they merged the Chat and Work allowances, so the higher-reasoning ChatGPT usage that used to be separate now draws from the same budget as coding. [Chat and Work announcement][chat-work].
- The $100 Pro plan removes the five-hour limit altogether. If you're trying to do a reasonable amount of AI-assisted coding, paying $100 a month can actually cost substantially less than paying for extra usage on the $20 plan.

It seems pretty unlikely to me that they didn't understand the economic implications of making these changes. They explicitly acknowledged that heavier users might need to wait more often. And the new tier structure gives regular developers a pretty compelling reason to upgrade. The simulations measure that financial incentive. To establish their actual intent we'd need evidence from OpenAI's internal decision-making.

Adding to my concern, Wokey measured a roughly 40% reduction in the API-equivalent value of a Plus week between December 7–14 and December 14–21. Wokey plans to recheck the finding. Another user, u/bofors14, reported faster quota depletion under a comparable Astra workload on Pro 100 despite high cache-hit rates. These measurements are based on observations of real accounts around the rollout. They don't establish the magnitude or cause of any change in the absolute five-hour or weekly allowance. [Wokey usage benchmarks][wokey], [Community usage report][reddit-usage].

SemiAnalysis’s October 5, 2026 report tested subscriptions from multiple AI providers using controlled workloads and discussed the value of comparing plans in API-equivalent dollars. Its findings provide broader context for the economics of usage limits. The capacity inputs in this simulation are drawn from Wokey and the individual Pro 200 measurements. [SemiAnalysis subscription economics][semianalysis].

I have no problem paying more for genuinely additional compute. What bothers me is feeling like I'm being cornered into paying five times as much to use tools I previously paid to use independently. In my case Pro 100 usually has plenty of capacity. I don't see much reason to immediately spend $200 or $500 a month unless the additional capacity or speed will actually be useful to me.

### The value of recovered time

There's another really simple way to think about the upgrade. How much time would I need to save to justify paying another $80 a month? If I value an hour of my time at $75, then the answer is just 1.07 hours a month (3.7 minutes per working day using the four-day schedule). Of course, if I'm able to do something useful while I wait, I shouldn't count all that waiting time as lost time.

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

## Build your scenario

I've included the calculator I used so you can play around with the assumptions yourself. The defaults reproduce the 20,000-draw baseline above. If your usage pattern differs from mine, change the days, hours or estimated limits and rerun it.

<div class="plan-explorer" id="plan-explorer">
  <div class="plan-input-grid">
    <label>Days per week <input id="days" type="number" min="1" max="7" value="4"></label>
    <label>Hours per day <input id="hours" type="number" min="0" max="24" step="any" value="12"></label>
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
  <p id="status" class="plan-note plan-status" role="status" aria-live="polite">Enable JavaScript to run the simulation.</p>
</div>

## Which strategy wins?

Share of all sampled scenarios in which each strategy is cheapest while completing the full workload. Ties split equally.

<div class="plan-explorer">
  <dl class="plan-metrics">
    <div><dt>Most frequent winner</dt><dd id="winner">—</dd></div>
    <div><dt>Share of draws won</dt><dd id="share">—</dd></div>
    <div><dt>Median saving vs. best Plus</dt><dd id="saving">—</dd></div>
    <div><dt>Median Pro 100 weekly utilization</dt><dd id="pro-utilization">—</dd></div>
  </dl>
  <div id="wins" class="plan-chart"></div>
</div>

## The range of monthly bills

Median and central 90% of simulated costs. Hover over a strategy for details, or consult the results table below. Strategies requiring unavailable purchases are excluded. With both purchase options disabled, Plus uses only its included allowances and is feasible whenever they cover the workload.

<div class="plan-explorer"><div id="interval" class="plan-chart"></div></div>

## How much does the best strategy save?

Distribution of the cheapest Plus cost minus the cheapest Pro cost. Positive values favor Pro.

<div class="plan-explorer"><div id="hist" class="plan-chart"></div></div>

## Results at a glance

<div class="plan-explorer">
  <table id="table" aria-label="Simulation results"></table>
  <p><strong>Completed run settings</strong></p>
  <div id="completed-config" class="plan-note">Run the simulation to record its settings.</div>
  <div class="plan-buttons">
    <button type="button" id="csv" disabled>Export simulation draws (CSV)</button>
    <button type="button" id="print" disabled>Print report</button>
  </div>
  <p class="plan-note">The first CSV data row contains the completed run configuration in a quoted JSON field. The printed report includes the same settings.</p>
</div>

### Counterfactual reset costs

This plot uses the same sampled inputs as the live simulation above, comparing the median total costs with and without the five-hour cap while holding the modeled weekly allowances constant.

<figure class="plan-figure plan-live-figure">
  <div class="plan-bars">
    <div class="plan-bar-row" id="counter-with-cap"><span>Plus with cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-accent" style="--bar-width: 0%"></span></div><strong>—</strong></div>
    <div class="plan-bar-row" id="counter-without-cap"><span>Plus without cap</span><div class="plan-track" aria-hidden="true"><span class="plan-bar" style="--bar-width: 0%"></span></div><strong>—</strong></div>
    <div class="plan-bar-row" id="counter-pro"><span>Pro 100</span><div class="plan-track" aria-hidden="true"><span class="plan-bar plan-bar-link" style="--bar-width: 0%"></span></div><strong>—</strong></div>
  </div>
  <figcaption id="counterfactual-status">Run the simulation to populate the comparison. All amounts are monthly costs in USD.</figcaption>
  <p class="plan-note">Median Plus cost with purchased credits and the five-hour cap: <strong id="counter-credit-with-cap">—</strong>. Without the five-hour cap: <strong id="counter-credit-without-cap">—</strong>.</p>
</figure>

## What drives the result?

<p id="interpret">The five-hour bottleneck can force purchases before the weekly budget is exhausted.</p>

## My takeaways

If OpenAI really wants developers to rely on ChatGPT for research, planning, coding and debugging throughout the day, it seems counterproductive to make us ration those activities against one relatively small allowance. They should publish comparable before-and-after limits for representative workflows, or give us enough shared usage to get at least the same amount of work done for the same price.

I think OpenAI will make a lot of developers seriously consider upgrading to Pro 100 as a result of these changes. I also wonder how many developers will be put off by the bait and switch and start looking at other products.

I started out trying to figure out whether I could justify spending $100 a month on ChatGPT. After running those simulations for my workload, I'm having a much harder time justifying spending $20.

## Methodology and caveats

A few caveats about the simulation are worth mentioning. I sample independent triangular distributions using a seeded pseudo-random generator, so the results can be reproduced. I haven't calibrated the distributions against a population of developers. Demand is constant during each working day and zero otherwise, with no explicit variation in model mix, context size, reasoning effort, premium speed, or parallel tasks.

Plus has separate five-hour and 168-hour clocks, starting at first use after expiry. A paid reset restores both budgets and discards remaining allowance. Credits cover unmet demand without consuming included budgets. Pro has only the modeled weekly constraint. The hybrid strategy chooses a reset when cheaper than credits for the next usable burst, using a heuristic that may differ from a globally optimal policy. All strategies must serve all demand. Infeasible strategies are omitted. No value of time is included.

Credit prices, purchase eligibility, reset availability, and absolute allowances can vary. OpenAI’s paid-reset and Codex reset documents differ on purchase availability, so check your account before interpreting reset strategies as feasible. The scenario assumes credits can continue eligible usage after included limits, in accordance with the published credit rate card. The historical change in the absolute five-hour allowance would require comparable longitudinal measurements. [Paid reset documentation][paid-resets], [Codex reset documentation][codex-resets], [Rate card][rate-card].

The calculation covers personal subscriptions and excludes alternate coding assistants, API billing and organizational subscriptions. Business seats have their own usage limits and billing. [OpenAI business pricing][business-pricing], [Shared usage limits][shared-usage].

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
