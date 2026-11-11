const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export const formatMoney = (value: number) => money.format(value)
