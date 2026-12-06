import { tools, activeCategories } from "./registry";
import { articles, guideSlugs } from "./articles";
import { industries } from "./industries";
export const isGuide = (s: string) => guideSlugs.some((g) => g === s);
export const articlePath = (s: string) =>
  (isGuide(s) ? "/resources/" : "/") + s;
export const paths = [
  "/",
  ...Object.keys(activeCategories).map((k) => "/" + k + "/"),
  "/tools/",
  "/resources/",
  "/industries/",
  ...Object.keys(industries).map((key) => "/industries/" + key + "/"),
  ...tools.map((t) => t.path + "/"),
  ...Object.keys(articles).map((k) => articlePath(k) + "/"),
];
