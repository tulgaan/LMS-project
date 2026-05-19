import { Link } from "react-router-dom";
import { coursesApi } from "../api/endpoints.js";
import { useApi } from "../hooks/useApi.js";
import { PageHeader, LoadingScreen, ErrorAlert, EmptyState } from "../components/ui/index.jsx";

const FALLBACK_IMGS = [
  "https://miro.medium.com/1*Ol-yNPJzAYh7Kyh-Xubwxg.jpeg?w=400&q=80",
  "https://onlinelearning.telkomuniversity.ac.id/pluginfile.php/918365/course/section/6313/DM-Background.png?w=400&q=80",
  "https://www.ntc.edu/sites/default/files/styles/16_9_1600x900/public/2021-06/web-design-header.jpg?itok=KPytPu7S?w=400&q=80",
  "https://miro.medium.com/1*szBsfY6lp8A0jb1zOvJ0mw.jpeg?w=400&q=80",
  "https://www.appacademy.io/wp-content/uploads/2024/03/65788300e4727694b6898722_top-algorithms-and-data-structures-you-really-need-to-know-blog-hero-image.webp?w=400&q=80",
  "https://www.atulhost.com/wp-content/uploads/2024/01/database.jpg?w=400&q=80",
];

export default function CoursesPage() {
  const { data: courses, loading, error, refetch } = useApi(coursesApi.list);

  // Debug: log raw response
  if (courses) console.log("[CoursesPage] courses:", courses);

  // Ensure it's always an array
  const list = Array.isArray(courses) ? courses : [];

  return (
    <div>
      <PageHeader
        title="Хичээлүүд"
        subtitle="Хичээл сонгоод асуулттай ажиллана уу"
        breadcrumbs={[
          { label: "Нүүр", to: "/team5" },
          { label: "Хичээлүүд" },
        ]}
      />

      {loading && <LoadingScreen />}
      {error && (
        <ErrorAlert
          message={`Хичээлийн жагсаалт татаж чадсангүй: ${error}`}
          onRetry={refetch}
        />
      )}

      {!loading && !error && (
        <>
          {list.length === 0 ? (
            <EmptyState
              title="Хичээл байхгүй байна"
              subtitle="API-с хичээлийн мэдээлэл ирсэнгүй эсвэл та нэвтрэх шаардлагатай"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {list.map((course, i) => {
                const name = course.name || course.title || course.subject || `Хичээл #${course.id}`;
                return (
                  <Link
                    key={course.id}
                    to={`/team5/courses/${course.id}/questions`}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group border border-gray-100"
                  >
                    <div className="h-44 overflow-hidden bg-gray-100">
                      <img
                        src={course.image || FALLBACK_IMGS[i % FALLBACK_IMGS.length]}
                        alt={name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.target.src = FALLBACK_IMGS[i % FALLBACK_IMGS.length]; }}
                      />
                    </div>
                    <div className="p-4">
                      <div className="font-bold text-gray-800 text-sm text-center leading-tight">
                        {name}
                      </div>
                      {course.description && (
                        <p className="text-xs text-gray-500 text-center mt-1 line-clamp-2">
                          {course.description}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
