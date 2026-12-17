import type { ExtraCalc } from "./types";
import { waterTools } from "./packs/water-tools";
import { tradeCalculators } from "./packs/trade-tools";
import { calcs as siteOrders } from "./packs/site-orders";
import { calcs as finishOrders } from "./packs/finish-orders";
import { calcs as layoutMath } from "./packs/layout-math";
import { gravel, sand, topsoil, mulch, riverRock, landscapeRock, asphalt } from "./landscape";
import { cement, concreteSlab } from "./concrete";
import { pieceCalcs } from "./pieces";
import { measureCalcs } from "./measure";
import * as masonry from "./packs/masonry";
import * as outdoor from "./packs/outdoor";
import * as flooring from "./packs/flooring";
import * as finishing from "./packs/finishing";
import * as framing from "./packs/framing";
import * as roofing from "./packs/roofing";
import * as exterior from "./packs/exterior";
import * as earthworks from "./packs/earthworks";
import * as conversions from "./packs/conversions";
import * as plumbing from "./packs/plumbing";
import * as business from "./packs/business";
import * as businessMore from "./packs/business-more";
import * as electrical from "./packs/electrical";
import * as hvac from "./packs/hvac";
import * as workshopa from "./packs/workshopa";
import * as workshopb from "./packs/workshopb";
import * as searchVolume from "./packs/search-volume";
import * as grassSeed from "./packs/grass-seed";
import * as volumeEstimates from "./packs/volume-estimates";
import * as productionAndWater from "./packs/production-and-water";
import * as stairStringer from "./packs/stair-stringer";
import * as brickAndRebar from "./packs/brick-and-rebar";
import * as steelAndMotion from "./packs/steel-and-motion";
import * as mortarAndFootings from "./packs/mortar-and-footings";
import * as sandAndCompound from "./packs/sand-and-compound";

const packs = [
  masonry,
  outdoor,
  flooring,
  finishing,
  framing,
  roofing,
  exterior,
  earthworks,
  conversions,
  plumbing,
  business,
  businessMore,
  electrical,
  hvac,
  workshopa,
  workshopb,
  searchVolume,
  grassSeed,
  volumeEstimates,
  productionAndWater,
  stairStringer,
  brickAndRebar,
  steelAndMotion,
  mortarAndFootings,
  sandAndCompound,
];
export const extras: ExtraCalc[] = [
  gravel,
  sand,
  topsoil,
  mulch,
  riverRock,
  landscapeRock,
  asphalt,
  concreteSlab,
  cement,
  ...pieceCalcs,
  ...measureCalcs,
  ...packs.flatMap((p) => p.calcs),
  ...siteOrders,
  ...finishOrders,
  ...layoutMath,
  ...waterTools,
  ...tradeCalculators,
];
/** Roadmap ids that were merged into another calculator, by pack. */
export const extraCovers: Record<string, string> = Object.assign(
  {},
  ...packs.map((p) => p.covers),
);
export const extraById: Record<string, ExtraCalc> = Object.fromEntries(
  extras.map((x) => [x.id, x]),
);
