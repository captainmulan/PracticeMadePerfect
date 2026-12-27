import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LibraryTopBar from "../components/LibraryTopBar";
import HomeCourseShelves from "../components/HomeCourseShelves";
import { useCourseCatalog } from "../utils/useCourseCatalog";
import {
  buildShelfRow,
  createShelfItemFromCourse,
  getCategoryBrowseRow,
  getCategoryPickerRow,
  getHomeCategoryBookRow,
  getHomeCourseShelfRows,
  type CourseShelfRow,
} from "../utils/courseShelf";
import { courseMatchesCategoryPath } from "../utils/bookCategories";
import { getLibraryAudience, saveLibraryAudience, type LibraryAudience } from "../utils/libraryAudience";
import "../styles/beta-home.css";

export default function BetaHome() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [audience, setAudience] = useState<LibraryAudience>(getLibraryAudience);
  const [tab, setTab] = useState<"Search" | "Category">("Search");
  const [categoryPath, setCategoryPath] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { courses, loaded } = useCourseCatalog({ publishedMode: "published" });

  const audienceCourses = useMemo(() => {
    if (audience === "Kid") {
      return courses.filter((course) => courseMatchesCategoryPath(course, ["Kid"]));
    }
    return courses.filter((course) => courseMatchesCategoryPath(course, ["Other"]));
  }, [audience, courses]);

  const publishedRows = useMemo<CourseShelfRow[]>(() => {
    const defaultSelection = getHomeCourseShelfRows(courses)[0];
    const selection = defaultSelection
      ? { ...defaultSelection, title: t("home.selection", { defaultValue: "Selection" }) }
      : buildShelfRow(t("home.selection", { defaultValue: "Selection" }), []);

    const categoryRows = audience === "Kid"
      ? [
          getHomeCategoryBookRow(audienceCourses, "JuniorNovel", ["Kid", "JuniorNovel"], true, t("home.juniorNovel", { defaultValue: "Junior Novel" })),
          getHomeCategoryBookRow(audienceCourses, "Comic", undefined, false, t("home.comic", { defaultValue: "Comic" })),
          getHomeCategoryBookRow(audienceCourses, "Interactive", undefined, false, t("home.interactive", { defaultValue: "Interactive" })),
          getHomeCategoryBookRow(audienceCourses, "Science", undefined, false, t("home.science", { defaultValue: "Science" })),
          getHomeCategoryBookRow(audienceCourses, "Short Stories", undefined, false, t("home.shortStories", { defaultValue: "Short Stories" })),
          getHomeCategoryBookRow(audienceCourses, "Biography", undefined, false, t("home.biography", { defaultValue: "Biography" })),
        ]
      : [
          getHomeCategoryBookRow(audienceCourses, "Personal Growth", ["Other", "Personal Growth"], false, t("home.personalGrowth", { defaultValue: "Personal Growth" })),
          getHomeCategoryBookRow(audienceCourses, "Novel", ["Other", "Novel"], true, t("home.novel", { defaultValue: "Novel" })),
          getHomeCategoryBookRow(audienceCourses, "IT", undefined, false, t("home.it", { defaultValue: "IT" })),
          getHomeCategoryBookRow(audienceCourses, "Biography", undefined, false, t("home.biography", { defaultValue: "Biography" })),
          getHomeCategoryBookRow(audienceCourses, "Fiction", undefined, false, t("home.fiction", { defaultValue: "Fiction" })),
          getHomeCategoryBookRow(audienceCourses, "Short Stories", undefined, false, t("home.shortStories", { defaultValue: "Short Stories" })),
          getHomeCategoryBookRow(audienceCourses, "Language", undefined, false, t("home.language", { defaultValue: "Language" })),
        ];

    return [selection, ...categoryRows].filter((row) => row.items.length > 0);
  }, [audience, audienceCourses, t]);

  const searchRow = useMemo<CourseShelfRow | null>(() => {
    const queries = searchQuery
      .split(/[,;]+/)
      .map((query) => query.trim().toLowerCase())
      .filter(Boolean);
    if (!queries.length) return null;
    const items = courses
      .filter((course) => {
        const searchableText = [course.title, course.description, course.category, course.authorName]
          .map((value) => String(value).toLowerCase());
        return queries.some((query) => searchableText.some((value) => value.includes(query)));
      })
      .slice()
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((course) => createShelfItemFromCourse(course, "Search"));
    return { title: "Search", items };
  }, [courses, searchQuery]);

  const categoryRow = tab === "Category"
    ? categoryPath.length === 0
      ? getCategoryPickerRow(audienceCourses)
      : getCategoryBrowseRow(audienceCourses, categoryPath)
    : null;

  return (
    <main className="beta-home-page">
      <LibraryTopBar
        showHomeMenu
        onHome={() => {
          setTab("Search");
          setCategoryPath([]);
          setSearchQuery("");
          navigate("/beta_home", { replace: true });
        }}
        onCategory={() => {
          setTab("Category");
          setCategoryPath([]);
          setSearchQuery("");
        }}
        selectedAudience={audience}
        onAudienceChange={(nextAudience) => {
          if (nextAudience === audience) return;
          saveLibraryAudience(nextAudience);
          setAudience(nextAudience);
          setTab("Search");
          setCategoryPath([]);
          setSearchQuery("");
        }}
      />

      <section className="beta-home-shelf-panel" aria-label="Beta library shelf">
        <div className="beta-home-shelf-frame">
          <div className="beta-home-search">
            <input
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setTab("Search");
              }}
              placeholder={t("nav.search", { defaultValue: "Search" })}
              aria-label={t("nav.search", { defaultValue: "Search" })}
            />
          </div>

          {!loaded ? (
            <div className="beta-home-loading">Loading books...</div>
          ) : searchQuery.trim() ? (
            searchRow?.items.length ? (
              <HomeCourseShelves row={searchRow} useCoverImages horizontal />
            ) : (
              <div className="beta-home-loading">No published books match this search.</div>
            )
          ) : audienceCourses.length === 0 ? (
            <div className="beta-home-loading">No published books in this audience.</div>
          ) : tab === "Category" && categoryRow ? (
            <HomeCourseShelves row={categoryRow} useCoverImages horizontal />
          ) : (
            <div className="beta-home-shelf-stack">
              {publishedRows.map((row) => (
                <HomeCourseShelves key={row.title} row={row} useCoverImages horizontal />
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="beta-home-slogan-bar" aria-label={t("home.betaSlogan")}>
        <strong>{t("home.betaSlogan")}</strong>
        <svg className="beta-home-plant" viewBox="0 0 56 54" aria-hidden="true" focusable="false">
          <path d="M27 38c-1-13-8-18-17-21 1 9 6 17 17 21Zm2-9c1-12 8-18 18-21-1 10-7 18-18 21Z" fill="#89a86c" />
          <path d="M28 40c0-10-2-19-9-26m9 21c2-9 7-16 14-22" fill="none" stroke="#54704a" strokeWidth="2" strokeLinecap="round" />
          <path d="M14 37h28l-3 14H17l-3-14Z" fill="#b86f4d" />
          <path d="M12 35h32v5H12z" rx="2" fill="#d18a63" />
          <path d="M18 45h20" stroke="#e4a27b" strokeWidth="1.5" strokeLinecap="round" opacity=".8" />
        </svg>
      </footer>
    </main>
  );
}
