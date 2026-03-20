export function Header() {
  return (
    <header className="bg-blue-600 text-white shadow-md sticky top-0 z-10">
      <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">TechCorp Soporte</h1>
        <span className="text-sm bg-blue-700 px-3 py-1 rounded-full">Usuario Actual: Admin</span>
      </div>
    </header>
  )
}
