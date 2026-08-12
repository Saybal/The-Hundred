import MovieForm from "@/components/admin/MovieForm";

export default function NewMoviePage() {
  return (
    <div>
      <h3 className="font-bold text-2xl mb-8">Add New Movie</h3>
      <MovieForm mode="create" />
    </div>
  );
}
