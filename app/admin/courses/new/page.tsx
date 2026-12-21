import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { CourseForm } from "@/components/admin/CourseForm";

export default function NewCoursePage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <Breadcrumb items={[{ label: "Courses", href: "/admin/courses" }, { label: "New course" }]} />
      <h1 className="text-4xl font-semibold">New course</h1>
      <CourseForm />
    </div>
  );
}
