import CategoryLayout from "@/components/CategoryLayout";

export default function PoemsLayout({ children = null }) {
  return (
    <div lang="hi">
      <CategoryLayout>
        {children}
      </CategoryLayout>
    </div>
  );
}