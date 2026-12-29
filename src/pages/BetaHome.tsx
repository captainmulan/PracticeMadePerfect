import { useEffect, useMemo, useState } from "react";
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
import { bookHasCategoryTag, courseMatchesCategoryPath } from "../utils/bookCategories";
import { getCourseProgressKey } from "../utils/courseUtils";
import { getLibraryAudience, saveLibraryAudience, type LibraryAudience } from "../utils/libraryAudience";
import "../styles/beta-home.css";

export default function BetaHome() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [audience, setAudience] = useState<LibraryAudience>(getLibraryAudience);
  const [tab, setTab] = useState<"Search" | "Category">("Search");
  const [categoryPath, setCategoryPath] = useState<string[]>([]);
  const [progressVersion, setProgressVersion] = useState(0);
  const { courses, loaded } = useCourseCatalog({ publishedMode: "published" });

  useEffect(() => {
    const refreshProgress = () => setProgressVersion((version) => version + 1);
    window.addEventListener("focus", refreshProgress);
    window.addEventListener("storage", refreshProgress);
    return () => {
      window.removeEventListener("focus", refreshProgress);
      window.removeEventListener("storage", refreshProgress);
    };
  }, []);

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

    const myanmarBooks = buildShelfRow(
      t("home.myanmarBooks", { defaultValue: "Myanmar Books" }),
      audienceCourses
        .filter((course) =>
          course.language === "MM" ||
          bookHasCategoryTag(course.category, "MM") ||
          bookHasCategoryTag(course.category, "Myanmar") ||
          bookHasCategoryTag(course.category, "Shwe Thway") ||
          bookHasCategoryTag(course.category, "Tootpee"),
        )
        .map((course) => createShelfItemFromCourse(course, t("home.myanmarBooks", { defaultValue: "Myanmar Books" }))),
    );
    const newlyAdded = buildShelfRow(
      t("home.newlyAdded", { defaultValue: "Newly Added" }),
      audienceCourses
        .slice()
        .sort((first, second) => (second.courseIndex ?? 0) - (first.courseIndex ?? 0) || first.title.localeCompare(second.title))
        .map((course) => createShelfItemFromCourse(course, t("home.newlyAdded", { defaultValue: "Newly Added" }))),
    );
    const currentReading = buildShelfRow(
      t("home.currentReading", { defaultValue: "Current Reading" }),
      audienceCourses
        .filter((course) => {
          try {
            return window.localStorage.getItem(getCourseProgressKey(course.id)) !== null;
          } catch {
            return false;
          }
        })
        .map((course) => createShelfItemFromCourse(course, t("home.currentReading", { defaultValue: "Current Reading" }))),
    );

    return [selection, ...categoryRows, myanmarBooks, newlyAdded, currentReading]
      .filter((row) => row.items.length > 0);
  }, [audience, audienceCourses, courses, progressVersion, t]);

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
          navigate("/beta_home", { replace: true });
        }}
        onCategory={() => {
          setTab("Category");
          setCategoryPath([]);
        }}
        selectedAudience={audience}
        onAudienceChange={(nextAudience) => {
          if (nextAudience === audience) return;
          saveLibraryAudience(nextAudience);
          setAudience(nextAudience);
          setTab("Search");
          setCategoryPath([]);
        }}
      />

      <section className="beta-home-shelf-panel" aria-label="Beta library shelf">
        <div className="beta-home-shelf-frame">
          {!loaded ? (
            <div className="beta-home-loading">Loading books...</div>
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
      </footer>
    </main>
  );
}
