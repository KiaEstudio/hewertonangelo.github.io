"""Focused checks for the public synthetic-data pipeline."""

import unittest

import pandas as pd

from build_demo import analyse, validate


def event(shipment_id, at, unit, cluster, lost):
    return {
        "shipment_id": shipment_id,
        "month": "2026-11",
        "event_at": f"2026-11-12T{at}:00",
        "unit": unit,
        "cluster": cluster,
        "stage": "Triagem",
        "lost": lost,
        "value": 120,
        "age_days": 1,
    }


class PipelineTests(unittest.TestCase):
    def test_last_event_controls_volume_and_loss(self):
        rows = [
            event("s1", "08:00", "A", "Manual", False),
            event("s1", "11:00", "A", "Manual", True),
            event("s2", "09:00", "A", "Manual", True),
            event("s2", "12:00", "A", "Manual", False),
        ]
        result = analyse(pd.DataFrame(rows))
        item = result["months"]["2026-11"]
        self.assertEqual((item["volume"], item["losses"], item["rate"]), (2, 1, 50.0))
        self.assertEqual(result["meta"]["events_collapsed"], 2)
        validate(result)

    def test_ranks_restart_within_each_cluster(self):
        rows = [
            event("a1", "09:00", "A", "Automatizado", True),
            event("a2", "09:00", "B", "Automatizado", False),
            event("m1", "09:00", "C", "Manual", False),
            event("m2", "09:00", "D", "Manual", True),
        ]
        result = analyse(pd.DataFrame(rows))
        units = result["months"]["2026-11"]["units"]
        ranks = {(unit["cluster"], unit["name"]): unit["rank"] for unit in units}
        self.assertEqual(ranks[("Automatizado", "A")], 1)
        self.assertEqual(ranks[("Automatizado", "B")], 2)
        self.assertEqual(ranks[("Manual", "D")], 1)
        self.assertEqual(ranks[("Manual", "C")], 2)
        validate(result)


if __name__ == "__main__":
    unittest.main()
