import { wholeUnits, readable } from "./takeoff-math";
import type { Inputs } from "./calculators";

export function fenceTakeoff(input: Inputs) {
  const { runs, gates } = input.rows,
    v = input.values,
    small = input.system === "US" ? 12 : 100;
  const bayLimit = Math.min(+v.spacing, +v.section);
  let posts = 0,
    bays = 0,
    pickets = 0,
    newStarts = 0,
    shared = 0,
    closures = 0,
    east = 0,
    north = 0,
    chainLength = 0,
    chainRuns = 0,
    closed = false;
  const notes: string[] = [];
  if (gates.some((g) => +g.run > runs.length))
    throw Error("Choose an existing run for each gate.");
  runs.forEach((run, index) => {
    const length = +run.length,
      startNew = run.shared === "New end post",
      bearing = (Number(run.bearing ?? 90) * Math.PI) / 180;
    if (startNew) {
      east = 0;
      north = 0;
      chainLength = 0;
      chainRuns = 0;
      closed = false;
      posts++;
      newStarts++;
    } else {
      if (index === 0 || closed)
        throw Error("Run " + (index + 1) + " needs a new starting post.");
      shared++;
    }
    east += length * Math.sin(bearing);
    north += length * Math.cos(bearing);
    chainRuns++;
    chainLength += length;
    const openings = gates
      .filter((g) => +g.run === index + 1)
      .sort((a, b) => +a.at - +b.at);
    const tolerance = Number.EPSILON * length * 8;
    let cursor = 0,
      runBays = 0,
      gateWidth = 0;
    function addSpan(distance: number) {
      if (distance <= tolerance) return;
      const count = wholeUnits(distance / bayLimit);
      runBays += count;
      posts += count;
      if (v.style === "Pickets")
        pickets +=
          count *
          wholeUnits(
            ((distance / count) * small + +v.gap) / (+v.picket + +v.gap),
          );
    }
    for (const g of openings) {
      const end = +g.at + +g.width;
      if (+g.at < cursor - tolerance || end > length + tolerance)
        throw Error(
          "Run " +
            (index + 1) +
            ": gate openings must fit inside the run without overlapping.",
        );
      addSpan(+g.at - cursor);
      posts++;
      gateWidth += +g.width;
      cursor = end;
    }
    addSpan(length - cursor);
    bays += runBays;
    if (run.end === "Close to first post") {
      if (chainRuns < 3 || Math.hypot(east, north) > chainLength * 1e-9)
        throw Error(
          "Run " +
            (index + 1) +
            ": to reuse the first post, enter at least three connected runs whose lengths and bearings return to the starting point.",
        );
      posts--;
      closures++;
      closed = true;
    }
    notes.push(
      "Run " +
        (index + 1) +
        ": " +
        readable(length) +
        " − " +
        readable(gateWidth) +
        " = " +
        readable(length - gateWidth) +
        " " +
        (input.system === "US" ? "ft" : "m") +
        " of infill; " +
        runBays +
        " bays and " +
        openings.length +
        " gate opening(s).",
    );
  });
  return {
    posts,
    bays,
    pickets,
    rails: bays * +v.rails,
    newStarts,
    shared,
    closures,
    notes,
  };
}
