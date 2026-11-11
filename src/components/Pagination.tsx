interface Props {
  number: number
  first: boolean
  last: boolean
  onPrevious: () => void
  onNext: () => void
}

const button =
  "rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"

export function Pagination({ number, first, last, onPrevious, onNext }: Props) {
  return (
    <div className="mt-4 flex items-center justify-between">
      <span className="text-sm text-gray-600">Page {number + 1}</span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onPrevious}
          disabled={first}
          className={button}
        >
          Previous
        </button>
        <button type="button" onClick={onNext} disabled={last} className={button}>
          Next
        </button>
      </div>
    </div>
  )
}
