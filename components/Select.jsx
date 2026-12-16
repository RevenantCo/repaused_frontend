import { ChevronDown } from "./icons";

/**
 * Labelled select field with an optional hint and error.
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
 * @param {React.ReactNode} [props.hint]    Helper text shown under the field.
 * @param {React.ReactNode} [props.error]   Error text; also turns the field red.
 * @param {boolean} [props.required]
 * @param {boolean} [props.disabled]
 * @param {string} [props.className]        Extra classes for the select.
 */
export default function Select({
  id,
  name,
  label,
  hint,
  error,
  options,
  defaultValue,
  required = false,
  disabled = false,
  className = "",
  ...props
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="ml-1 flex items-center gap-1.5 text-sm text-[#ece8df]"
      >
        {label}
        {required && (
          <span className="text-[#B85C55]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <select
          id={id}
          name={name ?? id}
          defaultValue={defaultValue}
          required={required}
          disabled={disabled}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`w-full appearance-none rounded-xl border bg-[#161916] px-3.5 py-3 text-[#ece8df] transition placeholder:text-[#6E726A] focus:outline-none focus:ring-2 disabled:opacity-50 ${
            error
              ? "border-[#B85C55] focus:border-[#B85C55] focus:ring-[#B85C55]/20"
              : "border-[#363C36] focus:border-[#B3E378] focus:ring-[#B3E378]/20"
          } ${className}`}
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

      {hint && (
        <p id={hintId} className="ml-1 text-xs leading-5 text-[#6E726A]">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className="ml-1 text-xs text-[#f0c8c3]">
          {error}
        </p>
      )}
    </div>
  );
}
