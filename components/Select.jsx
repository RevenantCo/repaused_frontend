import { ChevronDown } from "./icons";

const FIELD_CLASSES =
  "w-full rounded-xl border border-[#363C36] bg-[#161916] px-3.5 py-3 text-[#ece8df] transition placeholder:text-[#6E726A] focus:border-[#B3E378] focus:outline-none focus:ring-2 focus:ring-[#B3E378]/20";

/**
 * Labelled select field with an optional hint.
 *
 * Pass the same props you would give a native `<select>`: `value`, `onChange`,
 * `defaultValue`, `required`...
 *
 * @param {Object} props
 * @param {string} props.id
 * @param {string} [props.name]             Defaults to `id`.
 * @param {string} props.label
 * @param {{ value: string, label: string }[]} props.options
 * @param {string} [props.defaultValue]
 * @param {React.ReactNode} [props.hint]    Helper text shown under the label.
 * @param {string} [props.className]        Extra classes for the select.
 */
export default function Select({
  id,
  name,
  label,
  hint,
  options,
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
      <div className="relative">
        <select
          id={id}
          name={name ?? id}
          defaultValue={defaultValue}
          aria-describedby={hintId}
          className={`${FIELD_CLASSES} appearance-none ${className}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E726A]"
        />
      </div>
    </div>
  );
}
