import { contentRoots, loadContent } from "./load";
import { checkRules } from "./rules";

function arg(name: string): string | undefined {
  const a = process.argv.find((x) => x === `--${name}` || x.startsWith(`--${name}=`));
  if (!a) return undefined;
  return a.includes("=") ? a.split("=")[1] : "all";
}

const { bundle, problems } = loadContent(contentRoots(arg("fixtures")));
const { errors, warnings } = checkRules(bundle, { strict: process.argv.includes("--strict") });
const all = [...problems, ...errors];
for (const w of warnings) console.warn(`warning  ${w.file}: ${w.message}`);
for (const e of all) console.error(`error    ${e.file}: ${e.message}`);
if (all.length) {
  console.error(`\ncontent:validate failed with ${all.length} error(s).`);
  process.exit(1);
}
console.log(
  `content:validate passed (${bundle.services.length} services, ${bundle.projects.length} projects, ${bundle.articles.length} articles, ${bundle.media.length} media; ${warnings.length} launch warning(s)).`,
);
