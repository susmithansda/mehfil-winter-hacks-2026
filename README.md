# Mehfil

[Open the live seating planner](https://susmithansda.github.io/mehfil-winter-hacks-2026/). Choose **Try a late arrival for three** to compare all three heater placements.

The public GitHub Pages edition runs the same Java seating algorithm in the visitor's browser. To build it with Amazon Corretto 21, run `mvn -f pages/pom.xml process-classes` followed by `python pages/assemble.py`. TeaVM compiles the solver to JavaScript. The files under `pages/target/site` form the deployment. The local edition below serves requests directly from the Corretto JVM.

A seating desk for the host of a small winter wedding. When seven guests need heat and step-free access, having seven empty chairs does not solve the problem. Mehfil compares three ways to use one spare heater and shows which families would need to move.

![Three heater layouts for a late-arriving family](preview.png)

[Download the narrated demo](Mehfil-demo.mp4) and [read the short writeup](SUBMISSION.md).

## Run locally

Install [Amazon Corretto 21](https://aws.amazon.com/corretto/) and, from this repository, run:

```sh
java Mehfil.java
```

Open http://127.0.0.1:8765 in a browser. To choose another port, run `java Mehfil.java 8766`. The local Java server serves the interface and solves each request. Expand **Solver & runtime** to inspect the actual JVM version.

## Try the reception scenario

1. Open the sample reception and choose **Try a late arrival for three**. The guest desk previews the arrival of the Sen family alongside 17 seated guests.
2. Compare the three cards. Keeping the spare in storage or placing it at Lotus leaves seven people competing for six heated, step-free seats. Putting it at Jasmine creates six more qualifying seats.
3. Read the move list. College friends move to Lotus. The Sen family takes three places at Jasmine alongside the Iyer family.
4. Once venue staff confirm the setup, check the box and apply. The floor plan shows 20 guests and the spare at Jasmine. Refresh or print the confirmed arrangement.
5. Try a different name, size and set of requirements at the desk. Every preview evaluates the live roster, including the effect of moving an already-assigned heater.

## Design and scope

The included venue is a fixed 24-seat sample with fictional parties. The sample models one optional heater that venue staff can provide at Jasmine or Lotus. Heat availability is a host-confirmed input. Add and remove parties through the guest desk. A party stays together and all its requested features are mandatory. A plan is saved only when the host applies it. Browser storage belongs to one origin and browser profile. Print provides a paper handoff.

For each heater placement, the server first compares demand and qualifying seats for the whole venue, both requirements together, heating, and step-free access. Any deficit explains why that layout fails. When those bounds pass, the Java solver memoizes the minimum number of existing parties that must move for each remaining roster suffix and tuple of occupied seats. Reconstruction follows choices achieving that minimum, preferring less specialized tables on ties. For this venue the number of occupancy tuples is at most 7⁴ per roster position. The browser sends only party sizes, requirements and original table indices to the loopback service. Names stay in browser storage.

## Verify

With the server running, use `python verify.py` (standard library only). The checks compare the solver to exhaustive enumeration on small rosters and verify all three heater layouts, capacity explanations, and whole-party packing failures.

## Credits

Built during Winter Hacks 2026 with OpenAI Codex for implementation, interface design, testing, writing, and demo production. The starting prompt was the [WeMakeDevs Shaadi Seating Solver idea](https://www.wemakedevs.org/aws/winter#ideas). All venue and guest data is fictional. The app uses browser APIs and Amazon Corretto’s Java standard library. [Amazon Corretto](https://github.com/corretto/corretto-21) is distributed separately under GPLv2 with the Classpath Exception. The original interface uses system fonts, CSS and text symbols. The demo was produced with Playwright, FFmpeg and Windows speech synthesis.

