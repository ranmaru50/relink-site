"""Illustrative read-only lookup for an AI integration. No network or LLM calls."""
from argparse import ArgumentParser
from datetime import datetime, timedelta, timezone


def lookup(dock, scenario):
    now = datetime.now(timezone.utc)
    if not dock:
        return {"result": "needs-target"}
    if dock != "dock-07" or scenario == "denied":
        return {"result": "not-authorized"}
    observed = now - timedelta(seconds=600 if scenario == "stale" else 30)
    data = {"dock": dock, "observed_at": observed.isoformat(), "source": "simulated"}
    if now - observed > timedelta(seconds=120):
        return {"result": "stale", **data}
    return {"result": "ok", "state": "available", **data}


if __name__ == "__main__":
    import json

    parser = ArgumentParser(description=__doc__)
    parser.add_argument("dock", nargs="?")
    parser.add_argument("--scenario", choices=("ok", "stale", "denied"), default="ok")
    args = parser.parse_args()
    print(json.dumps(lookup(args.dock, args.scenario), indent=2))
