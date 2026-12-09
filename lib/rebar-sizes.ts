// Nominal US weights and diameters from Re-Steel's ASTM reinforcing bar table.
export const rebarSizes = [
  ["#3", 0.375, 0.376],
  ["#4", 0.500, 0.668],
  ["#5", 0.625, 1.043],
  ["#6", 0.750, 1.502],
  ["#7", 0.875, 2.044],
  ["#8", 1.000, 2.670],
  ["#9", 1.128, 3.400],
  ["#10", 1.270, 4.303],
  ["#11", 1.410, 5.313],
  ["#14", 1.693, 7.650],
  ["#18", 2.257, 13.600],
] as const;

export const rebarSource = {
  title: "Re-Steel Supply Company nominal reinforcing bar dimensions",
  url: "https://www.resteel.com/resources/conversion-table/",
};
