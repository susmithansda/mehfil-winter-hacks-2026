# Mehfil — one spare heater at a winter wedding

[Try the public demo](https://susmithansda.github.io/mehfil-winter-hacks-2026/). The public build uses Amazon Corretto 21 and TeaVM to compile the Java solver for the browser. GitHub Pages serves the app, and seating calculations run on the visitor's device. The narrated walkthrough demonstrates the local Corretto server edition.

Seven chairs are empty when three guests arrive at Marigold Hall. Their family needs heat and a step-free approach. Four seated guests already need the same combination, and only one six-seat table offers it. The reception host has one spare heater. Where would it make a difference?

Mehfil compares the actual seating consequences of leaving the spare in storage, placing it at Jasmine, or placing it at Lotus. In the fictional demo, heating Lotus still leaves seven guests competing for six qualifying seats. Jasmine already has step-free access. Heating it lets the Sen family sit with the Iyer family, with only one existing party moving. The host sees which party and its destination before confirming that staff have set up the heater.

Amazon Corretto 21 runs the local Java HTTP service. For each equipment placement, the service checks capacity against demand, then uses dynamic programming to find the fewest existing parties that would have to move. A family stays together and every requested feature is mandatory. The browser keeps names local, remembers the confirmed arrangement and prints the guest list.

The prototype uses a fixed 24-seat venue and fictional guests. The sample illustrates a planning decision and makes no claim of measured impact at a real event.

AI tool used: OpenAI Codex generated the implementation, interface, tests, writeup and narrated demonstration. The project adapts the organizers’ Shaadi Seating Solver prompt to a 24-seat reception. Third-party tools are credited in the README.

