import { Link } from "react-router-dom"
import { PageTitle } from "../components/PageTitle"

export function NotFound() {
  return (
    <>
      <PageTitle title="Page not found" />
      <h1 className="text-xl font-semibold text-gray-900">Page not found</h1>
      <p className="mt-2 text-sm text-gray-600">This page does not exist.</p>
      <Link
        to="/"
        className="mt-4 inline-block text-sm text-blue-600 hover:text-blue-700"
      >
        Back to orders
      </Link>
    </>
  )
}
