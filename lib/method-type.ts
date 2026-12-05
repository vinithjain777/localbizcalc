export type Method = {
  equations: [string, string][];
  variables: [string, string][];
  interpretation: string;
  referenceTitle: string;
  referenceHeaders: [string, string];
  referenceRows: [string, string][];
  mistakes: string[];
  sources: { title: string; url: string }[];
};
