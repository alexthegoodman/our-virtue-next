import CategoryLayout from "@/components/CategoryLayout";

export default function PoemsLayout({ children = null }) {
  return (
    <div lang="id">
      <CategoryLayout>
        {children}
      </CategoryLayout>
    </div>
  );
}