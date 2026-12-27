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
  getPopularCourses,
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
    const query = searchQuery.trim().toLowerCase();
    if (!query) return null;
    const items = audienceCourses
      .filter((course) => [course.title, course.description, course.category]
        .some((value) => String(value).toLowerCase().includes(query)))
      .slice()
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((course) => createShelfItemFromCourse(course, "Search"));
    return { title: "Search", items };
  }, [audienceCourses, searchQuery]);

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
          ) : audienceCourses.length === 0 ? (
            <div className="beta-home-loading">No published books in this audience.</div>
          ) : tab === "Category" && categoryRow ? (
            <HomeCourseShelves row={categoryRow} useCoverImages horizontal />
          ) : searchRow ? (
            <HomeCourseShelves row={searchRow} useCoverImages horizontal />
          ) : (
            <div className="beta-home-shelf-stack">
              {publishedRows.map((row) => (
                <HomeCourseShelves key={row.title} row={row} useCoverImages horizontal />
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="beta-home-slogan-bar" aria-label="Beta library slogan">
        <span className="beta-home-pot beta-home-pot-left" aria-hidden="true" />
        <strong>Be Smarter. Live Better.</strong>
        <span className="beta-home-pot beta-home-pot-right" aria-hidden="true" />
      </footer>
    </main>
  );
}
