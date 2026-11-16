const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

export const formatMoney = (value: number) => money.format(value)

export const formatDateTime = (value: string | number) =>
  dateTime.format(new Date(value))
