import CategoryLayout from "@/components/CategoryLayout";

export default function PoemsLayout({ children = null }) {
  return (
    <div lang="fr">
      <CategoryLayout>
        {children}
      </CategoryLayout>
    </div>
  );
}