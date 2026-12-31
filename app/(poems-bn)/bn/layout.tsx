import CategoryLayout from "@/components/CategoryLayout";

export default function PoemsLayout({ children = null }) {
  return (
    <div lang="bn">
      <CategoryLayout>
        {children}
      </CategoryLayout>
    </div>
  );
}