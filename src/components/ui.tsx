import {
  useEffect,
  useRef,
  type ReactNode,
  type ButtonHTMLAttributes,
} from 'react'

export function Icon({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
      {name}
    </span>
  )
}
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold">
      <span className="flex size-8 items-center justify-center rounded-lg border border-primary/30 bg-primary-container text-primary">
        <Icon name="toll" />
      </span>
      Tontine
    </span>
  )
}
export function Button({
  secondary,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { secondary?: boolean }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${secondary ? 'border-outline-variant hover:bg-surface-container-high' : 'border-primary bg-primary text-on-primary hover:bg-primary-hover'} ${className}`}
    />
  )
}
export const inputClass =
  'w-full rounded-lg border border-outline bg-surface-container-lowest px-3 py-2.5 text-sm placeholder:text-on-surface-variant'
export function ErrorMessage({ text }: { text: string }) {
  return text ? (
    <p
      role="alert"
      className="rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error"
    >
      {text}
    </p>
  ) : null
}
export function Loading() {
  return (
    <p
      role="status"
      className="py-8 text-center text-sm text-on-surface-variant"
    >
      Chargement…
    </p>
  )
}
export function Footer() {
  return (
    <footer className="mx-auto max-w-md px-4 py-6 text-center text-xs text-on-surface-variant">
      Cette app suit les cotisations, elle ne déplace pas d'argent.
    </footer>
  )
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      aria-labelledby="modal-title"
      className="m-auto w-[calc(100%-32px)] max-w-md rounded-lg border border-outline bg-surface-container p-6 text-on-surface backdrop:bg-black/70"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="modal-title" className="text-xl font-semibold">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="p-2"
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
