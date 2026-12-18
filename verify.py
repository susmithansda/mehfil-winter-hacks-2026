"""Check a running Mehfil server against an independent exhaustive solver."""
import itertools
import json
import random
from urllib.error import HTTPError
from urllib.request import Request, urlopen

URL = "http://127.0.0.1:8765/solve"
FEATURES = (3, 1, 2, 0)


def request(rows):
    payload = "\n".join(",".join(map(str, row)) for row in rows).encode()
    try:
        with urlopen(Request(URL, data=payload)) as response:
            return json.load(response)
    except HTTPError as error:
        assert error.code == 422
        return None


def valid(rows, plan):
    return all(FEATURES[t] & need == need for (_, need, _), t in zip(rows, plan)) and all(
        sum(row[0] for row, assigned in zip(rows, plan) if assigned == t) <= 6
        for t in range(4)
    )


def moves(rows, plan):
    return sum(old >= 0 and old != t for (_, _, old), t in zip(rows, plan))


def main():
    rows = [(4,3,0),(2,0,0),(4,1,1),(3,2,2),(2,0,2),(2,0,3),(2,3,-1)]
    assert request(rows) == [0,3,1,2,2,3,0]
    assert request(rows + [(1,3,-1)]) is None
    assert request([(6,0,-1)] * 5) is None
    rng = random.Random(2026)
    for _ in range(80):
        rows = [(rng.randint(1,6),rng.randrange(4),rng.randrange(-1,4)) for _ in range(rng.randint(0,5))]
        optimum = min((moves(rows, p) for p in itertools.product(range(4), repeat=len(rows)) if valid(rows,p)), default=None)
        plan = request(rows)
        if optimum is None:
            assert plan is None
        else:
            assert plan is not None and len(plan) == len(rows) and valid(rows,plan) and moves(rows,plan) == optimum
    print("Passed 83 solver checks.")


if __name__ == "__main__":
    main()

