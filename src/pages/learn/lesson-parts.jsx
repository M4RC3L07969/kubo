import { cn } from '@/lib/utils'

/** Título de uma parte da lição. */
export function LessonHeading({ children }) {
  return <h2 className="mt-8 mb-2 text-lg font-semibold tracking-tight">{children}</h2>
}

/** Caixa com borda para o cubo 3D e outros exemplos. */
export function Figure({ children, caption, className }) {
  return (
    <figure className={cn('my-4 rounded-lg border bg-muted/30 p-3', className)}>
      {children}
      {caption && <figcaption className="mt-2 text-center text-xs text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}

/** Lista com marcadores no estilo das lições. */
export function LessonList({ children }) {
  return <ul className="my-2 grid list-disc gap-1.5 pl-5">{children}</ul>
}
