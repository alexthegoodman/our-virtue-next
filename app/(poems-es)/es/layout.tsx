import CategoryLayout from "@/components/CategoryLayout";

export default function PoemsLayout({ children = null }) {
  return (
    <div lang="es">
      <CategoryLayout>
        {children}
      </CategoryLayout>
    </div>
  );
}