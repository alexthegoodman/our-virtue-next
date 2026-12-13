import CategoryLayout from "@/components/CategoryLayout";

export default function PoemsLayout({ children = null }) {
  return (
    <div lang="ur" dir="rtl">
      <CategoryLayout>{children}</CategoryLayout>
    </div>
  );
}