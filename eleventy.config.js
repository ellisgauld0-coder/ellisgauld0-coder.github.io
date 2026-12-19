// Eleventy settings. You normally don't need to touch this file.
import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  // Fixes links when the site lives in a sub-folder (e.g. username.github.io/my-website/)
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Posts and projects marked "draft: true" aren't built at all, so they can't be found online
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft) return false;
  });

  // Copy CSS and images straight into the finished site
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/js");

  // Turns a date into "18 December 2026"
  eleventyConfig.addFilter("readableDate", (date) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    })
  );
  // Turns a date into "2026-12-18" (for <time> tags)
  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));
  // A new version tag on every build, so browsers always load the latest CSS/JS
  const buildVersion = Date.now().toString(36);
  eleventyConfig.addGlobalData("buildVersion", buildVersion);
  // The current year, for the footer
  eleventyConfig.addGlobalData("year", () => new Date().getFullYear());
  // Rough reading time for a post: "3 min read" (about 220 words a minute)
  eleventyConfig.addFilter("readingTime", (html) => {
    const words = String(html || "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
    return `${Math.max(1, Math.round(words / 220))} min read`;
  });
  // First n items of a list
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));

  // Blog posts, newest first (any file in src/blog/ except the blog index)
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/*.md").filter((p) => !p.data.draft).reverse()
  );
  // Projects, ordered by the "order" number in each file (lowest first)
  eleventyConfig.addCollection("projects", (api) =>
    api.getFilteredByGlob("src/projects/*.md")
      .filter((p) => !p.data.draft)
      .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99))
  );

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
