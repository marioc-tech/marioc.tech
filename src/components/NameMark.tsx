type NameMarkProps = {
  name: string
}

export function NameMark({ name }: NameMarkProps) {
  const period = name.endsWith('.')
  const text = period ? name.slice(0, -1) : name

  return (
    <>
      {text}
      {period ? <span className="text-violet">.</span> : null}
    </>
  )
}
