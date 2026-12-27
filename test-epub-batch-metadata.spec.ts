import { expect, test } from "@playwright/test";

test("batch EPUB metadata inference respects page limits and fallbacks", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const {
      buildChapterPlans,
      inferEpubAuthorFromPages,
      inferEpubDescriptionFromPages,
      hasMeaningfulEpubPageContent,
      injectPageAnchors,
      supplementChapterPlansWithSpine,
    } =
      await import("/src/utils/epubImport.ts");
    const { resolveEpubLocation } = await import("/src/utils/epubCache.ts");
    const longDescription = Array.from({ length: 60 }, (_, index) => `storyword${index}`).join(" ");
    const paragraph = Array.from({ length: 60 }, (_, index) => `word${index}`).join(" ");
    const proseHtml = `<html><body>${Array.from({ length: 8 }, () => `<p>${paragraph}</p>`).join("")}</body></html>`;
    const oversizedHtml = `<html><body><p>${Array.from({ length: 700 }, (_, index) => `word${index}`).join(" ")}</p></body></html>`;
    const spineSupplement = supplementChapterPlansWithSpine(
      [
        { title: "Chapter A", pages: [{ title: "Chapter A", href: "Text/part-a.xhtml#start" }] },
        { title: "Chapter C", pages: [{ title: "Chapter C", href: "Text/part-c.xhtml#start" }] },
      ],
      [
        { title: "Front matter", href: "Text/front.xhtml" },
        { title: "Part A", href: "Text/part-a.xhtml" },
        { title: "Part B", href: "Text/part-b.xhtml" },
        { title: "Part C", href: "Text/part-c.xhtml" },
      ],
    );
    const chapterOnlyPlans = await buildChapterPlans({
      tocTree: [
        { label: "Chapter One", href: "Text/chapter1.xhtml" },
        { label: "Chapter Two", href: "Text/chapter2.xhtml" },
      ],
      tocFlat: [],
      zip: null,
      opfDir: "",
      spinePages: [
        { title: "Chapter One", href: "Text/chapter1.xhtml" },
        { title: "Chapter Two", href: "Text/chapter2.xhtml" },
      ],
      bookTitle: "Test Book",
    });
    return {
      spineSupplement: spineSupplement.map((chapter) => ({
        title: chapter.title,
        href: chapter.pages[0]?.href,
      })),
      paragraphPageAnchors: (injectPageAnchors(proseHtml).match(/id="pmp-p\d+"/g) ?? []).length,
      oversizedPageAnchors: (injectPageAnchors(oversizedHtml).match(/id="pmp-p\d+"/g) ?? []).length,
      blankPageHasContent: hasMeaningfulEpubPageContent(" \n ", false),
      imagePageHasContent: hasMeaningfulEpubPageContent("", true),
      resolvedShortLocation: resolveEpubLocation("Section0001.xhtml#pmp-p2", [
        "Text/Title.xhtml",
        "Text/Section0001.xhtml",
      ]),
      unchangedLocation: resolveEpubLocation("Text/Title.xhtml#pmp-p2", [
        "Text/Title.xhtml",
        "Text/Section0001.xhtml",
      ]),
      ambiguousLocation: resolveEpubLocation("Section0001.xhtml#pmp-p2", [
        "Text/Section0001.xhtml",
        "Other/Section0001.xhtml",
      ]),
      authorFromSecondPage: inferEpubAuthorFromPages([
        ["A story begins."],
        ["Author: Jane Austen"],
        ["Author: Must Not Be Read"],
      ]),
      authorFallback: inferEpubAuthorFromPages([
        ["A story begins."],
        ["The second page has no byline."],
        ["By Later Author"],
      ]),
      description: inferEpubDescriptionFromPages([
        ["Copyright and all rights reserved."],
        [longDescription],
        ["Later page description must not replace the first relevant description."],
      ]),
      descriptionFallback: inferEpubDescriptionFromPages([
        ["Contents"],
        ["Copyright © publisher"],
        ["Short text only."],
        [""],
        [longDescription],
      ]),
      chapterOnlyPlans: chapterOnlyPlans.map((chapter) => ({
        title: chapter.title,
        pages: chapter.pages.map((page) => page.href),
      })),
    };
  });

  expect(result.authorFromSecondPage).toBe("Jane Austen");
  expect(result.spineSupplement).toEqual([
    { title: "Front matter", href: "Text/front.xhtml" },
    { title: "Chapter A", href: "Text/part-a.xhtml#start" },
    { title: "Part B", href: "Text/part-b.xhtml" },
    { title: "Chapter C", href: "Text/part-c.xhtml#start" },
  ]);
  expect(result.paragraphPageAnchors).toBe(2);
  expect(result.oversizedPageAnchors).toBe(2);
  expect(result.blankPageHasContent).toBe(false);
  expect(result.imagePageHasContent).toBe(true);
  expect(result.resolvedShortLocation).toBe("Text/Section0001.xhtml#pmp-p2");
  expect(result.unchangedLocation).toBe("Text/Title.xhtml#pmp-p2");
  expect(result.ambiguousLocation).toBe("Section0001.xhtml#pmp-p2");
  expect(result.authorFallback).toBe("UNKNOWN");
  expect(result.description).toMatch(/\.\.\.$/);
  expect(result.description.length).toBeLessThanOrEqual(283);
  expect(result.description).not.toContain("Later page description");
  expect(result.descriptionFallback).toBe("");
  expect(result.chapterOnlyPlans).toEqual([
    { title: "Chapter One", pages: ["Text/chapter1.xhtml"] },
    { title: "Chapter Two", pages: ["Text/chapter2.xhtml"] },
  ]);
});
