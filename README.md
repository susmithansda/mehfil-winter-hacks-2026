# Mehfil

A seating desk for the host of a small winter wedding. When a party arrives late, preview where everyone can sit and see exactly which families need a new table.

![Seating preview for the Sen grandparents](preview.png)

[Download the narrated demo](Mehfil-demo.mp4) and [read the short writeup](SUBMISSION.md).

## Run locally

Install [Amazon Corretto 21](https://aws.amazon.com/corretto/) and, from this repository, run:

```sh
java Mehfil.java
```

Open http://127.0.0.1:8765 in a browser. To choose another port, run `java Mehfil.java 8766`. The local Java server serves the interface and solves each request. Expand **Solver & runtime** to inspect the actual JVM version.

## Try the reception scenario

1. The sample floor plan opens with 17 guests at four six-seat tables.
2. Enter **Sen grandparents**, select **2** guests, and tick **Heated table** and **Step-free approach**.
3. Preview the change. Marigold is the only table with both features. The solver moves Cousins to Lotus and seats the grandparents together. One existing party changes tables.
4. Apply the plan and refresh. The updated plan stays in this browser. Print a copy for the door.
5. Try adding another party requiring both features. With the grandparents and Rao family occupying all six eligible seats, the app explains that it cannot fit them and retains the current plan.

## Design and scope

The included venue is a fixed 24-seat sample with fictional parties. Add and remove parties through the guest desk. A party stays together and all its requested features are mandatory. A plan is saved only when the host applies it. Browser storage belongs to one origin and browser profile. Print provides a paper handoff.

The Java solver memoizes the minimum number of existing parties that must move for each remaining roster suffix and tuple of occupied seats. Reconstruction follows choices achieving that minimum, preferring less specialized tables on ties. For this venue the number of occupancy tuples is at most 7⁴ per roster position. The browser sends only party sizes, requirements and original table indices to the loopback service. Names stay in browser storage.

## Verify

With the server running, use `python verify.py` (standard library only). The checks compare the solver to exhaustive enumeration on small rosters and exercise the late-arrival and impossible-plan cases.

## Credits

Built during Winter Hacks 2026 with OpenAI Codex for implementation, interface design, testing, writing, and demo production. The starting prompt was the [WeMakeDevs Shaadi Seating Solver idea](https://www.wemakedevs.org/aws/winter#ideas). All venue and guest data is fictional. The app uses browser APIs and Amazon Corretto’s Java standard library. [Amazon Corretto](https://github.com/corretto/corretto-21) is distributed separately under GPLv2 with the Classpath Exception. The original interface uses system fonts, CSS and text symbols. The demo was produced with Playwright, FFmpeg and Windows speech synthesis.

