import { useParams } from "react-router-dom"
import { PageTitle } from "../components/PageTitle"

export function OrderDetail() {
  const { id } = useParams()

  return (
    <>
      <PageTitle title="Order" />
      <h1 className="text-xl font-semibold text-gray-900">Order</h1>
      <p className="mt-2 font-mono text-sm text-gray-600">{id}</p>
    </>
  )
}
