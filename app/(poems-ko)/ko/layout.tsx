import CategoryLayout from "@/components/CategoryLayout";

export default function PoemsLayout({ children = null }) {
  return (
    <div lang="ko">
      <CategoryLayout>
        {children}
      </CategoryLayout>
    </div>
  );
}