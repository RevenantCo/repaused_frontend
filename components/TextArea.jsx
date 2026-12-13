const FIELD_CLASSES =
  "w-full rounded-xl border border-[#363C36] bg-[#161916] px-3.5 py-3 text-[#ece8df] transition placeholder:text-[#6E726A] focus:border-[#B3E378] focus:outline-none focus:ring-2 focus:ring-[#B3E378]/20";

/**
 * Labelled multi-line text field with an optional hint.
 *
 * Pass the same props you would give a native `<textarea>`: `value`,
 * `onChange`, `defaultValue`, `required`...
 *
 * @param {Object} props
 * @param {string} props.id
 * @param {string} [props.name]             Defaults to `id`.
 * @param {string} props.label
 * @param {number} [props.rows]             Defaults to 3.
 * @param {string} [props.defaultValue]
 * @param {React.ReactNode} [props.hint]    Helper text shown under the label.
 * @param {string} [props.className]        Extra classes for the textarea.
 */
export default function TextArea({
  id,
  name,
  label,
  hint,
  rows = 3,
  defaultValue,
  className = "",
  ...props
}) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="ml-1 text-sm text-[#ece8df]">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="ml-1 text-xs leading-5 text-[#6E726A]">
          {hint}
        </p>
      )}
      <textarea
        id={id}
        name={name ?? id}
        rows={rows}
        defaultValue={defaultValue}
        aria-describedby={hintId}
        className={`${FIELD_CLASSES} resize-none leading-6 ${className}`}
        {...props}
      />
    </div>
  );
}
