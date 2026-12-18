# Mehfil — a seating desk for winter weddings

A late RSVP can be awkward when the only warm, step-free table is full. Mehfil helps the person at the reception desk answer two questions before sending guests across the hall. Where can this family sit together, and who would actually need to move?

The prototype models a small reception with four six-seat tables, two heated tables and two step-free approaches. A host enters party size and requirements, previews the smallest possible number of party moves, and applies the arrangement. If no arrangement works, the host keeps the current plan. The confirmed guest list persists locally and prints for the door.

In the sample, 17 guests are already seated when two grandparents arrive. Only Marigold meets both requirements. Moving one existing party to Lotus opens two places at the same table for the grandparents. The example uses fictional guests and models table membership, not individual chair positions.

Amazon Corretto 21 runs the local HTTP service and the exact dynamic-programming solver. Each preview sends a real request to that service. The interface displays the running JVM version. The project works locally without a cloud account.

AI tool used: OpenAI Codex generated the implementation, interface, tests, writeup and narrated demonstration. The project adapts the organizers’ Shaadi Seating Solver prompt to a 24-seat reception. Third-party tools are credited in the README.

