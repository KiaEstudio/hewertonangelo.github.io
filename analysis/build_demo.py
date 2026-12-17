"""Generate and analyse a wholly synthetic operations dataset for the portfolio.

Run ``python3 analysis/build_demo.py`` from the repository root. The generated
JSON is the data source for the public dashboard. No company data is imported.
"""

from __future__ import annotations

import argparse
import json
import random
from datetime import datetime, timedelta
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = ROOT / "assets" / "data" / "loss-analytics.json"
MONTHS = ((2026, 9, 30), (2026, 10, 31), (2026, 11, 30), (2026, 12, 16))
STAGES = ("Recebimento", "Triagem", "Expedição")
UNITS = tuple(
    (f"Unidade {chr(65 + index)}", "Automatizado" if index < 4 else "Manual")
    for index in range(8)
)


def synthetic_events(seed: int = 2741) -> pd.DataFrame:
    """Create tracking rows, including repeated shipment IDs for dedup testing."""
    rng = random.Random(seed)
    events: list[dict[str, object]] = []

    for year, month, observed_days in MONTHS:
        for number in range(1, 1601):
            shipment_id = f"DEMO-{year}{month:02d}-{number:05d}"
            unit, cluster = UNITS[rng.randrange(len(UNITS))]
            stage = STAGES[rng.randrange(len(STAGES))]
            day = rng.randint(1, observed_days)
            hour = rng.randint(9, 21)
            final_at = datetime(year, month, day, hour, rng.randint(0, 59))
            value = round(rng.uniform(25, 1350), 2)
            age_days = rng.randint(0, 5)
            # These probabilities shape a readable example; they are not
            # operational benchmarks or rates taken from a real employer.
            loss_probability = (0.014, 0.022, 0.017)[STAGES.index(stage)]
            if cluster == "Manual":
                loss_probability += 0.006
            lost = rng.random() < loss_probability

            events.append(
                {
                    "shipment_id": shipment_id,
                    "month": f"{year}-{month:02d}",
                    "event_at": (final_at - timedelta(hours=2)).isoformat(),
                    "unit": unit,
                    "cluster": cluster,
                    "stage": "Em trânsito",
                    "lost": False,
                    "value": value,
                    "age_days": age_days,
                }
            )
            events.append(
                {
                    "shipment_id": shipment_id,
                    "month": f"{year}-{month:02d}",
                    "event_at": final_at.isoformat(),
                    "unit": unit,
                    "cluster": cluster,
                    "stage": stage,
                    "lost": lost,
                    "value": value,
                    "age_days": age_days,
                }
            )
            if number % 11 == 0:
                # A duplicated intermediate row must never increase volume.
                events.append({**events[-2], "event_at": (final_at - timedelta(hours=1)).isoformat()})

    return pd.DataFrame.from_records(events)


def analyse(events: pd.DataFrame) -> dict[str, object]:
    """Deduplicate shipments, then calculate rate, stage, unit and cluster views."""
    required = {"shipment_id", "month", "event_at", "unit", "cluster", "stage", "lost", "value", "age_days"}
    missing = required - set(events.columns)
    if missing:
        raise ValueError(f"Colunas ausentes: {', '.join(sorted(missing))}")

    latest = events.sort_values("event_at").drop_duplicates("shipment_id", keep="last").copy()
    latest["lost"] = latest["lost"].astype(bool)
    months: dict[str, dict[str, object]] = {}

    for month, frame in latest.groupby("month", sort=True):
        volume = len(frame)
        losses = int(frame["lost"].sum())
        threshold = float(frame["value"].quantile(0.90))
        high_value = frame["value"] >= threshold
        unit_rows = (
            frame.groupby(["cluster", "unit"], sort=True)
            .agg(volume=("shipment_id", "size"), losses=("lost", "sum"))
            .reset_index()
        )
        unit_rows["rate"] = unit_rows["losses"] / unit_rows["volume"] * 100
        unit_rows = unit_rows.sort_values(["cluster", "rate", "losses"], ascending=[True, False, False])
        unit_rows["rank"] = unit_rows.groupby("cluster").cumcount() + 1

        cluster_rows = (
            frame.groupby("cluster", sort=True)
            .agg(volume=("shipment_id", "size"), losses=("lost", "sum"))
            .reset_index()
        )
        stage_losses = frame.loc[frame["lost"]].groupby("stage").size().to_dict()
        month_value: dict[str, object] = {
            "volume": volume,
            "losses": losses,
            "rate": round(losses / volume * 100, 3),
            "stages": [{"name": stage, "losses": int(stage_losses.get(stage, 0))} for stage in STAGES],
            "clusters": [
                {"name": row.cluster, "volume": int(row.volume), "losses": int(row.losses), "rate": round(row.losses / row.volume * 100, 3)}
                for row in cluster_rows.itertuples()
            ],
            "units": [
                {"name": row.unit, "cluster": row.cluster, "volume": int(row.volume), "losses": int(row.losses), "rate": round(row.rate, 3), "rank": int(row.rank)}
                for row in unit_rows.itertuples()
            ],
            "high_value_items": int(high_value.sum()),
            "high_value_aged": int((high_value & (frame["age_days"] > 2)).sum()),
            "high_value_rule": "Percentil 90 do valor no mês (somente nesta amostra)",
        }

        if month == "2026-12":
            month_value["observed_days"] = 16
            month_value["days_in_month"] = 31
            month_value["forecast_losses"] = round(losses / 16 * 31)
        months[str(month)] = month_value

    return {
        "meta": {
            "dataset": "100% sintético e reproduzível",
            "snapshot": "2026-12-16",
            "raw_events": len(events),
            "distinct_shipments": len(latest),
            "events_collapsed": len(events) - len(latest),
            "method": "Último evento por shipment_id; taxa = perdas / volume; projeção linear ilustrativa",
        },
        "months": months,
    }


def validate(result: dict[str, object]) -> None:
    """Check cross-view consistency; this catches double counting or bad joins."""
    meta = result["meta"]
    assert meta["raw_events"] >= meta["distinct_shipments"] > 0
    assert meta["events_collapsed"] == meta["raw_events"] - meta["distinct_shipments"]
    for month, item in result["months"].items():
        assert sum(stage["losses"] for stage in item["stages"]) == item["losses"], month
        assert sum(unit["volume"] for unit in item["units"]) == item["volume"], month
        assert sum(unit["losses"] for unit in item["units"]) == item["losses"], month
        assert sum(cluster["volume"] for cluster in item["clusters"]) == item["volume"], month
        assert sum(cluster["losses"] for cluster in item["clusters"]) == item["losses"], month
        assert all(0 <= unit["rate"] <= 100 for unit in item["units"])


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--check", action="store_true", help="Validate the measures and the generated file")
    args = parser.parse_args()
    result = analyse(synthetic_events())
    validate(result)
    serialized = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.check:
        if args.output.exists() and args.output.read_text(encoding="utf-8") != serialized:
            raise SystemExit("O arquivo publicado está desatualizado. Execute sem --check para regenerar.")
        print("OK: deduplicação, totais, rankings e JSON consistentes")
        return
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(serialized, encoding="utf-8")
    print(f"Gerado: {args.output} ({result['meta']['distinct_shipments']} remessas fictícias)")


if __name__ == "__main__":
    main()
