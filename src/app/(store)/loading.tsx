export default function Loading() {
  return (
    <div className="container-x py-12">
      <div className="skeleton h-10 w-60" />
      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i}><div className="skeleton aspect-[3/4] !rounded-t-full" /><div className="skeleton mx-auto mt-4 h-4 w-2/3" /></div>)}</div>
    </div>
  );
}
