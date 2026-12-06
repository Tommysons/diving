import { createElement } from 'react'

type Props = { action: 'publish' | 'unpublish'; pending: boolean; disabled: boolean; onClick: () => void }

/** The same control is used for blog and dive-site publishing. */
export default function PublicationButton({ action, pending, disabled, onClick }: Props) {
 const label = pending ? (action === 'publish' ? 'Publishing…' : 'Unpublishing…') : (action === 'publish' ? 'Publish / update' : 'Unpublish')
 const style = action === 'publish' ? 'rounded-lg bg-emerald-700 px-4 py-2 font-semibold disabled:opacity-70' : 'rounded-lg border border-white/30 px-4 py-2 disabled:opacity-70'
 return createElement('button', { type: 'button', disabled, onClick, className: style, 'aria-busy': pending },
  pending ? createElement('span', { 'aria-hidden': true, className: 'mr-2 inline-block h-4 w-4 animate-spin motion-reduce:animate-none rounded-full border-2 border-white border-t-transparent align-middle' }) : null,
  label)
}
