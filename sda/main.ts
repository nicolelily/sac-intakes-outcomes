import { SimpleDB } from "@nshiab/simple-data-analysis";
import { arrow, dot, plot, text } from "@observablehq/plot";

const sdb = new SimpleDB({ cacheVerbose: true });

const sac = sdb.newTable("sac");


await sac.loadData('sda/data/cleaned_data.csv');
await sac.removeColumns(['column00']);
await sac.cleanColumnNames();

await sac.addColumn("totalIntakes", "integer", "intakeSurrender + intakeStray + intakeTransfer + intakeOwnerEuthanasia + intakeOther")
await sac.addColumn("totalEuthanasias", "integer", "otherOwnerEuthanasia + otherShelterEuthanasia")
await sac.addColumn("euthanasiaRate", "float", "totalEuthanasias / totalIntakes")
await sac.addColumn("adoptionRate", "float", "liveAdoption / totalIntakes")
await sac.round(["euthanasiaRate", "adoptionRate"], { decimals: 4, method: "round" });

const geo = sdb.newTable("geo");
await geo.loadData('sda/data/geo.csv');
await geo.cleanColumnNames();
await geo.points("latitude", "longitude", "geom");


await sac.join(geo);
await sac.logTable();

await sac.writeData('sda/data/processed_data.csv');

await sac.convert({ year: "string" });
await sac.sort({ year: "asc", state: "asc" });

await sac.writeChart(
  (data) => {
    const byState = {};
    for (const d of data) {
      (byState[d.state] ??= []).push(d);
    }
    const pairs = [];
    for (const rows of Object.values(byState)) {
      rows.sort((a, b) => a.year.localeCompare(b.year));
      for (let i = 0; i < rows.length - 1; i++) {
        pairs.push({
          x1: rows[i].adoptionRate,
          y1: rows[i].euthanasiaRate,
          x2: rows[i + 1].adoptionRate,
          y2: rows[i + 1].euthanasiaRate,
          region: rows[i].region,
        });
      }
    }
    return plot({
      facet: { data, x: "region" },
      fx: { label: null },
      color: { domain: ["2021", "2022", "2023"], range: ["#0E4245", "#74CFC5", "#D4A9E5"], legend: true },
      x: { label: "Adoption rate", tickFormat: ".0%", grid: true, domain: [0.25, 1.0] },
      y: { label: "Euthanasia rate", tickFormat: ".0%", grid: true, domain: [0, 0.30] },
      style: { "--plot-grid-stroke": "#e0e0e0" },
      width: 1200,
      height: 600,
      marks: [
        arrow(pairs, {
          x1: "x1",
          y1: "y1",
          x2: "x2",
          y2: "y2",
          fx: "region",
          stroke: "#888",
          strokeWidth: 1,
        }),
        dot(data, {
          x: "adoptionRate",
          y: "euthanasiaRate",
          fx: "region",
          fill: "year",
          z: "state",
          r: 4,
          opacity: 0.85,
        }),
        text(data, {
          filter: (d) => d.year === "2023",
          x: "adoptionRate",
          y: "euthanasiaRate",
          fx: "region",
          text: "state",
          fontSize: 8,
          dx: 8,
        }),
      ],
    });
  },
  "sda/output/adoption-euthanasia-by-region.png",
);
await sdb.done();
