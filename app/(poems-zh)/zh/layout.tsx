import CategoryLayout from "@/components/CategoryLayout";

export default function PoemsLayout({ children = null }) {
  return (
    <div lang="zh">
      <CategoryLayout>
        {children}
      </CategoryLayout>
    </div>
  );
}