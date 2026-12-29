import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { readShelfReturn, saveShelfReturn, type ShelfReturnState } from "../utils/shelfReturn";
import HomeCourseShelves from "../components/HomeCourseShelves";
import AuthorShelfRow from "../components/AuthorShelfRow";
import HomeLoginPanel from "../components/HomeLoginPanel";
import HomeSpaceDecor from "../components/HomeSpaceDecor";
import LibraryTopBar from "../components/LibraryTopBar";
import ExchangeRatePanel from "../components/ExchangeRatePanel";
import { getHomePageData } from "../utils/contentStore";
import { useCourseCatalog } from "../utils/useCourseCatalog";
import {
  createShelfItemFromCourse,
  getAuthorShelfRow,
  getCategoryBrowseRow,
  getCategoryPickerRow,
  getCourseShelfRowForAuthor,
  buildShelfRow,
  getHomeCategoryBookRow,
  getHomeCourseShelfRows,
  getPopularCourses,
  getUnpublishedBooksRow,
  type CourseShelfRow,
} from "../utils/courseShelf";
import { AUTHOR_SHELF_ID, bookHasCategoryTag, courseMatchesCategoryPath, formatCategoryLabel } from "../utils/bookCategories";
import { canonicalAuthorName } from "../utils/authorName";
import { getCourseProgressKey } from "../utils/courseUtils";
import { loadShelfItemSettings } from "../utils/shelfItemIndexes";
import { useAnnouncements } from "../utils/useAnnouncements";
import { getLibraryAudience, saveLibraryAudience, type LibraryAudience } from "../utils/libraryAudience";
import "../styles/home-test-showcase.css";

type HomeShelfTab = "Search" | "Category" | "Login";
function filterCoursesByQuery(courses: ReturnType<typeof useCourseCatalog>["courses"], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return courses;
  return courses.filter((course) =>
    [course.title, course.description, course.category].some((value) =>
      String(value).toLowerCase().includes(normalized)
    )
  );
}

function hasSavedProgress(courseId: string): boolean {
  try {
    return window.localStorage.getItem(getCourseProgressKey(courseId)) !== null;
  } catch {
    return false;
  }
}

type HomeProps = {
  showUnpublishedOnly?: boolean;
};

function getInitialShelfState(): ShelfReturnState {
  if (typeof window === "undefined") {
    return { tab: "Search", categoryPath: [], selectedAuthorName: null, searchQuery: "" };
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get("view") === "category") return { tab: "Category", categoryPath: [], selectedAuthorName: null, searchQuery: "" };
  if (params.get("view") === "login") return { tab: "Login", categoryPath: [], selectedAuthorName: null, searchQuery: "" };
  if (params.get("restoreShelf") !== "1") return { tab: "Search", categoryPath: [], selectedAuthorName: null, searchQuery: "" };
  return readShelfReturn() ?? { tab: "Category", categoryPath: [], selectedAuthorName: null, searchQuery: "" };
}

export default function Home({ showUnpublishedOnly = false }: HomeProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage;
  const navigate = useNavigate();
  const location = useLocation();
  const initialShelf = getInitialShelfState();
  const [dismissedAnnouncementId, setDismissedAnnouncementId] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<HomeShelfTab>(initialShelf.tab as HomeShelfTab);
  const [categoryPath, setCategoryPath] = useState<string[]>(initialShelf.categoryPath);
  const [selectedAuthorName, setSelectedAuthorName] = useState<string | null>(initialShelf.selectedAuthorName);
  const [searchQuery, setSearchQuery] = useState(initialShelf.searchQuery);
  const [selectedAudience, setSelectedAudience] = useState<LibraryAudience>(getLibraryAudience);
  const [shelfReady, setShelfReady] = useState(false);
  const [shelfSettingsVersion, setShelfSettingsVersion] = useState(0);
  const [shelfTransitioning, setShelfTransitioning] = useState(() => {
    return new URLSearchParams(window.location.search).get("homeLoading") === "1"
      || window.history.state?.usr?.homeLoading === true;
  });
  const data = getHomePageData();
  const style = data.style;
  const { announcements } = useAnnouncements();
  const featuredAnnouncement = announcements.find((announcement) => announcement.id !== dismissedAnnouncementId);
  const { courses, loaded: coursesLoaded } = useCourseCatalog({
    publishedMode: showUnpublishedOnly ? "unpublished" : "published",
  });
  useEffect(() => {
    const refreshShelfSettings = () => {
      void loadShelfItemSettings().then(() => setShelfSettingsVersion((version) => version + 1));
    };
    refreshShelfSettings();
    window.addEventListener("focus", refreshShelfSettings);
    return () => window.removeEventListener("focus", refreshShelfSettings);
  }, []);
  const rows = useMemo(
    () => (showUnpublishedOnly ? [getUnpublishedBooksRow(courses)] : getHomeCourseShelfRows(courses)),
    [courses, locale, showUnpublishedOnly]
  );
  const kidCourses = useMemo(
    () => courses.filter((course) => courseMatchesCategoryPath(course, ["Kid"])),
    [courses],
  );
  const homeRows = useMemo(() => {
    if (showUnpublishedOnly) return [];
    const audienceCourses = selectedAudience === "Kid"
      ? kidCourses
      : courses.filter((course) => courseMatchesCategoryPath(course, ["Other"]));
    const popularCourses = getPopularCourses(courses);
    const selection = buildShelfRow(
      t("home.selection"),
      popularCourses.map((course) => createShelfItemFromCourse(course, t("home.selection"))),
    );
    const categoryRows = selectedAudience === "Kid"
      ? [
          getHomeCategoryBookRow(audienceCourses, "JuniorNovel", ["Kid", "JuniorNovel"], true, t("home.juniorNovel")),
          getHomeCategoryBookRow(audienceCourses, "Comic", undefined, false, t("home.comic")),
          getHomeCategoryBookRow(audienceCourses, "Interactive", undefined, false, t("home.interactive")),
          getHomeCategoryBookRow(audienceCourses, "Science", undefined, false, t("home.science")),
          getHomeCategoryBookRow(audienceCourses, "Short Stories", undefined, false, t("home.shortStories")),
          getHomeCategoryBookRow(audienceCourses, "Biography", undefined, false, t("home.biography")),
        ]
      : [
          getHomeCategoryBookRow(audienceCourses, "Personal Growth", ["Other", "Personal Growth"], false, t("home.personalGrowth")),
          getHomeCategoryBookRow(audienceCourses, "Novel", ["Other", "Novel"], true, t("home.novel")),
          getHomeCategoryBookRow(audienceCourses, "IT", undefined, false, t("home.it")),
          getHomeCategoryBookRow(audienceCourses, "Biography", undefined, false, t("home.biography")),
          getHomeCategoryBookRow(audienceCourses, "Fiction", undefined, false, t("home.fiction")),
          getHomeCategoryBookRow(audienceCourses, "Short Stories", undefined, false, t("home.shortStories")),
          getHomeCategoryBookRow(audienceCourses, "Language", undefined, false, t("home.language")),
        ];
    const myanmarBooks = buildShelfRow(
      t("home.myanmarBooks"),
      audienceCourses
        .filter((course) =>
        course.language === "MM" ||
        bookHasCategoryTag(course.category, "MM") ||
        bookHasCategoryTag(course.category, "Myanmar") ||
        bookHasCategoryTag(course.category, "Shwe Thway") ||
        bookHasCategoryTag(course.category, "Tootpee"),
        )
        .map((course) => createShelfItemFromCourse(course, t("home.myanmarBooks"))),
    );
    const newlyAdded = buildShelfRow(
      t("home.newlyAdded"),
      audienceCourses
        .slice()
        .sort((a, b) => (b.courseIndex ?? 0) - (a.courseIndex ?? 0) || a.title.localeCompare(b.title))
        .map((course) => createShelfItemFromCourse(course, t("home.newlyAdded"))),
    );
    const currentReading = buildShelfRow(
      t("home.currentReading"),
      audienceCourses
        .filter((course) => hasSavedProgress(course.id))
        .map((course) => createShelfItemFromCourse(course, t("home.currentReading"))),
    );
    return [
      selection,
      ...categoryRows,
      myanmarBooks,
      newlyAdded,
      currentReading,
    ];
  }, [courses, kidCourses, rows, selectedAudience, shelfSettingsVersion, showUnpublishedOnly, t]);
  const authorGroups = useMemo(() => {
    const groups = new Map<string, { authorName: string; authorPicture?: string }>();
    for (const course of courses) {
      const authorName = canonicalAuthorName(course.authorName);
      if (!groups.has(authorName)) {
        groups.set(authorName, { authorName, authorPicture: course.authorPicture });
      }
    }
    return [...groups.values()].sort((a, b) => {
      if (a.authorName === "Unknown" && b.authorName !== "Unknown") return 1;
      if (b.authorName === "Unknown" && a.authorName !== "Unknown") return -1;
      return a.authorName.localeCompare(b.authorName, undefined, { sensitivity: "base" });
    });
  }, [courses]);
  const isSearching = selectedTab === "Search" && searchQuery.trim().length > 0;
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const restore = params.get("restoreShelf") === "1";
    const homeLoading = params.get("homeLoading") === "1";
    if (restore && !coursesLoaded) return;

    if (restore) {
      const saved = readShelfReturn();
      if (saved?.tab === "Search") {
        setSelectedTab("Search");
        setCategoryPath([]);
        setSelectedAuthorName(null);
        setSearchQuery(saved.searchQuery);
      } else if (saved) {
        setSelectedTab((saved.tab as HomeShelfTab) || "Category");
        setCategoryPath(saved.categoryPath);
        setSelectedAuthorName(saved.selectedAuthorName);
        setSearchQuery("");
      } else {
        setSelectedTab("Category");
      }
      navigate(location.pathname, { replace: true });
    }
    if (homeLoading) {
      navigate(location.pathname, { replace: true });
    }
    if (window.history.state?.usr?.homeLoading === true) {
      navigate(location.pathname, { replace: true, state: null });
    }
    setShelfReady(true);
  }, [coursesLoaded, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (!coursesLoaded || selectedTab !== "Category") return;
    if (categoryPath.length === 0) return;
    if (categoryPath[0] === AUTHOR_SHELF_ID) return;
    const row = getCategoryBrowseRow(courses, categoryPath);
    if (row.items.length > 0) return;
    setCategoryPath((path) => path.slice(0, -1));
  }, [categoryPath, courses, coursesLoaded, selectedTab]);

  useEffect(() => {
    if (!shelfTransitioning) return;
    const timeoutId = window.setTimeout(() => setShelfTransitioning(false), 260);
    return () => window.clearTimeout(timeoutId);
  }, [shelfTransitioning]);

  useEffect(() => {
    if (!shelfReady) return;
    if (new URLSearchParams(location.search).get("restoreShelf") === "1") return;
    if (showUnpublishedOnly) return;
    if (selectedTab === "Login") return;
    saveShelfReturn({
      tab: selectedTab,
      source: "home",
      categoryPath,
      selectedAuthorName,
      searchQuery,
    });
  }, [categoryPath, location.search, searchQuery, selectedAuthorName, selectedTab, shelfReady, showUnpublishedOnly]);

  const selectedRow: CourseShelfRow | undefined = useMemo(() => {
    if (selectedTab === "Login") {
      return undefined;
    }
    if (showUnpublishedOnly) {
      if (isSearching) {
        const searchItems = filterCoursesByQuery(courses, searchQuery)
          .slice()
          .sort((a, b) => a.title.localeCompare(b.title))
          .map((course) => createShelfItemFromCourse(course, "Unpublished Books"));
        return { title: "Unpublished Books", items: searchItems };
      }
      return rows[0];
    }
    if (selectedTab === "Category") {
      if (categoryPath.length === 0) {
        return getCategoryPickerRow(courses);
      }
      if (categoryPath[0] === AUTHOR_SHELF_ID) {
        if (selectedAuthorName) {
          return getCourseShelfRowForAuthor(courses, selectedAuthorName);
        }
        return getAuthorShelfRow(authorGroups);
      }
      return getCategoryBrowseRow(courses, categoryPath);
    }
    if (isSearching) {
      const searchItems = filterCoursesByQuery(courses, searchQuery)
        .slice()
        .sort((a, b) => a.title.localeCompare(b.title))
        .map((course) => createShelfItemFromCourse(course, "Selection"));
      return { title: "Selection", items: searchItems };
    }
    return rows.find((row) => row.title === "Selection") || rows[0];
  }, [authorGroups, categoryPath, courses, isSearching, locale, rows, searchQuery, selectedAuthorName, selectedTab, shelfSettingsVersion, showUnpublishedOnly]);
  return (
    <div className="page-content page-home page-home-showcase">
      {!coursesLoaded || !shelfReady || shelfTransitioning ? (
        <div className="home-return-loader" role="status" aria-live="polite">
          <span className="home-return-loader-emoji" aria-hidden="true">📚</span>
          <span>{t("common.openingLibrary")}</span>
          <span className="home-return-loader-dots" aria-hidden="true">...</span>
        </div>
      ) : null}
      <LibraryTopBar
        showHomeMenu
        onHome={() => {
          setShelfTransitioning(true);
          setSelectedTab("Search");
          setCategoryPath([]);
          setSelectedAuthorName(null);
          setSearchQuery("");
          navigate("/", { replace: true });
        }}
        onCategory={() => {
          if (selectedTab === "Category") {
            if (selectedAuthorName) {
              setSelectedAuthorName(null);
              return;
            }
            if (categoryPath.length > 0) {
              setCategoryPath((path) => path.slice(0, -1));
              return;
            }
          }
          setSelectedTab("Category");
          setCategoryPath([]);
          setSelectedAuthorName(null);
        }}
        selectedAudience={selectedAudience}
        onAudienceChange={(audience) => {
          if (audience === selectedAudience) return;
          saveLibraryAudience(audience);
          setShelfTransitioning(true);
          setSelectedAudience(audience);
          setSelectedTab("Search");
          setCategoryPath([]);
          setSelectedAuthorName(null);
          setSearchQuery("");
        }}
      />

      <section
        className="home-categories panel home-shelf-panel"
        style={{
          background: style?.bookshelf?.useBackgroundColorGradient
            ? `linear-gradient(180deg, ${style.bookshelf.backgroundColorGradientStart} 0%, ${style.bookshelf.backgroundColorGradientEnd} 100%)`
            : (style?.bookshelf?.backgroundColor ?? "#ffffff"),
          borderColor: style?.bookshelf?.borderColor ?? "#e2e8f0",
        }}
      >
        <HomeSpaceDecor />
        <div className="container">
          <div className="home-selection-search" role="search">
            <input
              id="home-shelf-search"
              className="home-selection-search-input"
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSelectedTab("Search");
                setCategoryPath([]);
                setSelectedAuthorName(null);
              }}
              placeholder={t("search.inputLabel", { defaultValue: "Search books" })}
              aria-label={t("search.inputLabel", { defaultValue: "Search books" })}
              style={{ height: "32px", minHeight: "32px", boxSizing: "border-box", padding: "5px 10px", fontSize: "12px", lineHeight: "1.2" }}
            />
          </div>
          {featuredAnnouncement && !showUnpublishedOnly ? (
            <aside className="home-featured-banner" aria-label={t("home.featuredAnnouncement", { defaultValue: "Featured announcement" })}>
              <span className="home-featured-banner-mark" aria-hidden="true">✦</span>
              <div>
                <strong>{featuredAnnouncement.title}</strong>
                <span>{featuredAnnouncement.body}</span>
              </div>
              <button
                type="button"
                className="home-featured-banner-close"
                aria-label="Dismiss announcement"
                onClick={() => setDismissedAnnouncementId(featuredAnnouncement.id)}
              >
                ×
              </button>
            </aside>
          ) : null}

          {selectedTab === "Category" && categoryPath.length > 0 ? (
            <nav className="home-category-crumb" aria-label="Category navigation">
              {categoryPath.map((category, index) => (
                <span key={`${category}-${index}`}>
                  {index > 0 ? " > " : ""}
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryPath(categoryPath.slice(0, index + 1));
                      setSelectedAuthorName(null);
                    }}
                  >
                    {formatCategoryLabel(category)}
                  </button>
                </span>
              ))}
            </nav>
          ) : null}

          {selectedTab === "Login" ? (
            <HomeLoginPanel />
          ) : !coursesLoaded ? (
            <div className="home-course-loading">Loading books...</div>
          ) : courses.length === 0 ? (
            <div className="home-course-loading">No books yet. Create one in Admin.</div>
          ) : isSearching ? (
            selectedRow && selectedRow.items.length > 0 ? (
              selectedRow.title === "Author" ? (
                <AuthorShelfRow row={selectedRow} onItemClick={(item) => setSelectedAuthorName(item.title)} />
              ) : (
                <HomeCourseShelves
                  row={selectedRow}
                  useCoverImages
                  horizontal
                  horizontalItemsPerRow={5}
                />
              )
            ) : (
              <div className="home-course-loading">No books matched your search.</div>
            )
          ) : !showUnpublishedOnly && selectedTab === "Search" && !isSearching ? (
            <div className="home-shelf-stack">
              {homeRows.map((row) => (
                <HomeCourseShelves key={row.title} row={row} useCoverImages horizontal />
              ))}
            </div>
          ) : (
            selectedRow && (
              selectedTab === "Category" && categoryPath[0] === AUTHOR_SHELF_ID && !selectedAuthorName ? (
                <AuthorShelfRow
                  row={selectedRow}
                  onItemClick={(item) => {
                    if (item.placeholder) return;
                    setSelectedAuthorName(item.title);
                  }}
                />
              ) : (
                <HomeCourseShelves
                  row={selectedRow}
                  useCoverImages
                  onItemClick={(item) => {
                    if (item.placeholder) return;
                    if (item.actionType === "author") {
                      setSelectedTab("Category");
                      setSelectedAuthorName(item.title);
                      setCategoryPath([AUTHOR_SHELF_ID]);
                      return;
                    }
                    if (item.category === AUTHOR_SHELF_ID && item.actionType === "category") {
                      setSelectedTab("Category");
                      setSelectedAuthorName(null);
                      setCategoryPath([AUTHOR_SHELF_ID]);
                      return;
                    }
                    if ((item.actionType === "language-sub" || item.actionType === "category") && item.category) {
                      setSelectedTab("Category");
                      setSelectedAuthorName(null);
                      if (item.browsePath && item.browsePath.length > 0) {
                        setCategoryPath(item.browsePath);
                      } else {
                        setCategoryPath((current) => [...current, item.category!]);
                      }
                    }
                  }}
                />
              )
            )
          )}
        </div>
      </section>
      <ExchangeRatePanel />
    </div>
  );
}
