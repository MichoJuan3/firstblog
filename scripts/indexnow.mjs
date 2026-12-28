import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { slug as githubSlug } from "github-slugger";
import { load } from "js-yaml";

const site = "https://techwemate.com";
const blogDir = "src/content/blog/";

const base = process.env.BEFORE_SHA || process.argv[2];
const head = process.env.GITHUB_SHA || process.argv[3] || "HEAD";

const urls = new Set();

function git(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  });
}

function generateSlug(path) {
  return path
    .slice(blogDir.length)
    .replace(/\.(md|mdx)$/i, "")
    .split("/")
    .map((segment) => githubSlug(segment))
    .join("/")
    .replace(/\/index$/, "");
}

function getSlug(path, content) {
  const frontmatter = content.match(
    /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/
  );

  if (!frontmatter) {
    throw new Error(`Invalid frontmatter: ${path}`);
  }

  const data = load(frontmatter[1]) || {};

  return data.slug || generateSlug(path);
}

if (base && !/^0+$/.test(base)) {
  const files = git([
    "diff",
    "--name-only",
    "-z",
    "--no-renames",
    base,
    head,
    "--",
    blogDir,
  ]).split("\0");

  for (const path of files) {
    if (!/\.(md|mdx)$/i.test(path)) continue;

    for (const revision of [base, head]) {
      const object = `${revision}:${path}`;

      try {
        git(["cat-file", "-e", object]);
      } catch {
        continue;
      }

      const content = git(["show", object]);
      const slug = getSlug(path, content);

      const url = `${site}/blog/${encodeURI(slug)}/`;

      urls.add(url);
    }
  }
  const resources = {"src/pages/business-calculators.astro":"/business-calculators/","src/pages/publishing-quality-case-study.astro":"/publishing-quality-case-study/","src/pages/author/jean-paul-michel.astro":"/author/jean-paul-michel/","src/pages/about.astro":"/about/","src/pages/editorial-policy.astro":"/editorial-policy/","src/pages/contact.astro":"/contact/","src/pages/best-affiliate-programs.astro":"/best-affiliate-programs/","src/pages/digital-finance.astro":"/digital-finance/","src/pages/fr/finance-digitale.astro":"/fr/finance-digitale/"};
  const changed = git(["diff","--name-only",base,head,"--",...Object.keys(resources)]).trim().split("\n");
  for (const path of changed) if (Object.hasOwn(resources,path)) urls.add(site+resources[path]);
} else {
  console.log("No previous commit available.");
}

const result = [...urls].sort();

writeFileSync(
  "indexnow-urls.json",
  JSON.stringify(result, null, 2)
);

console.log(`Detected ${result.length} URLs`);

for (const url of result) {
  console.log(url);
}