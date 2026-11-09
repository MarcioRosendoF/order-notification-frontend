import { Outlet, Route, Routes } from "react-router-dom"
import { ErrorBoundary } from "./components/ErrorBoundary"
import { NavBar } from "./components/NavBar"
import { NewOrder } from "./pages/NewOrder"
import { NotFound } from "./pages/NotFound"
import { Notifications } from "./pages/Notifications"
import { OrderDetail } from "./pages/OrderDetail"
import { Orders } from "./pages/Orders"

function Layout() {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-[880px] px-6 py-8">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
    </>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Orders />} />
        <Route path="orders/new" element={<NewOrder />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
