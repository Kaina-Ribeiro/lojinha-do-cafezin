// On a slow phone the person fills a form in before the page's JavaScript arrives, and React hears nothing of it:
// the field shows the text, the component still has the old value. This tells React again, as if it were typed now.
import { useEffect, type RefObject } from 'react'

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

/** The browser's own `value`: React listens to the one it put over it, and would see no change. */
function setValue(field: HTMLInputElement | HTMLTextAreaElement, value: string) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!.call(field, value)
}

function tellReact(field: Field) {
  if (field instanceof HTMLSelectElement) {
    if (![...field.options].every((option) => option.selected === option.defaultSelected))
      field.dispatchEvent(new Event('change', { bubbles: true }))
    return
  }
  if (field instanceof HTMLInputElement && ['checkbox', 'radio'].includes(field.type)) {
    if (field.checked === field.defaultChecked) return
    // A radio that lost its mark says nothing: the one that has it does.
    if (field.type === 'radio' && !field.checked) return
    field.checked = field.defaultChecked
    field.click()
    return
  }
  const typed = field.value
  if (field.type === 'file' || field.type === 'hidden' || typed === field.defaultValue) return
  const { selectionStart, selectionEnd } = field
  field.value = field.defaultValue
  setValue(field, typed)
  if (document.activeElement === field && selectionStart !== null)
    field.setSelectionRange(selectionStart, selectionEnd)
  field.dispatchEvent(new Event('input', { bubbles: true }))
}

/** `box`: the form, or whatever holds the fields. Each change arrives in the fields' own `onChange`. */
export function useTypedEarly(box: RefObject<HTMLElement | null>) {
  useEffect(() => {
    box.current!.querySelectorAll<Field>('input, textarea, select').forEach(tellReact)
  }, [box])
}
